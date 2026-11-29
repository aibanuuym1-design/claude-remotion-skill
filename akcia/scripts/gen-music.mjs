// Original light upbeat bed for the AKCIA reel: 120 BPM, F major, I–V–vi–IV, 22 s.
// Soft four-on-the-floor, off-beat hats, claps, warm pads, pluck arpeggio, bass. Lift + drop at 9.9 s ("2027").
import {writeFileSync, mkdirSync} from 'node:fs';
import {dirname, join} from 'node:path';
import {fileURLToPath} from 'node:url';

const SR = 44100, DUR = 22, N = SR * DUR;
const L = new Float32Array(N), R = new Float32Array(N);
const BEAT = 0.5;
const OUT = join(dirname(fileURLToPath(import.meta.url)), '..', 'public', 'music');
mkdirSync(OUT, {recursive: true});

let seed = 7;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647) - 0.5;
const add = (t0, dur, fn, pan = 0) => {
  const s0 = Math.floor(t0 * SR), n = Math.floor(dur * SR);
  const gl = Math.cos((pan + 1) * Math.PI / 4), gr = Math.sin((pan + 1) * Math.PI / 4);
  for (let i = 0; i < n && s0 + i < N; i++) { const v = fn(i / SR, i / n); L[s0 + i] += v * gl; R[s0 + i] += v * gr; }
};
const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);

// chords (midi): F, C, Dm, Bb
const CH = [[53, 57, 60, 65], [48, 55, 60, 64], [50, 57, 62, 65], [46, 53, 58, 62]];
const BASS = [41, 36, 38, 34];

const pad = (t, notes, dur, amp) => notes.forEach((m, k) => add(t, dur, (ts, p) => {
  const f = hz(m + 12);
  const env = Math.min(1, ts / 0.25) * Math.min(1, (1 - p) * 6);
  let v = 0; for (let h = 1; h <= 5; h++) v += Math.sin(2 * Math.PI * f * h * ts * (1 + 0.0015 * k)) / (h * h);
  return v * env * amp;
}, k % 2 ? 0.35 : -0.35));
const pluck = (t, m, amp, pan) => add(t, 0.35, (ts, p) => {
  const f = hz(m);
  return (Math.sin(2 * Math.PI * f * ts) + 0.4 * Math.sin(2 * Math.PI * 2 * f * ts)) * Math.exp(-ts * 11) * amp;
}, pan);
const kick = (t, a = 0.7) => add(t, 0.3, (ts, p) => Math.sin(2 * Math.PI * (48 + 90 * Math.exp(-ts * 30)) * ts) * Math.exp(-p * 6) * a);
const hat = (t, a = 0.05) => add(t, 0.05, (ts, p) => rnd() * 2 * Math.exp(-p * 9) * a, 0.3);
const clap = (t, a = 0.16) => add(t, 0.18, (ts, p) => rnd() * 2 * Math.exp(-p * 7) * a * (ts < 0.012 ? 0.6 : 1), -0.1);
const bass = (t, m, dur) => add(t, dur, (ts, p) => {
  const f = hz(m); const env = Math.min(1, ts * 120) * Math.min(1, (1 - p) * 10);
  return (Math.sin(2 * Math.PI * f * ts) + 0.25 * Math.sin(2 * Math.PI * 2 * f * ts)) * env * 0.32;
});

const bars = Math.ceil(DUR / (4 * BEAT));
for (let b = 0; b < bars; b++) {
  const t0 = b * 4 * BEAT, c = b % 4;
  pad(t0, CH[c], 4 * BEAT, b < 1 ? 0.05 : 0.07);
  const arp = [...CH[c], CH[c][2] + 12];
  for (let i = 0; i < 8; i++) {
    const tt = t0 + i * BEAT / 2;
    if (tt > 9.1 && tt < 9.9) continue; // breath before the drop
    pluck(tt, arp[[0, 2, 1, 3, 4, 3, 2, 1][i]] + 12, 0.07, i % 2 ? 0.4 : -0.4);
  }
  for (let q = 0; q < 4; q++) {
    const tt = t0 + q * BEAT;
    if (tt < 0.9 || (tt > 9.1 && tt < 9.9) || tt > 21.2) continue;
    kick(tt);
    hat(tt + BEAT / 2);
    if (q % 2 === 1) clap(tt);
    bass(tt, BASS[c], BEAT * 0.9);
  }
}
// riser into 2027 (8.6 → 9.9) and a soft crash on the drop
add(8.6, 1.3, (ts, p) => rnd() * 2 * p * p * 0.12 * (0.5 + 0.5 * Math.sin(2 * Math.PI * (4 + 18 * p) * ts)));
add(9.9, 1.6, (ts, p) => rnd() * 2 * Math.exp(-p * 4) * 0.1);

// normalize + write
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
writeFileSync(join(OUT, 'bed.wav'), buf);
console.log('wrote', join(OUT, 'bed.wav'));
