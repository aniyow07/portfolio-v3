// Play mode: the visitor flies Voyager through the solar system.
//
// The ship moves where it is steered, a chase camera follows behind it, and
// the module reports which tour stop's body is close enough to open.
// Voyager's dish keeps pointing home the whole time, as the real one does.

import { Vector3 } from 'three';
import type { Stop } from '../../content/tour';
import type { BodyId } from '../astronomy/bodies';
import type { SolarSystem } from '../bodies/system';
import { VOYAGER_SIZE } from '../bodies/voyager';
import type { Pose } from './framing';

export interface FlightInput {
  /** 1 is full ahead, -1 is reverse. */
  thrust: number;
  /** 1 turns right, -1 turns left. */
  turn: number;
  /** 1 noses up, -1 noses down. */
  climb: number;
  boost: boolean;
}

export interface Flight {
  /** Puts the ship just in front of the camera and takes over. */
  start(from: Pose, tour: number): void;
  steer(input: FlightInput): void;
  /** Turns the ship by a mouse movement, in pixels. */
  look(dx: number, dy: number): void;
  /** Moves the ship and writes the chase camera into `out`. */
  update(seconds: number, out: Pose): void;
  /** The stop body within reach of the ship, if any. */
  near: BodyId | null;
  /** Current speed in scene units per second. */
  speed: number;
}

const CRUISE = 20;
const BOOST = 58;
const REVERSE = 8;
const TURN_RATE = 1.5;
const CLIMB_RATE = 1.1;
const MAX_PITCH = 1.25;
/** Radians turned per pixel of mouse movement. */
const MOUSE = 0.0024;
/** The ship cannot leave this distance from the Sun (Voyager's real place is at about 184). */
const EDGE = 240;

export function createFlight(system: SolarSystem, stops: Stop[]): Flight {
  const ship = new Vector3();
  const forward = new Vector3(0, 0, -1);
  const offset = new Vector3();
  const body = new Vector3();
  let yaw = 0;
  let pitch = 0;
  let input: FlightInput = { thrust: 0, turn: 0, climb: 0, boost: false };
  // Bodies worth flying to: the ones that hold a project.
  const destinations = [...new Set(stops.filter((s) => s.panel === 'project').map((s) => s.body))];

  const flight: Flight = {
    near: null,
    speed: 0,
    start(from) {
      forward.subVectors(from.target, from.position).normalize();
      yaw = Math.atan2(-forward.x, -forward.z);
      pitch = Math.asin(Math.max(-1, Math.min(1, forward.y)));
      ship.copy(from.position).addScaledVector(forward, 7);
      flight.speed = 0;
    },
    steer(next) {
      input = next;
    },
    look(dx, dy) {
      yaw -= dx * MOUSE;
      pitch = Math.max(-MAX_PITCH, Math.min(MAX_PITCH, pitch - dy * MOUSE));
    },
    update(seconds, out) {
      yaw -= input.turn * TURN_RATE * seconds;
      pitch = Math.max(-MAX_PITCH, Math.min(MAX_PITCH, pitch + input.climb * CLIMB_RATE * seconds));
      forward.set(-Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), -Math.cos(yaw) * Math.cos(pitch));

      const wanted = input.thrust > 0 ? (input.boost ? BOOST : CRUISE) * input.thrust : input.thrust * REVERSE;
      flight.speed += (wanted - flight.speed) * (1 - Math.exp(-seconds * 2.2));
      ship.addScaledVector(forward, flight.speed * seconds);
      if (ship.length() > EDGE) ship.setLength(EDGE);

      // Stay out of the planets, and find the nearest one that can be opened.
      flight.near = null;
      let best = Infinity;
      for (const id of [...destinations, 'sun' as BodyId]) {
        system.positionOf(id, body);
        const radius = system.radiusOf(id);
        offset.subVectors(ship, body);
        const distance = offset.length();
        if (distance < radius * 1.35) ship.copy(body).addScaledVector(offset.normalize(), radius * 1.35);
        if (id !== 'sun' && distance < radius * 3 + 4 && distance < best) {
          best = distance;
          flight.near = id;
        }
      }

      system.voyager.anchor.position.copy(ship);
      system.voyager.pointDishAt(system.sun.group.position);

      // Chase camera: behind and a little above the ship, eased so turns feel smooth.
      // Offsets are in ship lengths, so the ship fills the same share of the view at any size.
      offset.copy(ship).addScaledVector(forward, -2.2 * VOYAGER_SIZE);
      offset.y += 0.6 * VOYAGER_SIZE;
      const ease = 1 - Math.exp(-seconds * 6);
      out.position.lerp(offset, ease);
      offset.copy(ship).addScaledVector(forward, VOYAGER_SIZE);
      out.target.lerp(offset, ease);
    },
  };
  return flight;
}
