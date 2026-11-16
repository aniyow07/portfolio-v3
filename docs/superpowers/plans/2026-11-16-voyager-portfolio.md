# Voyager portfolio implementation plan

> **For agentic workers:** this plan is executed natively in one session (Ani handed over the how). Steps use checkbox syntax for tracking.

**Goal:** a single-page 3D portfolio where scrolling flies a camera from Voyager 1 through the solar system, with one portfolio section per stop and a free Explore mode.

**Architecture:** Astro renders every section to static HTML. A fixed WebGL2 canvas behind the page is drawn by one three.js module, `src/space`, which the page drives through a small handle. Astronomy maths is pure TypeScript with unit tests.

**Tech stack:** Astro 7, TypeScript, three.js, Vitest, sharp and glTF-Transform for the one-off asset build.

**Spec:** `docs/superpowers/specs/2026-11-16-voyager-portfolio-design.md`

## Global constraints

- All visible text is real HTML. Nothing important is drawn only in WebGL.
- No sound, no cursor effects, no post-processing bloom, no clips on 3D surfaces.
- Copy is plain. Facts must match the project READMEs and the published resume. The phone number stays off the site.
- No Claude attribution in commits. Never push.
- Dev server on port 4330. `npm run build` must pass before a tag.
- Each file has one job. Content lives in `src/content`, the world in `src/space`, DOM behaviour in `src/ui`.

## Review focus

- WebGL2 missing or context creation fails: the page must stay fully readable with no blank gaps.
- Narrow phones (360 px): panels must not overflow, and the planet must stay visible above the text.
- Fast scroll or a jump link across many stops: the camera must not pass through the Sun or flip.
- Dates outside 1800 to 2050 from the time control: the ephemeris must clamp and never return NaN.
- Tab hidden for a long time: the render loop must pause and resume without a time jump.

## File map

```
src/content/        site.ts, tour.ts, about.ts, projects/*.ts, contributions.json, types.ts
src/space/          index.ts (startSpace), quality.ts, loop.ts, textures.ts, labels.ts
src/space/astronomy elements.ts, ephemeris.ts, scale.ts, voyager1.ts, bodies.ts (physical data)
src/space/bodies    stars.ts, milkyWay.ts, sun.ts, planet.ts, earth.ts, saturnRings.ts,
                    orbits.ts, belts.ts, voyager.ts, system.ts (assembles everything)
src/space/shaders   one GLSL-in-TS file per material
src/space/camera    rig.ts, framing.ts, tour.ts, explore.ts
src/ui/             boot.ts, scrollProgress.ts, hud.ts, nav.ts, explore.ts, clips.ts,
                    lightbox.ts, openSourceLive.ts
src/components/     Astro components for panels and small parts
src/styles/         tokens.css, base.css, layout.css, panels.css, hud.css
tools/              build-textures.mjs, build-stars.mjs, build-voyager.mjs
tests/              astronomy and tour unit tests
```

## Interfaces that cross modules

```ts
// src/space/astronomy
planetPosition(id: PlanetId, date: Date): Vec3Au          // heliocentric ecliptic J2000, AU
voyager1Position(date: Date): Vec3Au
auToScene(au: number): number;  sceneToAu(units: number): number
radiusToScene(km: number): number
eclipticToScene(v: Vec3Au): THREE.Vector3                 // applies scale and axis swap

// src/content/tour.ts
interface Stop { id: string; body: BodyId; side: 'left' | 'right' | 'center'; shot: ShotId }
export const TOUR: Stop[]

// src/space/index.ts
startSpace(canvas: HTMLCanvasElement, tour: Stop[]): Promise<Space>
interface Space {
  setTour(t: number): void                  // 0 .. stops - 1, fractional while travelling
  setMode(mode: 'tour' | 'explore'): void
  focus(body: BodyId): void                 // explore mode: fly to a body
  setTimeScale(daysPerSecond: number): void
  onFrame(listener: (state: FrameState) => void): void
  dispose(): void
}
interface FrameState { distanceAu: number; date: Date; focus: BodyId; labels: LabelState[] }

// src/ui/scrollProgress.ts
tourPosition(sections: SectionBox[], scrollY: number, viewport: number): number
```

## Tasks

- [ ] **1. Asset build.** `tools/build-*.mjs` turn the raw downloads in `C:\Portfolio\assets\space\raw` into `public/space/` (WebP maps at 2k and 4k, a packed star file, a compressed Voyager model). Check: files exist, total under 12 MB, model loads.
- [ ] **2. Astronomy core, test first.** `tests/astronomy.test.ts`: Earth is 0.98 to 1.02 AU from the Sun on any date, Earth's longitude at J2000 is 100.46 deg within 0.1, Neptune's period is 164 to 166 years, `sceneToAu(auToScene(x))` returns `x`, dates beyond the valid range clamp. Then implement.
- [ ] **3. World skeleton.** Renderer, loop, stars, Sun, textured planets, orbit lines, with a temporary orbit camera. Check in the browser: recognisable constellations, planets lit from the Sun.
- [ ] **4. Voyager.** Load the model, light it with the Sun plus a weak fill and an environment for the metals.
- [ ] **5. Tour.** `content/tour.ts`, section markup, `scrollProgress` (test first: holds inside a section, travels in the gap, clamps at both ends), camera framing and arcs, labels, distance readout. Tag `v0.1-first-working` as the restore point.
- [ ] **6. Content.** All panels with real copy, clips, the Archon chart, open-source list with live refresh.
- [ ] **7. Explore mode.** Orbit controller, click to fly, time control, return to tour.
- [ ] **8. Polish.** Atmospheres, Earth, Saturn's rings and shadows, belts, Sun glare, Milky Way, label styling.
- [ ] **9. Phones, performance, fallbacks.** Quality tiers, lazy textures, no-WebGL and reduced-motion paths, 360 px check.
- [ ] **10. Docs.** README, CLAUDE.md, credits. Final build, tag.

Commit after every task and at natural points inside the larger ones.
