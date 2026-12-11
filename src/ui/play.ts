// Play mode: fly Voyager with the keyboard and mouse, or with thumbs on a phone.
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

/** How far the stick's knob travels from its centre, in pixels. */
const STICK_REACH = 52;
/** The stick ignores the first bit of travel, so a resting thumb flies straight. */
const DEAD_ZONE = 0.12;
/** A thumb dragging the sky turns the ship a little faster than a mouse does. */
const TOUCH_LOOK = 1.6;

const clamp = (v: number) => Math.max(-1, Math.min(1, v));

export function startPlay(space: Space, stops: Stop[]): void {
  const toggles = document.querySelectorAll<HTMLButtonElement>('[data-play]');
  const prompt = document.querySelector<HTMLButtonElement>('[data-open]');
  const speed = document.querySelector<HTMLElement>('[data-speed]');
  const canvas = document.getElementById('space') as HTMLCanvasElement;
  const stickEl = document.querySelector<HTMLElement>('[data-stick]');
  const knob = stickEl?.querySelector<HTMLElement>('i');
  const finePointer = window.matchMedia('(pointer: fine)');
  const held = new Set<Key>();
  /** The thumb stick, -1 to 1 on each axis; y is down the screen. */
  const stick = { x: 0, y: 0 };
  let stickId: number | null = null;
  const stickOrigin = { x: 0, y: 0 };
  /** Fingers dragging the sky to look around, by pointer id, with their last position. */
  const looking = new Map<number, { x: number; y: number }>();
  let playing = false;
  /** The stop that can be opened right now. */
  let target: Stop | null = null;

  function send() {
    const axis = (plus: Key, minus: Key) => (held.has(plus) ? 1 : 0) - (held.has(minus) ? 1 : 0);
    space.steer({
      thrust: axis('go', 'back'),
      turn: clamp(axis('right', 'left') + stick.x),
      climb: clamp(axis('up', 'down') - stick.y),
      boost: held.has('boost'),
    });
  }

  /** Moves the stick's knob toward a thumb at (x, y) and turns that into steering. */
  function moveStick(x: number, y: number) {
    let dx = x - stickOrigin.x;
    let dy = y - stickOrigin.y;
    const distance = Math.hypot(dx, dy);
    // Past the edge, the stick slides along under the thumb instead of stopping it.
    if (distance > STICK_REACH) {
      const over = (distance - STICK_REACH) / distance;
      stickOrigin.x += dx * over;
      stickOrigin.y += dy * over;
      dx -= dx * over;
      dy -= dy * over;
      placeStick();
    }
    const reach = Math.min(1, Math.hypot(dx, dy) / STICK_REACH);
    // Gentle near the centre for fine aiming, full turn at the rim.
    const strength = reach < DEAD_ZONE ? 0 : ((reach - DEAD_ZONE) / (1 - DEAD_ZONE)) ** 1.4;
    const length = Math.hypot(dx, dy) || 1;
    stick.x = (dx / length) * strength;
    stick.y = (dy / length) * strength;
    knob?.style.setProperty('transform', `translate(${dx}px, ${dy}px)`);
    send();
  }

  function placeStick() {
    if (!stickEl) return;
    stickEl.style.left = `${stickOrigin.x}px`;
    stickEl.style.top = `${stickOrigin.y}px`;
  }

  /** Lets go of the stick: it springs back to centre and to its resting place. */
  function releaseStick() {
    stickId = null;
    stick.x = 0;
    stick.y = 0;
    if (stickEl) {
      stickEl.classList.remove('active');
      stickEl.style.left = '';
      stickEl.style.top = '';
    }
    knob?.style.removeProperty('transform');
    send();
  }

  function setPlaying(next: boolean) {
    playing = next;
    held.clear();
    looking.clear();
    releaseStick();
    document.body.classList.toggle('playing', next);
    document.body.classList.remove('piloted');
    // Capturing the mouse only makes sense with a mouse.
    if (next && finePointer.matches) canvas.requestPointerLock?.()?.catch?.(() => {});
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
  //
  // Touch: a thumb on the left half of the screen grabs a stick that appears
  // under it and steers; a thumb on the right half drags the sky to look.
  let dragging = false;
  window.addEventListener('pointerdown', (event) => {
    if (!playing || (event.target as HTMLElement).closest('button, a')) return;
    if (event.pointerType === 'mouse') {
      dragging = true;
      if (!document.pointerLockElement) canvas.requestPointerLock?.()?.catch?.(() => {});
      return;
    }
    event.preventDefault();
    if (stickId === null && event.clientX < window.innerWidth / 2) {
      stickId = event.pointerId;
      stickOrigin.x = event.clientX;
      stickOrigin.y = event.clientY;
      placeStick();
      stickEl?.classList.add('active');
      document.body.classList.add('piloted');
      moveStick(event.clientX, event.clientY);
    } else {
      looking.set(event.pointerId, { x: event.clientX, y: event.clientY });
    }
  }, { passive: false });
  const lift = (event: PointerEvent) => {
    if (event.pointerType === 'mouse') dragging = false;
    if (event.pointerId === stickId) releaseStick();
    looking.delete(event.pointerId);
  };
  window.addEventListener('pointerup', lift);
  window.addEventListener('pointercancel', lift);
  window.addEventListener('pointermove', (event) => {
    if (!playing) return;
    if (event.pointerType === 'mouse') {
      if (document.pointerLockElement === canvas || dragging) space.look(event.movementX, event.movementY);
      return;
    }
    if (event.pointerId === stickId) return moveStick(event.clientX, event.clientY);
    // Touch deltas are worked out here: phones do not all fill in movementX.
    const last = looking.get(event.pointerId);
    if (!last) return;
    space.look((event.clientX - last.x) * TOUCH_LOOK, (event.clientY - last.y) * TOUCH_LOOK);
    last.x = event.clientX;
    last.y = event.clientY;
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
    looking.clear();
    releaseStick();
  });

  // Go and Boost: a button counts as held while a finger is on it.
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
        if (next) prompt.textContent = `Open ${next.label} at ${bodyName(next.body)}${finePointer.matches ? ' (E)' : ''}`;
      }
    }
  });
}
