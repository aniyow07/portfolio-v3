// Surface shader for every planet and moon except Earth.
//
// The Sun is at the world origin, so the light direction is just "towards
// zero". Three knobs cover the differences between bodies:
//   uWrap      how far light wraps past the terminator (thick atmospheres)
//   uLimb      how much the edge of the disc darkens (gas giants)
//   uRegolith  how much the surface behaves like dusty rock, which looks
//              evenly bright across the disc (Moon, Mercury)
// Saturn also receives the shadow of its rings.

import { finish } from './common';

export const planetFragment = /* glsl */ `
  uniform sampler2D uMap;
  uniform vec3 uTint;
  uniform float uWrap;
  uniform float uLimb;
  uniform float uRegolith;
  uniform float uSunlight;
  uniform vec3 uRim;
  uniform float uRimStrength;

  // Ring shadow. uRingOuter is 0 for bodies without rings.
  uniform sampler2D uRingMap;
  uniform vec3 uRingCenter;
  uniform vec3 uRingNormal;
  uniform float uRingInner;
  uniform float uRingOuter;

  varying vec2 vUv;
  varying vec3 vNormalW;
  varying vec3 vPositionW;

  float ringShadow(vec3 toSun) {
    if (uRingOuter <= 0.0) return 0.0;
    float facing = dot(toSun, uRingNormal);
    if (abs(facing) < 1e-4) return 0.0;
    float t = dot(uRingCenter - vPositionW, uRingNormal) / facing;
    if (t <= 0.0) return 0.0;
    float r = length(vPositionW + toSun * t - uRingCenter);
    float along = (r - uRingInner) / (uRingOuter - uRingInner);
    if (along < 0.0 || along > 1.0) return 0.0;
    return texture2D(uRingMap, vec2(along, 0.5)).a;
  }

  void main() {
    vec3 N = normalize(vNormalW);
    vec3 L = normalize(-vPositionW);
    vec3 V = normalize(cameraPosition - vPositionW);
    float ndl = dot(N, L);
    float ndv = max(dot(N, V), 0.0);

    float lambert = clamp((ndl + uWrap) / (1.0 + uWrap), 0.0, 1.0);
    float lit = max(ndl, 0.0);
    float regolith = lit > 0.0 ? 2.0 * lit / (lit + ndv + 1e-3) : 0.0;
    float diffuse = mix(lambert, min(regolith, 1.3), uRegolith);
    diffuse *= mix(1.0, pow(ndv, 0.55), uLimb);
    diffuse *= 1.0 - 0.82 * ringShadow(L);

    vec3 albedo = texture2D(uMap, vUv).rgb * uTint;
    vec3 color = albedo * diffuse * uSunlight;

    // A little of the atmosphere's own colour along the sunlit edge.
    float rim = pow(1.0 - ndv, 3.0) * smoothstep(-0.1, 0.5, ndl);
    color += uRim * rim * uRimStrength;

    gl_FragColor = vec4(color, 1.0);
    ${finish}
  }
`;
