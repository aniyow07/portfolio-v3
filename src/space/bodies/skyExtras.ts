// GLSL for the decoration painted onto the sky sphere behind the stars (used by milkyWay.ts):
// soft coloured nebula clouds, and the three galaxies you can see from Earth with the naked eye,
// drawn larger than life at their real places. Everything takes a galactic direction that the
// caller has already snapped to the sky's pixel grid, so it comes out in chunky pixels too.

export const skyExtras = /* glsl */ `
  float hash3(vec3 p) {
    p = fract(p * 0.3183099 + 0.1);
    p *= 17.0;
    return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
  }

  float noise3(vec3 x) {
    vec3 i = floor(x);
    vec3 f = fract(x);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(mix(hash3(i), hash3(i + vec3(1, 0, 0)), f.x), mix(hash3(i + vec3(0, 1, 0)), hash3(i + vec3(1, 1, 0)), f.x), f.y),
      mix(mix(hash3(i + vec3(0, 0, 1)), hash3(i + vec3(1, 0, 1)), f.x), mix(hash3(i + vec3(0, 1, 1)), hash3(i + vec3(1, 1, 1)), f.x), f.y),
      f.z);
  }

  float fbm(vec3 p) {
    float sum = 0.0;
    float amp = 0.5;
    for (int i = 0; i < 4; i++) {
      sum += amp * noise3(p);
      p = p * 2.03 + 11.7;
      amp *= 0.5;
    }
    return sum;
  }

  /** Two drifting clouds, violet and teal, mostly away from the bright band so they fill the dark sky. */
  vec3 nebula(vec3 g) {
    float violet = smoothstep(0.45, 0.85, fbm(g * 2.2 + vec3(3.1, 0.0, 7.4)));
    float teal = smoothstep(0.48, 0.88, fbm(g * 2.6 + vec3(-5.2, 9.1, 1.3)));
    float wisps = smoothstep(0.5, 0.9, fbm(g * 7.0));
    vec3 colour = vec3(0.34, 0.16, 0.46) * violet + vec3(0.08, 0.32, 0.36) * teal;
    return colour * (0.55 + 0.6 * wisps);
  }

  vec3 toDirection(float lonDeg, float latDeg) {
    float l = radians(lonDeg);
    float b = radians(latDeg);
    return vec3(cos(b) * cos(l), cos(b) * sin(l), sin(b));
  }

  /** A tilted oval galaxy: a bright core and a fainter disc, sizes in radians. */
  vec3 galaxy(vec3 g, vec3 centre, float tilt, float along, float across, vec3 colour) {
    if (dot(g, centre) < 0.9) return vec3(0.0);
    vec3 e1 = normalize(cross(centre, vec3(0.0, 0.0, 1.0)));
    vec3 e2 = cross(centre, e1);
    vec2 p = vec2(dot(g, e1), dot(g, e2));
    float c = cos(tilt);
    float s = sin(tilt);
    p = vec2(c * p.x - s * p.y, s * p.x + c * p.y) / vec2(along, across);
    float r = length(p);
    float disc = smoothstep(1.0, 0.2, r);
    float core = smoothstep(0.35, 0.0, r);
    return colour * disc * 0.55 + vec3(1.0, 0.92, 0.8) * core * 0.9;
  }

  vec3 galaxies(vec3 g) {
    // Andromeda, and the Large and Small Magellanic Clouds, at their galactic coordinates.
    return galaxy(g, toDirection(121.2, -21.6), 0.6, 0.16, 0.05, vec3(0.75, 0.62, 0.9))
      + galaxy(g, toDirection(280.5, -32.9), -0.4, 0.09, 0.06, vec3(0.6, 0.7, 0.95))
      + galaxy(g, toDirection(302.8, -44.3), 0.3, 0.05, 0.035, vec3(0.65, 0.75, 0.95));
  }
`;
