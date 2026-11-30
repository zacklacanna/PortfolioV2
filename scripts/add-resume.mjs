import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile, access } from 'node:fs/promises';
import { resolve, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { mkdtemp, rm } from 'node:fs/promises';

const root = fileURLToPath(new URL('../resumes/', import.meta.url));
const [pdfPath, ...args] = process.argv.slice(2);
const options = {};
for (let i = 0; i < args.length; i += 2) {
  if (!['--id', '--label', '--source'].includes(args[i]) || !args[i + 1]) throw new Error('Expected --id, --label, or --source followed by a value.');
  options[args[i].slice(2)] = args[i + 1];
}
if (!pdfPath || !options.id || !options.label) throw new Error('Usage: node scripts/add-resume.mjs PDF --id YYYY-MM-DD --label "November 29, 2026" [--source resume.tex]');
if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(options.id) || ['latest', 'index'].includes(options.id)) throw new Error('Use a unique lowercase version ID with letters, numbers, and hyphens.');
const pdf = await readFile(resolve(pdfPath));
if (pdf.subarray(0, 5).toString() !== '%PDF-') throw new Error('The input must be a PDF.');
const source = options.source ? await readFile(resolve(options.source)) : null;
const catalogPath = join(root, 'catalog.json');
let catalog;
try { catalog = JSON.parse(await readFile(catalogPath, 'utf8')); }
catch (error) { if (error.code !== 'ENOENT') throw error; catalog = { latest: '', versions: [] }; }
if (catalog.versions.some(version => version.id === options.id)) throw new Error('This version ID already exists. Published versions are immutable; choose a new ID.');
const target = join(root, 'versions', `${options.id}.pdf`);
try { await access(target); throw new Error('A file already exists for this version. Choose a new ID.'); }
catch (error) { if (error.code !== 'ENOENT') throw error; }
// Render the supplied PDF so inline viewing also works in browsers without PDF embeds.
const temporary = await mkdtemp(join(tmpdir(), 'portfolio-resume-'));
let previews;
try {
  execFileSync('pdftoppm', ['-scale-to', '1800', '-png', resolve(pdfPath), join(temporary, 'page')], { stdio: 'pipe' });
  const { readdir } = await import('node:fs/promises');
  const pages = (await readdir(temporary)).filter(file => /^page-\d+\.png$/.test(file)).sort();
  if (!pages.length) throw new Error('The PDF could not be rendered.');
  previews = await Promise.all(pages.map(file => readFile(join(temporary, file))));
} finally { await rm(temporary, { recursive: true, force: true }); }
await mkdir(join(root, 'versions'), { recursive: true });
await writeFile(target, pdf, { flag: 'wx' });
await mkdir(join(root, 'previews'), { recursive: true });
for (let page = 0; page < previews.length; page++) await writeFile(join(root, 'previews', `${options.id}-${page + 1}.png`), previews[page], { flag: 'wx' });
if (source) {
  await mkdir(join(root, 'source'), { recursive: true });
  await writeFile(join(root, 'source', `${options.id}.tex`), source, { flag: 'wx' });
}
catalog.versions.unshift({ id: options.id, label: options.label, pages: previews.length, publishedAt: new Date().toISOString(), sha256: createHash('sha256').update(pdf).digest('hex') });
catalog.latest = options.id;
await writeFile(catalogPath, `${JSON.stringify(catalog, null, 2)}\n`);
console.log(`Added ${options.id} as the latest resume. Commit the resume files and catalog, then push to deploy.`);
