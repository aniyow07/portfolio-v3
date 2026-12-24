// The tour: every stop of the scroll journey, in order.
//
// This list is the one place that decides which sections exist, in what
// order, which body each one sits at and how the camera frames it.
// The page renders one section per stop, and the 3D scene flies between them.
//
// To add a stop: add an entry here, and (for a new kind of content) a panel
// in src/components/panels. To reorder stops, reorder this list.

import type { BodyId } from '../space/astronomy/bodies';

export interface Shot {
  /** Camera distance from the body, in body radii. */
  distance: number;
  /**
   * Angle around the body, in degrees, measured from the side that faces the Sun.
   * 0 looks at the fully lit face, 180 looks back towards the Sun.
   * Positive values put the Sun on the left of the picture.
   */
  around: number;
  /** Degrees above the plane of the planets. */
  above: number;
}

export interface Stop {
  /** Also the section's id in the page, so `#archon` links work. */
  id: string;
  /** Short name shown in the stop list and the HUD. */
  label: string;
  body: BodyId;
  /** Which panel fills the section. `project` panels look up the project with the same id. */
  panel: 'hero' | 'about' | 'open-source' | 'project' | 'contact';
  /** Where the body sits on wide screens; the text takes the other side. */
  side: 'left' | 'right';
  shot: Shot;
}

export const TOUR: Stop[] = [
  { id: 'top', label: 'Voyager 1', body: 'voyager1', panel: 'hero', side: 'right', shot: { distance: 3.4, around: 167, above: 10 } },
  { id: 'about', label: 'About', body: 'voyager1', panel: 'about', side: 'left', shot: { distance: 3, around: -48, above: 22 } },
  { id: 'open-source', label: 'Open source', body: 'kuiper', panel: 'open-source', side: 'right', shot: { distance: 7, around: 158, above: 10 } },
  { id: 'archon', label: 'Archon', body: 'saturn', panel: 'project', side: 'right', shot: { distance: 6.6, around: 50, above: 18 } },
  { id: 'sinter', label: 'Sinter', body: 'jupiter', panel: 'project', side: 'left', shot: { distance: 4.4, around: -52, above: 10 } },
  { id: 'agentreel', label: 'AgentReel', body: 'mars', panel: 'project', side: 'right', shot: { distance: 4.4, around: 48, above: 12 } },
  // The Moon isn't enlarged for framing the way planets are (see tour.ts in src/space/camera), so the camera stands further back.
  { id: 'localwm', label: 'LocalWM', body: 'moon', panel: 'project', side: 'left', shot: { distance: 14, around: -48, above: 12 } },
  { id: 'morphe', label: 'Morphe', body: 'earth', panel: 'project', side: 'right', shot: { distance: 4.4, around: 46, above: 14 } },
  { id: 'winsearch', label: 'Winsearch', body: 'venus', panel: 'project', side: 'left', shot: { distance: 4.4, around: -50, above: 10 } },
  { id: 'halo', label: 'Halo', body: 'mercury', panel: 'project', side: 'right', shot: { distance: 4.4, around: 50, above: 12 } },
  { id: 'compressivevision', label: 'CompressiveVision', body: 'uranus', panel: 'project', side: 'left', shot: { distance: 4.4, around: -52, above: 12 } },
  { id: 'icebreaker', label: 'IceBreaker', body: 'neptune', panel: 'project', side: 'right', shot: { distance: 4.4, around: 50, above: 10 } },
  { id: 'contact', label: 'Contact', body: 'voyager1', panel: 'contact', side: 'left', shot: { distance: 3.6, around: -150, above: 10 } },
];
