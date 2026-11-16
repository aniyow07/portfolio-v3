// Page start-up. Checks that 3D can run, starts the world, then hands the
// `Space` handle to each small UI module. If anything fails the page falls
// back to a plain, fully readable page (the `no-space` class).

import { TOUR } from '../content/tour';
import { startClips } from './clips';
import { startHud } from './hud';
import { startLabels } from './labels';
import { startPlay } from './play';
import { followScroll } from './tourScroll';

const html = document.documentElement;
startClips();

function canRender(): boolean {
  try {
    return !!document.createElement('canvas').getContext('webgl2');
  } catch {
    return false;
  }
}

async function boot() {
  const canvas = document.getElementById('space') as HTMLCanvasElement | null;
  if (!canvas || !canRender()) {
    html.classList.add('no-space');
    return;
  }
  try {
    // Loaded separately, so the text is on screen before the 3D code arrives.
    const { startSpace } = await import('../space');
    const space = await startSpace(canvas, TOUR);
    html.classList.add('space-ready');
    followScroll(space);
    startHud(space, TOUR);
    startLabels(space);
    startPlay(space, TOUR);
  } catch (error) {
    console.error('The 3D scene could not start, showing the plain page.', error);
    html.classList.add('no-space');
  }
}

boot();
