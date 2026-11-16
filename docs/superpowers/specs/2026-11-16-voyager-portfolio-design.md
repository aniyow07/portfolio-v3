# Voyager portfolio: design

Date: 2026-11-16. Owner: Sai Anirudh (Ani). Status: approved direction, built natively in one session.

## Intent

A portfolio site for Sai Anirudh that helps land AI/ML engineering internships. Ani's idea, in their words: "a space like website and camera is looking the voyager and u can see our solar system and can play around kind of and 3d stuff, it should look good and not ai slop".

Recruiters and engineers must be able to read the work quickly. The 3D world is the setting, and the content stays real HTML.

## Goals

- Opening shot beside Voyager 1 with the solar system visible behind it.
- Scrolling flies the camera through the solar system. Each stop holds one part of the portfolio.
- An Explore mode where the visitor can drag, zoom, click a body to fly to it, and speed up time.
- Looks real: catalogue star positions, planets at their true positions for today's date, NASA's Voyager model, real surface maps, restrained lighting.
- Fast and usable on phones. Readable when WebGL is missing.
- Modular code that another model can follow and change. README and CLAUDE.md explain it.

## Non-goals

- A to-scale simulation. Distances and sizes are compressed, and the page says so.
- A plain second site. One page, with a graceful fallback.
- Hosting or pushing. Local only.

## Anti-goals (things Ani has rejected before)

- Heavy bloom, blurred clips, clips on 3D screens, cursor glow rings, sound.
- Hype copy. Sentences stay plain.
- Purple nebula stock-space look, glass cards, anything that reads as generated.

## Approaches considered

1. **Astro shell with a three.js scene (chosen).** Astro renders all text to HTML at build time. One three.js module draws the world on a fixed canvas behind it. Content is readable at once, works without WebGL, and each section is its own file.
2. **Vite with everything rendered by JavaScript**, like `portfolio-3d`. Simpler setup, but nothing shows until the script runs and there is no fallback.
3. **React Three Fiber.** Nice component model, but a heavy runtime for one scene, and harder for a later model to trace than plain modules.

## The tour

Twelve stops. The camera starts at Voyager, dives through the Kuiper belt, visits the planets inward to Mercury, swings past the Sun, leaves by the ice giants and returns to Voyager.

| # | Stop id | Body | Content |
|---|---------|------|---------|
| 0 | hero | Voyager 1, wide shot | Name, one line, links |
| 1 | about | Voyager 1, antenna side | Education, experience, skills |
| 2 | open-source | Kuiper belt | Pull requests to other projects |
| 3 | archon | Saturn | Archon |
| 4 | agentreel | Jupiter | AgentReel |
| 5 | winsearch | Mars | Winsearch |
| 6 | morphe | Earth and Moon | Morphe |
| 7 | halo | Venus | Halo |
| 8 | compressivevision | Mercury | CompressiveVision |
| 9 | icebreaker | Uranus | IceBreaker |
| 10 | prime | Neptune | Prime gaps |
| 11 | contact | Voyager 1, golden record | Contact |

Project order is Ani's own ranking. The Sun pass between Mercury and Uranus is a camera waypoint with no content.

## How it works

- **Coordinates.** Scene axes are ecliptic J2000. Planet positions come from JPL's approximate Keplerian elements for the current date. Stars come from the Yale Bright Star Catalogue. Voyager 1 sits on its real outbound direction.
- **Scale.** One function maps AU to scene units with a power law, and one maps kilometres to scene radii. Their inverses feed the on-screen distance and light-time readout.
- **Scroll to camera.** Sections are in normal document flow with travel gaps between them. Scroll position becomes a tour parameter `t`. `t` picks two neighbouring stops and blends their camera poses along a lifted arc. The camera follows with damping.
- **Explore.** Hides the panels, locks scroll, and hands the camera to an orbit controller around the focused body. Labels are clickable. A time control advances the date that drives the ephemeris.
- **Rendering.** No post-processing chain. The Sun's glare is a sprite. Planets use small custom shaders for terminator, limb and atmosphere. Earth adds night lights, ocean glint and clouds. Saturn's rings and planet shadow each other analytically.
- **Fallback.** Without WebGL2 the canvas is removed, travel gaps collapse and the page reads as a normal dark page. With reduced motion the camera cuts between stops.

## Look

- Black space, off-white text, thin lines. Colour comes from the planets. Each stop's accent is taken from its body.
- One type family, Archivo, with the width axis doing the work: expanded for names and titles, normal for prose, condensed with tabular figures for data.
- Text sits directly on space with a soft scrim on its side. No cards.

## Assets and licences

- Voyager model: NASA Visualization Technology Applications and Development (VTAD), science.nasa.gov/resource/voyager-3d-model. NASA media, not copyrighted.
- Planet, Moon, Sun and Milky Way maps: Solar System Scope, CC BY 4.0, fetched from Wikimedia Commons.
- Stars: Yale Bright Star Catalogue, 5th revised edition (Hoffleit and Warren 1991).
- Orbital elements: JPL "Approximate Positions of the Planets" (Standish).

## Left to the builder

Exact camera framings, shader tuning, copy edits within the plain-language rule, and how many textures load at which size.
