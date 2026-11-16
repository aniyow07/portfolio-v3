import { describe, expect, it } from 'vitest';
import { tourPosition } from '../src/ui/scrollProgress';

// Three sections 1000 px tall with 800 px gaps, on a screen 1000 px tall.
const sections = [
  { top: 0, bottom: 1000 },
  { top: 1800, bottom: 2800 },
  { top: 3600, bottom: 4600 },
];
const at = (scrollY: number) => tourPosition(sections, scrollY, 1000);

describe('tourPosition', () => {
  it('holds at a stop while the middle of the screen is inside its section', () => {
    expect(at(0)).toBe(0);
    expect(at(400)).toBe(0);
    expect(at(1500)).toBe(1);
    expect(at(2200)).toBe(1);
  });

  it('moves evenly through the gap between two sections', () => {
    expect(at(900)).toBeCloseTo(0.5, 5);
    expect(at(700)).toBeCloseTo(0.25, 5);
    expect(at(2700)).toBeCloseTo(1.5, 5);
  });

  it('clamps before the first stop and after the last', () => {
    expect(at(-500)).toBe(0);
    expect(at(99999)).toBe(2);
  });

  it('never goes backwards as the page scrolls down', () => {
    let previous = -1;
    for (let y = -200; y < 5000; y += 37) {
      const t = at(y);
      expect(t).toBeGreaterThanOrEqual(previous);
      previous = t;
    }
  });

  it('copes with no sections and with sections that touch', () => {
    expect(tourPosition([], 100, 1000)).toBe(0);
    const touching = [{ top: 0, bottom: 1000 }, { top: 1000, bottom: 2000 }];
    expect(tourPosition(touching, 600, 1000)).toBe(1);
  });
});
