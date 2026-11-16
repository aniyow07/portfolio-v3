// The Sun: a bright textured sphere plus a soft glare drawn as a sprite.
//
// There is no bloom pass anywhere in the scene. The glare is one additive
// sprite whose size grows with the camera's distance, so the Sun still reads
// as the brightest star in the sky when seen from Voyager.

import { AdditiveBlending, CanvasTexture, Color, Group, Mesh, ShaderMaterial, SphereGeometry, Sprite, SpriteMaterial, type Camera, type Texture } from 'three';
import { BODIES } from '../astronomy/bodies';
import { radiusToScene } from '../astronomy/scale';
import { worldVertex, finish } from '../shaders/common';

const fragment = /* glsl */ `
  uniform sampler2D uMap;
  uniform float uHasMap;
  varying vec2 vUv;
  varying vec3 vNormalW;
  varying vec3 vPositionW;

  void main() {
    vec3 N = normalize(vNormalW);
    vec3 V = normalize(cameraPosition - vPositionW);
    float mu = max(dot(N, V), 0.0);
    vec3 surface = mix(vec3(1.0, 0.72, 0.38), texture2D(uMap, vUv).rgb, uHasMap);
    // Real limb darkening: the edge of the disc is cooler and dimmer than the centre.
    vec3 color = surface * (0.45 + 0.75 * mu) * vec3(1.0, 0.86 + 0.14 * mu, 0.7 + 0.3 * mu) * 3.2;
    gl_FragColor = vec4(color, 1.0);
    ${finish}
  }
`;

/** A round falloff painted once on a small canvas, used as the glare's texture. */
function glareTexture(): CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const gradient = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  const stops: [number, number][] = [[0, 1], [0.05, 0.85], [0.1, 0.42], [0.2, 0.16], [0.38, 0.055], [0.65, 0.014], [1, 0]];
  for (const [at, alpha] of stops) gradient.addColorStop(at, `rgba(255, 238, 214, ${alpha})`);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, size, size);
  return new CanvasTexture(canvas);
}

export interface Sun {
  group: Group;
  radius: number;
  setMap(texture: Texture): void;
  /** Keeps the glare readable at any distance. Call once per frame. */
  update(camera: Camera): void;
}

export function createSun(): Sun {
  const radius = radiusToScene(BODIES.sun.radiusKm);
  const group = new Group();

  const material = new ShaderMaterial({
    vertexShader: worldVertex,
    fragmentShader: fragment,
    uniforms: { uMap: { value: null }, uHasMap: { value: 0 } },
  });
  group.add(new Mesh(new SphereGeometry(radius, 64, 32), material));

  const glare = new Sprite(
    new SpriteMaterial({ map: glareTexture(), color: new Color('#fff1dc'), blending: AdditiveBlending, depthWrite: false, transparent: true }),
  );
  glare.renderOrder = 5;
  group.add(glare);

  return {
    group,
    radius,
    setMap(texture) {
      material.uniforms.uMap.value = texture;
      material.uniforms.uHasMap.value = 1;
    },
    update(camera) {
      const distance = camera.position.length();
      // Never smaller than a set share of the view, never smaller than the corona.
      glare.scale.setScalar(Math.max(radius * 9, distance * 0.11));
    },
  };
}
