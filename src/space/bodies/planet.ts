// One planet or moon: a textured sphere standing on its real pole, an optional
// atmosphere shell, and a slow spin.
//
// Object layout:
//   anchor   moves to the body's position in the scene
//   └ tilt   stands the body up along its real north pole
//     ├ surface   the sphere; spins around its own axis
//     ├ haze      the atmosphere shell (does not spin)
//     └ ...       anything else in the equatorial plane, such as Saturn's rings

import { AdditiveBlending, BackSide, Color, Group, Mesh, ShaderMaterial, SphereGeometry, Vector3, type IUniform, type Texture } from 'three';
import { BODIES } from '../astronomy/bodies';
import type { PlanetId } from '../astronomy/elements';
import { radiusToScene } from '../astronomy/scale';
import { poleQuaternion } from '../coords';
import type { Quality } from '../quality';
import { atmosphereFragment } from '../shaders/atmosphere';
import { worldVertex } from '../shaders/common';
import { planetFragment } from '../shaders/planet';
import { loadMap } from '../textures';
import { LOOKS } from './looks';

/** Seconds of real time for one spin of the fastest and slowest bodies on screen. */
const FASTEST_SPIN = 70;
const SLOWEST_SPIN = 600;

export interface Planet {
  id: PlanetId | 'moon';
  anchor: Group;
  tilt: Group;
  /** Radius in scene units (equatorial). */
  radius: number;
  material: ShaderMaterial;
  /** Advances the spin. `seconds` is real time since the last frame. */
  update(seconds: number): void;
}

export interface PlanetOverrides {
  /** Replaces the standard surface shader (Earth uses this). */
  fragment?: string;
  uniforms?: Record<string, IUniform>;
  /** Tidally locked bodies do not spin on their own. */
  spins?: boolean;
}

export function createPlanet(id: PlanetId | 'moon', quality: Quality, overrides: PlanetOverrides = {}): Planet {
  const facts = BODIES[id];
  const look = LOOKS[id];
  const radius = radiusToScene(facts.radiusKm);

  const anchor = new Group();
  const tilt = new Group();
  tilt.quaternion.copy(poleQuaternion(facts.pole));
  anchor.add(tilt);

  const material = new ShaderMaterial({
    vertexShader: worldVertex,
    fragmentShader: overrides.fragment ?? planetFragment,
    uniforms: {
      uMap: { value: null },
      uTint: { value: new Color(0.35, 0.35, 0.35) },
      uWrap: { value: look.wrap },
      uLimb: { value: look.limb },
      uRegolith: { value: look.regolith },
      uSunlight: { value: 1.25 },
      uRim: { value: new Color(look.rim) },
      uRimStrength: { value: look.rimStrength },
      uRingMap: { value: null },
      uRingCenter: { value: new Vector3() },
      uRingNormal: { value: new Vector3(0, 1, 0) },
      uRingInner: { value: 0 },
      uRingOuter: { value: 0 },
      ...overrides.uniforms,
    },
  });

  const segments = quality.sphereSegments;
  const surface = new Mesh(new SphereGeometry(radius, segments, segments / 2), material);
  surface.scale.y = 1 - facts.flattening;
  tilt.add(surface);

  if (look.atmosphere) {
    const { color, strength, power, scale } = look.atmosphere;
    const haze = new Mesh(
      new SphereGeometry(radius * scale, 64, 32),
      new ShaderMaterial({
        vertexShader: worldVertex,
        fragmentShader: atmosphereFragment,
        uniforms: {
          uColor: { value: new Color(color) },
          uStrength: { value: strength },
          uPower: { value: power },
          uEdgeMax: { value: Math.sqrt(1 - 1 / (scale * scale)) },
        },
        side: BackSide,
        blending: AdditiveBlending,
        depthWrite: false,
        transparent: true,
      }),
    );
    haze.scale.y = 1 - facts.flattening;
    tilt.add(haze);
  }

  // Until the map arrives the body is a plain grey ball; then it fades to full colour.
  loadMap(look.map, { size: look.detailed ? quality.maps : '2k', anisotropy: quality.anisotropy }).then((texture: Texture) => {
    material.uniforms.uMap.value = texture;
    material.uniforms.uTint.value.setRGB(1, 1, 1);
  });

  const spinSeconds = Math.min(SLOWEST_SPIN, Math.max(FASTEST_SPIN, Math.abs(facts.rotationHours) * 7));
  const spinRate = overrides.spins === false ? 0 : (Math.sign(facts.rotationHours) * 2 * Math.PI) / spinSeconds;

  return {
    id,
    anchor,
    tilt,
    radius,
    material,
    update(seconds) {
      surface.rotation.y += spinRate * seconds;
    },
  };
}
