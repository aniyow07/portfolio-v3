// Physical facts about each body in the scene.
//
// Radii, rotation periods and flattening are from NASA's planetary fact
// sheets. Pole directions are the IAU's right ascension and declination of
// each north pole (J2000), which is what tilts the planets, and Saturn's
// rings, the way they really are tilted today.

import type { PlanetId } from './elements';

export type BodyId = PlanetId | 'sun' | 'moon' | 'voyager1' | 'kuiper';

export interface BodyFacts {
  name: string;
  /** Mean radius in kilometres. */
  radiusKm: number;
  /** Sidereal rotation period in hours. Negative means it spins backwards. */
  rotationHours: number;
  /** How much shorter the polar radius is than the equatorial one, 0..1. */
  flattening: number;
  /** North pole direction: [right ascension, declination] in degrees. */
  pole: [number, number];
  /** A colour taken from the body, used as the page accent while the camera is there. */
  accent: string;
}

export const BODIES: Record<PlanetId | 'sun' | 'moon', BodyFacts> = {
  sun: { name: 'Sun', radiusKm: 695_700, rotationHours: 609.12, flattening: 0, pole: [286.13, 63.87], accent: '#ffd9a0' },
  mercury: { name: 'Mercury', radiusKm: 2439.7, rotationHours: 1407.6, flattening: 0, pole: [281.01, 61.41], accent: '#b9aea3' },
  venus: { name: 'Venus', radiusKm: 6051.8, rotationHours: -5832.5, flattening: 0, pole: [272.76, 67.16], accent: '#ecd3a0' },
  earth: { name: 'Earth', radiusKm: 6371, rotationHours: 23.934, flattening: 0.00335, pole: [0, 90], accent: '#7fb2ff' },
  moon: { name: 'Moon', radiusKm: 1737.4, rotationHours: 655.72, flattening: 0, pole: [269.99, 66.54], accent: '#cfcfd4' },
  mars: { name: 'Mars', radiusKm: 3389.5, rotationHours: 24.623, flattening: 0.00589, pole: [317.68, 52.89], accent: '#ec8a5c' },
  jupiter: { name: 'Jupiter', radiusKm: 69_911, rotationHours: 9.925, flattening: 0.06487, pole: [268.06, 64.5], accent: '#e8bf92' },
  saturn: { name: 'Saturn', radiusKm: 58_232, rotationHours: 10.656, flattening: 0.09796, pole: [40.59, 83.54], accent: '#f0dcae' },
  uranus: { name: 'Uranus', radiusKm: 25_362, rotationHours: -17.24, flattening: 0.02293, pole: [257.31, -15.18], accent: '#a9e6ea' },
  neptune: { name: 'Neptune', radiusKm: 24_622, rotationHours: 16.11, flattening: 0.01708, pole: [299.36, 43.46], accent: '#7ea6ff' },
};

/** Saturn's main rings, as multiples of Saturn's equatorial radius (C ring inner edge to A ring outer edge). */
export const SATURN_RINGS = { inner: 1.239, outer: 2.27 } as const;

/** Display name for any body the tour can visit. */
export function bodyName(id: BodyId): string {
  if (id === 'voyager1') return 'Voyager 1';
  if (id === 'kuiper') return 'Kuiper belt';
  return BODIES[id].name;
}

/** Accent colour for any body the tour can visit. */
export function bodyAccent(id: BodyId): string {
  if (id === 'voyager1') return '#ffd45e';
  if (id === 'kuiper') return '#bfe3ff';
  return BODIES[id].accent;
}
