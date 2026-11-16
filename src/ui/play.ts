// Play mode: fly Voyager with the keyboard or the on-screen pad.
//
// This file only gathers input and shows the prompts. The flying itself
// happens in src/space/camera/flight.ts.

import type { Stop } from '../content/tour';
import type { Space } from '../space';
import { bodyName } from '../space/astronomy/bodies';

type Key = 'go' | 'back' | 'left' | 'right' | 'up' | 'down' | 'boost';

const KEYBOARD: Record<string, Key> = {
  KeyW: 'go', KeyS: 'back', KeyA: 'left', KeyD: 'right',
  ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down',
  ShiftLeft: 'boost', ShiftRight: 'boost', Space: 'go',
};

export function startPlay(space: Space, stops: Stop[]): void {
  const toggles = document.querySelectorAll<HTMLButtonElement>('[data-play]');
  const prompt = document.querySelector<HTMLButtonElement>('[data-open]');
  const speed = document.querySelector<HTMLElement>('[data-speed]');
  const canvas = document.getElementById('space') as HTMLCanvasElement;
  const held = new Set<Key>();
  let playing = false;
  /** The stop that can be opened right now. */
  let target: Stop | null = null;

  function send() {
    const axis = (plus: Key, minus: Key) => (held.has(plus) ? 1 : 0) - (held.has(minus) ? 1 : 0);
    space.steer({ thrust: axis('go', 'back'), turn: axis('right', 'left'), climb: axis('up', 'down'), boost: held.has('boost') });
  }

  function setPlaying(next: boolean) {
    playing = next;
    held.clear();
    send();
    document.body.classList.toggle('playing', next);
    if (next) canvas.requestPointerLock?.();
    else if (document.pointerLockElement) document.exitPointerLock();
    space.setMode(next ? 'play' : 'tour');
    for (const toggle of toggles) toggle.textContent = next ? 'Back to tour' : 'Fly Voyager';
  }

  /** Leaves play mode and scrolls to the stop's card. */
  function open(stop: Stop) {
    setPlaying(false);
    document.getElementById(stop.id)?.scrollIntoView({ behavior: 'auto', block: 'start' });
  }

  for (const toggle of toggles) toggle.addEventListener('click', () => setPlaying(!playing));

  // Mouse look. Clicking the view captures the mouse, as games do; if the
  // browser refuses, holding a mouse button and dragging works instead.
  let dragging = false;
  window.addEventListener('pointerdown', (event) => {
    if (!playing || (event.target as HTMLElement).closest('button, a')) return;
    dragging = true;
    if (event.pointerType === 'mouse' && !document.pointerLockElement) canvas.requestPointerLock?.();
  });
  window.addEventListener('pointerup', () => (dragging = false));
  window.addEventListener('pointermove', (event) => {
    if (!playing) return;
    if (document.pointerLockElement === canvas || dragging) space.look(event.movementX, event.movementY);
  });
  prompt?.addEventListener('click', () => target && open(target));

  window.addEventListener('keydown', (event) => {
    if (!playing) return;
    if (event.code === 'Escape') return setPlaying(false);
    if (event.code === 'KeyQ') return setPlaying(false);
    if (event.code === 'KeyE' || event.code === 'Enter') {
      if (target) open(target);
      return;
    }
    const key = KEYBOARD[event.code];
    if (!key) return;
    event.preventDefault();
    held.add(key);
    send();
  });
  window.addEventListener('keyup', (event) => {
    const key = KEYBOARD[event.code];
    if (!key) return;
    held.delete(key);
    send();
  });
  window.addEventListener('blur', () => {
    held.clear();
    send();
  });

  // Touch pad: a button counts as held while a finger is on it.
  for (const button of document.querySelectorAll<HTMLButtonElement>('.pad [data-key]')) {
    const key = button.dataset.key as Key;
    const set = (down: boolean) => {
      if (down) held.add(key);
      else held.delete(key);
      button.classList.toggle('down', down);
      send();
    };
    button.addEventListener('pointerdown', (event) => {
      event.preventDefault();
      button.setPointerCapture(event.pointerId);
      set(true);
    });
    for (const end of ['pointerup', 'pointercancel', 'lostpointercapture']) button.addEventListener(end, () => set(false));
  }

  space.onFrame((state) => {
    if (!playing) return;
    if (speed) speed.textContent = String(Math.round(state.speed));
    const next = state.near ? (stops.find((s) => s.body === state.near && s.panel === 'project') ?? null) : null;
    if (next !== target) {
      target = next;
      if (prompt) {
        prompt.hidden = !next;
        if (next) prompt.textContent = `Open ${next.label} at ${bodyName(next.body)} (E)`;
      }
    }
  });
}
