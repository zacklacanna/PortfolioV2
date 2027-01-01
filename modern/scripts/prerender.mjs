import { mkdir, readFile, writeFile, stat } from 'node:fs/promises';
import { gzipSync } from 'node:zlib';
import assert from 'node:assert/strict';
import sharp from 'sharp';
import { projects, portrait, github, linkedin, render, projectPath } from '../node_modules/.portfolio/render.js';

const base = 'https://www.zacklacanna.dev';
const template = await readFile('dist/index.html', 'utf8');
const asset = url => 'dist/' + url.slice('/v3/'.length);
const script = template.match(/src="(\/v3\/assets\/index-[^"]+\.js)"/)[1];
assert(gzipSync(await readFile(asset(script))).length < 75000, 'Initial JS exceeds 75 KB gzip');
await mkdir('dist/projects', { recursive: true });
const photo = await sharp(asset(portrait)).resize(440, 440).png().toBuffer();
const headline = Buffer.from(`<svg width="1200" height="630" xmlns="http://www.w3.org/2000/svg">
  <g font-family="sans-serif">
    <rect x="72" y="185" width="72" height="6" fill="#e8b18c"/>
    <text x="72" y="306" font-size="74" font-weight="bold" fill="#f4f1ed">Zack LaCanna</text>
    <text x="72" y="378" font-size="40" fill="#e8b18c">Software Engineer II</text>
    <text x="72" y="444" font-size="30" fill="#b4aea8">zacklacanna.dev</text>
  </g>
</svg>`);
await sharp({ create: { width: 1200, height: 630, channels: 3, background: '#141414' } })
  .composite([{ input: headline }, { input: photo, left: 688, top: 95 }]).jpeg().toFile('dist/portfolio.jpg');
const urls = [];
for (const project of [undefined, ...projects]) {
  const path = project ? projectPath(project) : '/';
  const url = base + path;
  urls.push(url);
  const title = project ? project.title + ' · Zack LaCanna' : 'Zack LaCanna · Software Engineer';
  const description = project?.summary ?? 'Software Engineer II at Northrop Grumman. Explore my work in document retrieval, infrastructure automation and real-time equipment control.';
  const image = project ? 'projects/' + project.id + '.jpg' : 'portfolio.jpg';
  if (project) {
    await sharp('src/assets/generated/' + project.image + '-1200.webp').resize(1200, 630).jpeg().toFile('dist/' + image);
  }
  const schema = project ? { '@context': 'https://schema.org', '@type': 'SoftwareSourceCode', name: project.title, description, url, author: { '@type': 'Person', name: 'Zack LaCanna' } }
    : { '@context': 'https://schema.org', '@type': 'Person', name: 'Zack LaCanna', jobTitle: 'Software Engineer II', url, sameAs: [github, linkedin] };
  const markup = render(project);
  for (const [, file] of markup.matchAll(/(?:src|href)="(\/v3\/assets\/[^"]+)"/g)) await stat(asset(file));
  const html = template.replace(/<title>.*<\/title>/, `<title>${title}</title>
    <link rel="canonical" href="${url}">
    <meta property="og:url" content="${url}">
    <meta property="og:type" content="website">
    <meta property="og:title" content="${title}">
    <meta property="og:description" content="${description}">
    <meta property="og:image" content="${base}/v3/${image}">
    <meta name="twitter:card" content="summary_large_image">
    <script type="application/ld+json">${JSON.stringify(schema)}</script>`)
    .replace(/<meta name="description".*?>/, `<meta name="description" content="${description}">`)
    .replace('<div id="root"></div>', () => `<div id="root">${markup}</div>`);
  await writeFile(project ? asset(path) : 'dist/index.html', html);
}
await writeFile('dist/sitemap.xml', `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.map(url => `<url><loc>${url}</loc></url>`).join('')}</urlset>`);
