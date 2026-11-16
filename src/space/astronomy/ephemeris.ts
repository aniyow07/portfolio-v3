// Where each planet is on a given date.
//
// Follows the method on JPL's "Approximate Positions of the Planets" page:
// take the elements for the date, solve Kepler's equation for the position in
// the orbit's own plane, then rotate that into the ecliptic frame. Accurate to
// a small fraction of a degree between 1800 and 2050, which is far more than
// this page needs.

import { ELEMENTS, type PlanetId } from './elements';
import type { Vec3 } from './frames';

const RAD = Math.PI / 180;
const MS_PER_DAY = 86_400_000;
const J2000_MS = Date.UTC(2000, 0, 1, 12);
/** The elements are a fit for 1800-2050. Outside it the orbit's shape is held at the edge values. */
const MIN_CENTURIES = -2;
const MAX_CENTURIES = 0.5;

/** Julian centuries since J2000 (1 January 2000, 12:00). An invalid date counts as J2000. */
export function julianCenturies(date: Date): number {
  const ms = date.getTime();
  return Number.isFinite(ms) ? (ms - J2000_MS) / MS_PER_DAY / 36525 : 0;
}

interface OrbitAt {
  a: number;
  e: number;
  /** Mean anomaly, radians. */
  M: number;
  /** Rotation from the orbit's plane into the ecliptic frame. */
  toEcliptic(x: number, y: number): Vec3;
}

function orbitAt(id: PlanetId, date: Date): OrbitAt {
  const T = julianCenturies(date);
  // The slow drift of the orbit's shape is clamped to the fitted range, while
  // the planet's own motion along the orbit keeps running at its mean rate.
  const Tc = Math.min(MAX_CENTURIES, Math.max(MIN_CENTURIES, T));
  const el = ELEMENTS[id];
  const a = el.a[0] + el.a[1] * Tc;
  const e = el.e[0] + el.e[1] * Tc;
  const i = (el.i[0] + el.i[1] * Tc) * RAD;
  const peri = el.peri[0] + el.peri[1] * Tc;
  const node = el.node[0] + el.node[1] * Tc;
  const L = el.L[0] + el.L[1] * T;
  const w = (peri - node) * RAD;
  const O = node * RAD;
  const M = ((((L - peri) % 360) + 540) % 360) - 180;

  const cw = Math.cos(w);
  const sw = Math.sin(w);
  const cO = Math.cos(O);
  const sO = Math.sin(O);
  const ci = Math.cos(i);
  const si = Math.sin(i);
  return {
    a,
    e,
    M: M * RAD,
    toEcliptic: (x, y) => [
      (cw * cO - sw * sO * ci) * x + (-sw * cO - cw * sO * ci) * y,
      (cw * sO + sw * cO * ci) * x + (-sw * sO + cw * cO * ci) * y,
      sw * si * x + cw * si * y,
    ],
  };
}

/** Solves Kepler's equation M = E - e sin E for the eccentric anomaly E. */
function eccentricAnomaly(M: number, e: number): number {
  let E = M + e * Math.sin(M);
  for (let n = 0; n < 12; n++) {
    const dE = (M - (E - e * Math.sin(E))) / (1 - e * Math.cos(E));
    E += dE;
    if (Math.abs(dE) < 1e-9) break;
  }
  return E;
}

/** Position in the orbit's plane for an eccentric anomaly. The x axis points to perihelion. */
function inPlane(a: number, e: number, E: number): [number, number] {
  return [a * (Math.cos(E) - e), a * Math.sqrt(1 - e * e) * Math.sin(E)];
}

/** Heliocentric position in AU, ecliptic J2000 frame. */
export function planetPosition(id: PlanetId, date: Date): Vec3 {
  const o = orbitAt(id, date);
  const [x, y] = inPlane(o.a, o.e, eccentricAnomaly(o.M, o.e));
  return o.toEcliptic(x, y);
}

/**
 * The whole orbit as a closed loop of points, AU, ecliptic frame.
 * The first point is where the planet is on `date`, and the loop runs in the
 * direction of travel.
 */
export function orbitPath(id: PlanetId, date: Date, steps: number): Vec3[] {
  const o = orbitAt(id, date);
  const E0 = eccentricAnomaly(o.M, o.e);
  return Array.from({ length: steps }, (_, k) => {
    const [x, y] = inPlane(o.a, o.e, E0 + (k / steps) * 2 * Math.PI);
    return o.toEcliptic(x, y);
  });
}

/** Orbital period in days, from Kepler's third law. */
export function periodDays(id: PlanetId): number {
  return 365.256 * ELEMENTS[id].a[0] ** 1.5;
}
