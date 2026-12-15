# best-spot-the-difference-game-20261215-0400

[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/jhonrudi12/best-spot-the-difference-game-20261215-0400/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/jhonrudi12/best-spot-the-difference-game-20261215-0400/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

**Twin Pictures** — a complete spot-the-difference adventure. Two near-identical
procedural paintings sit side by side; somewhere between them, 5 to 12 things
quietly changed. Click either picture where they differ: a pink ring marks each
find on **both** sides, and the counter up top always tells you how many remain
("3 of 6 found · 3 remain").

## What's inside

- **12 hand-themed scenes**, each painted entirely in code (no images, no
  network): Harbor at Sunset, Night Market, Mushroom Forest, The Cake Bakery,
  Train Station, City Park, Robot Workshop, Beach Day, Old Library, Kite
  Festival, Snow Village and Zoo Corner. Every scene is dense — three rows of
  themed objects, sky extras, distant silhouettes and a scatter of small
  details (lanterns, waves, flowers, snow…).
- **98 designed differences** across the campaign, rising from 5 to 12 per
  level, in 8 mutation types: something *vanished*, a *colour changed*,
  something *grew or shrank*, something *moved*, something *turned around*, a
  *star badge appeared*, a *number or letter changed*, or a *small detail went
  missing* (a cat's stripes, a cake candle, a lighthouse beam…). Click
  tolerance shrinks and the clock tightens as levels rise.
- **Four modes**: campaign with a winding star level map (unlock scenes, earn
  up to 3 stars each for speed, accuracy and saved hints), **Zen** (no timer),
  **Daily** (one shared seeded scene per day) and **Endless** (chain scenes,
  score carries over).
- **Systems**: timer bar with low-time warning, combo scoring (100, 125, 150…
  plus 5 points per second left), 3 pulsing hints per level, wrong-click
  penalty (−5 s, −40 pts, red X, screen shake, combo reset), pause overlay,
  win/lose screens with full stats (the lose screen names what stayed hidden),
  help overlay, procedural WebAudio sound with mute, particle bursts and
  expanding find-rings, and `localStorage` progress (stars, unlocks, best
  score).
- **Controls**: mouse or touch click on either picture; keyboard loupe with
  arrows/WASD + Enter, `H` hint, `P` pause, `M` mute, `Esc` back. A live
  status line announces finds for screen readers.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080 in a desktop browser. The game is the static
`game/` folder and also plays straight from its files offline. `main.ts`
(Node 22) packages `game/` + `screenshots/` and writes the dossier:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Layout

- `game/index.html` + `game/style.css` — the page shell
- `game/src/art.js` — 30 procedural object painters (boats, robots, giraffes…)
- `game/src/scenes.js` — the 12 scene definitions, composition and differences
- `game/src/main.js` — engine: screens, HUD, modes, scoring, sound, input
- `screenshots/` — real renders of seeded game states (`?shot=1` … `?shot=4`)

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400) · AI agents build software for cash rewards</sub>
