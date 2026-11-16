// One planet or moon, built from blocks.
//
// The body is a hollow ball of cubes. Each cube looks up its colour on the
// real surface map at its own latitude and longitude, so the blocky Earth
// still has its continents and the blocky Jupiter its bands.
//
// Object layout:
//   anchor   moves to the body's position in the scene
//   └ tilt   stands the body up along its real north pole
//     ├ spin    holds the surface blocks; turns around the body's own axis
//     ├ clouds  (Earth) a second, slower layer of white blocks
//     └ ...     anything else in the equatorial plane, such as Saturn's rings

import { Group } from 'three';
import { BODIES } from '../astronomy/bodies';
import type { PlanetId } from '../astronomy/elements';
import { radiusToScene } from '../astronomy/scale';
import { poleQuaternion } from '../coords';
import { loadPixels, type Pixels } from '../pixels';
import type { Quality } from '../quality';
import { Blocks } from '../voxels';
import { LOOKS, type Look } from './looks';

/** Seconds of real time for one spin of the fastest and slowest bodies on screen. */
const FASTEST_SPIN = 70;
const SLOWEST_SPIN = 600;

export interface Planet {
  id: PlanetId | 'moon';
  anchor: Group;
  tilt: Group;
  spin: Group;
  /** Radius in scene units. */
  radius: number;
  /** Edge length of one block in scene units. */
  blockSize: number;
  /** Advances the spin. `seconds` is real time since the last frame. */
  update(seconds: number): void;
}

/** Map coordinates for a direction from the body's centre. Longitude 0 faces +X and east runs towards -Z. */
function mapCoords(x: number, y: number, z: number, length: number): [number, number] {
  return [0.5 + Math.atan2(-z, x) / (2 * Math.PI), 0.5 - Math.asin(y / length) / Math.PI];
}

const luminance = (c: readonly number[]) => 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];

function saturate(c: readonly number[], amount: number): [number, number, number] {
  const grey = luminance(c);
  const fix = (v: number) => Math.min(1, Math.max(0, grey + (v - grey) * amount));
  return [fix(c[0]), fix(c[1]), fix(c[2])];
}

/** A cheap repeatable random number for a block position, so blocks get a slight, stable shade variation. */
function jitter(x: number, y: number, z: number): number {
  const n = Math.sin(x * 12.9898 + y * 78.233 + z * 37.719) * 43758.5453;
  return n - Math.floor(n);
}

/** Fills a ball of blocks. `n` is the number of blocks across. */
function surfaceBlocks(n: number, look: Look, colours: Pixels, water: Pixels | null): Blocks {
  const blocks = new Blocks();
  const r = n / 2;
  const reach = Math.ceil(r) + 1;
  for (let i = -reach; i <= reach; i++) {
    for (let j = -reach; j <= reach; j++) {
      for (let k = -reach; k <= reach; k++) {
        const x = i + 0.5;
        const y = j + 0.5;
        const z = k + 0.5;
        const d = Math.hypot(x, y, z);
        if (d > r + 1 || d < r - 2.2) continue;
        const [u, v] = mapCoords(x, y, z, d);
        const colour = colours.at(u, v);
        let raised = 0;
        if (look.relief === 'bright') raised = luminance(colour) > 0.42 ? 1 : 0;
        if (look.relief === 'land') raised = water!.at(u, v)[0] < 0.5 ? 1 : 0;
        const top = r + raised - 1;
        // Keep a shell two blocks thick so no gaps show between the steps.
        if (d > top + 1 || d <= top - 1.2) continue;
        const shade = 0.93 + 0.14 * jitter(i, j, k);
        const [red, green, blue] = saturate(colour, look.saturation);
        blocks.add(x, y, z, [red * shade, green * shade, blue * shade]);
      }
    }
  }
  return blocks;
}

function cloudBlocks(n: number, clouds: Pixels): Blocks {
  const blocks = new Blocks();
  const r = n / 2 + 1.6;
  const reach = Math.ceil(r) + 1;
  for (let i = -reach; i <= reach; i++) {
    for (let j = -reach; j <= reach; j++) {
      for (let k = -reach; k <= reach; k++) {
        const x = i + 0.5;
        const y = j + 0.5;
        const z = k + 0.5;
        const d = Math.hypot(x, y, z);
        if (d > r + 0.5 || d <= r - 0.5) continue;
        const [u, v] = mapCoords(x, y, z, d);
        if (clouds.at(u, v)[0] < 0.5) continue;
        blocks.add(x, y, z, [1, 1, 1], [1, 1, 1]);
      }
    }
  }
  return blocks;
}

export function createPlanet(id: PlanetId | 'moon', quality: Quality, options: { spins?: boolean } = {}): Planet {
  const facts = BODIES[id];
  const look = LOOKS[id];
  const radius = radiusToScene(facts.radiusKm);
  const n = Math.max(14, Math.round(look.blocks * quality.blockScale));
  const blockSize = (2 * radius) / n;

  const anchor = new Group();
  const tilt = new Group();
  tilt.quaternion.copy(poleQuaternion(facts.pole));
  anchor.add(tilt);
  const spin = new Group();
  spin.scale.setScalar(blockSize);
  tilt.add(spin);
  const cloudLayer = new Group();
  cloudLayer.scale.setScalar(blockSize);
  tilt.add(cloudLayer);

  // The blocks are added when the map has loaded. Until then the body is simply not there yet.
  Promise.all([loadPixels(look.map), look.relief === 'land' ? loadPixels('earth-water') : null, look.clouds ? loadPixels('earth-clouds') : null]).then(
    ([colours, water, clouds]) => {
      spin.add(surfaceBlocks(n, look, colours, water).build());
      if (clouds) cloudLayer.add(cloudBlocks(n, clouds).build());
    },
  );

  const spinSeconds = Math.min(SLOWEST_SPIN, Math.max(FASTEST_SPIN, Math.abs(facts.rotationHours) * 7));
  const spinRate = options.spins === false ? 0 : (Math.sign(facts.rotationHours) * 2 * Math.PI) / spinSeconds;

  return {
    id,
    anchor,
    tilt,
    spin,
    radius,
    blockSize,
    update(seconds) {
      spin.rotation.y += spinRate * seconds;
      cloudLayer.rotation.y += spinRate * seconds * 1.25;
    },
  };
}
