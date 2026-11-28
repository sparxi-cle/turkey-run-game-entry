// Gobble Dash — entry point. Canvas setup, game loop, sound hooks, ?shot= scenes.
import { CFG } from './config.js';
import { createState, resetRun } from './state.js';
import { rng, updateWorld } from './world.js';
import { draw } from './render.js';
import { bindInput } from './input.js';
import { sfx } from './audio.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = CFG.width;
canvas.height = CFG.height;

const state = createState();
let rand = rng(20261128);
let lastCorn = 0;
let lastLives = CFG.startLives;
let lastPhase = 'title';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
let frozen = false;
if (shot !== null) {
  frozen = applyShot(state, shot);
}

function startRun() {
  resetRun(state);
  rand = rng((Date.now() % 2147483647) + 7);
  lastCorn = 0;
  lastLives = CFG.startLives;
  lastPhase = 'playing';
}

bindInput(canvas, state, {
  onJump() { if (!state.muted) sfx.jump(); },
  onStart() { startRun(); },
});

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!frozen && state.phase === 'playing') {
    updateWorld(state, dt, rand);
    if (state.corn > lastCorn && !state.muted) sfx.corn();
    if (state.lives < lastLives && !state.muted) sfx.hit();
    lastCorn = state.corn;
    lastLives = state.lives;
  }
  if (state.phase !== lastPhase) {
    if (state.phase === 'escaped' && !state.muted) sfx.escape();
    if (state.phase === 'caught' && !state.muted) sfx.caught();
    lastPhase = state.phase;
  }
  draw(ctx, state);
  if (!window.__shotReady) window.__shotReady = true;
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
