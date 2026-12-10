// Name tags that float next to the planets, the Sun and Voyager.
// The 3D world reports where each body is on screen; this draws the text.

import type { Space } from '../space';
import { bodyName } from '../space/astronomy/bodies';

/** A body closer to the camera than this is obvious enough not to need a tag. */
const TOO_CLOSE = 14;

/** Space kept clear around each shown tag, in pixels. A tag that would land inside it is hidden. */
const GAP_X = 10;
const GAP_Y = 30;

export function startLabels(space: Space): void {
  const layer = document.getElementById('labels');
  if (!layer) return;
  const tags = new Map<string, HTMLSpanElement>();
  const placed: { x: number; y: number; w: number }[] = [];
  // Tag widths, measured once they are on the page and again when the pixel font arrives.
  const widths = new Map<string, number>();
  document.fonts?.ready.then(() => widths.clear());

  space.onFrame((state) => {
    placed.length = 0;
    // The world lists the Sun first and then the planets from the inside out,
    // so when tags collide the Sun wins, and crowded inner planets drop out.
    for (const label of state.labels) {
      let tag = tags.get(label.id);
      if (!tag) {
        tag = document.createElement('span');
        tag.textContent = bodyName(label.id);
        layer.appendChild(tag);
        tags.set(label.id, tag);
      }
      let w = widths.get(label.id);
      if (!w) {
        w = tag.offsetWidth || 60;
        widths.set(label.id, w);
      }
      const crowded = placed.some(
        (p) => label.x < p.x + p.w + GAP_X && p.x < label.x + w + GAP_X && Math.abs(p.y - label.y) < GAP_Y,
      );
      const show = label.visible && label.distance > TOO_CLOSE && !crowded;
      if (show) placed.push({ x: label.x, y: label.y, w });
      tag.style.opacity = show ? '0.85' : '0';
      if (show) tag.style.transform = `translate(${Math.round(label.x + 10)}px, ${Math.round(label.y - 18)}px)`;
    }
  });
}
