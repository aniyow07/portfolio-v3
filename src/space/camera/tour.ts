// The camera's route through the tour.
//
// `poseAt(t)` gives the camera for a tour position `t`: whole numbers are the
// stops themselves, and the fractions between them are the flight from one
// stop to the next. Flights follow an arc that rises above the plane of the
// planets, which keeps the camera clear of the Sun and shows the whole system
// on the way.

import { Vector3 } from 'three';
import type { Stop } from '../../content/tour';
import { PLANET_IDS, type PlanetId } from '../astronomy/elements';
import type { BodyId } from '../astronomy/bodies';
import type { SolarSystem } from '../bodies/system';
import { framePose, type Layout, type Pose } from './framing';

const smoother = (x: number) => x * x * x * (x * (x * 6 - 15) + 10);
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));

/**
 * How much a planet's size shows at its own stop. 0 would frame every planet the same,
 * 1 would keep true proportions (Mercury a dot beside Jupiter). In between, the
 * small planets look clearly smaller without vanishing.
 */
const SIZE_SHOWS = 0.45;

/** The radius a stop is framed for. Planets are framed against Jupiter, the biggest. */
function framingRadius(system: SolarSystem, body: BodyId): number {
  const radius = system.radiusOf(body);
  if (!PLANET_IDS.includes(body as PlanetId)) return radius;
  const largest = system.radiusOf('jupiter');
  return largest * (radius / largest) ** (1 - SIZE_SHOWS);
}

export interface TourPath {
  /** Recomputes every stop's camera. Call when the date or the screen shape changes. */
  refresh(layout: Layout): void;
  poseAt(t: number, out: Pose): Pose;
}

export function createTourPath(system: SolarSystem, stops: Stop[]): TourPath {
  const poses: Pose[] = stops.map(() => ({ position: new Vector3(), target: new Vector3(), fov: 38 }));
  const centre = new Vector3();
  const control = new Vector3();

  return {
    refresh(layout) {
      stops.forEach((stop, i) => {
        system.positionOf(stop.body, centre);
        framePose(centre, framingRadius(system, stop.body), stop.shot, stop.side, layout, poses[i]);
      });
    },
    poseAt(t, out) {
      const last = stops.length - 1;
      const clamped = Math.min(last, Math.max(0, t));
      const i = Math.min(last - 1, Math.floor(clamped));
      const a = poses[i];
      const b = poses[i + 1];
      const f = clamped - i;
      const e = smoother(f);

      // Quadratic curve through a control point lifted above the midpoint.
      const span = a.position.distanceTo(b.position);
      control.addVectors(a.position, b.position).multiplyScalar(0.5);
      control.y += span * 0.3;
      const k = 1 - e;
      out.position
        .copy(a.position)
        .multiplyScalar(k * k)
        .addScaledVector(control, 2 * k * e)
        .addScaledVector(b.position, e * e);

      // Never fly into the Sun: a flight that passes close (Venus to Mercury does)
      // is pushed out to a safe distance from its centre.
      const clearance = system.radiusOf('sun') * 2.2;
      if (out.position.length() < clearance) out.position.setLength(clearance);

      // Turn towards the next stop a little before arriving.
      out.target.lerpVectors(a.target, b.target, smoother(clamp01(f * 1.2)));
      out.fov = a.fov + (b.fov - a.fov) * e;
      return out;
    },
  };
}
