// Where Voyager 1 is.
//
// The probe has been coasting in a nearly straight line since its Saturn
// flyby in 1980, so a direction and a distance that grows at a steady rate
// describe it well.
//
// Direction: right ascension 17h 14m, declination +12.1 degrees (in the
// constellation Ophiuchus), from NASA's Voyager mission status page.
// Distance: NASA announced that Voyager 1 is one light-day (173.14 AU) from
// Earth on 18 November 2026. Earth was then on the far side of the Sun from
// the probe, which puts it about 172.4 AU from the Sun on that date.
// Speed: about 16.9 km/s away from the Sun, which is 3.56 AU per year.

import { equatorialToEcliptic, type Vec3 } from './frames';

const DIRECTION = equatorialToEcliptic(258.5, 12.1);
const REFERENCE_MS = Date.UTC(2026, 10, 18);
const REFERENCE_AU = 172.4;
const AU_PER_YEAR = 3.56;
const MS_PER_YEAR = 365.25 * 86_400_000;
/** Launch: 5 September 1977. Before that the probe is treated as being at Earth's distance. */
const LAUNCH_MS = Date.UTC(1977, 8, 5);

/** Heliocentric distance in AU. */
export function voyager1Distance(date: Date): number {
  const ms = Number.isFinite(date.getTime()) ? date.getTime() : REFERENCE_MS;
  if (ms <= LAUNCH_MS) return 1;
  return Math.max(1, REFERENCE_AU + ((ms - REFERENCE_MS) / MS_PER_YEAR) * AU_PER_YEAR);
}

/** Heliocentric position in AU, ecliptic J2000 frame. */
export function voyager1Position(date: Date): Vec3 {
  const d = voyager1Distance(date);
  return [DIRECTION[0] * d, DIRECTION[1] * d, DIRECTION[2] * d];
}

/** Unit vector from the Sun towards the probe, ecliptic frame. */
export const VOYAGER1_DIRECTION: Readonly<Vec3> = DIRECTION;
