// Bridges the pure astronomy code (number triples, AU) and three.js (vectors,
// scene units). Everything that places an object in the scene goes through here.

import { Quaternion, Vector3 } from 'three';
import { eclipticToScene, equatorialToEcliptic, type Vec3 } from './astronomy/frames';
import { auToScene } from './astronomy/scale';

/** A heliocentric position in AU (ecliptic frame) to its place in the scene. */
export function toScene(positionAu: Readonly<Vec3>, out = new Vector3()): Vector3 {
  const [x, y, z] = eclipticToScene(positionAu);
  const au = Math.hypot(x, y, z);
  if (au === 0) return out.set(0, 0, 0);
  return out.set(x, y, z).multiplyScalar(auToScene(au) / au);
}

/** A direction in the ecliptic frame to a unit vector in the scene. */
export function directionToScene(direction: Readonly<Vec3>, out = new Vector3()): Vector3 {
  const [x, y, z] = eclipticToScene(direction);
  return out.set(x, y, z).normalize();
}

/** A point on the sky (right ascension and declination, degrees) to a unit vector in the scene. */
export function skyToScene(raDeg: number, decDeg: number, out = new Vector3()): Vector3 {
  return directionToScene(equatorialToEcliptic(raDeg, decDeg), out);
}

const UP = new Vector3(0, 1, 0);

/** The rotation that stands a body up along its real north pole. */
export function poleQuaternion(pole: readonly [number, number]): Quaternion {
  return new Quaternion().setFromUnitVectors(UP, skyToScene(pole[0], pole[1]));
}
