// Gobble Dash — synthesized sound effects. WebAudio only, no files, no network.
let ctx = null;

function ac() {
  if (ctx === null) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') void ctx.resume();
  return ctx;
}

function tone(freq, dur, type, vol, slideTo) {
  const a = ac();
  if (a === null) return;
  const o = a.createOscillator();
  const g = a.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, a.currentTime);
  if (slideTo !== undefined) o.frequency.exponentialRampToValueAtTime(slideTo, a.currentTime + dur);
  g.gain.setValueAtTime(vol, a.currentTime);
  g.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + dur);
  o.connect(g);
  g.connect(a.destination);
  o.start();
  o.stop(a.currentTime + dur);
}

export const sfx = {
  jump() { tone(280, 0.16, 'square', 0.08, 520); },
  corn() { tone(880, 0.09, 'sine', 0.1, 1320); },
  hit() { tone(140, 0.25, 'sawtooth', 0.14, 60); },
  escape() {
    tone(523, 0.14, 'triangle', 0.12);
    setTimeout(() => tone(659, 0.14, 'triangle', 0.12), 130);
    setTimeout(() => tone(784, 0.22, 'triangle', 0.12), 260);
  },
  caught() { tone(220, 0.5, 'sawtooth', 0.12, 55); },
};
