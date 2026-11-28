// Gobble Dash — all drawing. Plain Canvas 2D, no assets, no network.
import { CFG, COLORS, STAGES } from './config.js';
import { stageAt } from './state.js';

const TAU = Math.PI * 2;

function skyGradient(ctx, stage) {
  const g = ctx.createLinearGradient(0, 0, 0, CFG.groundY);
  if (stage === 0) {
    g.addColorStop(0, '#ff9a3d');
    g.addColorStop(0.55, COLORS.skyMid);
    g.addColorStop(1, COLORS.skyLow);
  } else if (stage === 1) {
    g.addColorStop(0, '#e8734a');
    g.addColorStop(0.55, '#f2a35e');
    g.addColorStop(1, '#f7cf7d');
  } else {
    g.addColorStop(0, '#7a5a8c');
    g.addColorStop(0.55, '#c97e6b');
    g.addColorStop(1, '#f2b06e');
  }
  return g;
}

function drawSun(ctx, s) {
  const x = 780 - s.distance * 0.02;
  const y = 84;
  ctx.fillStyle = COLORS.sun;
  ctx.beginPath();
  ctx.arc(x, y, 34, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,243,176,0.5)';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(x, y, 44, 0, TAU);
  ctx.stroke();
}

function drawClouds(ctx, s, stage) {
  ctx.fillStyle = stage === 2 ? 'rgba(60,40,70,0.55)' : 'rgba(255,255,255,0.75)';
  const off = (s.distance * 0.15) % 1200;
  for (const [cx, cy, r] of [[200, 90, 26], [520, 60, 32], [820, 120, 22]]) {
    let x = cx - off;
    if (x < -80) x += 1200;
    ctx.beginPath();
    ctx.arc(x, cy, r, 0, TAU);
    ctx.arc(x + r, cy + 6, r * 0.7, 0, TAU);
    ctx.arc(x - r, cy + 8, r * 0.6, 0, TAU);
    ctx.fill();
  }
}

function drawBackdrop(ctx, s, stage) {
  const off = (s.distance * 6) % 960;
  ctx.save();
  if (stage === 0) {
    // Barn + fence line on the farm.
    ctx.fillStyle = '#a34a2e';
    ctx.fillRect(120 - off, 330, 150, 130);
    ctx.fillStyle = '#7c3319';
    ctx.beginPath();
    ctx.moveTo(105 - off, 332);
    ctx.lineTo(195 - off, 268);
    ctx.lineTo(285 - off, 332);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#f7e8c8';
    ctx.fillRect(165 - off, 380, 60, 80);
    ctx.fillStyle = '#5a3a22';
    for (let x = 0; x < 960; x += 60) {
      ctx.fillRect(x - (off % 60), 420, 8, 40);
    }
    ctx.fillRect(0, 428, 960, 6);
  } else if (stage === 1) {
    // Kitchen windows + hanging pans.
    ctx.fillStyle = '#8a6a4a';
    ctx.fillRect(0, 120, 960, 8);
    for (const wx of [120, 420, 720]) {
      ctx.fillStyle = '#ffe9a8';
      ctx.fillRect(wx - off * 0.2, 160, 120, 150);
      ctx.strokeStyle = '#5a3a22';
      ctx.lineWidth = 6;
      ctx.strokeRect(wx - off * 0.2, 160, 120, 150);
      ctx.beginPath();
      ctx.moveTo(wx + 60 - off * 0.2, 160);
      ctx.lineTo(wx + 60 - off * 0.2, 310);
      ctx.moveTo(wx - off * 0.2, 235);
      ctx.lineTo(wx + 120 - off * 0.2, 235);
      ctx.stroke();
    }
  } else {
    // Pine trees in the woods.
    ctx.fillStyle = '#2e4a2a';
    for (let x = 40; x < 960; x += 130) {
      const tx = x - (off % 130);
      ctx.beginPath();
      ctx.moveTo(tx, 200);
      ctx.lineTo(tx - 42, 460);
      ctx.lineTo(tx + 42, 460);
      ctx.closePath();
      ctx.fill();
      ctx.fillRect(tx - 6, 440, 12, 24);
    }
  }
  ctx.restore();
}

function drawGround(ctx, stage) {
  const ground = stage === 0 ? COLORS.groundFarm : stage === 1 ? COLORS.groundKitchen : COLORS.groundWoods;
  ctx.fillStyle = ground;
  ctx.fillRect(0, CFG.groundY, CFG.width, CFG.height - CFG.groundY);
  ctx.fillStyle = stage === 2 ? '#3d5c31' : COLORS.grass;
  ctx.fillRect(0, CFG.groundY, CFG.width, 10);
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  for (let x = 0; x < CFG.width; x += 48) {
    ctx.fillRect(x + 8, CFG.groundY + 26, 22, 4);
    ctx.fillRect(x + 28, CFG.groundY + 52, 16, 4);
  }
}

function drawTurkey(ctx, s) {
  const t = s.turkey;
  const bob = t.onGround ? Math.sin(t.runCycle) * 3 : 0;
  const duck = t.ducking > 0;
  const x = t.x;
  const y = t.y - bob;
  const blink = t.invincible > 0 && Math.floor(s.time * 12) % 2 === 0;
  ctx.save();
  if (blink) ctx.globalAlpha = 0.35;
  ctx.translate(x, y);
  if (duck) ctx.scale(1.15, 0.62);

  // Tail fan.
  for (let i = -2; i <= 2; i++) {
    const a = -Math.PI / 2 + i * 0.42;
    ctx.save();
    ctx.translate(-26, -46);
    ctx.rotate(a + Math.PI / 2);
    ctx.fillStyle = i % 2 === 0 ? COLORS.turkeyFeather : '#7d4a20';
    ctx.beginPath();
    ctx.ellipse(0, -16, 9, 22, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#d43d2a';
    ctx.beginPath();
    ctx.ellipse(0, -32, 4, 7, 0, 0, TAU);
    ctx.fill();
    ctx.restore();
  }
  // Legs.
  ctx.strokeStyle = '#e8912d';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  const legSwing = t.onGround ? Math.sin(t.runCycle) * 10 : 6;
  ctx.beginPath();
  ctx.moveTo(-6, -8);
  ctx.lineTo(-6 + legSwing, 0);
  ctx.moveTo(8, -8);
  ctx.lineTo(8 - legSwing, 0);
  ctx.stroke();
  // Body.
  ctx.fillStyle = COLORS.turkeyBody;
  ctx.beginPath();
  ctx.ellipse(0, -38, 30, 24, 0, 0, TAU);
  ctx.fill();
  ctx.fillStyle = COLORS.turkeyBelly;
  ctx.beginPath();
  ctx.ellipse(6, -32, 20, 15, 0, 0, TAU);
  ctx.fill();
  // Wing.
  ctx.fillStyle = COLORS.turkeyFeather;
  ctx.beginPath();
  ctx.ellipse(-4, -38, 16, 11, -0.3, 0, TAU);
  ctx.fill();
  // Head + beak + wattle.
  ctx.fillStyle = COLORS.turkeyHead;
  ctx.beginPath();
  ctx.arc(26, -62, 13, 0, TAU);
  ctx.fill();
  ctx.fillStyle = COLORS.turkeyBeak;
  ctx.beginPath();
  ctx.moveTo(36, -64);
  ctx.lineTo(50, -59);
  ctx.lineTo(36, -55);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = COLORS.turkeyWattle;
  ctx.beginPath();
  ctx.ellipse(32, -50, 4, 7, 0.2, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#1d1210';
  ctx.beginPath();
  ctx.arc(30, -65, 2.5, 0, TAU);
  ctx.fill();
  ctx.restore();
}

function drawFarmer(ctx, s) {
  const fx = s.turkey.x - s.farmerGap;
  if (fx < -60) return;
  const run = Math.sin(s.time * 14) * 6;
  ctx.save();
  ctx.translate(fx, CFG.groundY);
  // Legs (running).
  ctx.strokeStyle = COLORS.farmerPants;
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-4, -34);
  ctx.lineTo(-4 + run, 0);
  ctx.moveTo(6, -34);
  ctx.lineTo(6 - run, 0);
  ctx.stroke();
  // Body + shirt.
  ctx.fillStyle = COLORS.farmerShirt;
  ctx.fillRect(-14, -72, 30, 40);
  ctx.fillStyle = '#c94f38';
  ctx.fillRect(-14, -72, 30, 8);
  // Arm reaching forward.
  ctx.strokeStyle = COLORS.farmerSkin;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(10, -62);
  ctx.lineTo(28, -52 + run * 0.5);
  ctx.stroke();
  // Head + straw hat.
  ctx.fillStyle = COLORS.farmerSkin;
  ctx.beginPath();
  ctx.arc(2, -84, 12, 0, TAU);
  ctx.fill();
  ctx.fillStyle = COLORS.farmerHat;
  ctx.beginPath();
  ctx.ellipse(2, -92, 20, 5, 0, 0, TAU);
  ctx.fill();
  ctx.fillRect(-8, -104, 20, 12);
  // Pitchfork in the other hand.
  ctx.strokeStyle = '#8a6b3d';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-16, -70);
  ctx.lineTo(-26, -108);
  ctx.stroke();
  ctx.restore();
  // "!" when he is close.
  if (s.farmerGap < 130) {
    ctx.fillStyle = COLORS.danger;
    ctx.font = 'bold 26px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('!', fx, CFG.groundY - 116);
  }
}

function drawFence(ctx, o) {
  ctx.fillStyle = COLORS.fence;
  ctx.fillRect(o.x, o.y + 8, o.w, 10);
  ctx.fillRect(o.x, o.y + 34, o.w, 10);
  ctx.fillRect(o.x + 2, o.y, 8, o.h);
  ctx.fillRect(o.x + o.w - 10, o.y, 8, o.h);
  ctx.fillStyle = COLORS.woodDark;
  ctx.beginPath();
  ctx.moveTo(o.x + 2, o.y);
  ctx.lineTo(o.x + 6, o.y - 8);
  ctx.lineTo(o.x + 10, o.y);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(o.x + o.w - 10, o.y);
  ctx.lineTo(o.x + o.w - 6, o.y - 8);
  ctx.lineTo(o.x + o.w - 2, o.y);
  ctx.closePath();
  ctx.fill();
}

function drawHay(ctx, o) {
  ctx.fillStyle = COLORS.hay;
  ctx.beginPath();
  ctx.ellipse(o.x + o.w / 2, o.y + o.h / 2, o.w / 2, o.h / 2, 0, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = '#b98a2e';
  ctx.lineWidth = 2;
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath();
    ctx.ellipse(o.x + o.w / 2, o.y + o.h / 2, o.w / 2 - 6, o.h / 2 - 6 + i * 3, 0, 0, TAU);
    ctx.stroke();
  }
}

function drawKnife(ctx, o) {
  // Rope from just below the HUD bar to the knife.
  ctx.strokeStyle = '#c9a86a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(o.x + o.w / 2, 56);
  ctx.lineTo(o.x + o.w / 2, o.y);
  ctx.stroke();
  // Handle.
  ctx.fillStyle = COLORS.knifeHandle;
  ctx.fillRect(o.x + 4, o.y, o.w - 8, 26);
  ctx.fillStyle = '#6b4a2f';
  ctx.fillRect(o.x + 4, o.y + 8, o.w - 8, 3);
  // Blade, tip down.
  ctx.fillStyle = COLORS.knife;
  ctx.beginPath();
  ctx.moveTo(o.x, o.y + 26);
  ctx.lineTo(o.x + o.w, o.y + 26);
  ctx.lineTo(o.x + o.w / 2, o.y + o.h);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#9aa5ab';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(o.x + o.w / 2, o.y + 30);
  ctx.lineTo(o.x + o.w / 2, o.y + o.h - 8);
  ctx.stroke();
}

function drawOven(ctx, o) {
  ctx.fillStyle = COLORS.oven;
  ctx.fillRect(o.x, o.y, o.w, o.h);
  ctx.fillStyle = '#33333a';
  ctx.fillRect(o.x + 8, o.y + 10, o.w - 16, o.h - 26);
  // Fire inside.
  ctx.fillStyle = COLORS.ovenFire;
  ctx.beginPath();
  ctx.moveTo(o.x + 18, o.y + o.h - 18);
  ctx.quadraticCurveTo(o.x + o.w / 2, o.y + 22, o.x + o.w - 18, o.y + o.h - 18);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffd23f';
  ctx.beginPath();
  ctx.moveTo(o.x + 28, o.y + o.h - 18);
  ctx.quadraticCurveTo(o.x + o.w / 2, o.y + 44, o.x + o.w - 28, o.y + o.h - 18);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#2b2b31';
  ctx.fillRect(o.x, o.y - 6, o.w, 8);
}

function drawPot(ctx, o) {
  ctx.fillStyle = COLORS.pot;
  ctx.beginPath();
  ctx.ellipse(o.x + o.w / 2, o.y + 10, o.w / 2, 10, 0, 0, TAU);
  ctx.fill();
  ctx.fillRect(o.x, o.y + 10, o.w, o.h - 10);
  ctx.fillStyle = '#46525c';
  ctx.beginPath();
  ctx.ellipse(o.x + o.w / 2, o.y + o.h, o.w / 2 - 4, 5, 0, 0, TAU);
  ctx.fill();
  // Steam.
  ctx.strokeStyle = 'rgba(255,255,255,0.7)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(o.x + o.w / 2 - 8, o.y - 2);
  ctx.quadraticCurveTo(o.x + o.w / 2 - 14, o.y - 14, o.x + o.w / 2 - 8, o.y - 24);
  ctx.moveTo(o.x + o.w / 2 + 8, o.y - 2);
  ctx.quadraticCurveTo(o.x + o.w / 2 + 14, o.y - 14, o.x + o.w / 2 + 8, o.y - 24);
  ctx.stroke();
}

function drawObstacle(ctx, o) {
  if (o.kind === 'fence') drawFence(ctx, o);
  else if (o.kind === 'hay') drawHay(ctx, o);
  else if (o.kind === 'knife') drawKnife(ctx, o);
  else if (o.kind === 'oven') drawOven(ctx, o);
  else drawPot(ctx, o);
}

function drawCorn(ctx, c) {
  ctx.save();
  ctx.translate(c.x, c.y);
  ctx.fillStyle = COLORS.cornHusk;
  ctx.beginPath();
  ctx.ellipse(-8, 4, 5, 10, -0.5, 0, TAU);
  ctx.fill();
  ctx.fillStyle = COLORS.corn;
  ctx.beginPath();
  ctx.ellipse(0, 0, 9, 13, 0, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#e8a91c';
  for (let i = -1; i <= 1; i++) {
    ctx.fillRect(i * 5 - 1, -9, 2, 18);
  }
  ctx.restore();
}

function drawParticles(ctx, s) {
  for (const p of s.particles) {
    ctx.globalAlpha = Math.max(0, p.life * 2);
    ctx.fillStyle = p.color;
    ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
  }
  ctx.globalAlpha = 1;
}

function drawHUD(ctx, s) {
  const stage = stageAt(s.distance);
  ctx.fillStyle = COLORS.hudBg;
  ctx.fillRect(0, 0, CFG.width, 56);
  ctx.fillStyle = COLORS.hudText;
  ctx.textAlign = 'left';
  ctx.font = 'bold 22px sans-serif';
  ctx.fillText(`SCORE ${s.score}`, 16, 36);
  ctx.font = '20px sans-serif';
  ctx.fillText(`🌽 ${s.corn}`, 220, 35);
  ctx.textAlign = 'center';
  ctx.font = 'bold 20px sans-serif';
  ctx.fillText(STAGES[stage].name, CFG.width / 2, 35);
  ctx.textAlign = 'right';
  ctx.font = 'bold 22px sans-serif';
  ctx.fillText(`${Math.floor(s.distance)} m / ${CFG.escapeDistance} m`, CFG.width - 16, 36);
  // Lives.
  ctx.textAlign = 'left';
  ctx.font = '22px sans-serif';
  let hearts = '';
  for (let i = 0; i < CFG.startLives; i++) hearts += i < s.lives ? '♥ ' : '♡ ';
  ctx.fillStyle = s.lives === 1 ? COLORS.danger : COLORS.hudText;
  ctx.fillText(hearts.trim(), 16, 84);
  // Progress bar to the woods.
  const pw = 260;
  const px = CFG.width - pw - 16;
  ctx.fillStyle = 'rgba(20,12,4,0.55)';
  ctx.fillRect(px, 70, pw, 14);
  ctx.fillStyle = COLORS.good;
  ctx.fillRect(px, 70, pw * Math.min(1, s.distance / CFG.escapeDistance), 14);
  ctx.fillStyle = COLORS.hudText;
  ctx.font = '13px sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText('ESCAPE', px + pw, 66);
  // Flash + message.
  if (s.flash > 0) {
    ctx.fillStyle = `rgba(212,61,42,${s.flash})`;
    ctx.fillRect(0, 0, CFG.width, CFG.height);
  }
  if (s.messageTime > 0) {
    ctx.fillStyle = COLORS.danger;
    ctx.font = 'bold 28px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(s.message, CFG.width / 2, 150);
  }
}

function panel(ctx, x, y, w, h) {
  ctx.fillStyle = 'rgba(20,12,4,0.72)';
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = '#ffd23f';
  ctx.lineWidth = 3;
  ctx.strokeRect(x, y, w, h);
}

function drawTitle(ctx, s) {
  ctx.fillStyle = 'rgba(20,12,4,0.45)';
  ctx.fillRect(0, 0, CFG.width, CFG.height);
  panel(ctx, 130, 78, 700, 384);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd23f';
  ctx.font = 'bold 54px sans-serif';
  ctx.fillText('GOBBLE DASH', CFG.width / 2, 150);
  ctx.fillStyle = COLORS.hudText;
  ctx.font = 'bold 24px sans-serif';
  ctx.fillText('Escape the farmer. Dodge the oven. Reach the woods.', CFG.width / 2, 192);
  ctx.font = '20px sans-serif';
  ctx.fillText('SPACE / ↑ / click — jump      ↓ / S — duck under knives', CFG.width / 2, 240);
  ctx.fillText('Grab corn for points. Three stumbles and you are dinner.', CFG.width / 2, 272);
  ctx.fillText('Farmyard → Kitchen → Woods. 1000 m to freedom.', CFG.width / 2, 304);
  ctx.fillStyle = '#ffd23f';
  ctx.font = 'bold 26px sans-serif';
  ctx.fillText('Press SPACE or click to start', CFG.width / 2, 366);
  if (s.best > 0) {
    ctx.fillStyle = COLORS.hudText;
    ctx.font = '20px sans-serif';
    ctx.fillText(`Best score: ${s.best}`, CFG.width / 2, 410);
  }
}

function drawEnd(ctx, s) {
  const caught = s.phase === 'caught';
  ctx.fillStyle = caught ? 'rgba(60,8,4,0.55)' : 'rgba(10,40,10,0.5)';
  ctx.fillRect(0, 0, CFG.width, CFG.height);
  panel(ctx, 180, 108, 600, 324);
  ctx.textAlign = 'center';
  ctx.fillStyle = caught ? '#ff6b4a' : '#7fbf3f';
  ctx.font = 'bold 48px sans-serif';
  ctx.fillText(caught ? 'CAUGHT!' : 'ESCAPED!', CFG.width / 2, 178);
  ctx.fillStyle = COLORS.hudText;
  ctx.font = '22px sans-serif';
  ctx.fillText(
    caught
      ? 'The farmer got you. Thanksgiving dinner it is.'
      : 'You made it to the woods. The farmer gives up!',
    CFG.width / 2,
    224,
  );
  ctx.font = 'bold 24px sans-serif';
  ctx.fillText(`Score ${s.score}   •   Distance ${Math.floor(s.distance)} m   •   Corn ${s.corn}`, CFG.width / 2, 272);
  ctx.font = '20px sans-serif';
  ctx.fillText(`Best score: ${s.best}`, CFG.width / 2, 308);
  ctx.fillStyle = '#ffd23f';
  ctx.font = 'bold 26px sans-serif';
  ctx.fillText('Press R or click to run again', CFG.width / 2, 366);
}

export function draw(ctx, s) {
  const stage = stageAt(s.distance);
  ctx.fillStyle = skyGradient(ctx, stage);
  ctx.fillRect(0, 0, CFG.width, CFG.groundY);
  drawSun(ctx, s);
  drawClouds(ctx, s, stage);
  drawBackdrop(ctx, s, stage);
  drawGround(ctx, stage);
  for (const c of s.corns) drawCorn(ctx, c);
  for (const o of s.obstacles) drawObstacle(ctx, o);
  drawFarmer(ctx, s);
  if (s.phase !== 'title') drawTurkey(ctx, s);
  drawParticles(ctx, s);
  if (s.phase === 'playing' || s.phase === 'caught' || s.phase === 'escaped') drawHUD(ctx, s);
  if (s.phase === 'title') drawTitle(ctx, s);
  if (s.phase === 'caught' || s.phase === 'escaped') drawEnd(ctx, s);
}
