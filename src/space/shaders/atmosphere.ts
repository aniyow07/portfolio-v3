// The glow just outside a planet's edge: a slightly larger shell, drawn from
// the inside and added on top. It is brightest at the limb, fades outward and
// vanishes on the night side.

import { finish } from './common';

export const atmosphereFragment = /* glsl */ `
  uniform vec3 uColor;
  uniform float uStrength;
  uniform float uPower;
  /** Largest value the edge term can reach, which depends on how thick the shell is. */
  uniform float uEdgeMax;

  varying vec3 vNormalW;
  varying vec3 vPositionW;

  void main() {
    vec3 outward = normalize(vNormalW);
    vec3 V = normalize(cameraPosition - vPositionW);
    vec3 L = normalize(-vPositionW);
    // We see the far inside of the shell. Where the line of sight just clears
    // the planet this is largest, and it falls to zero at the shell's own edge.
    float edge = pow(clamp(dot(-outward, V) / uEdgeMax, 0.0, 1.0), uPower);
    float sun = smoothstep(-0.3, 0.5, dot(outward, L));
    gl_FragColor = vec4(uColor * edge * sun * uStrength, 1.0);
    ${finish}
  }
`;
