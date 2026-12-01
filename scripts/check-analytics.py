#!/usr/bin/env python3
"""Isolated integration checks; temporary credentials never written to the repository."""
import argparse, http.cookiejar, json, os, pathlib, secrets, socket, subprocess, tempfile, time, urllib.request, urllib.error, uuid
parser = argparse.ArgumentParser()
parser.add_argument("--configuration", choices=["Debug", "Release"], default="Debug")
configuration = parser.parse_args().configuration
root = pathlib.Path(__file__).resolve().parents[1]
with socket.socket() as sock:
    sock.bind(('127.0.0.1', 0)); port = sock.getsockname()[1]
base = f'http://127.0.0.1:{port}'
secret = secrets.token_urlsafe(32)
jar = http.cookiejar.CookieJar()
client = urllib.request.build_opener(urllib.request.HTTPCookieProcessor(jar))
anon = urllib.request.build_opener()
with tempfile.TemporaryDirectory(prefix='portfolio-analytics-') as data:
    env = dict(os.environ, ASPNETCORE_ENVIRONMENT='Development', ASPNETCORE_URLS=base, Admin__Username='integration-admin', Admin__Password=secret, Analytics__DataPath=data)
    log = tempfile.TemporaryFile()
    def start():
        p = subprocess.Popen(['dotnet', str(root/f'bin/{configuration}/net10.0/ZackV2.dll')], cwd=root, env=env, stdout=log, stderr=log)
        for _ in range(100):
            if p.poll() is not None:
                log.seek(0); raise RuntimeError(log.read().decode()[-4000:])
            try:
                urllib.request.urlopen(base+'/admin/', timeout=1); return p
            except Exception: time.sleep(.1)
        p.terminate(); raise RuntimeError('Host did not start')
    def request(path, body=None, authenticated=False, origin=base, extra=None):
        headers = {'Origin': origin, **(extra or {})}
        if body is not None: headers['Content-Type']='application/json'
        req = urllib.request.Request(base+path, data=None if body is None else json.dumps(body).encode(), headers=headers)
        try: response=(client if authenticated else anon).open(req,timeout=10)
        except urllib.error.HTTPError as e: response=e
        return response.status, response.read(), response.headers
    def login(password=secret): return request('/admin/login', {'username':'integration-admin','password':password},True)
    p = start()
    try:
        assert request('/admin/api/summary')[0]==401
        assert login('wrong')[0]==401
        assert request('/admin/login',{'username':'integration-admin','password':secret},origin='https://untrusted.example')[0]==403
        status, _, headers=login(); assert status==200
        cookie=headers.get('Set-Cookie',''); assert 'httponly' in cookie.lower() and 'samesite=strict' in cookie.lower()
        event={'session':str(uuid.uuid4()),'kind':'page','target':'portfolio','referrer':'https://www.linkedin.com/feed/private?token=secret','source':'linkedin','timezone':'America/Phoenix','device':'Desktop'}
        assert request('/api/telemetry',event)[0]==204
        for kind,target in [('section','projects'),('detail','workwins'),('link','resume')]:
            assert request('/api/telemetry',dict(event,kind=kind,target=target))[0]==204
        assert request('/api/telemetry',event,True)[0]==204 # admin visits excluded
        assert request('/api/telemetry',event,extra={'DNT':'1'})[0]==204
        assert request('/api/telemetry',event,extra={'Sec-GPC':'1'})[0]==204
        assert request('/api/telemetry',event,origin='https://untrusted.example')[0]==403
        status,body,headers=request('/admin/api/summary?days=7',authenticated=True)
        d=json.loads(body); assert status==200 and d['visits']==1 and d['pageViews']==1 and d['detailOpens']==1 and d['linkClicks']==1,d
        assert headers['Cache-Control']=='no-store'
        content=''.join(f.read_text() for f in pathlib.Path(data).glob('*.jsonl'))
        assert event['session'] not in content and 'token=secret' not in content and '127.0.0.1' not in content
        assert 'www.linkedin.com' in content
        old=pathlib.Path(data)/'2020-01-01.jsonl';old.write_text('old record')
        request('/api/telemetry',dict(event,kind='section',target='experience'));assert not old.exists()
        p.terminate();p.wait(timeout=10);p=start()
        assert request('/admin/api/summary',authenticated=True)[0]==200 # persistent encryption keys
        assert json.loads(request('/admin/api/summary',authenticated=True)[1])['visits']==1
        assert request('/admin/logout',{},True)[0]==200
        assert request('/admin/api/summary',authenticated=True)[0]==401
        login()
        p.terminate();p.wait(timeout=10);env['Admin__Password']=secrets.token_urlsafe(32);p=start()
        assert request('/admin/api/summary',authenticated=True)[0]==401 # credential rotation invalidates cookie
        p.terminate();p.wait(timeout=10);env.pop('Admin__Password');p=start()
        assert login()[0]==503
        print('PASS: authorization, login, same-origin protection, private cookies, event totals, admin/DNT/GPC exclusions, minimized data, retention, persistence, logout, credential rotation, and disabled unconfigured login.')
    finally:
        p.terminate();p.wait(timeout=10);log.close()
