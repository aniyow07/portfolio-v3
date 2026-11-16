// Saturn's rings as a flat disc of blocks, one block thick.
//
// The ring map says how dense and what colour the rings are from the inner
// edge to the outer edge. Thin parts are left empty, which is how the dark
// gap between the main rings (the Cassini Division) shows up.

import { Group } from 'three';
import { SATURN_RINGS } from '../astronomy/bodies';
import { loadPixels } from '../pixels';
import { Blocks } from '../voxels';
import type { Planet } from './planet';

/** Blocks from Saturn's centre to the outer edge of the rings. */
const RADIAL_BLOCKS = 62;

export function addSaturnRings(saturn: Planet): void {
  const outer = saturn.radius * SATURN_RINGS.outer;
  const inner = saturn.radius * SATURN_RINGS.inner;
  const size = outer / RADIAL_BLOCKS;
  const rings = new Group();
  rings.scale.setScalar(size);
  saturn.tilt.add(rings);

  loadPixels('saturn-rings', 256, 4).then((map) => {
    const blocks = new Blocks();
    for (let i = -RADIAL_BLOCKS; i < RADIAL_BLOCKS; i++) {
      for (let k = -RADIAL_BLOCKS; k < RADIAL_BLOCKS; k++) {
        const x = i + 0.5;
        const z = k + 0.5;
        const r = Math.hypot(x, z) * size;
        if (r < inner || r > outer) continue;
        const [red, green, blue, density] = map.at((r - inner) / (outer - inner), 0.5);
        if (density < 0.28) continue;
        const shade = 0.75 + 0.35 * density;
        blocks.add(x, 0, z, [red * shade, green * shade, blue * shade], [1, 0.45, 1]);
      }
    }
    rings.add(blocks.build());
  });
}
