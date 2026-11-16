// Direction from Earth to the Moon, good to about a degree.
//
// Uses the mean lunar elements and the three largest correction terms from
// Meeus, "Astronomical Algorithms", chapter 47. That is enough for the Moon's
// phase on screen to match the real one.

import type { Vec3 } from './frames';

const RAD = Math.PI / 180;
const J2000_MS = Date.UTC(2000, 0, 1, 12);
const MS_PER_DAY = 86_400_000;

/** Unit vector from Earth to the Moon in the ecliptic frame. */
export function moonDirection(date: Date): Vec3 {
  const ms = Number.isFinite(date.getTime()) ? date.getTime() : J2000_MS;
  const d = (ms - J2000_MS) / MS_PER_DAY;
  const meanLongitude = 218.316 + 13.176396 * d;
  const meanAnomaly = (134.963 + 13.064993 * d) * RAD;
  const latitudeArgument = (93.272 + 13.22935 * d) * RAD;
  const elongation = (297.85 + 12.190749 * d) * RAD;

  const lon =
    (meanLongitude +
      6.289 * Math.sin(meanAnomaly) +
      1.274 * Math.sin(2 * elongation - meanAnomaly) +
      0.658 * Math.sin(2 * elongation)) *
    RAD;
  const lat = 5.128 * Math.sin(latitudeArgument) * RAD;
  return [Math.cos(lat) * Math.cos(lon), Math.cos(lat) * Math.sin(lon), Math.sin(lat)];
}
