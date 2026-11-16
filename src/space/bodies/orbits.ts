// The planets' orbits, drawn as thin lines.
//
// Each line is brightest just behind its planet and fades around the orbit,
// like a wake, which also shows which way the planet is travelling.

import { AdditiveBlending, BufferAttribute, BufferGeometry, Color, Group, LineLoop, ShaderMaterial } from 'three';
import { BODIES } from '../astronomy/bodies';
import { PLANET_IDS, type PlanetId } from '../astronomy/elements';
import { orbitPath } from '../astronomy/ephemeris';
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
  varying float vAlong;

  void main() {
    // vAlong runs 0..1 in the direction of travel, starting at the planet,
    // so values near 1 are the stretch the planet has just left.
    float wake = pow(vAlong, 4.0);
    vec3 color = mix(uColor, uAccent, wake);
    gl_FragColor = vec4(color * (0.2 + 0.8 * wake) * uOpacity, 1.0);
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
        uOpacity: { value: 0.55 },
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
