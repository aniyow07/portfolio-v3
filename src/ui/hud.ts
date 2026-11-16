// The readouts that follow the camera: distance from the Sun, light travel
// time, which stop is current, and the accent colour of the body in view.

import type { Stop } from '../content/tour';
import type { Space } from '../space';
import { bodyAccent } from '../space/astronomy/bodies';

function formatLight(seconds: number): string {
  if (seconds < 90) return `${Math.round(seconds)} s`;
  const minutes = seconds / 60;
  if (minutes < 90) return `${minutes.toFixed(1)} min`;
  const hours = Math.floor(minutes / 60);
  return `${hours} h ${Math.round(minutes - hours * 60)} min`;
}

export function startHud(space: Space, stops: Stop[]): void {
  const distance = document.querySelector<HTMLElement>('[data-hud="distance"]');
  const light = document.querySelector<HTMLElement>('[data-hud="light"]');
  const rail = [...document.querySelectorAll<HTMLAnchorElement>('.rail a')];
  let shownStop = -1;
  let shownDistance = '';

  space.onFrame((state) => {
    const au = state.distanceAu;
    const text = `${au < 10 ? au.toFixed(2) : au.toFixed(1)} AU`;
    if (text !== shownDistance) {
      shownDistance = text;
      if (distance) distance.textContent = text;
      if (light) light.textContent = formatLight(state.lightSeconds);
    }

    const stop = Math.round(state.tour);
    if (stop !== shownStop) {
      shownStop = stop;
      document.documentElement.style.setProperty('--accent', bodyAccent(stops[stop].body));
      rail.forEach((link, i) => link.setAttribute('aria-current', String(i === stop)));
    }
  });
}
