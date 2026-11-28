// Gobble Dash — the mutable game state. One object; reset() returns a fresh run.
import { CFG } from './config.js';

export function createState() {
  return {
    phase: 'title', // title | playing | caught | escaped
    time: 0,
    distance: 0,
    score: 0,
    corn: 0,
    lives: CFG.startLives,
    speed: CFG.baseSpeed,
    turkey: {
      x: 170,
      y: CFG.groundY,
      vy: 0,
      onGround: true,
      ducking: 0,
      runCycle: 0,
      invincible: 0,
    },
    farmerGap: CFG.farmerStartGap, // px behind the turkey; 0 = caught
    obstacles: [],
    corns: [],
    particles: [],
    nextSpawn: 420,
    flash: 0,
    message: '',
    messageTime: 0,
    best: 0,
    muted: false,
  };
}

export function resetRun(s) {
  const fresh = createState();
  fresh.best = s.best;
  fresh.muted = s.muted;
  Object.assign(s, fresh);
  s.phase = 'playing';
}

export function stageAt(distance) {
  if (distance >= 800) return 2;
  if (distance >= 400) return 1;
  return 0;
}

export function addScore(s, n) {
  s.score += n;
}
