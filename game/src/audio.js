// SPDX-License-Identifier: MIT
// audio.js — tiny synthesized postcard sounds (no audio files, no network).
// A soft paper "thwip" on a find, a low thud on a miss, a stamp fanfare.

let ctx = null;
let muted = false;

function ensure() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) ctx = new AC();
  }
  if (ctx && ctx.state === "suspended") ctx.resume();
  return ctx;
}

function tone(freq, at, dur, type = "sine", gain = 0.16) {
  if (muted || !ensure()) return;
  const t = ctx.currentTime + at;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(gain, t + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g).connect(ctx.destination);
  osc.start(t);
  osc.stop(t + dur + 0.05);
}

export const sound = {
  toggle() { muted = !muted; return muted; },
  get muted() { return muted; },
  found(streak = 1) {
    const base = 620 + Math.min(streak, 7) * 55;
    tone(base, 0, 0.16, "triangle", 0.2);
    tone(base * 1.5, 0.07, 0.22, "triangle", 0.18);
  },
  miss() { tone(150, 0, 0.22, "sawtooth", 0.07); tone(110, 0.05, 0.26, "sine", 0.12); },
  hint() { tone(880, 0, 0.14, "sine", 0.12); tone(1174, 0.11, 0.2, "sine", 0.1); },
  tick() { tone(990, 0, 0.06, "square", 0.045); },
  win() { [523, 659, 784, 1046].forEach((f, i) => tone(f, i * 0.13, 0.34, "triangle", 0.18)); },
  lose() { [392, 330, 262].forEach((f, i) => tone(f, i * 0.16, 0.32, "triangle", 0.14)); },
};
