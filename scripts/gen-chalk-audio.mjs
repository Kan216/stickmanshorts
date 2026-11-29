// Original, royalty-free chalkboard SFX + music beds, synthesised from scratch (no samples).
//   node scripts/gen-chalk-audio.mjs        (also run by `npm run sfx`)
// Output: public/sfx/{chalk,chalk-short,tap,erase,cash,pencil}.wav
//         public/music/chalk-groove.wav (≈77s loop, upbeat) and chalk-calm.wav (≈154s, long-form bed)
import fs from "node:fs";
import path from "node:path";

const R = 44100;
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");

// deterministic noise
let seed = 12345;
const noise = () => {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return seed / 2 ** 31 - 1;
};

const writeWav = (rel, ch) => {
  const n = ch[0].length;
  const buf = Buffer.alloc(44 + n * 4);
  buf.write("RIFF", 0); buf.writeUInt32LE(36 + n * 4, 4); buf.write("WAVE", 8);
  buf.write("fmt ", 12); buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(2, 22);
  buf.writeUInt32LE(R, 24); buf.writeUInt32LE(R * 4, 28); buf.writeUInt16LE(4, 32); buf.writeUInt16LE(16, 34);
  buf.write("data", 36); buf.writeUInt32LE(n * 4, 40);
  for (let i = 0; i < n; i++) {
    for (let c = 0; c < 2; c++) {
      const v = Math.max(-1, Math.min(1, ch[c % ch.length][i]));
      buf.writeInt16LE(Math.round(v * 32767), 44 + i * 4 + c * 2);
    }
  }
  const out = path.join(root, "public", rel);
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, buf);
  console.log(rel);
};

// simple one-pole filters
const hp = (x, f) => { const a = Math.exp((-2 * Math.PI * f) / R); let y = 0, px = 0; return x.map((v) => (y = a * (y + v - px), px = v, y)); };
const lp = (x, f) => { const a = 1 - Math.exp((-2 * Math.PI * f) / R); let y = 0; return x.map((v) => (y += a * (v - y))); };
const absMax = (x) => x.reduce((a, v) => Math.max(a, Math.abs(v)), 0);
const norm = (x, peak = 0.8) => { const m = absMax(x) || 1; return x.map((v) => (v / m) * peak); };
const buf = (s) => new Float64Array(Math.round(s * R));

// ---- chalk scratch: band-limited noise, gated by a stroke rhythm with grainy "skips"
const chalk = (dur, strokesPerSec, s0) => {
  seed = s0;
  let x = Array.from(buf(dur), (_, i) => {
    const t = i / R;
    const stroke = Math.max(0, Math.sin(Math.PI * 2 * strokesPerSec * t + Math.sin(t * 7) * 1.5));
    const grit = noise() > 0.55 ? 1 : 0.35;
    const env = Math.min(1, t * 30) * Math.min(1, (dur - t) * 12);
    return noise() * stroke * stroke * grit * env;
  });
  x = lp(hp(x, 1800), 7000);
  return norm(x, 0.55);
};
writeWav("sfx/chalk.wav", [chalk(1.1, 4.2, 7)]);
writeWav("sfx/chalk-short.wav", [chalk(0.45, 5, 99)]);

// ---- tap: chalk tapped on the board (dot / bullet point)
{
  seed = 3;
  const x = Array.from(buf(0.12), (_, i) => { const t = i / R; return (noise() * 0.6 + Math.sin(2 * Math.PI * 900 * t) * 0.5) * Math.exp(-70 * t); });
  writeWav("sfx/tap.wav", [norm(hp(x, 400), 0.7)]);
}
// ---- erase: soft felt eraser swipe
{
  seed = 21;
  const d = 0.7;
  const x = Array.from(buf(d), (_, i) => { const t = i / R; return noise() * Math.sin((Math.PI * t) / d) ** 2; });
  writeWav("sfx/erase.wav", [norm(lp(hp(x, 300), 2500), 0.6)]);
}
// ---- cash: register "ka-ching" (two bell partials + click)
{
  const d = 1.0;
  const x = Array.from(buf(d), (_, i) => {
    const t = i / R;
    const click = t < 0.02 ? noise() * (1 - t / 0.02) : 0;
    const t2 = Math.max(0, t - 0.08);
    const bell = t > 0.08 ? (Math.sin(2 * Math.PI * 2093 * t2) + 0.6 * Math.sin(2 * Math.PI * 2637 * t2) + 0.3 * Math.sin(2 * Math.PI * 4186 * t2)) * Math.exp(-4 * t2) : 0;
    return click * 0.8 + bell * 0.45;
  });
  writeWav("sfx/cash.wav", [norm(x, 0.75)]);
}
// ---- pencil: tiny light tick for counters
{
  const x = Array.from(buf(0.05), (_, i) => { const t = i / R; return Math.sin(2 * Math.PI * 3000 * t) * Math.exp(-120 * t); });
  writeWav("sfx/pencil.wav", [norm(x, 0.4)]);
}

// ---- music: original pluck + bass + soft drums. Chords in C major.
const NOTE = (m) => 440 * 2 ** ((m - 69) / 12);
const song = ({ bpm, bars, progA, progB, out, swing = 0, drums = true, bright = 1 }) => {
  const beat = 60 / bpm;
  const dur = bars * 4 * beat;
  const L = buf(dur), Rr = buf(dur);
  const add = (t0, len, fn, pan = 0) => {
    const s = Math.round(t0 * R), e = Math.min(L.length, s + Math.round(len * R));
    for (let i = s; i < e; i++) { const v = fn((i - s) / R); L[i] += v * (1 - pan); Rr[i] += v * (1 + pan); }
  };
  const pluck = (f, t0, vel, pan) => add(t0, 0.9, (t) => vel * Math.exp(-5 * t) * (Math.sin(2 * Math.PI * f * t) + 0.35 * bright * Math.sin(4 * Math.PI * f * t) * Math.exp(-8 * t)), pan);
  const bass = (f, t0, len) => add(t0, len, (t) => 0.32 * Math.min(1, t * 60) * Math.exp(-1.5 * t) * (Math.sin(2 * Math.PI * f * t) + 0.2 * Math.sin(4 * Math.PI * f * t)));
  const pad = (fs, t0, len) => add(t0, len, (t) => 0.05 * Math.min(1, t * 2) * Math.min(1, (len - t) * 2) * fs.reduce((a, f) => a + Math.sin(2 * Math.PI * f * t), 0));
  const kick = (t0) => add(t0, 0.3, (t) => 0.55 * Math.sin(2 * Math.PI * (55 + 90 * Math.exp(-30 * t)) * t) * Math.exp(-10 * t));
  const hat = (t0, v) => { seed = Math.round(t0 * 1000); add(t0, 0.05, (t) => v * noise() * Math.exp(-90 * t), 0.3); };
  const snap = (t0) => { seed = Math.round(t0 * 777); add(t0, 0.15, (t) => 0.22 * noise() * Math.exp(-30 * t)); };
  for (let b = 0; b < bars; b++) {
    const prog = Math.floor(b / 8) % 2 === 0 ? progA : progB;
    const ch = prog[b % prog.length];
    const t0 = b * 4 * beat;
    pad(ch.map((m) => NOTE(m + 12)), t0, 4 * beat);
    bass(NOTE(ch[0] - 12), t0, 2 * beat);
    bass(NOTE(ch[0] - 12), t0 + 2.5 * beat, 1.5 * beat);
    const arp = [0, 1, 2, 1, 2, 3 % ch.length, 2, 1];
    for (let k = 0; k < 8; k++) {
      const t = t0 + k * 0.5 * beat + (k % 2 ? swing * beat : 0);
      pluck(NOTE(ch[arp[k] % ch.length] + 12), t, k === 0 ? 0.2 : 0.13, k % 2 ? 0.25 : -0.25);
    }
    if (drums) {
      for (let k = 0; k < 4; k++) { if (k % 2 === 0) kick(t0 + k * beat); else snap(t0 + k * beat); }
      for (let k = 0; k < 8; k++) hat(t0 + k * 0.5 * beat + (k % 2 ? swing * beat : 0), k % 2 ? 0.05 : 0.08);
    }
  }
  const lpL = lp(Array.from(L), 6000), lpR = lp(Array.from(Rr), 6000);
  const m = Math.max(absMax(lpL), absMax(lpR));
  writeWav(out, [lpL.map((v) => (v / m) * 0.7), lpR.map((v) => (v / m) * 0.7)]);
};
// C  G  Am F  |  F  G  Em Am
const C = [48, 52, 55, 60], G = [43, 47, 50, 55], Am = [45, 48, 52, 57], F = [41, 45, 48, 53], Em = [40, 43, 47, 52], Dm = [38, 41, 45, 50];
song({ bpm: 100, bars: 32, progA: [C, G, Am, F], progB: [F, G, Em, Am], out: "music/chalk-groove.wav", swing: 0.06 });
song({ bpm: 88, bars: 56, progA: [Am, F, C, G], progB: [Dm, Am, F, G], out: "music/chalk-calm.wav", swing: 0.04, bright: 0.6 });
