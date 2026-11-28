# Gobble Dash — Turkey Escape

[![make.fun](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/sparxi-cle/turkey-run-game-entry/rank.svg)](https://make.fun/bounty/turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/sparxi-cle/turkey-run-game-entry/reward.svg)](https://make.fun/bounty/turkey-run-game-01)

A 2D Canvas turkey escape game. You are a turkey on Thanksgiving morning.
The farmer is behind you with a pitchfork. Run 1000 m through the farmyard,
the kitchen, and into the woods — or become dinner.

## How to play

- **SPACE / ↑ / W / click** — jump (over fences, hay bales, ovens, pots)
- **↓ / S** — duck (under the hanging carving knives)
- **R** — run again after being caught or escaping
- **M** — mute

Grab corn for +10 points. Clearing a hazard is +2. Escaping is +500 plus a
time bonus. Three stumbles and the farmer catches you.

## Run it

```
node serve.ts
```

Then open http://localhost:8080. No build step, no network, no libraries —
plain Canvas 2D and synthesized WebAudio.

## Files

- `game/index.html` — page shell
- `game/src/config.js` — tuning, palette, stages
- `game/src/state.js` — game state + reset
- `game/src/world.js` — spawning, physics, collision, win/lose
- `game/src/render.js` — all drawing
- `game/src/input.js` — keyboard + mouse
- `game/src/audio.js` — synthesized sound effects
- `game/src/shots.js` — deterministic `?shot=` scenes for screenshots
- `game/src/main.js` — game loop
- `main.ts` — build entry (copies game/ + screenshots/ to /output, writes dossier.json)
- `serve.ts` — static dev server

## Screenshots

Deterministic scenes via `?shot=title|run|chase|escape` (see `shots.json`).
