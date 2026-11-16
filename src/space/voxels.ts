// Everything in the scene is made of blocks. This file is the one way to make
// them: collect blocks with `add`, then `build` turns the whole lot into a
// single instanced mesh, which is one draw call however many blocks there are.

import { BoxGeometry, Color, InstancedMesh, Matrix4, MeshBasicMaterial, MeshLambertMaterial, SRGBColorSpace, type Material } from 'three';

const UNIT_CUBE = new BoxGeometry(1, 1, 1);

export class Blocks {
  private readonly matrices: number[] = [];
  private readonly colors: number[] = [];

  get count(): number {
    return this.colors.length / 3;
  }

  /**
   * Adds one block centred at (x, y, z).
   * @param color sRGB components, each 0..1
   * @param size edge lengths; one number makes a cube
   */
  add(x: number, y: number, z: number, color: readonly [number, number, number], size: number | readonly [number, number, number] = 1): void {
    const [sx, sy, sz] = typeof size === 'number' ? [size, size, size] : size;
    // Column-major 4x4: scale on the diagonal, position in the last column.
    this.matrices.push(sx, 0, 0, 0, 0, sy, 0, 0, 0, 0, sz, 0, x, y, z, 1);
    this.colors.push(color[0], color[1], color[2]);
  }

  /**
   * @param lit true for blocks shaded by the Sun, false for blocks that glow on their own
   */
  build(lit = true): InstancedMesh {
    const material: Material = lit ? new MeshLambertMaterial() : new MeshBasicMaterial({ toneMapped: false });
    const mesh = new InstancedMesh(UNIT_CUBE, material, this.count);
    const matrix = new Matrix4();
    const color = new Color();
    for (let i = 0; i < this.count; i++) {
      matrix.fromArray(this.matrices, i * 16);
      mesh.setMatrixAt(i, matrix);
      mesh.setColorAt(i, color.setRGB(this.colors[i * 3], this.colors[i * 3 + 1], this.colors[i * 3 + 2], SRGBColorSpace));
    }
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    mesh.computeBoundingSphere();
    return mesh;
  }
}

/** Parses "#rrggbb" into sRGB components 0..1. */
export function hex(value: string): [number, number, number] {
  const n = parseInt(value.slice(1), 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}
