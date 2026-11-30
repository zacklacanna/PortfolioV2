import { cp, mkdir, rm } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const output = fileURLToPath(new URL('../../wwwroot/v3/', import.meta.url));
const source = fileURLToPath(new URL('../dist/', import.meta.url));
// Only this generated directory is replaced. Original site assets stay at the root.
await rm(output, { recursive: true, force: true });
await mkdir(output, { recursive: true });
await cp(source, output, { recursive: true });
console.log('React build staged in wwwroot/v3.');
