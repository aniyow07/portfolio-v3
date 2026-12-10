import { describe, expect, it } from 'vitest';
import { planetPosition, orbitPath, julianCenturies } from '../src/space/astronomy/ephemeris';
import { auToScene, sceneToAu, radiusToScene } from '../src/space/astronomy/scale';
import { equatorialToEcliptic, eclipticToScene, lonLat } from '../src/space/astronomy/frames';
import { voyager1Position } from '../src/space/astronomy/voyager1';
import { PLANET_IDS } from '../src/space/astronomy/elements';

const length = (v: readonly number[]) => Math.hypot(v[0], v[1], v[2]);
const J2000 = new Date('2000-01-01T12:00:00Z');

describe('planet positions', () => {
  it('keeps Earth about one AU from the Sun all year', () => {
    for (let month = 0; month < 12; month++) {
      const r = length(planetPosition('earth', new Date(Date.UTC(2026, month, 15))));
      expect(r).toBeGreaterThan(0.98);
      expect(r).toBeLessThan(1.02);
    }
  });

  it('puts Earth at its catalogue longitude at J2000', () => {
    expect(julianCenturies(J2000)).toBeCloseTo(0, 6);
    const { lon, lat } = lonLat(planetPosition('earth', J2000));
    expect(lon).toBeCloseTo(100.46, 0);
    expect(Math.abs(lat)).toBeLessThan(0.01);
  });

  it('puts the Sun in front of Scorpius as seen from Earth in mid November', () => {
    // On 16 November the Sun's geocentric longitude is close to 234 degrees,
    // so Earth's heliocentric longitude is 180 degrees away, near 54.
    const { lon } = lonLat(planetPosition('earth', new Date('2026-11-16T00:00:00Z')));
    expect(lon).toBeGreaterThan(52);
    expect(lon).toBeLessThan(56);
  });

  it('gives every planet a distance inside its perihelion and aphelion', () => {
    const range: Record<string, [number, number]> = {
      mercury: [0.3, 0.47], venus: [0.71, 0.73], earth: [0.98, 1.02], mars: [1.38, 1.67],
      jupiter: [4.95, 5.46], saturn: [9.0, 10.1], uranus: [18.2, 20.1], neptune: [29.7, 30.4],
    };
    for (const id of PLANET_IDS) {
      const r = length(planetPosition(id, new Date('2026-11-16T00:00:00Z')));
      expect(r, id).toBeGreaterThan(range[id][0]);
      expect(r, id).toBeLessThan(range[id][1]);
    }
  });

  it('brings Neptune back to the same place after about 165 years', () => {
    const a = planetPosition('neptune', new Date('1900-01-01T00:00:00Z'));
    const b = planetPosition('neptune', new Date('2064-10-15T00:00:00Z'));
    expect(length([a[0] - b[0], a[1] - b[1], a[2] - b[2]])).toBeLessThan(1.5);
  });

  it('never returns NaN, even for dates far outside the fitted range', () => {
    for (const date of [new Date('0500-01-01'), new Date('4000-01-01'), new Date(NaN)]) {
      for (const id of PLANET_IDS) {
        for (const value of planetPosition(id, date)) expect(Number.isFinite(value)).toBe(true);
      }
    }
  });

  it('draws an orbit path that passes through the planet', () => {
    const date = new Date('2026-11-16T00:00:00Z');
    const p = planetPosition('mars', date);
    const path = orbitPath('mars', date, 720);
    const nearest = Math.min(...path.map((q) => length([q[0] - p[0], q[1] - p[1], q[2] - p[2]])));
    expect(nearest).toBeLessThan(0.02);
  });
});

describe('scale', () => {
  it('inverts cleanly', () => {
    for (const au of [0.39, 1, 5.2, 30, 172]) expect(sceneToAu(auToScene(au))).toBeCloseTo(au, 6);
  });
  it('keeps the planets in order and Mercury clear of the Sun', () => {
    expect(auToScene(0.31)).toBeGreaterThan(radiusToScene(695700) * 2);
    expect(auToScene(30)).toBeGreaterThan(auToScene(19));
  });
  it('keeps giant planets larger than rocky ones', () => {
    expect(radiusToScene(69911)).toBeGreaterThan(radiusToScene(6371) * 2);
  });
  it('keeps planet sizes roughly proportional, with the Sun still the largest', () => {
    const earth = radiusToScene(6371);
    expect(radiusToScene(69911) / earth).toBeGreaterThan(5);
    expect(radiusToScene(2439.7) / earth).toBeLessThan(0.6);
    expect(radiusToScene(695700)).toBeGreaterThan(radiusToScene(69911) * 1.8);
  });
});

describe('frames', () => {
  it('maps the north ecliptic pole to +Y in the scene', () => {
    const [x, y, z] = eclipticToScene([0, 0, 1]);
    expect([x, y, z]).toEqual([0, 1, -0]);
  });
  it('keeps the vernal equinox on +X in both frames', () => {
    const v = equatorialToEcliptic(0, 0);
    expect(v[0]).toBeCloseTo(1, 9);
    expect(v[1]).toBeCloseTo(0, 9);
    expect(v[2]).toBeCloseTo(0, 9);
  });
  it('places the north celestial pole 23.44 degrees from the ecliptic pole', () => {
    const v = equatorialToEcliptic(0, 90);
    expect((Math.acos(v[2]) * 180) / Math.PI).toBeCloseTo(23.44, 1);
  });
});

describe('Voyager 1', () => {
  it('is about 172 AU out, north of the ecliptic, in November 2026', () => {
    const p = voyager1Position(new Date('2026-11-18T00:00:00Z'));
    expect(length(p)).toBeGreaterThan(171.5);
    expect(length(p)).toBeLessThan(173.5);
    const { lat, lon } = lonLat(p);
    expect(lat).toBeGreaterThan(33);
    expect(lat).toBeLessThan(37);
    expect(lon).toBeGreaterThan(250);
    expect(lon).toBeLessThan(262);
  });
  it('moves outward by about 3.6 AU a year', () => {
    const a = length(voyager1Position(new Date('2026-01-01T00:00:00Z')));
    const b = length(voyager1Position(new Date('2027-01-01T00:00:00Z')));
    expect(b - a).toBeGreaterThan(3.4);
    expect(b - a).toBeLessThan(3.7);
  });
});
