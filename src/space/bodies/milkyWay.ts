// The faint band of the Milky Way behind the stars, drawn in big pixels.
//
// The map is an all-sky panorama in galactic coordinates. The shader turns
// each view direction into galactic longitude and latitude and looks the map
// up there, so the galaxy sits where it really is among the catalogue stars.
// The lookup is snapped to a coarse grid, which gives the chunky pixel look.
// Nebula clouds and the naked-eye galaxies are layered on top (skyExtras.ts).

import { BackSide, LinearFilter, Matrix3, Mesh, ShaderMaterial, SphereGeometry, SRGBColorSpace, TextureLoader } from 'three';
import { mapUrl } from '../pixels';
import { skyExtras } from './skyExtras';

const vertex = /* glsl */ `
  varying vec3 vDirection;
  void main() {
    vDirection = position;
    vec4 eye = vec4(mat3(viewMatrix) * position, 1.0);
    gl_Position = projectionMatrix * eye;
    gl_Position.z = gl_Position.w;
  }
`;

const fragment = /* glsl */ `
  ${skyExtras}
  uniform sampler2D uMap;
  uniform mat3 uSceneToGalactic;
  uniform float uGain;
  uniform float uExtras;
  varying vec3 vDirection;

  const float PI = 3.141592653589793;
  /** Sky pixels around the full circle. */
  const float GRID = 420.0;

  void main() {
    vec3 g = uSceneToGalactic * normalize(vDirection);
    float lon = atan(g.y, g.x);
    float lat = asin(clamp(g.z, -1.0, 1.0));
    // The galactic centre is in the middle of the map and longitude runs to the left.
    vec2 uv = vec2(0.5 - lon / (2.0 * PI), 0.5 - lat / PI);
    uv = (floor(uv * vec2(GRID, GRID * 0.5)) + 0.5) / vec2(GRID, GRID * 0.5);
    // The direction at the centre of this sky pixel, so the extras come out pixelated too.
    float sLon = (0.5 - uv.x) * 2.0 * PI;
    float sLat = (0.5 - uv.y) * PI;
    vec3 gs = vec3(cos(sLat) * cos(sLon), cos(sLat) * sin(sLon), sin(sLat));
    vec3 sky = texture2D(uMap, uv).rgb * uGain;
    sky += (nebula(gs) + galaxies(gs)) * uExtras;
    // Keep only a few brightness steps, like a limited game palette. The steps are taken in
    // display (gamma) space so faint colours fade in gently instead of jumping to a bright first step.
    sky = pow(floor(pow(sky, vec3(1.0 / 2.2)) * 16.0) / 16.0, vec3(2.2));
    gl_FragColor = vec4(sky, 1.0);
    #include <colorspace_fragment>
  }
`;

/** Rotation from scene axes to galactic axes (J2000). */
function sceneToGalactic(): Matrix3 {
  const obliquity = (23.4392911 * Math.PI) / 180;
  const c = Math.cos(obliquity);
  const s = Math.sin(obliquity);
  // scene (x, y, z) -> ecliptic (x, -z, y) -> equatorial -> galactic
  const sceneToEcliptic = new Matrix3().set(1, 0, 0, 0, 0, -1, 0, 1, 0);
  const eclipticToEquatorial = new Matrix3().set(1, 0, 0, 0, c, -s, 0, s, c);
  const equatorialToGalactic = new Matrix3().set(
    -0.0548755604, -0.8734370902, -0.4838350155,
    0.4941094279, -0.44482963, 0.7469822445,
    -0.867666149, -0.1980763734, 0.4559837762,
  );
  return equatorialToGalactic.multiply(eclipticToEquatorial).multiply(sceneToEcliptic);
}

export function createMilkyWay(): Mesh {
  const material = new ShaderMaterial({
    vertexShader: vertex,
    fragmentShader: fragment,
    uniforms: {
      uMap: { value: null },
      uSceneToGalactic: { value: sceneToGalactic() },
      uGain: { value: 0 },
      /** Strength of the nebulae and galaxies. Kept low so cards stay easy to read. */
      uExtras: { value: 0.3 },
    },
    side: BackSide,
    depthTest: false,
    depthWrite: false,
  });
  new TextureLoader().load(mapUrl('milky-way'), (texture) => {
    texture.colorSpace = SRGBColorSpace;
    texture.generateMipmaps = false;
    texture.minFilter = LinearFilter;
    material.uniforms.uMap.value = texture;
    material.uniforms.uGain.value = 2.2;
  });
  const mesh = new Mesh(new SphereGeometry(1, 48, 24), material);
  mesh.frustumCulled = false;
  mesh.renderOrder = -100;
  return mesh;
}
