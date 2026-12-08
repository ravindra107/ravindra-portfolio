// Generates the small synth UI sounds in public/sounds (royalty-free: they're made here).
// Run: node scripts/generate-sounds.mjs   — or replace any .wav with your own file of the same name.
import fs from 'fs';
const RATE = 22050;
const out = 'public/sounds';
fs.mkdirSync(out, { recursive: true });

function wav(name, seconds, fn) {
  const n = Math.floor(RATE * seconds);
  const buf = Buffer.alloc(44 + n * 2);
  buf.write('RIFF', 0); buf.writeUInt32LE(36 + n * 2, 4); buf.write('WAVE', 8);
  buf.write('fmt ', 12); buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(1, 22);
  buf.writeUInt32LE(RATE, 24); buf.writeUInt32LE(RATE * 2, 28); buf.writeUInt16LE(2, 32); buf.writeUInt16LE(16, 34);
  buf.write('data', 36); buf.writeUInt32LE(n * 2, 40);
  let phase = 0;
  for (let i = 0; i < n; i++) {
    const t = i / RATE;
    const v = Math.max(-1, Math.min(1, fn(t, i, (f) => (phase += (2 * Math.PI * f) / RATE))));
    buf.writeInt16LE(Math.round(v * 32767 * 0.9), 44 + i * 2);
  }
  fs.writeFileSync(`${out}/${name}.wav`, buf);
}
const env = (t, a, d) => (t < a ? t / a : Math.exp(-(t - a) / d));
const sq = (p) => (Math.sin(p) > 0 ? 1 : -1);

// hover blip: short high sine chirp
wav('hover', 0.05, (t, i, ph) => Math.sin(ph(2200 - 8000 * t)) * env(t, 0.002, 0.012) * 0.6);
// click / confirm: two-step square beep
wav('click', 0.12, (t, i, ph) => sq(ph(t < 0.05 ? 880 : 1320)) * env(t % 0.06, 0.002, 0.02) * 0.35);
// keystroke tick: tiny noise burst
let last = 0;
wav('key', 0.02, (t) => { const n = Math.random() * 2 - 1; last = last * 0.5 + n * 0.5; return (n - last) * env(t, 0.0005, 0.004) * 0.5; });
// boot: rising sweep + 3-note arpeggio
wav('boot', 0.9, (t, i, ph) => {
  const sweep = t < 0.45 ? Math.sin(ph(180 + 2200 * t * t)) * 0.35 * env(t, 0.02, 0.3) : 0;
  const notes = [523.25, 783.99, 1046.5];
  let arp = 0;
  notes.forEach((f, k) => { const s = 0.45 + k * 0.12; if (t > s) arp += sq(2 * Math.PI * f * (t - s)) * env(t - s, 0.003, 0.08) * 0.18; });
  return sweep + arp;
});
// whoosh: band-limited noise swell
let lp = 0;
wav('whoosh', 0.45, (t) => { const k = 0.05 + 0.4 * Math.sin(Math.PI * t / 0.45); lp += k * ((Math.random() * 2 - 1) - lp); return lp * Math.sin(Math.PI * t / 0.45) ** 2 * 1.1; });
// success chime: C-E-G-C sine arpeggio
wav('success', 0.8, (t) => {
  let v = 0;
  [523.25, 659.25, 783.99, 1046.5].forEach((f, k) => { const s = k * 0.09; if (t > s) v += Math.sin(2 * Math.PI * f * (t - s)) * env(t - s, 0.005, 0.25) * 0.28; });
  return v;
});
console.log('sounds written to', out);
