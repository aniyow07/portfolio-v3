// Builds the whole solar system and keeps it in step with a date.
//
// This is the only module that knows which bodies exist. Everything else asks
// it where a body is (`positionOf`) or how big it is (`radiusOf`).

import { AmbientLight, Group, PointLight, Vector3, type Camera } from 'three';
import type { BodyId } from '../astronomy/bodies';
import { PLANET_IDS, type PlanetId } from '../astronomy/elements';
import { planetPosition } from '../astronomy/ephemeris';
import { moonDirection } from '../astronomy/moon';
import { voyager1Position } from '../astronomy/voyager1';
import { auToScene } from '../astronomy/scale';
import { directionToScene, toScene } from '../coords';
import type { Quality } from '../quality';
import { createBelts } from './belts';
import { createMilkyWay } from './milkyWay';
import { createOrbits, type Orbits } from './orbits';
import { createPlanet, type Planet } from './planet';
import { addSaturnRings } from './saturnRings';
import { createStars } from './stars';
import { createSun, type Sun } from './sun';
import { createVoyager, type Voyager } from './voyager';

/** How far the Moon sits from Earth in the scene (it would be inside Earth at true scale). */
const MOON_DISTANCE = 1.9;
/** Middle of the Kuiper belt, in AU. */
export const KUIPER_AU = 42;

export interface SolarSystem {
  root: Group;
  sun: Sun;
  planets: Record<PlanetId, Planet>;
  moon: Planet;
  voyager: Voyager;
  orbits: Orbits;
  /** The date the bodies are currently placed for. */
  date: Date;
  setDate(date: Date): void;
  /** Per-frame work: spins, glare. `seconds` is real time since the last frame. */
  update(seconds: number, camera: Camera): void;
  positionOf(id: BodyId, out?: Vector3): Vector3;
  radiusOf(id: BodyId): number;
}

export async function createSolarSystem(quality: Quality, pixelRatio: number, date: Date): Promise<SolarSystem> {
  const root = new Group();
  root.add(createMilkyWay());

  const stars = await createStars(pixelRatio);
  const voyager = createVoyager();
  root.add(stars.points, voyager.anchor);

  const sun = createSun();
  root.add(sun.group);

  // Sunlight for every block. No distance falloff: the scene's distances are
  // compressed, so real falloff would leave the outer planets black.
  // The ambient light keeps night sides readable, as games do.
  root.add(new PointLight('#fff6e8', Math.PI * 1.15, 0, 0), new AmbientLight('#ffd9b0', 0.85));

  const planets = {} as Record<PlanetId, Planet>;
  for (const id of PLANET_IDS) {
    planets[id] = createPlanet(id, quality);
    root.add(planets[id].anchor);
  }
  addSaturnRings(planets.saturn);
  const moon = createPlanet('moon', quality, { spins: false });
  root.add(moon.anchor);

  const orbits = createOrbits(date);
  const belts = createBelts(quality);
  root.add(orbits.group, belts.group);

  const system: SolarSystem = {
    root,
    sun,
    planets,
    moon,
    voyager,
    orbits,
    date,
    setDate(next) {
      system.date = next;
      for (const id of PLANET_IDS) toScene(planetPosition(id, next), planets[id].anchor.position);
      directionToScene(moonDirection(next), moon.anchor.position).multiplyScalar(MOON_DISTANCE).add(planets.earth.anchor.position);
      toScene(voyager1Position(next), voyager.anchor.position);
      voyager.pointDishAt(sun.group.position);
      orbits.setDate(next);
    },
    update(seconds, camera) {
      for (const id of PLANET_IDS) planets[id].update(seconds);
      sun.update(seconds, camera);
      belts.update(seconds);
    },
    positionOf(id, out = new Vector3()) {
      if (id === 'sun') return out.set(0, 0, 0);
      if (id === 'moon') return out.copy(moon.anchor.position);
      if (id === 'voyager1') return out.copy(voyager.anchor.position);
      if (id === 'kuiper') {
        // A point in the belt under the line from the Sun to Voyager, down in the plane of the planets.
        out.copy(voyager.anchor.position).setY(0).normalize();
        return out.multiplyScalar(auToScene(KUIPER_AU));
      }
      return out.copy(planets[id].anchor.position);
    },
    radiusOf(id) {
      if (id === 'sun') return sun.radius;
      if (id === 'moon') return moon.radius;
      if (id === 'voyager1') return voyager.radius;
      if (id === 'kuiper') return 1;
      return planets[id].radius;
    },
  };
  system.setDate(date);
  return system;
}
