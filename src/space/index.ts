// The 3D world. The page talks to it only through `startSpace` and the
// `Space` handle it returns, and never touches three.js itself.

import { DirectionalLight, NeutralToneMapping, PerspectiveCamera, Scene, SRGBColorSpace, Vector3, WebGLRenderer } from 'three';
import type { Stop } from '../content/tour';
import type { BodyId } from './astronomy/bodies';
import { PLANET_IDS } from './astronomy/elements';
import { LIGHT_SECONDS_PER_AU, sceneToAu } from './astronomy/scale';
import { createSolarSystem } from './bodies/system';
import { layoutFor, type Pose } from './camera/framing';
import { createFlight, type FlightInput } from './camera/flight';
import { createTourPath } from './camera/tour';
import { pickQuality } from './quality';

/** A body's place on screen, for the HTML labels. */
export interface LabelState {
  id: BodyId;
  /** Pixels from the left and top of the canvas. */
  x: number;
  y: number;
  /** False when the body is behind the camera or off screen. */
  visible: boolean;
  /** Distance from the camera in scene units. */
  distance: number;
}

/** What the page learns about the world on every frame. */
export interface FrameState {
  mode: 'tour' | 'play';
  /** Tour position after smoothing: whole numbers are stops. */
  tour: number;
  /** The camera's true distance from the Sun, and how long light takes to cover it. */
  distanceAu: number;
  lightSeconds: number;
  labels: LabelState[];
  /** Play mode: the body the ship is close enough to open, if any, and the ship's speed. */
  near: BodyId | null;
  speed: number;
}

export interface Space {
  /** Where the tour should be. The camera eases there. */
  setTour(t: number): void;
  /** `play` hands the camera to the flight controls; `tour` gives it back to the scroll position. */
  setMode(mode: 'tour' | 'play'): void;
  /** Play mode: the pilot's current input. */
  steer(input: FlightInput): void;
  /** Play mode: turn the ship by a mouse movement, in pixels. */
  look(dx: number, dy: number): void;
  onFrame(listener: (state: FrameState) => void): void;
  dispose(): void;
}

/** How quickly the camera catches up with the scroll position (per second). */
const FOLLOW = 4.2;
/** Jumps longer than this many stops cut straight there, so the camera never races across the system. */
const CUT_AFTER = 1.6;

const LABELLED: BodyId[] = ['sun', ...PLANET_IDS, 'voyager1'];

export async function startSpace(canvas: HTMLCanvasElement, stops: Stop[]): Promise<Space> {
  const quality = pickQuality();
  const renderer = new WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.toneMapping = NeutralToneMapping;
  // Deep teal instead of flat black: space in this world is cosy, not empty.
  renderer.setClearColor(0x04121c, 1);

  const scene = new Scene();
  const camera = new PerspectiveCamera(38, 1, 0.05, 6000);
  let pixelRatio = Math.min(window.devicePixelRatio, quality.maxPixelRatio);
  const system = await createSolarSystem(quality, pixelRatio, new Date());
  scene.add(system.root);

  // A soft light that travels with the camera, so the side of Voyager facing
  // us is never a black silhouette.
  const fill = new DirectionalLight('#ffe9cf', 1.2);
  scene.add(fill, fill.target);

  const path = createTourPath(system, stops);
  const flight = createFlight(system, stops);
  let layout = layoutFor(1, 1);
  let width = 1;
  let height = 1;

  function resize() {
    width = canvas.clientWidth || 1;
    height = canvas.clientHeight || 1;
    pixelRatio = Math.min(window.devicePixelRatio, quality.maxPixelRatio);
    renderer.setPixelRatio(pixelRatio);
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    layout = layoutFor(width, height);
    path.refresh(layout);
  }
  resize();
  window.addEventListener('resize', resize);

  // Visitors who ask for less motion get cuts between stops instead of flights.
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let mode: 'tour' | 'play' = 'tour';
  let wantedTour = 0;
  let tour = 0;
  const pose: Pose = { position: new Vector3(), target: new Vector3(), fov: layout.fov };
  const listeners: ((state: FrameState) => void)[] = [];
  const projected = new Vector3();
  const state: FrameState = {
    mode,
    tour: 0,
    distanceAu: 0,
    lightSeconds: 0,
    labels: LABELLED.map((id) => ({ id, x: 0, y: 0, visible: false, distance: 0 })),
    near: null,
    speed: 0,
  };

  let last = performance.now();
  let frame = 0;
  let running = true;

  function tick(now: number) {
    frame = requestAnimationFrame(tick);
    const seconds = Math.min(0.1, (now - last) / 1000);
    last = now;

    if (mode === 'tour') {
      const gap = wantedTour - tour;
      if (still) tour = Math.round(wantedTour);
      else tour = Math.abs(gap) > CUT_AFTER ? wantedTour : tour + gap * (1 - Math.exp(-seconds * FOLLOW));
      path.poseAt(tour, pose);
    } else {
      flight.update(seconds, pose);
      state.near = flight.near;
      state.speed = flight.speed;
    }
    camera.position.copy(pose.position);
    camera.lookAt(pose.target);
    if (camera.fov !== pose.fov) {
      camera.fov = pose.fov;
    }
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();

    fill.position.copy(camera.position);
    fill.target.position.copy(pose.target);
    system.update(seconds, camera);
    renderer.render(scene, camera);

    state.mode = mode;
    state.tour = tour;
    state.distanceAu = sceneToAu(camera.position.length());
    state.lightSeconds = state.distanceAu * LIGHT_SECONDS_PER_AU;
    for (const label of state.labels) {
      system.positionOf(label.id, projected);
      label.distance = projected.distanceTo(camera.position);
      projected.project(camera);
      label.visible = projected.z < 1 && Math.abs(projected.x) < 1.05 && Math.abs(projected.y) < 1.05;
      label.x = (projected.x * 0.5 + 0.5) * width;
      label.y = (-projected.y * 0.5 + 0.5) * height;
    }
    for (const listener of listeners) listener(state);
  }
  frame = requestAnimationFrame(tick);

  // Stop drawing while the tab is hidden, and do not count the time away as one long frame.
  function onVisibility() {
    if (document.hidden && running) {
      running = false;
      cancelAnimationFrame(frame);
    } else if (!document.hidden && !running) {
      running = true;
      last = performance.now();
      frame = requestAnimationFrame(tick);
    }
  }
  document.addEventListener('visibilitychange', onVisibility);

  return {
    setTour(t) {
      wantedTour = t;
    },
    setMode(next) {
      if (next === mode) return;
      mode = next;
      if (next === 'play') flight.start(pose, tour);
      else {
        tour = wantedTour;
        state.near = null;
        // Put Voyager back where it really is.
        system.setDate(system.date);
      }
    },
    steer(input) {
      flight.steer(input);
    },
    look(dx, dy) {
      flight.look(dx, dy);
    },
    onFrame(listener) {
      listeners.push(listener);
    },
    dispose() {
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', onVisibility);
      renderer.dispose();
    },
  };
}
