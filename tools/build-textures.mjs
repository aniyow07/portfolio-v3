// Shrinks the raw planet maps into the WebP files the site loads.
// Run with: npm run assets:textures
//
// The planets are built from blocks, and each block takes its colour from
// these maps, so 2k is plenty. Source: Solar System Scope,
// CC BY 4.0, via Wikimedia Commons (see README, Credits).
import sharp from 'sharp';
import fs from 'node:fs/promises';
import path from 'node:path';
import { RAW, OUT } from './paths.mjs';

const src = (name) => path.join(RAW, 'textures', name);

/** name -> [source file, widths to write, options] */
const MAPS = {
  sun: ['2k_sun.jpg', [2048]],
  mercury: ['8k_mercury.jpg', [2048], { quality: 70 }],
  venus: ['4k_venus_atmosphere.jpg', [2048]],
  'earth-day': ['8k_earth_daymap.jpg', [2048]],
  'earth-night': ['8k_earth_nightmap.jpg', [2048], { quality: 70 }],
  'earth-clouds': ['8k_earth_clouds.jpg', [2048], { grey: true, quality: 72 }],
  'earth-water': ['8k_earth_specular_map.tif', [2048], { grey: true, quality: 70 }],
  moon: ['8k_moon.jpg', [2048], { quality: 70 }],
  mars: ['8k_mars.jpg', [2048]],
  jupiter: ['8k_jupiter.jpg', [2048]],
  saturn: ['8k_saturn.jpg', [2048]],
  'saturn-rings': ['8k_saturn_ring_alpha.png', [2048], { alpha: true, height: 64 }],
  uranus: ['2k_uranus.jpg', [2048]],
  neptune: ['2k_neptune.jpg', [2048]],
  // Almost black, so it needs a high quality setting or the compression blocks show.
  'milky-way': ['8k_stars_milky_way.jpg', [2048], { quality: 94 }],
};

const exists = (file) => fs.access(file).then(() => true, () => false);

await fs.mkdir(path.join(OUT, 'maps'), { recursive: true });
let total = 0;
for (const [name, [file, widths, opts = {}]] of Object.entries(MAPS)) {
  if (!(await exists(src(file)))) {
    console.warn(`skip ${name}: ${file} is not downloaded yet`);
    continue;
  }
  for (const width of widths) {
    const tier = width >= 4096 ? '4k' : '2k';
    const dest = path.join(OUT, 'maps', `${name}-${tier}.webp`);
    let image = sharp(src(file), { limitInputPixels: false }).resize({
      width,
      height: opts.height,
      fit: opts.height ? 'fill' : 'inside',
      withoutEnlargement: true,
    });
    if (opts.grey) image = image.greyscale();
    await image.webp({ quality: opts.quality ?? 82, alphaQuality: 90, effort: 5 }).toFile(dest);
    const { size } = await fs.stat(dest);
    total += size;
    console.log(`${path.basename(dest).padEnd(26)} ${(size / 1024).toFixed(0).padStart(6)} KB`);
  }
}
console.log(`total ${(total / 1024 / 1024).toFixed(1)} MB`);
