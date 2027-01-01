import sharp from 'sharp';
import { mkdir } from 'node:fs/promises';

const dir = 'src/assets/generated';
await mkdir(dir, { recursive: true });
let smallBytes = 0;
for (const name of ['vigil-replay', 'produce-card-v2', 'awayplan-card-v2', 'workwins-card', 'asu-campus', 'georgia-tech-campus']) {
  for (const width of [480, 800, 1200]) {
    const { size } = await sharp('src/assets/' + name + '.webp').resize(width).webp({ quality: 78 })
      .toFile(`${dir}/${name}-${width}.webp`);
    if (width === 480) smallBytes += size;
  }
}
if (smallBytes > 100000) throw new Error('Small card images exceed 100 KB combined');
