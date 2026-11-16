// Turns "look at this body from this side" into a camera position and aim.

import { Vector3 } from 'three';
import type { Shot } from '../../content/tour';

export interface Pose {
  position: Vector3;
  target: Vector3;
  /** Vertical field of view in degrees. */
  fov: number;
}

/** How the picture is laid out: wide screens put the body beside the text, tall ones put it above. */
export interface Layout {
  aspect: number;
  tall: boolean;
  fov: number;
}

export function layoutFor(width: number, height: number): Layout {
  const aspect = width / height;
  const tall = aspect < 0.95;
  return { aspect, tall, fov: tall ? 50 : 38 };
}

const NORTH = new Vector3(0, 1, 0);
const RAD = Math.PI / 180;

/**
 * @param centre where the body is
 * @param radius the body's radius
 * @param side which side of a wide screen the body should sit on
 */
export function framePose(centre: Vector3, radius: number, shot: Shot, side: 'left' | 'right', layout: Layout, out?: Pose): Pose {
  const pose = out ?? { position: new Vector3(), target: new Vector3(), fov: layout.fov };

  // Three perpendicular directions at the body: towards the Sun, "north" and sideways.
  const sunward = centre.lengthSq() > 1e-6 ? centre.clone().normalize().negate() : new Vector3(1, 0, 0);
  const north = NORTH.clone().addScaledVector(sunward, -NORTH.dot(sunward)).normalize();
  const sideways = new Vector3().crossVectors(north, sunward);

  const around = shot.around * RAD;
  const above = shot.above * RAD;
  const direction = sunward
    .clone()
    .multiplyScalar(Math.cos(around))
    .addScaledVector(sideways, Math.sin(around))
    .multiplyScalar(Math.cos(above))
    .addScaledVector(north, Math.sin(above));

  // Narrow screens see less to the sides, so step back until the body fits the width.
  const halfHeight = Math.tan((layout.fov * RAD) / 2);
  const halfWidth = halfHeight * layout.aspect;
  const distance = radius * shot.distance * (layout.tall ? Math.max(1, 0.34 / halfWidth) : 1);
  pose.position.copy(centre).addScaledVector(direction, distance);

  // Aim beside the body so it lands off-centre, leaving room for the text.
  const right = new Vector3().crossVectors(direction.clone().negate(), north).normalize();
  const up = new Vector3().crossVectors(right, direction.clone().negate()).normalize();
  const shiftX = layout.tall ? 0 : side === 'right' ? 0.42 : -0.42;
  const shiftY = layout.tall ? 0.46 : 0;
  pose.target
    .copy(centre)
    .addScaledVector(right, -shiftX * halfWidth * distance)
    .addScaledVector(up, -shiftY * halfHeight * distance);
  pose.fov = layout.fov;
  return pose;
}
