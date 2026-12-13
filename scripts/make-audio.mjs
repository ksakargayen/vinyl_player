// Generates assets/audio/crackle.wav, needle-drop.wav and click-*.wav (same recipe as design/prototype.html).
import { writeFileSync } from 'node:fs';

const RATE = 22050;
function wav(samples) {
  const data = Buffer.alloc(samples.length * 2);
  samples.forEach((v, i) => data.writeInt16LE(Math.round(Math.max(-1, Math.min(1, v)) * 32767), i * 2));
  const h = Buffer.alloc(44);
  h.write('RIFF', 0); h.writeUInt32LE(36 + data.length, 4); h.write('WAVEfmt ', 8);
  h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(1, 22); h.writeUInt32LE(RATE, 24);
  h.writeUInt32LE(RATE * 2, 28); h.writeUInt16LE(2, 32); h.writeUInt16LE(16, 34); h.write('data', 36);
  h.writeUInt32LE(data.length, 40);
  return Buffer.concat([h, data]);
}

// Crackle: hiss + sparse decaying pops, band-limited to ~700 Hz-6.5 kHz with one-pole filters.
const n = RATE * 4;
const raw = new Float32Array(n);
let pop = 0, pa = 0;
for (let i = 0; i < n; i++) {
  let v = (Math.random() * 2 - 1) * 0.01;
  if (Math.random() < 0.0003 * (44100 / RATE)) { pa = (0.08 + Math.random() * 0.28) * (Math.random() < 0.5 ? -1 : 1); pop = 1; }
  if (pop > 0.01) { v += pa * pop * (0.4 + Math.random() * 0.6); pop *= 0.84; }
  raw[i] = v;
}
const alpha = (fc) => { const x = 2 * Math.PI * fc / RATE; return x / (x + 1); };
const aLo = alpha(6500), aHi = alpha(700);
let lo = 0, hiState = 0;
const crackle = Array.from(raw, (x) => { lo += aLo * (x - lo); hiState += aHi * (lo - hiState); return lo - hiState; });
writeFileSync('assets/audio/crackle.wav', wav(crackle));

// Needle drop: 95 -> 38 Hz thump, ~0.28 s.
const m = Math.floor(RATE * 0.3);
let phase = 0;
const thump = Array.from({ length: m }, (_, i) => {
  const t = i / RATE;
  phase += 2 * Math.PI * (95 * Math.pow(38 / 95, Math.min(t, 0.2) / 0.2)) / RATE;
  const env = t < 0.012 ? t / 0.012 : Math.exp(-(t - 0.012) * 14);
  return Math.sin(phase) * env * 0.3 * (t > 0.28 ? 0 : 1);
});
writeFileSync('assets/audio/needle-drop.wav', wav(thump));

// Control clicks: ~40 ms square wave, fast attack, exponential decay.
for (const f of [600, 900, 1400, 1800]) {
  const k = Math.floor(RATE * 0.05);
  const click = Array.from({ length: k }, (_, i) => {
    const t = i / RATE;
    const env = t < 0.003 ? t / 0.003 : Math.exp(-(t - 0.003) * 120);
    return (Math.sin(2 * Math.PI * f * t) >= 0 ? 1 : -1) * env * 0.05;
  });
  writeFileSync(`assets/audio/click-${f}.wav`, wav(click));
}
