// The two belts of small bodies: the asteroid belt between Mars and Jupiter,
// and the Kuiper belt beyond Neptune. Each is a ring of small tumbling-looking
// blocks that slowly turns around the Sun.

import { Group } from 'three';
import { auToScene } from '../astronomy/scale';
import type { Quality } from '../quality';
import { Blocks, hex } from '../voxels';

interface Belt {
  /** Inner and outer edge in AU. */
  from: number;
  to: number;
  /** Share of the quality's block budget. */
  share: number;
  /** How far blocks stray above and below the plane, in scene units. */
  thickness: number;
  /** Largest block edge in scene units. */
  size: number;
  colours: string[];
}

const MAIN: Belt = { from: 2.15, to: 3.3, share: 0.35, thickness: 0.7, size: 0.16, colours: ['#8d8478', '#6f675d', '#a39a8c'] };
const KUIPER: Belt = { from: 34, to: 50, share: 0.65, thickness: 3.2, size: 0.34, colours: ['#9fb6c9', '#c9dbe8', '#7d8fa3', '#e6eef5'] };

/** A small repeatable random generator, so the belts look the same on every visit. */
function seeded(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function beltBlocks(belt: Belt, count: number, random: () => number): Blocks {
  const blocks = new Blocks();
  const colours = belt.colours.map(hex);
  for (let i = 0; i < count; i++) {
    const angle = random() * Math.PI * 2;
    const r = auToScene(belt.from + (belt.to - belt.from) * random());
    const y = (random() - 0.5) * 2 * belt.thickness * random();
    const size = belt.size * (0.35 + 0.65 * random());
    blocks.add(Math.cos(angle) * r, y, Math.sin(angle) * r, colours[Math.floor(random() * colours.length)], [size, size * (0.6 + 0.6 * random()), size]);
  }
  return blocks;
}

export interface Belts {
  group: Group;
  update(seconds: number): void;
}

export function createBelts(quality: Quality): Belts {
  const random = seeded(1977);
  const main = beltBlocks(MAIN, Math.round(quality.beltBlocks * MAIN.share), random).build();
  const kuiper = beltBlocks(KUIPER, Math.round(quality.beltBlocks * KUIPER.share), random).build();
  const group = new Group();
  group.add(main, kuiper);
  return {
    group,
    update(seconds) {
      // Counter-clockwise seen from the north, like everything else in the solar system.
      main.rotation.y += seconds * 0.01;
      kuiper.rotation.y += seconds * 0.0015;
    },
  };
}
