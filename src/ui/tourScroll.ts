// Keeps the 3D tour in step with the page's scroll position.

import type { Space } from '../space';
import { tourPosition, type SectionBox } from './scrollProgress';

export function followScroll(space: Space): void {
  const sections = [...document.querySelectorAll<HTMLElement>('.stop')];
  let boxes: SectionBox[] = [];

  function measure() {
    boxes = sections.map((section) => {
      const top = section.getBoundingClientRect().top + window.scrollY;
      return { top, bottom: top + section.offsetHeight };
    });
    update();
  }
  function update() {
    space.setTour(tourPosition(boxes, window.scrollY, window.innerHeight));
  }

  measure();
  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', measure);
  // Cards change height when a "How it works" box opens or a font finishes loading.
  const observer = new ResizeObserver(measure);
  for (const section of sections) observer.observe(section);
}
