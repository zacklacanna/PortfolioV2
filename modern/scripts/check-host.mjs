import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile, readdir } from 'node:fs/promises';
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
  assert.match(response.headers.get('cache-control') || '', /immutable/);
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
const publicHost = 'www.zacklacanna.dev';
const sitemap = await (await get('/v3/sitemap.xml', publicHost)).text();
assert.match(await (await get('/robots.txt', publicHost)).text(), /v3\/sitemap.xml/);
const home = await (await get('/', publicHost)).text();
assert.match(home, /<h1>/);
const cases = [...home.matchAll(/href="(\/v3\/projects\/[^"]+\.html)"/g)];
assert(cases.length > 0);
for (const [, path] of cases) {
  const url = 'https://' + publicHost + path;
  assert(sitemap.includes(url));
  const html = await (await get(path, publicHost)).text();
  assert(html.includes('rel="canonical" href="' + url + '"'));
  assert.match(html, /<dialog open/);
  const dialog = html.slice(html.indexOf('<dialog'), html.indexOf('</dialog>'));
  assert.match(dialog, /class="demo"/);
  assert(dialog.indexOf('class="demo"') < dialog.indexOf('class="dialog-description"'));
  assert.match(dialog, /class="flow"/);
  assert.match(dialog, /href="mailto:/);
  assert.match(dialog, /href="https:\/\/resume.zacklacanna.dev\/latest.pdf"/);
  const social = new URL(html.match(/property="og:image" content="([^"]+)"/)[1]);
  assert.equal((await get(social.pathname, publicHost)).headers.get('content-type'), 'image/jpeg');
}
const legacy = await get('/', 'v1.zacklacanna.dev');
assert.equal(legacy.status, 200, 'v1 hostname must serve the original site');
assert.match(await legacy.text(), /blazor\.web\.js/);
assert.equal((await get('/projects', 'v1.zacklacanna.dev')).status, 404, 'Modern fallback must not capture v1 routes');
const negotiate = await get('/_blazor/negotiate?negotiateVersion=1', 'v1.zacklacanna.dev', 'POST');
assert.equal(negotiate.status, 200, 'Legacy Blazor must still accept connections');
assert.ok((await negotiate.json()).availableTransports.length > 0);
const resumeHost = 'resume.zacklacanna.dev';
const resumePage = await get('/', resumeHost);
assert.equal(resumePage.status, 200);
assert.match(await resumePage.text(), /Resume versions/);
assert.equal((await get('/', resumeHost, 'HEAD')).status, 200);
const catalogResponse = await get('/catalog.json', resumeHost);
assert.equal(catalogResponse.status, 200);
assert.equal(catalogResponse.headers.get('cache-control'), 'no-cache');
const catalog = await catalogResponse.json();
assert.equal(catalog.latest, JSON.parse(await readFile(new URL('../../resumes/catalog.json', import.meta.url), 'utf8')).latest);
for (const version of catalog.versions) {
  for (let page = 1; page <= version.pages; page++) {
    const preview = await get(`/resumes/previews/${version.id}-${page}.png`, resumeHost);
    assert.equal(preview.status, 200);
    assert.match(preview.headers.get('content-type'), /image\/png/);
    assert.equal(Buffer.from(await preview.arrayBuffer()).subarray(1, 4).toString(), 'PNG');
  }
  const pdf = await get(`/versions/${version.id}.pdf`, resumeHost);
  assert.equal(pdf.status, 200);
  assert.match(pdf.headers.get('content-type'), /application\/pdf/);
  assert.match(pdf.headers.get('cache-control'), /immutable/);
  assert.equal(createHash('sha256').update(Buffer.from(await pdf.arrayBuffer())).digest('hex'), version.sha256);
  const download = await get(`/download/${version.id}`, resumeHost);
  assert.equal(download.status, 200);
  assert.match(download.headers.get('content-disposition'), /attachment;.*Zack_LaCanna_Resume/);
  assert.equal(createHash('sha256').update(Buffer.from(await download.arrayBuffer())).digest('hex'), version.sha256);
}
const latest = catalog.versions.find(version => version.id === catalog.latest);
for (const path of ['/latest.pdf', '/resumes/latest.pdf', '/resume.pdf']) {
  const pdf = await get(path, resumeHost);
  assert.equal(pdf.status, 200);
  assert.equal(createHash('sha256').update(Buffer.from(await pdf.arrayBuffer())).digest('hex'), latest.sha256);
}
for (const path of ['/versions/missing.pdf', '/download/missing']) assert.equal((await get(path, resumeHost)).status, 404);
assert.equal((await get('/latest.pdf', 'v1.zacklacanna.dev')).status, 404, 'Resume host aliases must not capture legacy routes');
for (const path of ['/resumes/', '/resumes/resume.css', '/resumes/resume.js', '/resumes/catalog.json']) assert.equal((await get(path)).status, 200);
assert.equal((await get('/resumes/source/2026-11-29.tex', resumeHost)).status, 404, 'LaTeX source is not a public asset');
console.log(`Passed: portfolio host routing, v1 Blazor connections, ${assets.length} React assets, resume viewer, ${catalog.versions.length} archived PDF hashes, latest aliases, download headers, and missing-file 404s.`);
