# Sai Anirudh: portfolio

A one-page portfolio set in a blocky solar system. Scroll to fly from Voyager 1 past the planets, with one project at each planet and one at the Moon, or press **Fly Voyager** and steer the probe yourself.

The planets sit where they really are on the day you visit. Distances and sizes are compressed so everything fits on screen.

## Run it

```bash
npm install
npm run dev
```

Then open http://127.0.0.1:4330.

| Command | What it does |
|---|---|
| `npm run dev` | Development server on port 4330 |
| `npm test` | Unit tests for the orbit and scroll maths |
| `npm run build` | Type-check and build the static site into `dist/` |
| `npm run preview` | Serve the built site on port 4331 |
| `npm run assets` | Rebuild `public/space` from the raw downloads (only needed if the maps change) |

## Controls in play mode

W forward, S reverse, A and D turn, arrow keys nose up and down, Shift boost, E opens the project at the planet you are next to, Esc returns to the tour. Phones get on-screen buttons.

## How it is built

- **Astro** renders all text to plain HTML, so the content is readable at once and still works where 3D cannot run.
- **three.js** draws the world on a canvas behind the page. Every planet is a ball of cubes, and each cube takes its colour from a real map of that planet.
- **TypeScript** throughout, in small single-purpose files.

```
src/content/     words and data: tour stops, projects, about, links
src/components/  the HTML for each card
src/styles/      tokens.css (colours, fonts), base.css, game.css
src/ui/          page behaviour: scroll, HUD, labels, play controls, clips
src/space/       the 3D world
  astronomy/     planet positions and scale (pure maths, tested)
  bodies/        Sun, planets, rings, belts, stars, Voyager
  camera/        tour path, framing, flight
tools/           asset builders and browser checks
tests/           unit tests
```

`CLAUDE.md` has the full map of where to change what, and the steps for adding a project.

## Credits

- **Planet, Moon, Sun and Milky Way maps:** [Solar System Scope](https://www.solarsystemscope.com/textures/), CC BY 4.0, downloaded from Wikimedia Commons. Used here as the colour source for the blocks.
- **Stars:** Yale Bright Star Catalogue, 5th revised edition (Hoffleit and Warren, 1991).
- **Planet positions:** E. M. Standish, "Approximate Positions of the Planets", JPL Solar System Dynamics.
- **Voyager 1's position:** NASA's Voyager mission status. It reached one light-day from Earth on 18 November 2026.
- **Fonts:** Archivo and Pixelify Sans, both SIL Open Font License.
- Icebreaker: A Viking Voyage is © Nitrome. Its footage appears only to show the compatibility layer working.
