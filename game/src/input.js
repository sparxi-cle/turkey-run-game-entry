// Gobble Dash — keyboard + mouse. Jump, duck, start, restart.
import { CFG } from './config.js';

export function bindInput(canvas, s, hooks) {
  const jump = () => {
    if (s.phase !== 'playing') return;
    const t = s.turkey;
    if (t.onGround) {
      t.vy = -CFG.jumpSpeed;
      t.onGround = false;
      hooks.onJump();
    }
  };
  const duck = () => {
    if (s.phase !== 'playing') return;
    s.turkey.ducking = CFG.duckTime;
  };
  const startOrRestart = () => {
    if (s.phase === 'title' || s.phase === 'caught' || s.phase === 'escaped') hooks.onStart();
  };

  const onKey = (e) => {
    if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') {
      e.preventDefault();
      if (s.phase === 'playing') jump();
      else startOrRestart();
    } else if (e.code === 'ArrowDown' || e.code === 'KeyS') {
      e.preventDefault();
      duck();
    } else if (e.code === 'KeyR') {
      if (s.phase === 'caught' || s.phase === 'escaped') startOrRestart();
    } else if (e.code === 'KeyM') {
      s.muted = !s.muted;
    }
  };
  const onClick = () => {
    if (s.phase === 'playing') jump();
    else startOrRestart();
  };
  window.addEventListener('keydown', onKey);
  canvas.addEventListener('pointerdown', onClick);
}
