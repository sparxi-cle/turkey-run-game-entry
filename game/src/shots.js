// Gobble Dash — deterministic ?shot= scenes for screenshots. Fixed positions, no randomness,
// so the same URL always renders the same frame. The loop freezes the world on a shot.
import { CFG } from './config.js';

const SHOTS = {
  title(s) {
    s.phase = 'title';
    s.distance = 0;
    s.score = 0;
    s.corn = 0;
    s.lives = CFG.startLives;
  },
  run(s) {
    s.phase = 'playing';
    s.distance = 180;
    s.score = 120;
    s.corn = 4;
    s.lives = 3;
    s.farmerGap = 210;
    s.obstacles = [
      { kind: 'fence', x: 520, y: CFG.groundY - 64, w: 34, h: 64, passed: false },
      { kind: 'hay', x: 720, y: CFG.groundY - 46, w: 56, h: 46, passed: false },
    ];
    s.corns = [
      { x: 300, y: CFG.groundY - 26, taken: false },
      { x: 334, y: CFG.groundY - 70, taken: false },
      { x: 368, y: CFG.groundY - 26, taken: false },
    ];
  },
  chase(s) {
    s.phase = 'playing';
    s.distance = 520;
    s.score = 340;
    s.corn = 9;
    s.lives = 1;
    s.farmerGap = 105;
    s.turkey.y = 380;
    s.turkey.vy = -200;
    s.turkey.onGround = false;
    s.obstacles = [
      { kind: 'oven', x: 600, y: CFG.groundY - 92, w: 84, h: 92, passed: false },
      { kind: 'knife', x: 760, y: CFG.groundY - 120 - 58, w: 26, h: 120, passed: false },
    ];
    s.corns = [
      { x: 430, y: CFG.groundY - 26, taken: false },
      { x: 464, y: CFG.groundY - 26, taken: false },
    ];
  },
  escape(s) {
    s.phase = 'escaped';
    s.distance = CFG.escapeDistance;
    s.score = 890;
    s.corn = 14;
    s.lives = 2;
    s.best = 890;
    s.farmerGap = 210;
  },
};

export function shotNames() {
  return Object.keys(SHOTS);
}

export function applyShot(s, name) {
  const fn = SHOTS[name];
  if (!fn) return false;
  fn(s);
  return true;
}
