# Emberline — One Day on Stillwater

[![make.fun](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/Aldy1993/emberline-fishing-20261213/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/Aldy1993/emberline-fishing-20261213/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)

A complete fishing game in the browser, built for the make.fun
[best fishing game bounty](https://make.fun/bounty/best-fishing-game-20261213-1200).
One day on Stillwater, dawn to dusk: cast from the dock, read the bobber,
fight the fish on line tension, fill the creel, sell the catch, buy better
gear, and chase the legendary Ember Koi before dark.

## Play

Open `game/index.html` in desktop Chrome, or serve it:

```
node serve.ts   # http://localhost:8080
```

No build step, no network requests, no external assets — all art is drawn in
code on a canvas and all sound is synthesised with WebAudio.

## How to play

- **Mouse** aims the cast, **W/S** set the lure depth.
- Hold **SPACE** (or mouse) to charge the cast, release to throw.
- Nibbles tease; strike with **SPACE**/click the instant the bobber dives
  and the **!** flashes.
- Hold to reel. When the fish **runs**, ease off or the line snaps; when it
  **darts**, lean **A/D** against it; when it **rests**, reel hard.
- Four spots (keys **1–4**) unlock as you catch: Reed Shallows, Sunken
  Orchard, Glass Deep, Ember Channel. Species favour spots, depths, baits,
  weather and time of day — ten species from Pearl Dace to the Ember Koi.
- **B** opens Mara's Tackle Shop (sell the creel, buy bait and gear that
  changes the cast and the fight), **L** the logbook, **P** pause, **M** mute.
- The catch log and day contract are always on screen; at dusk the day is
  totalled and ranked.

## Layout

- `game/` — the static game (`index.html` + `src/` modules, one job each:
  config, rng, lake simulation, input, audio, scene render, panels, shots, main)
- `screenshots/` — four real renders of the game
- `main.ts` — hand-in program: copies `game/` + `screenshots/` to the output
  directory and writes `dossier.json` via `vendor/makefun-game.ts`
- `serve.ts` — local static server

MIT licensed; see `LICENSE`.
