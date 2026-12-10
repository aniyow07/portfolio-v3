// The scene is not to scale, and this file is the one place that decides how.
//
// Real distances would put Neptune 77 times farther out than Mercury and make
// every planet a speck, so both distances and sizes are compressed with power
// laws. The order of everything is kept, and the functions can be inverted,
// which lets the page show true distances for wherever the camera is.

/**
 * Scene units for 1 AU. The low power spreads the inner orbits out (Earth sits at 20)
 * while the outer system stays about the same size, which leaves room for a big Sun.
 */
const DISTANCE_UNIT = 20;
const DISTANCE_POWER = 0.4;

const EARTH_RADIUS_KM = 6371;
/** Scene radius of an Earth-sized body. */
const SIZE_UNIT = 0.6;
/**
 * Below 1 so planet sizes stay roughly in proportion without the small ones vanishing:
 * Jupiter comes out about 5 Earths across (11 in reality), Mercury about half an Earth.
 */
const SIZE_POWER = 0.7;
/** The Sun would swallow the inner orbits even when compressed, so radii are capped.
 *  Only the Sun reaches the cap: about twice Jupiter's size, with Mercury's orbit still clear. */
const MAX_RADIUS = 6;

/** Distance from the Sun in AU to scene units. */
export const auToScene = (au: number): number => DISTANCE_UNIT * Math.abs(au) ** DISTANCE_POWER;

/** Scene distance from the Sun back to AU. */
export const sceneToAu = (units: number): number => (Math.abs(units) / DISTANCE_UNIT) ** (1 / DISTANCE_POWER);

/** A body's real radius in kilometres to its radius in the scene. */
export const radiusToScene = (km: number): number => Math.min(MAX_RADIUS, SIZE_UNIT * (km / EARTH_RADIUS_KM) ** SIZE_POWER);

/** Seconds light needs to cross one AU. */
export const LIGHT_SECONDS_PER_AU = 499.004784;
