// Every project, looked up by id. The order on the page comes from
// src/content/tour.ts, not from here.
//
// To add a project: copy one of the files in this folder, change its details,
// import it below, and add a stop with the same id to the tour.

import type { Project } from '../types';
import agentreel from './agentreel';
import archon from './archon';
import compressivevision from './compressivevision';
import halo from './halo';
import icebreaker from './icebreaker';
import localwm from './localwm';
import morphe from './morphe';
import sinter from './sinter';
import winsearch from './winsearch';

export const PROJECTS: Record<string, Project> = Object.fromEntries(
  [archon, sinter, agentreel, localwm, morphe, winsearch, halo, compressivevision, icebreaker].map((p) => [p.id, p]),
);
