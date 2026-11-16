// The Sun: a ball of glowing blocks plus a soft glare.
//
// There is no bloom pass anywhere in the scene. The glare is one flat square
// that always faces the camera and is added on top of the picture. Its size
// grows with the camera's distance, so the Sun still reads as the brightest
// thing in the sky when seen from Voyager.

import { AdditiveBlending, Group, Mesh, PlaneGeometry, ShaderMaterial, type Camera } from 'three';
import { BODIES } from '../astronomy/bodies';
import { radiusToScene } from '../astronomy/scale';
import { loadPixels } from '../pixels';
import { Blocks } from '../voxels';

/** Blocks across the Sun's diameter. */
const BLOCKS = 40;

const glareVertex = /* glsl */ `
  uniform float uSize;
  varying vec2 vUv;
  void main() {
    vUv = uv;
    // Start from the Sun's centre in camera space and spread the corners
    // sideways, which keeps the square facing the camera.
    vec4 centre = modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0);
    centre.xy += position.xy * uSize;
    gl_Position = projectionMatrix * centre;
  }
`;

const glareFragment = /* glsl */ `
  varying vec2 vUv;
  void main() {
    float r = length(vUv - 0.5) * 2.0;
    float fade = smoothstep(1.0, 0.5, r);
    float glow = 0.9 * exp(-r * r * 60.0) + 0.42 * exp(-r * 8.0) + 0.04 / (1.0 + r * r * 40.0);
    gl_FragColor = vec4(vec3(1.0, 0.86, 0.6) * glow * fade, 1.0);
    #include <colorspace_fragment>
  }
`;

export interface Sun {
  group: Group;
  radius: number;
  /** Keeps the glare readable at any distance and turns the Sun slowly. Call once per frame. */
  update(seconds: number, camera: Camera): void;
}

export function createSun(): Sun {
  const radius = radiusToScene(BODIES.sun.radiusKm);
  const group = new Group();
  const ball = new Group();
  ball.scale.setScalar((2 * radius) / BLOCKS);
  group.add(ball);

  loadPixels('sun').then((map) => {
    const blocks = new Blocks();
    const r = BLOCKS / 2;
    for (let i = -r - 1; i <= r; i++) {
      for (let j = -r - 1; j <= r; j++) {
        for (let k = -r - 1; k <= r; k++) {
          const x = i + 0.5;
          const y = j + 0.5;
          const z = k + 0.5;
          const d = Math.hypot(x, y, z);
          if (d > r || d <= r - 1.8) continue;
          const u = 0.5 + Math.atan2(-z, x) / (2 * Math.PI);
          const v = 0.5 - Math.asin(y / d) / Math.PI;
          // The map's bright and dark patches become hot yellow and deeper orange blocks.
          const heat = map.at(u, v)[0];
          blocks.add(x, y, z, [1, 0.62 + 0.36 * heat, 0.12 + 0.5 * heat * heat]);
        }
      }
    }
    ball.add(blocks.build(false));
  });

  const glareMaterial = new ShaderMaterial({
    vertexShader: glareVertex,
    fragmentShader: glareFragment,
    uniforms: { uSize: { value: radius * 12 } },
    blending: AdditiveBlending,
    depthWrite: false,
    transparent: true,
  });
  const glare = new Mesh(new PlaneGeometry(1, 1), glareMaterial);
  glare.frustumCulled = false;
  glare.renderOrder = 5;
  group.add(glare);

  return {
    group,
    radius,
    update(seconds, camera) {
      ball.rotation.y += seconds * 0.02;
      // Never smaller than a set share of the view, and never smaller than the corona.
      glareMaterial.uniforms.uSize.value = Math.max(radius * 10, camera.position.length() * 0.3);
    },
  };
}
