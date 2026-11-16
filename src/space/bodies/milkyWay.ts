// The faint band of the Milky Way behind the stars.
//
// The map is an all-sky panorama in galactic coordinates. The shader turns
// each view direction into galactic longitude and latitude and looks the map
// up there, so the galaxy lines up with the catalogue stars drawn on top
// (checked: the map's own stars land on the catalogue positions).

import { BackSide, Matrix3, Mesh, ShaderMaterial, SphereGeometry, type Texture } from 'three';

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
  uniform sampler2D uMap;
  uniform mat3 uSceneToGalactic;
  uniform float uGain;
  varying vec3 vDirection;

  const float PI = 3.141592653589793;

  void main() {
    vec3 g = uSceneToGalactic * normalize(vDirection);
    float lon = atan(g.y, g.x);
    float lat = asin(clamp(g.z, -1.0, 1.0));
    // The galactic centre is in the middle of the map and longitude runs to the left.
    vec2 uv = vec2(0.5 - lon / (2.0 * PI), 0.5 - lat / PI);
    vec3 sky = texture2D(uMap, uv).rgb;
    // The map is very dark. Lift it, and let only the glow through, not the black.
    gl_FragColor = vec4(sky * uGain, 1.0);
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

export interface MilkyWay {
  mesh: Mesh;
  setMap(texture: Texture): void;
}

export function createMilkyWay(): MilkyWay {
  const material = new ShaderMaterial({
    vertexShader: vertex,
    fragmentShader: fragment,
    uniforms: {
      uMap: { value: null },
      uSceneToGalactic: { value: sceneToGalactic() },
      uGain: { value: 0 },
    },
    side: BackSide,
    depthTest: false,
    depthWrite: false,
  });
  const mesh = new Mesh(new SphereGeometry(1, 48, 24), material);
  mesh.frustumCulled = false;
  mesh.renderOrder = -100;
  return {
    mesh,
    setMap(texture) {
      material.uniforms.uMap.value = texture;
      material.uniforms.uGain.value = 1.7;
    },
  };
}
