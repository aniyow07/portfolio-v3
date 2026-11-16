// One place that decides how much detail a device gets.

export interface Quality {
  /** Upper limit for the canvas pixel ratio. */
  maxPixelRatio: number;
  /** Multiplies the number of blocks across every planet. Below 1 gives chunkier, cheaper planets. */
  blockScale: number;
  /** Small bodies drawn in each belt. */
  beltPoints: number;
  /** Tumbling rocks near the camera at the Kuiper belt stop. */
  rocks: number;
}

export function pickQuality(): Quality {
  const narrow = Math.min(window.innerWidth, window.innerHeight) < 700;
  const coarse = window.matchMedia('(pointer: coarse)').matches;
  const lowMemory = ((navigator as { deviceMemory?: number }).deviceMemory ?? 8) <= 4;
  if (narrow || coarse || lowMemory) {
    return { maxPixelRatio: 1.75, blockScale: 0.72, beltPoints: 1500, rocks: 50 };
  }
  return { maxPixelRatio: 2, blockScale: 1, beltPoints: 4000, rocks: 120 };
}
