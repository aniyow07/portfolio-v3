// The night sky: 9,096 real stars from the Yale Bright Star Catalogue, each at
// its true position with its true brightness and colour.
//
// Stars are drawn as points that ignore the camera's position, so they stay
// infinitely far away however far the camera travels.

import { AdditiveBlending, BufferAttribute, BufferGeometry, Points, ShaderMaterial } from 'three';
import { skyToScene } from '../coords';

const vertex = /* glsl */ `
  attribute float aMagnitude;
  attribute vec3 aColor;
  uniform float uPixelRatio;
  varying vec3 vColor;
  varying float vBrightness;

  void main() {
    // Keep only the camera's rotation, then push the star to the far plane.
    vec4 eye = vec4(mat3(viewMatrix) * position, 1.0);
    gl_Position = projectionMatrix * eye;
    gl_Position.z = gl_Position.w;

    // Each magnitude is 2.512 times fainter. Compress that so faint stars stay visible.
    float flux = pow(2.512, -aMagnitude);
    float size = clamp(1.1 + 2.6 * pow(flux, 0.33), 1.1, 9.0);
    gl_PointSize = size * uPixelRatio;
    vBrightness = clamp(0.2 + 0.95 * pow(flux, 0.42), 0.0, 1.6);
    vColor = aColor;
  }
`;

const fragment = /* glsl */ `
  varying vec3 vColor;
  varying float vBrightness;

  void main() {
    float d = length(gl_PointCoord - 0.5) * 2.0;
    float core = exp(-d * d * 4.5);
    gl_FragColor = vec4(vColor * vBrightness * core, 1.0);
    #include <colorspace_fragment>
  }
`;

/** Colour of a star from its B-V index: blue-white for hot stars, orange for cool ones. */
function starColor(bv: number): [number, number, number] {
  // Ballesteros' formula for temperature, then a blackbody fit (Tanner Helland).
  const kelvin = 4600 * (1 / (0.92 * bv + 1.7) + 1 / (0.92 * bv + 0.62));
  const t = Math.min(40000, Math.max(1000, kelvin)) / 100;
  const r = t <= 66 ? 255 : 329.698727446 * (t - 60) ** -0.1332047592;
  const g = t <= 66 ? 99.4708025861 * Math.log(t) - 161.1195681661 : 288.1221695283 * (t - 60) ** -0.0755148492;
  const b = t >= 66 ? 255 : t <= 19 ? 0 : 138.5177312231 * Math.log(t - 10) - 305.0447927307;
  const clamp = (x: number) => Math.min(255, Math.max(0, x)) / 255;
  // Real star colours are subtle. Pull them halfway to white so the sky is not gaudy.
  const soften = (x: number) => 0.45 + 0.55 * clamp(x);
  return [soften(r), soften(g), soften(b)];
}

export interface Stars {
  points: Points;
  setPixelRatio(ratio: number): void;
}

export async function createStars(pixelRatio: number): Promise<Stars> {
  const response = await fetch(`${import.meta.env.BASE_URL}space/stars.bin`);
  const view = new DataView(await response.arrayBuffer());
  const count = view.byteLength / 8;

  const positions = new Float32Array(count * 3);
  const magnitudes = new Float32Array(count);
  const colors = new Float32Array(count * 3);
  const direction = skyToScene(0, 0);
  for (let i = 0; i < count; i++) {
    // Record layout is documented in tools/build-stars.mjs.
    const ra = (view.getUint16(i * 8, true) / 65535) * 360;
    const dec = (view.getInt16(i * 8 + 2, true) / 32767) * 90;
    skyToScene(ra, dec, direction);
    positions.set([direction.x, direction.y, direction.z], i * 3);
    magnitudes[i] = view.getInt16(i * 8 + 4, true) / 100;
    colors.set(starColor(view.getInt16(i * 8 + 6, true) / 1000), i * 3);
  }

  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(positions, 3));
  geometry.setAttribute('aMagnitude', new BufferAttribute(magnitudes, 1));
  geometry.setAttribute('aColor', new BufferAttribute(colors, 3));

  const material = new ShaderMaterial({
    vertexShader: vertex,
    fragmentShader: fragment,
    uniforms: { uPixelRatio: { value: pixelRatio } },
    blending: AdditiveBlending,
    depthTest: false,
    depthWrite: false,
    transparent: true,
  });

  const points = new Points(geometry, material);
  points.frustumCulled = false;
  points.renderOrder = -90;
  return { points, setPixelRatio: (ratio) => (material.uniforms.uPixelRatio.value = ratio) };
}
