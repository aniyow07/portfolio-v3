// Turns the page's scroll position into a tour position.
//
// Each stop is a section of the page, with an empty gap after it. While the
// middle of the screen is inside a section, the tour holds at that stop.
// While it is in a gap, the tour moves from that stop to the next.

export interface SectionBox {
  /** Distance from the top of the page to the section's top and bottom edges. */
  top: number;
  bottom: number;
}

/**
 * @returns 0 at the first stop, 1 at the second and so on; fractions are flights between stops
 */
export function tourPosition(sections: SectionBox[], scrollY: number, viewportHeight: number): number {
  if (sections.length === 0) return 0;
  const middle = scrollY + viewportHeight / 2;
  if (middle <= sections[0].bottom) return 0;
  for (let i = 0; i < sections.length - 1; i++) {
    const gapStart = sections[i].bottom;
    const gapEnd = sections[i + 1].top;
    if (middle < gapEnd) return gapEnd > gapStart ? i + (middle - gapStart) / (gapEnd - gapStart) : i + 1;
    if (middle <= sections[i + 1].bottom) return i + 1;
  }
  return sections.length - 1;
}
