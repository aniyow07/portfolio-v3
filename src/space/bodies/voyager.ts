// Voyager 1, built from blocks.
//
// Coloured like a patched-together wooden ship. The layout follows the real probe: the big white dish, the ten-sided bus
// under it with the golden record on its side, the three power units (RTGs)
// on one boom, the science instruments on the opposite boom, the very long
// magnetometer boom, and two whip antennas.
//
// Coordinates below are in blocks. The dish opens along +Y.

import { Group, Quaternion, Vector3 } from 'three';
import { Blocks, hex } from '../voxels';

/**
 * Longest dimension of the probe in scene units. Kept well under Jupiter (about 6 across)
 * so the planets don't look small beside it. Its own stops frame it by size, so they don't change.
 */
export const VOYAGER_SIZE = 1.6;
const DISH_AXIS = new Vector3(0, 1, 0);
/** Turn around the dish axis, in radians. Chosen so the long boom sweeps up and away in the opening shot. */
const ROLL = -0.9;

const WHITE = hex('#fff3dc');
const SHADE = hex('#e8d9bb');
const DARK = hex('#6b4428');
const STEEL = hex('#b39a7c');
const GOLD = hex('#e2a93b');
const BRIGHT_GOLD = hex('#ffd45e');
const BLACK = hex('#15161b');

/** Small cubes along a straight line, which is how the thin booms and antennas are drawn. */
function rod(blocks: Blocks, from: [number, number, number], to: [number, number, number], size: number, colours: [number, number, number][]) {
  const length = Math.hypot(to[0] - from[0], to[1] - from[1], to[2] - from[2]);
  const steps = Math.ceil(length / size);
  for (let s = 0; s <= steps; s++) {
    const t = s / steps;
    blocks.add(from[0] + (to[0] - from[0]) * t, from[1] + (to[1] - from[1]) * t, from[2] + (to[2] - from[2]) * t, colours[s % colours.length], size);
  }
}

function probeBlocks(): Blocks {
  const blocks = new Blocks();

  // Dish: a shallow bowl, 13 blocks across.
  for (let x = -6; x <= 6; x++) {
    for (let z = -6; z <= 6; z++) {
      const r = Math.hypot(x, z);
      if (r > 6.4) continue;
      const height = Math.round(r * r * 0.055);
      blocks.add(x, 3 + height, z, Math.round(r) % 2 === 0 ? WHITE : SHADE);
    }
  }
  // Feed horn above the middle of the dish, held by three struts.
  for (const angle of [0.5, 2.6, 4.7]) rod(blocks, [Math.cos(angle) * 4.2, 4.2, Math.sin(angle) * 4.2], [0, 7.2, 0], 0.28, [STEEL]);
  blocks.add(0, 7.5, 0, DARK, [1.1, 0.9, 1.1]);
  blocks.add(0, 8.3, 0, STEEL, 0.5);

  // Bus: a dark ring of equipment bays with gold blankets.
  for (let x = -2; x <= 2; x++) {
    for (let z = -2; z <= 2; z++) {
      for (let y = 1; y <= 2; y++) {
        const edge = Math.max(Math.abs(x), Math.abs(z)) === 2;
        if (edge && Math.abs(x) === 2 && Math.abs(z) === 2) continue;
        blocks.add(x, y, z, edge && (x + z + y) % 2 === 0 ? GOLD : DARK);
      }
    }
  }
  // Fuel tank and the frame under the bus.
  blocks.add(0, 0, 0, STEEL, [2.2, 1, 2.2]);
  blocks.add(0, -0.9, 0, DARK, [1.2, 0.8, 1.2]);

  // The golden record, mounted on the side of the bus.
  blocks.add(0, 1.5, 2.75, BRIGHT_GOLD, [2.2, 2.2, 0.35]);
  blocks.add(0, 1.5, 2.95, GOLD, [0.7, 0.7, 0.2]);

  // Power: three RTGs in a row on their own boom.
  rod(blocks, [-2.5, 1.2, 0], [-5.2, 0.6, 0], 0.32, [STEEL]);
  for (const x of [-6, -7.5, -9]) {
    blocks.add(x, 0.4, 0, DARK, [1.3, 1.1, 1.1]);
    blocks.add(x, 0.4, 0, STEEL, [0.25, 1.7, 1.7]);
  }

  // Science boom on the opposite side, ending in the camera platform.
  rod(blocks, [2.5, 1.4, 0], [8, 2.2, 0], 0.34, [STEEL, DARK]);
  blocks.add(8.6, 2.4, 0, WHITE, [1.5, 1.3, 1.5]);
  blocks.add(8.6, 3.4, 0.2, BLACK, [0.8, 0.9, 0.8]);
  blocks.add(9.4, 2.2, -0.6, BLACK, [0.7, 0.7, 1.3]);
  blocks.add(5.4, 2.6, 0, GOLD, [0.9, 0.9, 0.9]);

  // The magnetometer boom: by far the longest part of the probe.
  rod(blocks, [0, 1, -2.4], [0, 6.5, -19], 0.36, [GOLD, STEEL, STEEL]);
  blocks.add(0, 6.6, -19.3, WHITE, 0.8);
  blocks.add(0, 4.1, -11.6, WHITE, 0.7);

  // Two whip antennas in a V.
  rod(blocks, [0.8, 0.4, 1.6], [7.5, -4.6, 7], 0.2, [BRIGHT_GOLD]);
  rod(blocks, [-0.8, 0.4, 1.6], [-7.5, -4.6, 7], 0.2, [BRIGHT_GOLD]);

  return blocks;
}

export interface Voyager {
  /** Moves to the probe's place in the scene. */
  anchor: Group;
  /** Radius of a sphere that contains the whole probe, for camera framing. */
  radius: number;
  /** Turns the dish towards a point (the Sun, where Earth is). */
  pointDishAt(target: Vector3): void;
}

export function createVoyager(): Voyager {
  const model = probeBlocks().build();
  // The model above spans about 22 blocks; centre it roughly on the bus and dish.
  const scale = VOYAGER_SIZE / 22;
  model.scale.setScalar(scale);
  model.position.set(0, -3 * scale, 6 * scale);

  // `aim` is rotated so the dish looks at a target; `model` keeps its own axes inside it.
  const aim = new Group();
  aim.add(model);
  const anchor = new Group();
  anchor.add(aim);

  return {
    anchor,
    radius: VOYAGER_SIZE * 0.5,
    pointDishAt(target) {
      const toTarget = target.clone().sub(anchor.position).normalize();
      aim.quaternion.setFromUnitVectors(DISH_AXIS, toTarget).multiply(new Quaternion().setFromAxisAngle(DISH_AXIS, ROLL));
    },
  };
}
