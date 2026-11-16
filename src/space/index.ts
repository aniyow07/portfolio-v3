// The 3D world. The page talks to it only through `startSpace` and the
// `Space` handle it returns, and never touches three.js itself.

import { NeutralToneMapping, PerspectiveCamera, Scene, SRGBColorSpace, Vector3, WebGLRenderer } from 'three';
import type { BodyId } from './astronomy/bodies';
import { createSolarSystem, type SolarSystem } from './bodies/system';
import { pickQuality } from './quality';

export interface Space {
  system: SolarSystem;
  camera: PerspectiveCamera;
  /** Temporary: place the camera by hand while the tour is being built. */
  look(body: BodyId, offset: [number, number, number]): void;
  dispose(): void;
}

export async function startSpace(canvas: HTMLCanvasElement): Promise<Space> {
  const quality = pickQuality();
  const renderer = new WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.toneMapping = NeutralToneMapping;
  renderer.setClearColor(0x000000, 1);

  const scene = new Scene();
  const camera = new PerspectiveCamera(36, 1, 0.05, 6000);

  let pixelRatio = Math.min(window.devicePixelRatio, quality.maxPixelRatio);
  const system = await createSolarSystem(quality, pixelRatio, new Date());
  scene.add(system.root);

  function resize() {
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    pixelRatio = Math.min(window.devicePixelRatio, quality.maxPixelRatio);
    renderer.setPixelRatio(pixelRatio);
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  }
  resize();
  window.addEventListener('resize', resize);

  const target = new Vector3();
  let last = performance.now();
  let frame = 0;
  function tick(now: number) {
    frame = requestAnimationFrame(tick);
    const seconds = Math.min(0.1, (now - last) / 1000);
    last = now;
    system.update(seconds, camera);
    renderer.render(scene, camera);
  }
  frame = requestAnimationFrame(tick);

  return {
    system,
    camera,
    look(body, offset) {
      system.positionOf(body, target);
      camera.position.set(target.x + offset[0], target.y + offset[1], target.z + offset[2]);
      camera.lookAt(target);
    },
    dispose() {
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', resize);
      renderer.dispose();
    },
  };
}
