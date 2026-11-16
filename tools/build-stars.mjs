// Packs the Yale Bright Star Catalogue into a small binary file.
// Run with: npm run assets:stars
//
// Output: public/space/stars.bin, 8 bytes per star, little endian:
//   Uint16 right ascension   (0..65535 maps to 0..360 degrees)
//   Int16  declination       (-32767..32767 maps to -90..90 degrees)
//   Int16  visual magnitude  x 100
//   Int16  B-V colour index  x 1000
// The page converts these to directions in src/space/astronomy/frames.ts.
import fs from 'node:fs/promises';
import zlib from 'node:zlib';
import path from 'node:path';
import { RAW, OUT } from './paths.mjs';

const text = zlib.gunzipSync(await fs.readFile(path.join(RAW, 'stars', 'bsc5.dat.gz'))).toString('latin1');
const stars = [];
for (const line of text.split('\n')) {
  // Fixed-width columns from the catalogue's ReadMe (J2000 position, V magnitude, B-V).
  const hours = line.slice(75, 77).trim();
  if (!hours) continue; // a few entries are novae or removed objects without a position
  const ra = (Number(hours) + Number(line.slice(77, 79)) / 60 + Number(line.slice(79, 83)) / 3600) * 15;
  const sign = line[83] === '-' ? -1 : 1;
  const dec = sign * (Number(line.slice(84, 86)) + Number(line.slice(86, 88)) / 60 + Number(line.slice(88, 90)) / 3600);
  const mag = Number(line.slice(102, 107));
  const bv = line.slice(109, 114).trim() === '' ? 0.6 : Number(line.slice(109, 114));
  if (!Number.isFinite(mag)) continue;
  stars.push({ ra, dec, mag, bv });
}
stars.sort((a, b) => a.mag - b.mag);

const out = Buffer.alloc(stars.length * 8);
stars.forEach((s, i) => {
  out.writeUInt16LE(Math.round((s.ra / 360) * 65535) % 65536, i * 8);
  out.writeInt16LE(Math.round((s.dec / 90) * 32767), i * 8 + 2);
  out.writeInt16LE(Math.round(s.mag * 100), i * 8 + 4);
  out.writeInt16LE(Math.round(s.bv * 1000), i * 8 + 6);
});
await fs.mkdir(OUT, { recursive: true });
await fs.writeFile(path.join(OUT, 'stars.bin'), out);
console.log(`${stars.length} stars, ${(out.length / 1024).toFixed(0)} KB, brightest mag ${stars[0].mag}`);
