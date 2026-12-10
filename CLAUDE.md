# Portfolio v3: Voyager tour

Sai Anirudh's portfolio. One page: a blocky 3D solar system behind real HTML. Scrolling flies a camera from Voyager 1 past the planets, one portfolio section per stop. "Fly Voyager" lets the visitor steer.

## Commands

- `npm run dev` serves on http://127.0.0.1:4330
- `npm test` runs the unit tests (astronomy and scroll maths)
- `npm run build` type-checks and builds to `dist/`. Run it before tagging.
- `node tools/playtest.mjs` checks play mode with real key presses (dev server must be running)
- `node tools/shot.mjs <out-dir> '<json shots>'` takes screenshots through headless Edge
- `npm run assets` rebuilds `public/space` from the raw downloads in `C:\Portfolio\assets\space\raw`

## Rules from Ani

- No Claude attribution in commits. Commit often with clear messages.
- Push to `origin` (github.com/aniyow07/portfolio-v3; pushing to main deploys to Pages) after each commit, once Ani has approved pushing in the thread.
- Copy stays plain. No hype. Facts must match the project READMEs and `public/resume.pdf`. Keep the phone number off the site.
- No sound, no cursor effects, no bloom pass, no clips on 3D surfaces.
- Keep files small and single-purpose. Explain intent in a short comment at the top of each file.

## Where things live

| To change | Edit |
|---|---|
| Order of stops, which planet holds what, camera angle per stop | `src/content/tour.ts` |
| A project's text, stats, clip | `src/content/projects/<id>.ts` |
| Name, links, intro | `src/content/site.ts` |
| About text | `src/content/about.ts` |
| Open-source list | `src/content/contributions.json` |
| Card markup | `src/components/panels/*.astro` |
| Colours, fonts, sizes | `src/styles/tokens.css` (font files in `src/styles/fonts.css`) |
| Card, button, HUD styling | `src/styles/game.css` |
| How a planet is built from blocks | `src/space/bodies/planet.ts`, per-planet settings in `looks.ts` |
| Voyager's shape | `src/space/bodies/voyager.ts` |
| Scene scale (AU to scene units) | `src/space/astronomy/scale.ts` |
| Flight feel in play mode | `src/space/camera/flight.ts` |
| Detail level per device | `src/space/quality.ts` |

## How it fits together

- `src/pages/index.astro` renders one `<section class="stop">` per entry in `TOUR`, plus the canvas, HUD and play controls.
- `src/ui/boot.ts` starts the world and passes the `Space` handle to small UI modules (`tourScroll`, `hud`, `labels`, `play`, `clips`). UI modules never import three.js.
- `src/space/index.ts` is the only door into the 3D world: `startSpace(canvas, stops)` returns `Space` (`setTour`, `setMode`, `steer`, `onFrame`).
- `src/space/astronomy` is pure maths with no three.js: planet positions (JPL elements), frames, scale. It is unit tested.
- `src/space/bodies/system.ts` builds every body and answers `positionOf(id)` and `radiusOf(id)`.
- `src/space/voxels.ts` is how all blocks are made (`Blocks.add`, `Blocks.build`).
- Scroll to camera: `ui/scrollProgress.ts` turns scroll into a tour position `t`; `space/camera/tour.ts` turns `t` into a camera pose; `framing.ts` computes each stop's pose.

## Adding a project

1. Copy a file in `src/content/projects`, change it, and import it in `projects/index.ts`.
2. Add a stop with the same `id` to `TOUR` in `src/content/tour.ts`, with `panel: 'project'` and a body.
3. Put its clip and poster in `public/media`.

## Gotchas

- Scene axes are ecliptic: the planets orbit in the XZ plane and +Y is north. Convert with `src/space/coords.ts`, never by hand.
- Map lookups: longitude 0 faces +X, east runs towards -Z (`mapCoords` in `planet.ts`).
- The Milky Way map is in galactic coordinates, centre in the middle, longitude increasing to the left.
- The tall-screen breakpoint lives in two places that must agree: `layoutFor` in `framing.ts` and the `max-aspect-ratio: 19/20` query in `game.css`.
- Long bash heredocs containing apostrophes fail in this environment. Write files with the Write tool.
- The in-app browser pane does not repaint while hidden. Use `tools/shot.mjs` for screenshots.
- Without WebGL2 the page adds `no-space` to `<html>` and reads as a plain page. Keep that path working.

## History

Design and plan: `docs/superpowers/`. They describe the earlier realistic direction; Ani then asked for a blocky game look, which is what the code implements. Tag `v0.1-first-working` is the restore point.
