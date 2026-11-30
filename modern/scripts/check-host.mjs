import assert from 'node:assert/strict';
import { readdir } from 'node:fs/promises';
import { request as httpRequest } from 'node:http';
import { request as httpsRequest } from 'node:https';

const origin = process.argv[2] || 'http://127.0.0.1:5023';
async function get(path, hostname, method = 'GET') {
  const url = new URL(path, origin);
  // Use the HTTP client directly: fetch can replace Host with the URL authority.
  return new Promise((resolve, reject) => {
    const request = (url.protocol === 'https:' ? httpsRequest : httpRequest)(url, {
      method,
      headers: hostname ? { Host: hostname } : undefined,
    }, response => {
      const chunks = [];
      response.on('data', chunk => chunks.push(chunk));
      response.on('error', reject);
      response.on('end', () => resolve(new Response(
        method === 'HEAD' ? null : Buffer.concat(chunks),
        { status: response.statusCode, headers: Object.fromEntries(
          Object.entries(response.headers).filter(([, value]) => value !== undefined)
            .map(([name, value]) => [name, Array.isArray(value) ? value.join(', ') : value]),
        ) },
      )));
    });
    request.setTimeout(15000, () => request.destroy(new Error(`Timeout: ${url}`)));
    request.on('error', reject);
    request.end();
  });
}

const original = await get('/');
assert.equal(original.status, 200, 'Original site must still return 200');
assert.match(await original.text(), /blazor\.web\.js/, 'Root must still serve Blazor');
for (const path of ['/v3', '/v3/', '/v3/projects']) {
  const response = await get(path);
  assert.equal(response.status, 200, `${path} must return 200 without redirect loops`);
  const html = await response.text();
  assert.match(html, /Zack LaCanna · Software Engineer/);
  assert.match(html, /\/v3\/assets\/index-.*\.js/);
  assert.doesNotMatch(html, /blazor\.web\.js/, 'React endpoint must not load Blazor');
}
const assets = await readdir(new URL('../../wwwroot/v3/assets/', import.meta.url));
for (const file of assets) {
  const response = await get(`/v3/assets/${file}`);
  assert.equal(response.status, 200, `${file} must be served`);
  assert.doesNotMatch(response.headers.get('content-type') || '', /text\/html/, `${file} must not fall back to HTML`);
}
for (const path of ['/v3/assets/missing.js', '/v3/missing.png']) {
  assert.equal((await get(path)).status, 404, 'Missing files must remain 404');
}
assert.equal((await get('/resume.pdf')).status, 200, 'Original resume must still be served');
for (const hostname of ['www.zacklacanna.dev', 'zacklacanna.dev']) {
  for (const path of ['/', '/projects', '/v3/']) {
    const response = await get(path, hostname);
    assert.equal(response.status, 200, `${hostname}${path} must serve React`);
    const html = await response.text();
    assert.match(html, /\/v3\/assets\/index-.*\.js/);
    assert.doesNotMatch(html, /blazor\.web\.js/);
  }
  assert.equal((await get('/missing.js', hostname)).status, 404);
  assert.equal((await get('/v3/assets/missing.js', hostname)).status, 404);
  assert.equal((await get('/', hostname, 'HEAD')).status, 200);
}
const legacy = await get('/', 'v1.zacklacanna.dev');
assert.equal(legacy.status, 200, 'v1 hostname must serve the original site');
assert.match(await legacy.text(), /blazor\.web\.js/);
assert.equal((await get('/projects', 'v1.zacklacanna.dev')).status, 404, 'Modern fallback must not capture v1 routes');
const negotiate = await get('/_blazor/negotiate?negotiateVersion=1', 'v1.zacklacanna.dev', 'POST');
assert.equal(negotiate.status, 200, 'Legacy Blazor must still accept connections');
assert.ok((await negotiate.json()).availableTransports.length > 0);
console.log(`Passed: local original site, main-domain React routing, v1 Blazor routing, /v3 preview, ${assets.length} built assets, and missing-file 404s.`);
