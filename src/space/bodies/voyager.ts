// Voyager 1, using NASA's own model (see README, Credits).
//
// The model file is compressed by tools/build-voyager.mjs. Here it is loaded,
// sized, and pointed the way the real probe points: its big dish faces home.

import { Box3, Group, Mesh, Vector3, type Material, type MeshStandardMaterial } from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';

/** Longest dimension of the probe in scene units (the real one is about 17 m across its booms). */
export const VOYAGER_SIZE = 4.2;

export interface Voyager {
  /** Moves to the probe's place in the scene. */
  anchor: Group;
  /** Radius of a sphere that contains the whole probe, for camera framing. */
  radius: number;
  /** Turns the dish towards a point (the Sun, where Earth is). */
  pointDishAt(target: Vector3): void;
}

export async function createVoyager(): Promise<Voyager> {
  const loader = new GLTFLoader();
  loader.setMeshoptDecoder(MeshoptDecoder);
  const gltf = await loader.loadAsync(`${import.meta.env.BASE_URL}space/voyager.glb`);
  const model = gltf.scene;

  // NASA's file includes an invisible helper cube; drop it.
  const helpers: Mesh[] = [];
  model.traverse((node) => {
    const mesh = node as Mesh;
    if (!mesh.isMesh) return;
    const material = mesh.material as Material;
    if (material.name === 'clear') helpers.push(mesh);
    const standard = material as MeshStandardMaterial;
    if (standard.map) standard.map.anisotropy = 8;
  });
  for (const helper of helpers) helper.removeFromParent();

  // Centre the model on its own middle and scale it to VOYAGER_SIZE.
  const box = new Box3().setFromObject(model);
  const size = box.getSize(new Vector3());
  const centre = box.getCenter(new Vector3());
  const scale = VOYAGER_SIZE / Math.max(size.x, size.y, size.z);
  model.position.copy(centre).multiplyScalar(-scale);
  model.scale.setScalar(scale);

  // `aim` is rotated so the dish looks at a target; `model` keeps NASA's own axes inside it.
  const aim = new Group();
  aim.add(model);
  const anchor = new Group();
  anchor.add(aim);

  return {
    anchor,
    radius: VOYAGER_SIZE * 0.5,
    pointDishAt(target) {
      aim.lookAt(target);
    },
  };
}
