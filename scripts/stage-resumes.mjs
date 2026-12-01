import { createHash } from 'node:crypto';
import { cp, mkdir, readFile, rm, copyFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const source = join(root, 'resumes');
const catalog = JSON.parse(await readFile(join(source, 'catalog.json'), 'utf8'));
const ids = new Set();
for (const version of catalog.versions) {
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(version.id) || ids.has(version.id)) throw new Error('Invalid or duplicate resume ID.');
  ids.add(version.id);
  const pdf = await readFile(join(source, 'versions', `${version.id}.pdf`));
  if (pdf.subarray(0, 5).toString() !== '%PDF-' || createHash('sha256').update(pdf).digest('hex') !== version.sha256) throw new Error(`Resume integrity check failed: ${version.id}`);
  if (!Number.isInteger(version.pages) || version.pages < 1) throw new Error(`Missing resume previews: ${version.id}`);
}
if (!ids.has(catalog.latest)) throw new Error('Latest resume must reference an archived version.');
const output = join(root, 'wwwroot', 'resumes');
await rm(output, { recursive: true, force: true });
await mkdir(join(output, 'versions'), { recursive: true });
await cp(join(source, 'site'), output, { recursive: true });
// Version the viewer assets with their content so new HTML cannot load an old UI script.
let viewerHtml = await readFile(join(output, 'index.html'), 'utf8');
for (const name of ['resume.css', 'resume.js']) {
  const digest = createHash('sha256').update(await readFile(join(output, name))).digest('hex').slice(0, 12);
  viewerHtml = viewerHtml.replaceAll(`/resumes/${name}`, `/resumes/${name}?v=${digest}`);
}
await writeFile(join(output, 'index.html'), viewerHtml);

await mkdir(join(output, 'previews'), { recursive: true });
for (const version of catalog.versions) {
  for (let page = 1; page <= version.pages; page++) await copyFile(join(source, 'previews', `${version.id}-${page}.png`), join(output, 'previews', `${version.id}-${page}.png`));
}
for (const id of ids) await copyFile(join(source, 'versions', `${id}.pdf`), join(output, 'versions', `${id}.pdf`));
await writeFile(join(output, 'catalog.json'), `${JSON.stringify(catalog, null, 2)}\n`);
await copyFile(join(source, 'versions', `${catalog.latest}.pdf`), join(output, 'latest.pdf'));
await copyFile(join(output, 'latest.pdf'), join(root, 'wwwroot', 'resume.pdf'));
console.log(`Staged ${ids.size} resume versions; latest is ${catalog.latest}. LaTeX stays outside the public directory.`);
