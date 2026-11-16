// Name tags that float next to the planets, the Sun and Voyager.
// The 3D world reports where each body is on screen; this draws the text.

import type { Space } from '../space';
import { bodyName } from '../space/astronomy/bodies';

/** A body closer to the camera than this is obvious enough not to need a tag. */
const TOO_CLOSE = 14;

export function startLabels(space: Space): void {
  const layer = document.getElementById('labels');
  if (!layer) return;
  const tags = new Map<string, HTMLSpanElement>();

  space.onFrame((state) => {
    for (const label of state.labels) {
      let tag = tags.get(label.id);
      if (!tag) {
        tag = document.createElement('span');
        tag.textContent = bodyName(label.id);
        layer.appendChild(tag);
        tags.set(label.id, tag);
      }
      const show = label.visible && label.distance > TOO_CLOSE;
      tag.style.opacity = show ? '0.85' : '0';
      if (show) tag.style.transform = `translate(${Math.round(label.x + 10)}px, ${Math.round(label.y - 18)}px)`;
    }
  });
}
