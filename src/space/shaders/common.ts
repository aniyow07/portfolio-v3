// GLSL shared by the body shaders.

/** Vertex shader for anything shaded per pixel in world space. */
export const worldVertex = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vNormalW;
  varying vec3 vPositionW;

  void main() {
    vUv = uv;
    vec4 world = modelMatrix * vec4(position, 1.0);
    vPositionW = world.xyz;
    // Inverse transpose, so normals stay right on flattened planets.
    vNormalW = normalize(transpose(inverse(mat3(modelMatrix))) * normal);
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`;

/** Ends every fragment shader: applies the renderer's tone mapping and output colour space. */
export const finish = /* glsl */ `
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
`;
