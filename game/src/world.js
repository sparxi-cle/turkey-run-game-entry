// Gobble Dash — the world: spawning, movement, collision, win/lose.
import { CFG, HAZARDS } from './config.js';
import { stageAt } from './state.js';

// Deterministic pseudo-random: mulberry32. The run is seeded once per run so a
// recorded playthrough replays the same obstacles.
export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const STAGE_HAZARDS = [
  ['fence', 'hay', 'fence', 'hay'],
  ['oven', 'pot', 'knife', 'oven', 'pot'],
  ['fence', 'knife', 'hay', 'knife'],
];

export function spawnObstacle(s, rand) {
  const stage = stageAt(s.distance);
  const kinds = STAGE_HAZARDS[stage];
  const kind = kinds[Math.floor(rand() * kinds.length)];
  const def = HAZARDS[kind];
  const x = CFG.width + 40 + rand() * 120;
  // A knife hangs from above: its tip ends at y=402, so a standing turkey
  // (box top 388) is hit but a ducking turkey (box top 416) slips under.
  const y = kind === 'knife' ? CFG.groundY - def.h - 58 : CFG.groundY - def.h;
  s.obstacles.push({ kind, x, y, w: def.w, h: def.h, passed: false });
  // A knife hangs from above: sometimes drop a corn just under it as a dare.
  if (kind === 'knife' && rand() < 0.5) {
    s.corns.push({ x: x + 4, y: CFG.groundY - 26, taken: false });
  }
  return x;
}

export function spawnCornRow(s, rand) {
  const n = 3 + Math.floor(rand() * 3);
  const x0 = CFG.width + 60 + rand() * 80;
  for (let i = 0; i < n; i++) {
    s.corns.push({ x: x0 + i * 34, y: CFG.groundY - 26 - (i % 2) * 44, taken: false });
  }
}

function turkeyBox(s) {
  const t = s.turkey;
  const h = t.ducking > 0 ? 44 : 72;
  return { x: t.x - 22, y: t.y - h, w: 44, h };
}

function overlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

function burst(s, x, y, color, n) {
  for (let i = 0; i < n; i++) {
    s.particles.push({
      x, y,
      vx: (Math.random() - 0.5) * 260,
      vy: -Math.random() * 240 - 40,
      life: 0.5 + Math.random() * 0.4,
      color,
      size: 3 + Math.random() * 4,
    });
  }
}

export function hitObstacle(s, o) {
  const t = s.turkey;
  s.lives -= 1;
  s.farmerGap = Math.max(0, s.farmerGap - CFG.farmerCatchUp);
  t.invincible = CFG.invincibleTime;
  t.vy = -260;
  t.onGround = false;
  s.flash = 0.35;
  s.message = s.lives > 0 ? 'OUCH! The farmer is closer!' : '';
  s.messageTime = 1.2;
  burst(s, t.x, t.y - 40, '#d43d2a', 14);
  o.passed = true;
  if (s.lives <= 0 || s.farmerGap <= 0) {
    s.phase = 'caught';
    s.best = Math.max(s.best, s.score);
  }
}

export function updateWorld(s, dt, rand) {
  const t = s.turkey;
  s.time += dt;
  s.speed = Math.min(CFG.maxSpeed, CFG.baseSpeed + s.distance * CFG.speedRamp);
  const dx = s.speed * dt;
  s.distance += dx / 10;

  // Turkey vertical physics.
  if (!t.onGround) {
    t.vy += CFG.gravity * dt;
    t.y += t.vy * dt;
    if (t.y >= CFG.groundY) {
      t.y = CFG.groundY;
      t.vy = 0;
      t.onGround = true;
    }
  }
  if (t.ducking > 0) t.ducking -= dt;
  if (t.invincible > 0) t.invincible -= dt;
  t.runCycle += dt * (t.onGround ? s.speed / 26 : 6);

  // Farmer: drifts back when you run clean, lunges on a stumble.
  if (t.invincible <= 0) s.farmerGap = Math.min(CFG.farmerStartGap, s.farmerGap + CFG.farmerFallBack * dt);
  if (s.farmerGap <= CFG.farmerCatchDistance) {
    s.phase = 'caught';
    s.best = Math.max(s.best, s.score);
    return;
  }

  // Spawn ahead.
  s.nextSpawn -= dx;
  if (s.nextSpawn <= 0) {
    if (rand() < 0.62) spawnObstacle(s, rand);
    else spawnCornRow(s, rand);
    s.nextSpawn = 300 + rand() * 320;
  }

  // Move + collide obstacles.
  const box = turkeyBox(s);
  for (const o of s.obstacles) {
    o.x -= dx;
    if (!o.passed && o.x + o.w < t.x - 22) {
      o.passed = true;
      s.score += 2; // cleared it
    }
    if (t.invincible <= 0 && !o.passed && overlap(box, o)) hitObstacle(s, o);
  }
  s.obstacles = s.obstacles.filter((o) => o.x + o.w > -80);

  // Move + collect corn.
  for (const c of s.corns) {
    c.x -= dx;
    if (!c.taken && Math.abs(c.x - t.x) < 30 && Math.abs(c.y - (t.y - 36)) < 46) {
      c.taken = true;
      s.corn += 1;
      s.score += CFG.cornScore;
      burst(s, c.x, c.y, '#ffd23f', 6);
    }
  }
  s.corns = s.corns.filter((c) => !c.taken && c.x > -40);

  // Particles.
  for (const p of s.particles) {
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 900 * dt;
    p.life -= dt;
  }
  s.particles = s.particles.filter((p) => p.life > 0);
  if (s.flash > 0) s.flash -= dt;
  if (s.messageTime > 0) s.messageTime -= dt;

  // Escape!
  if (s.distance >= CFG.escapeDistance) {
    s.phase = 'escaped';
    s.score += CFG.escapeBonus + Math.max(0, Math.round(300 - s.time));
    s.best = Math.max(s.best, s.score);
  }
}
