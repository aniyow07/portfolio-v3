// One place that decides how much detail a device gets.

export interface Quality {
  /** Upper limit for the canvas pixel ratio. */
  maxPixelRatio: number;
  /** Which map size to load for bodies the tour stops at. */
  maps: '2k' | '4k';
  /** Segments around a planet's sphere. */
  sphereSegments: number;
  /** Small bodies drawn in each belt. */
  beltPoints: number;
  /** Tumbling rocks near the camera at the Kuiper belt stop. */
  rocks: number;
  /** Anisotropic filtering for planet maps. */
  anisotropy: number;
}

export function pickQuality(): Quality {
  const narrow = Math.min(window.innerWidth, window.innerHeight) < 700;
  const coarse = window.matchMedia('(pointer: coarse)').matches;
  const lowMemory = ((navigator as { deviceMemory?: number }).deviceMemory ?? 8) <= 4;
  if (narrow || coarse || lowMemory) {
    return { maxPixelRatio: 1.75, maps: '2k', sphereSegments: 64, beltPoints: 2500, rocks: 60, anisotropy: 2 };
  }
  return { maxPixelRatio: 2, maps: '4k', sphereSegments: 128, beltPoints: 7000, rocks: 140, anisotropy: 8 };
}
