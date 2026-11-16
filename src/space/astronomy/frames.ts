// Coordinate frames used by the scene, as plain number triples.
//
//   equatorial  right ascension and declination, what star catalogues use
//   ecliptic    X to the vernal equinox, Z to the north ecliptic pole (J2000).
//               Planet positions are computed in this frame.
//   scene       three.js axes: the ecliptic plane is the XZ plane and +Y is
//               north, so orbits lie flat and "up" is up.

export type Vec3 = [number, number, number];

const RAD = Math.PI / 180;
/** Tilt of Earth's equator against the ecliptic at J2000. */
const OBLIQUITY = 23.4392911 * RAD;

/** Direction of a point on the sky, as a unit vector in the ecliptic frame. */
export function equatorialToEcliptic(raDeg: number, decDeg: number): Vec3 {
  const ra = raDeg * RAD;
  const dec = decDeg * RAD;
  const x = Math.cos(dec) * Math.cos(ra);
  const y = Math.cos(dec) * Math.sin(ra);
  const z = Math.sin(dec);
  return [x, y * Math.cos(OBLIQUITY) + z * Math.sin(OBLIQUITY), -y * Math.sin(OBLIQUITY) + z * Math.cos(OBLIQUITY)];
}

/** Swaps ecliptic axes into three.js axes. Does not change lengths. */
export function eclipticToScene(v: Readonly<Vec3>): Vec3 {
  return [v[0], v[2], -v[1]];
}

/** Ecliptic longitude (0..360) and latitude in degrees of an ecliptic vector. */
export function lonLat(v: Readonly<Vec3>): { lon: number; lat: number } {
  const lon = (Math.atan2(v[1], v[0]) / RAD + 360) % 360;
  const lat = Math.asin(v[2] / Math.hypot(v[0], v[1], v[2])) / RAD;
  return { lon, lat };
}
