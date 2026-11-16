// How each body is built from blocks. These are the only per-body art
// choices; position, tilt and size come from src/space/astronomy/bodies.ts.

import type { PlanetId } from '../astronomy/elements';
import type { MapName } from '../pixels';

export interface Look {
  /** The map the blocks take their colours from. */
  map: MapName;
  /** Blocks across the body's diameter. More blocks means finer detail. */
  blocks: number;
  /**
   * Terrain: which blocks stand one step higher than the rest.
   *   'none'    a smooth ball (gas giants)
   *   'bright'  lighter areas are higher (highlands on the Moon, Mars, Mercury)
   *   'land'    land stands above the sea (Earth, read from the water map)
   */
  relief: 'none' | 'bright' | 'land';
  /** Adds a layer of white cloud blocks floating above the surface (Earth). */
  clouds?: boolean;
  /** Makes colours stronger (above 1) or weaker (below 1). */
  saturation: number;
}

export const LOOKS: Record<PlanetId | 'moon', Look> = {
  mercury: { map: 'mercury', blocks: 30, relief: 'bright', saturation: 1.1 },
  venus: { map: 'venus', blocks: 34, relief: 'none', saturation: 1.25 },
  earth: { map: 'earth-day', blocks: 40, relief: 'land', clouds: true, saturation: 1.3 },
  moon: { map: 'moon', blocks: 26, relief: 'bright', saturation: 1 },
  mars: { map: 'mars', blocks: 32, relief: 'bright', saturation: 1.2 },
  jupiter: { map: 'jupiter', blocks: 56, relief: 'none', saturation: 1.25 },
  saturn: { map: 'saturn', blocks: 50, relief: 'none', saturation: 1.3 },
  uranus: { map: 'uranus', blocks: 42, relief: 'none', saturation: 1.2 },
  neptune: { map: 'neptune', blocks: 42, relief: 'none', saturation: 1.25 },
};
