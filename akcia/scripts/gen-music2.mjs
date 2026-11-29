// Three original alternative beds for the AKCIA reel (22 s). Usage: node gen-music2.mjs house|pop|piano
// house — warm deep-house groove, 118 BPM, Am7–Fmaj7–Cmaj7–G
// pop   — bouncy modern pop, 100 BPM, 808 bass, snaps, bright bell melody
// piano — calm elegant piano + soft strings, no drums, gentle pulse
import {writeFileSync, mkdirSync} from 'node:fs';
import {dirname, join} from 'node:path';
import {fileURLToPath} from 'node:url';

const STYLE = process.argv[2] || 'house';
const SR = 44100, DUR = 22, N = SR * DUR;
const L = new Float32Array(N), R = new Float32Array(N);
const OUT = join(dirname(fileURLToPath(import.meta.url)), '..', 'public', 'music');
mkdirSync(OUT, {recursive: true});

let seed = 11;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647) - 0.5;
const add = (t0, dur, fn, pan = 0) => {
  const s0 = Math.floor(t0 * SR), n = Math.floor(dur * SR);
  const gl = Math.cos((pan + 1) * Math.PI / 4), gr = Math.sin((pan + 1) * Math.PI / 4);
  for (let i = 0; i < n && s0 + i < N; i++) { if (s0 + i < 0) continue; const v = fn(i / SR, i / n); L[s0 + i] += v * gl; R[s0 + i] += v * gr; }
};
const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);

const epiano = (t, m, dur, a, pan = 0) => add(t, dur, (ts, p) => {
  const f = hz(m);
  const env = Math.min(1, ts * 200) * Math.exp(-ts * 2.2) * Math.min(1, (1 - p) * 8);
  return (Math.sin(2 * Math.PI * f * ts + 1.2 * Math.sin(2 * Math.PI * f * ts) * Math.exp(-ts * 4)) +
    0.3 * Math.sin(2 * Math.PI * 2 * f * ts)) * env * a;
}, pan);
const piano = (t, m, a, pan = 0) => add(t, 2.6, (ts, p) => {
  const f = hz(m);
  let v = 0; for (let h = 1; h <= 6; h++) v += Math.sin(2 * Math.PI * f * h * ts * (1 + 0.0004 * h * h)) * Math.exp(-ts * (1.2 + h * 0.9)) / h;
  return v * Math.min(1, ts * 300) * a;
}, pan);
const strings = (t, notes, dur, a) => notes.forEach((m, k) => add(t, dur, (ts, p) => {
  const f = hz(m); const vib = 1 + 0.003 * Math.sin(2 * Math.PI * 5 * ts);
  const env = Math.min(1, ts / 0.8) * Math.min(1, (1 - p) * 3);
  let v = 0; for (let h = 1; h <= 7; h++) v += Math.sin(2 * Math.PI * f * h * ts * vib + k) / (h * 1.6);
  return v * env * a;
}, k % 2 ? 0.5 : -0.5));
const pad = (t, notes, dur, a) => notes.forEach((m, k) => add(t, dur, (ts, p) => {
  const f = hz(m); const env = Math.min(1, ts / 0.3) * Math.min(1, (1 - p) * 5);
  let v = 0; for (let h = 1; h <= 4; h++) v += Math.sin(2 * Math.PI * f * h * ts * (1 + 0.002 * k)) / (h * h);
  return v * env * a;
}, k % 2 ? 0.4 : -0.4));
const kick = (t, a = 0.75) => add(t, 0.32, (ts, p) => Math.sin(2 * Math.PI * (46 + 100 * Math.exp(-ts * 32)) * ts) * Math.exp(-p * 5.5) * a);
const hat = (t, a = 0.045, d = 0.05) => add(t, d, (ts, p) => rnd() * 2 * Math.exp(-p * 8) * a, 0.3);
const clap = (t, a = 0.15) => add(t, 0.2, (ts, p) => rnd() * 2 * Math.exp(-p * 7) * a, -0.1);
const snap = (t, a = 0.13) => add(t, 0.07, (ts, p) => (rnd() * 2 * 0.7 + Math.sin(2 * Math.PI * 2200 * ts) * 0.3) * Math.exp(-p * 9) * a, 0.15);
const sub = (t, m, dur, a = 0.4, glide = 0) => add(t, dur, (ts, p) => {
  const f = hz(m) * (1 + glide * Math.exp(-ts * 18));
  return Math.tanh(1.6 * Math.sin(2 * Math.PI * f * ts)) * Math.min(1, ts * 150) * Math.min(1, (1 - p) * 8) * a;
});
const bell = (t, m, a, pan = 0) => add(t, 0.9, (ts) => {
  const f = hz(m);
  return (Math.sin(2 * Math.PI * f * ts) + 0.5 * Math.sin(2 * Math.PI * 2.76 * f * ts) * Math.exp(-ts * 6)) * Math.exp(-ts * 4) * a;
}, pan);
const riser = (t0, d, a = 0.1) => add(t0, d, (ts, p) => rnd() * 2 * p * p * a);
const crash = (t, a = 0.09) => add(t, 1.6, (ts, p) => rnd() * 2 * Math.exp(-p * 4) * a);
const DROP = 9.9; // "2027"

if (STYLE === 'house') {
  const B = 60 / 118, BAR = 4 * B;
  const CH = [[57, 60, 64, 67], [53, 57, 60, 64], [48, 52, 55, 59], [55, 59, 62, 65]];
  const BS = [45, 41, 36, 43];
  for (let b = 0; b * BAR < DUR; b++) {
    const t0 = b * BAR, c = b % 4;
    // chord stabs on the off-beats
    [0.5, 1.5, 2.75, 3.5].forEach((o) => { const tt = t0 + o * B; if (tt > 9.2 && tt < DROP) return; CH[c].forEach((m, k) => epiano(tt, m + 12, B * 0.9, 0.055, k % 2 ? 0.3 : -0.3)); });
    pad(t0, CH[c], BAR, 0.035);
    for (let q = 0; q < 4; q++) {
      const tt = t0 + q * B;
      if (tt < 0.6 || (tt > 9.2 && tt < DROP) || tt > 21.3) continue;
      kick(tt); hat(tt + B / 2, 0.06, 0.08); hat(tt + B / 4, 0.025); hat(tt + 3 * B / 4, 0.025);
      if (q % 2) clap(tt);
      sub(tt + B / 2, BS[c], B * 0.45, 0.3);
    }
  }
  riser(8.6, 1.3); crash(DROP);
} else if (STYLE === 'pop') {
  const B = 60 / 100, BAR = 4 * B;
  const CH = [[60, 64, 67], [55, 59, 62], [57, 60, 64], [53, 57, 60]]; // C G Am F
  const BS = [36, 31, 33, 29];
  const MEL = [76, 79, 81, 79, 76, 74, 72, 74];
  for (let b = 0; b * BAR < DUR; b++) {
    const t0 = b * BAR, c = b % 4;
    pad(t0, CH[c].map((m) => m + 12), BAR, 0.04);
    for (let e = 0; e < 8; e++) {
      const tt = t0 + e * B / 2;
      if (tt > 9.2 && tt < DROP) continue;
      if (b >= 1 && (e % 2 === 0 || e === 3 || e === 7)) bell(tt, MEL[(e + b * 3) % 8], 0.045, e % 2 ? 0.4 : -0.4);
      hat(tt, 0.04); if (b >= 2) hat(tt + B / 4, 0.02);
    }
    if (t0 + 0 < 9.2 || t0 >= DROP) {
      [0, 1.5, 2.5].forEach((o) => { const tt = t0 + o * B; if (tt < 1 || (tt > 9.2 && tt < DROP) || tt > 21.3) return; kick(tt, 0.6); sub(tt, BS[c], B * 1.2, 0.42, 0.6); });
      [1, 3].forEach((o) => { const tt = t0 + o * B; if (tt < 1 || (tt > 9.2 && tt < DROP) || tt > 21.3) return; snap(tt); clap(tt, 0.08); });
    }
  }
  riser(8.7, 1.2, 0.08); crash(DROP, 0.07);
} else {
  // piano
  const B = 60 / 84, BAR = 4 * B;
  const CH = [[50, 57, 62, 66], [47, 54, 59, 62], [43, 50, 55, 59], [45, 52, 57, 61]]; // D Bm G A
  for (let b = 0; b * BAR < DUR; b++) {
    const t0 = b * BAR, c = b % 4;
    piano(t0, CH[c][0] - 12, 0.09);
    [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5].forEach((o, i) => piano(t0 + o * B, CH[c][1 + (i % 3)] + 12, i === 0 ? 0.07 : 0.045, i % 2 ? 0.3 : -0.3));
    if (b >= 1) strings(t0, CH[c].slice(1).map((m) => m + 12), BAR + 0.3, 0.018);
    if (t0 >= DROP - 0.2) for (let q = 0; q < 4; q++) add(t0 + q * B, 0.18, (ts, p) => Math.sin(2 * Math.PI * 70 * ts) * Math.exp(-p * 5) * 0.25);
  }
  add(DROP - 0.05, 3, (ts, p) => { let v = 0; [86, 90, 93].forEach((m) => v += Math.sin(2 * Math.PI * hz(m) * ts)); return v * Math.exp(-ts * 1.5) * 0.03; });
}

// gentle fade in/out, normalize, write
for (let i = 0; i < N; i++) { const t = i / SR; const g = Math.min(1, t / 0.3) * Math.min(1, (DUR - t) / 0.8); L[i] *= g; R[i] *= g; }
let peak = 0; for (let i = 0; i < N; i++) peak = Math.max(peak, Math.abs(L[i]), Math.abs(R[i]));
const g = 0.9 / peak;
const buf = Buffer.alloc(44 + N * 4);
buf.write('RIFF', 0); buf.writeUInt32LE(36 + N * 4, 4); buf.write('WAVEfmt ', 8);
buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(2, 22); buf.writeUInt32LE(SR, 24);
buf.writeUInt32LE(SR * 4, 28); buf.writeUInt16LE(4, 32); buf.writeUInt16LE(16, 34); buf.write('data', 36); buf.writeUInt32LE(N * 4, 40);
for (let i = 0; i < N; i++) {
  buf.writeInt16LE(Math.round(Math.max(-1, Math.min(1, L[i] * g)) * 32767), 44 + i * 4);
  buf.writeInt16LE(Math.round(Math.max(-1, Math.min(1, R[i] * g)) * 32767), 46 + i * 4);
}
writeFileSync(join(OUT, `bed_${STYLE}.wav`), buf);
console.log('wrote', `bed_${STYLE}.wav`);
