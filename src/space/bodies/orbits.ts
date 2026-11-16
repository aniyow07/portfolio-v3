// The planets' orbits, drawn as dashed lines like the paths on a game map.
//
// Each line is brightest just behind its planet and fades around the orbit,
// like a wake, which also shows which way the planet is travelling.

import { AdditiveBlending, BufferAttribute, BufferGeometry, Color, Group, LineLoop, ShaderMaterial } from 'three';
import { BODIES } from '../astronomy/bodies';
import { ELEMENTS, PLANET_IDS, type PlanetId } from '../astronomy/elements';
import { orbitPath } from '../astronomy/ephemeris';
import { auToScene, radiusToScene } from '../astronomy/scale';
import { toScene } from '../coords';

const STEPS = 720;

const vertex = /* glsl */ `
  attribute float aAlong;
  varying float vAlong;
  void main() {
    vAlong = aAlong;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const fragment = /* glsl */ `
  uniform vec3 uColor;
  uniform vec3 uAccent;
  uniform float uOpacity;
  uniform float uGap;
  uniform float uDashes;
  varying float vAlong;

  void main() {
    // vAlong runs 0..1 in the direction of travel, starting at the planet,
    // so values near 1 are the stretch the planet has just left.
    float wake = pow(vAlong, 4.0);
    vec3 color = mix(uColor, uAccent, wake);
    // Leave a gap around the planet so the line does not run through it.
    float clear = step(uGap * 1.5, min(vAlong, 1.0 - vAlong));
    float dash = step(0.38, fract(vAlong * uDashes));
    gl_FragColor = vec4(color * (0.28 + 0.72 * wake) * uOpacity * clear * dash, 1.0);
    #include <colorspace_fragment>
  }
`;

export interface Orbits {
  group: Group;
  /** Redraws every orbit so its wake starts at the planet's position on `date`. */
  setDate(date: Date): void;
  setOpacity(opacity: number): void;
}

export function createOrbits(date: Date): Orbits {
  const group = new Group();
  const lines = new Map<PlanetId, { geometry: BufferGeometry; material: ShaderMaterial }>();

  const along = new Float32Array(STEPS);
  for (let k = 0; k < STEPS; k++) along[k] = k / STEPS;

  for (const id of PLANET_IDS) {
    const geometry = new BufferGeometry();
    geometry.setAttribute('position', new BufferAttribute(new Float32Array(STEPS * 3), 3));
    geometry.setAttribute('aAlong', new BufferAttribute(along, 1));
    const material = new ShaderMaterial({
      vertexShader: vertex,
      fragmentShader: fragment,
      uniforms: {
        uColor: { value: new Color('#8ea3c7') },
        uAccent: { value: new Color(BODIES[id].accent) },
        uOpacity: { value: 0.7 },
        // Longer orbits get more dashes, so every dash is about the same length.
        uDashes: { value: Math.round(auToScene(ELEMENTS[id].a[0]) * 2.4) },
        // Share of the orbit to leave empty on each side of the planet: about two planet radii.
        uGap: { value: (2 * radiusToScene(BODIES[id].radiusKm)) / (2 * Math.PI * auToScene(ELEMENTS[id].a[0])) },
      },
      blending: AdditiveBlending,
      depthWrite: false,
      transparent: true,
    });
    const line = new LineLoop(geometry, material);
    line.frustumCulled = false;
    group.add(line);
    lines.set(id, { geometry, material });
  }

  const point = toScene([1, 0, 0]);
  function setDate(next: Date) {
    for (const [id, { geometry }] of lines) {
      const positions = geometry.getAttribute('position') as BufferAttribute;
      orbitPath(id, next, STEPS).forEach((p, k) => {
        toScene(p, point);
        positions.setXYZ(k, point.x, point.y, point.z);
      });
      positions.needsUpdate = true;
    }
  }
  setDate(date);

  return {
    group,
    setDate,
    setOpacity(opacity) {
      for (const { material } of lines.values()) material.uniforms.uOpacity.value = opacity;
    },
  };
}
