// Compresses NASA's Voyager model for the web.
// Run with: npm run assets:voyager
//
// Source: NASA Visualization Technology Applications and Development (VTAD),
// https://science.nasa.gov/resource/voyager-3d-model/
// Geometry is packed with meshopt and textures are re-encoded as WebP.
// The model is not simplified: every triangle NASA made is kept.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs/promises';
import path from 'node:path';
import { RAW, OUT } from './paths.mjs';

const input = path.join(RAW, 'nasa-voyager', 'Voyager.glb');
const output = path.join(OUT, 'voyager.glb');
await fs.mkdir(OUT, { recursive: true });
const cli = path.resolve('node_modules/@gltf-transform/cli/bin/cli.js');
execFileSync(
  process.execPath,
  [cli, 'optimize', input, output, '--compress', 'meshopt', '--texture-compress', 'webp', '--simplify', 'false', '--instance', 'false'],
  { stdio: 'inherit' },
);
const { size } = await fs.stat(output);
console.log(`voyager.glb ${(size / 1024).toFixed(0)} KB`);
