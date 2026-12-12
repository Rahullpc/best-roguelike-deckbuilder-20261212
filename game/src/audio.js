// Gamelan-ish synthesis with WebAudio only: metallic plucks from stacked
// oscillators with fast decay, on a pelog-flavoured pentatonic scale.
// No samples, no network. M toggles mute; audio starts on first gesture.

const SCALE = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33, 659.25];
let ctx = null;
let muted = false;

export function isMuted() { return muted; }
export function toggleMute() { muted = !muted; return muted; }

function ensureCtx() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return ctx; }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  return ctx;
}

// One struck bronze key: fundamental + inharmonic partials, exponential decay.
function pluck(freq, when, gain, decay = 0.9) {
  const t = ctx.currentTime + when;
  const master = ctx.createGain();
  master.gain.setValueAtTime(gain, t);
  master.gain.exponentialRampToValueAtTime(0.0001, t + decay);
  master.connect(ctx.destination);
  for (const [mult, amp] of [[1, 1], [2.76, 0.42], [5.4, 0.16], [8.9, 0.05]]) {
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.value = freq * mult;
    const g = ctx.createGain();
    g.gain.value = amp;
    osc.connect(g); g.connect(master);
    osc.start(t); osc.stop(t + decay + 0.05);
  }
}
// Low gong: slow swell, long tail.
function gong(freq, when, gain) {
  const t = ctx.currentTime + when;
  const master = ctx.createGain();
  master.gain.setValueAtTime(0.0001, t);
  master.gain.exponentialRampToValueAtTime(gain, t + 0.04);
  master.gain.exponentialRampToValueAtTime(0.0001, t + 2.6);
  master.connect(ctx.destination);
  for (const [mult, amp] of [[1, 1], [1.5, 0.5], [2.02, 0.35], [2.94, 0.18]]) {
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.value = freq * mult;
    const g = ctx.createGain(); g.gain.value = amp;
    osc.connect(g); g.connect(master);
    osc.start(t); osc.stop(t + 2.7);
  }
}

export function sfx(name) {
  if (muted) return;
  if (!ensureCtx()) return;
  try {
    switch (name) {
      case 'card': pluck(SCALE[4], 0, 0.16, 0.5); pluck(SCALE[5], 0.05, 0.1, 0.5); break;
      case 'attack': pluck(SCALE[2], 0, 0.22, 0.6); pluck(SCALE[1], 0.03, 0.14, 0.5); break;
      case 'block': pluck(SCALE[3], 0, 0.14, 0.8); break;
      case 'lamp': pluck(SCALE[6], 0, 0.12, 1.1); pluck(SCALE[7], 0.09, 0.08, 1.2); break;
      case 'hurt': gong(98, 0, 0.2); break;
      case 'enemyDown': gong(130.81, 0, 0.22); pluck(SCALE[0], 0.12, 0.14, 1.2); break;
      case 'endTurn': pluck(SCALE[0], 0, 0.12, 0.7); break;
      case 'reward': [0, 2, 4, 5].forEach((n, i) => pluck(SCALE[n], i * 0.11, 0.15, 1.1)); break;
      case 'shop': pluck(SCALE[7], 0, 0.12, 0.6); pluck(SCALE[5], 0.07, 0.12, 0.6); break;
      case 'victory': [0, 2, 4, 5, 7].forEach((n, i) => pluck(SCALE[n], i * 0.16, 0.16, 1.6)); gong(65.41, 0.5, 0.24); break;
      case 'defeat': gong(65.41, 0, 0.26); pluck(SCALE[1], 0.3, 0.1, 1.8); break;
      case 'click': pluck(SCALE[5], 0, 0.07, 0.35); break;
      default: pluck(SCALE[3], 0, 0.1, 0.5);
    }
  } catch { /* audio is decoration; never break the game for it */ }
}
