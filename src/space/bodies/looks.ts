// How each body is shaded. These are the only per-body art choices; the
// geometry, tilt and size all come from src/space/astronomy/bodies.ts.

import type { PlanetId } from '../astronomy/elements';
import type { MapName } from '../textures';

export interface Atmosphere {
  color: string;
  strength: number;
  /** Higher values keep the glow tighter to the limb. */
  power: number;
  /** Shell radius as a multiple of the planet's radius. */
  scale: number;
}

export interface Look {
  map: MapName;
  /** How far light wraps past the terminator, 0..0.3. Thick atmospheres wrap more. */
  wrap: number;
  /** Limb darkening, 0..1. Gas giants darken strongly towards the edge. */
  limb: number;
  /** Dusty-rock shading, 0..1. Makes the disc evenly bright, like the full Moon. */
  regolith: number;
  /** Colour and strength of the haze on the sunlit edge of the disc. */
  rim: string;
  rimStrength: number;
  atmosphere?: Atmosphere;
  /** Whether the tour stops here. Stops get the sharper map on large screens. */
  detailed: boolean;
}

export const LOOKS: Record<PlanetId | 'moon', Look> = {
  mercury: { map: 'mercury', wrap: 0, limb: 0, regolith: 0.75, rim: '#000000', rimStrength: 0, detailed: true },
  venus: {
    map: 'venus', wrap: 0.22, limb: 0.3, regolith: 0, rim: '#fff0c8', rimStrength: 0.22, detailed: true,
    atmosphere: { color: '#ffe6b0', strength: 0.85, power: 2.4, scale: 1.045 },
  },
  earth: {
    map: 'earth-day', wrap: 0.08, limb: 0.1, regolith: 0, rim: '#7db4ff', rimStrength: 0.35, detailed: true,
    atmosphere: { color: '#6aa8ff', strength: 1.1, power: 2.6, scale: 1.035 },
  },
  moon: { map: 'moon', wrap: 0, limb: 0, regolith: 0.8, rim: '#000000', rimStrength: 0, detailed: true },
  mars: {
    map: 'mars', wrap: 0.04, limb: 0.05, regolith: 0.3, rim: '#ffb48a', rimStrength: 0.1, detailed: true,
    atmosphere: { color: '#ff9d70', strength: 0.3, power: 3.2, scale: 1.022 },
  },
  jupiter: {
    map: 'jupiter', wrap: 0.1, limb: 0.55, regolith: 0, rim: '#ffe6c8', rimStrength: 0.05, detailed: true,
    atmosphere: { color: '#ffdcb4', strength: 0.22, power: 3, scale: 1.014 },
  },
  saturn: {
    map: 'saturn', wrap: 0.1, limb: 0.5, regolith: 0, rim: '#fff0d0', rimStrength: 0.05, detailed: true,
    atmosphere: { color: '#fff0cf', strength: 0.2, power: 3, scale: 1.014 },
  },
  uranus: {
    map: 'uranus', wrap: 0.18, limb: 0.6, regolith: 0, rim: '#d8fbff', rimStrength: 0.08, detailed: true,
    atmosphere: { color: '#b8f4ff', strength: 0.42, power: 2.6, scale: 1.03 },
  },
  neptune: {
    map: 'neptune', wrap: 0.18, limb: 0.6, regolith: 0, rim: '#b0c8ff', rimStrength: 0.08, detailed: true,
    atmosphere: { color: '#86adff', strength: 0.5, power: 2.6, scale: 1.03 },
  },
};
