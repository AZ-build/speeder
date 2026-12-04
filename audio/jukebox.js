// JUKEBOX (v0.26.0): the engine behind the Lab's own songs (audio/songs/<id>.js). Not Redline: every
// song brings its own instruments, drum kit, grooves, harmony and build, and this file only knows how
// to make sounds from a recipe and play a song's patterns in time with the run.
//
// Adrian (2026-12-02): the first five songs carried too much of Redline over ("I actually don't like
// the bells at all"); he asked for songs made from scratch, different sounds and instruments, real
// variety. So nothing here is shared with Redline: no pings, no heartbeat, no fixed layer order.
//
// How a song follows the game is the same contract as Redline (the game calls set() every frame):
//   level  0 = a hyperlane, 1-5 = loop 1's worlds, 6 = the Warden and the top (levelFor()). Each
//          track says from which level it plays (from / to), so every song builds its own way.
//   frac   how far through the world: the song's build filter opens across each world.
//   speed  the road's pull: tempo goes from the song's bpm[0] to bpm[1], at most 1 BPM a bar.
//   gateEta  the bar the gate falls in gets a riser (and the song's roll).
//   loop   after the Warden: a two-bar handoff (the song's hand chord, a riser), then up a key.
// At the top level each 8-bar phrase can pick other patterns (track.top), another riff, the second
// chord progression, a fill, and from loop 3 a breakdown (core tracks out for four bars).
//
// Sounds: every note, chord and drum is rendered once into a buffer (per key for pitched ones) and
// played back, like Redline's cheap mode. Rendering is plain JavaScript, done in small slices
// (a few ms at a time) so a run never stutters while the next key is being made. Most instruments
// render at half the sample rate (they have no top end to lose); drums and anything marked hq at full.
// Nothing here calls Math.random (the game's random numbers stay exactly as they were).

export const NAME = 'Jukebox';
const TAU = Math.PI * 2;
const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12);
function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const pickR = (r, a) => a[Math.floor(r() * a.length) % a.length];
const foldTo = (x, lo) => ((((x - lo) % 12) + 12) % 12) + lo;          // x moved by octaves into [lo, lo + 11]
const now = () => (globalThis.performance ? performance.now() : Date.now());

// levels by loop and world (the same rule as Redline, so the game's world steps mean the same)
export function levelFor(loop, world, boss) {
  if (boss) return 6;
  const w = Math.max(0, Math.min(4, world | 0));
  if (loop <= 1) return w + 1;
  if (loop === 2) return [4, 5, 6, 6, 6][w];
  return 6;
}

// ---------- harmony ----------
export const QUAL = {
  maj: [0, 4, 7], min: [0, 3, 7], m7: [0, 3, 7, 10], maj7: [0, 4, 7, 11], 7: [0, 4, 7, 10], sus2: [0, 2, 7], sus4: [0, 5, 7],
  m9: [0, 3, 7, 10, 14], maj9: [0, 4, 7, 11, 14], add9: [0, 4, 7, 14], 9: [0, 4, 7, 10, 14], 5: [0, 7, 12], m11: [0, 3, 7, 10, 17], 6: [0, 4, 7, 9], m6: [0, 3, 7, 9],
};
// a chord's notes around a centre (close voicing that moves smoothly from chord to chord)
function voicing(root, q, center) {
  const v = QUAL[q].map((i) => foldTo(root + i, center - 6));
  v.sort((a, b) => a - b);
  for (let i = 1; i < v.length; i++) while (v[i] <= v[i - 1]) v[i] += 12;
  return v;
}
const third = (q) => (QUAL[q].includes(3) ? 3 : QUAL[q].includes(4) ? 4 : QUAL[q].includes(5) ? 5 : 2);
const seventh = (q) => (QUAL[q].includes(11) ? 11 : QUAL[q].includes(9) && !QUAL[q].includes(10) ? 9 : 10);
// bass and line tokens: one character per 16th step
function interval(ch, q) {
  switch (ch) {
    case 'r': return 0; case 'o': return 12; case 'O': return 24; case '5': return 7; case '3': return third(q); case '7': return seventh(q);
    case '4': return 5; case '6': return 9; case '2': return 2; case '9': return 14; case 'l': return -12; case 'f': return -5; case 'b': return -2; case 'u': return 19;
    default: return null;
  }
}
const VEL = { x: 1, X: 1.25, o: 0.6, g: 0.32 };

// ---------- sound making (plain JavaScript, sample by sample) ----------
function blep(t, dt) {
  if (t < dt) { t /= dt; return t + t - t * t - 1; }
  if (t > 1 - dt) { t = (t - 1) / dt; return t * t + t + t + 1; }
  return 0;
}
function makeOsc(type, hz, sr, r, pw = 0.5) {
  const dt = hz / sr;
  let ph = r();
  if (type === 'sine') return (m) => { const v = Math.sin(TAU * ph); ph += dt * m; if (ph >= 1) ph -= 1; return v; };
  if (type === 'tri') return (m) => { const v = 4 * Math.abs(ph - 0.5) - 1; ph += dt * m; if (ph >= 1) ph -= 1; return v; };
  if (type === 'saw') return (m) => { const d = dt * m; const v = 2 * ph - 1 - blep(ph, d); ph += d; if (ph >= 1) ph -= 1; return v; };
  if (type === 'rawsaw') return (m) => { const v = 2 * ph - 1; ph += dt * m; if (ph >= 1) ph -= 1; return v; };
  if (type === 'rawpulse') return (m) => { const v = ph < pw ? 1 : -1; ph += dt * m; if (ph >= 1) ph -= 1; return v; };   // chip: aliasing is the sound
  if (type === 'noise') return () => r() * 2 - 1;
  return (m) => { const d = dt * m; let v = ph < pw ? 1 : -1; v += blep(ph, d); v -= blep((ph - pw + 1) % 1, d); ph += d; if (ph >= 1) ph -= 1; return v; };   // square / pulse
}
// state-variable filter (Simper's): call with a new cutoff only every few samples
function svf(type, q) {
  let ic1 = 0, ic2 = 0, a1 = 0, a2 = 0, a3 = 0, last = -1;
  const k = 1 / q;
  return (x, fc, sr) => {
    if (fc !== last) { last = fc; const g = Math.tan(Math.PI * Math.min(fc, sr * 0.45) / sr); a1 = 1 / (1 + g * (g + k)); a2 = g * a1; a3 = g * a2; }
    const v3 = x - ic2, v1 = a1 * ic1 + a2 * v3, v2 = ic2 + a2 * ic1 + a3 * v3;
    ic1 = 2 * v1 - ic1; ic2 = 2 * v2 - ic2;
    return type === 'lp' ? v2 : type === 'bp' ? v1 * k : type === 'hp' ? x - k * v1 - v2 : x - k * v1;
  };
}
const sat = (x) => (x < -3 ? -1 : x > 3 ? 1 : x * (27 + x * x) / (27 + 9 * x * x));
// a small streaming reverb (four combs, two allpasses), baked into a sound's tail
function verbFx(sr, size, damp, seed) {
  const sc = sr / 44100, r = rng(seed);
  const combs = [1116, 1188, 1277, 1356].map((n) => ({ b: new Float32Array(Math.max(8, Math.floor(n * sc * size * (0.97 + 0.06 * r())))), i: 0, st: 0 }));
  const aps = [556, 441].map((n) => ({ b: new Float32Array(Math.max(4, Math.floor(n * sc))), i: 0 }));
  const fb = Math.min(0.92, 0.7 + 0.18 * size);
  return (x) => {
    let o = 0;
    for (const c of combs) { const y = c.b[c.i]; c.st = y * (1 - damp) + c.st * damp; c.b[c.i] = x + c.st * fb; if (++c.i >= c.b.length) c.i = 0; o += y; }
    o *= 0.25;
    for (const a of aps) { const y = a.b[a.i]; const out = -o + y; a.b[a.i] = o + y * 0.5; if (++a.i >= a.b.length) a.i = 0; o = out; }
    return o;
  };
}
function envAt(A, i, sr) {
  const a = (A.a ?? 0.004) * sr;
  if (i < a) return i / a;
  const t = (i - a) / sr, s = A.s ?? 0;
  return s + (1 - s) * Math.exp(-t / (A.d ?? 0.3));
}

// the sources: each returns (i) => sample
const SRC = {
  // oscillators -> filter with its own envelope -> amp envelope. osc: [[type, cents, gain, octave, pulse width], ...]
  synth(p, midis, sr, r) {
    const per = 1 / Math.sqrt(midis.length), oscs = [];
    for (const m of midis) for (const [type, cents = 0, g = 1, oct = 0, pw = 0.5] of p.osc) oscs.push([makeOsc(type, mtof(m) * Math.pow(2, oct + (cents + (p.spread || 0) * (r() - 0.5)) / 1200), sr, r, pw), g * per]);
    const F = p.filter, filt = F && svf(F.type || 'lp', F.q || 0.7), A = p.amp || {};
    const fbase = F ? F.f * Math.pow(mtof(midis[0]) / 261.6, F.key ?? 0.4) : 0;
    let fc = fbase;
    const vib = p.vib, pe = p.pitch, nz = p.noise || 0;
    return (i) => {
      const t = i / sr;
      let m = 1;
      if (vib) { const dep = t < vib[2] ? 0 : Math.min(1, (t - vib[2]) / 0.25); m += Math.sin(TAU * vib[0] * t) * vib[1] * 0.000578 * dep; }
      if (pe) m *= Math.pow(2, (pe[0] * Math.exp(-t / pe[1])) / 12);
      let x = 0;
      for (const [o, g] of oscs) x += o(m) * g;
      if (nz) x += (r() * 2 - 1) * nz;
      if (filt) { if ((i & 15) === 0) fc = Math.max(30, fbase * (1 + (F.env || 0) * Math.exp(-t / (F.d || 0.2)))); x = filt(x, fc, sr); }
      return x * envAt(A, i, sr);
    };
  },
  // a plucked string (Karplus-Strong): bright = how hard and near the bridge it's picked, decay = seconds to fade
  ks(p, midis, sr, r) {
    const vs = midis.map((m, vi) => {
      const f = mtof(m), N = sr / f, L = Math.ceil(N) + 2, buf = new Float32Array(L);
      let lp = 0;
      const br = p.bright ?? 0.5;
      for (let k = 0; k < L; k++) { lp += (r() * 2 - 1 - lp) * br; buf[k] = lp; }
      const fb = Math.pow(0.001, 1 / (f * (p.decay ?? 2))), s = p.damp ?? 0.5;
      return { start: Math.floor(vi * (p.strum || 0) * sr), N, L, buf, fb, s, n: 0 };
    });
    const per = 1 / Math.sqrt(midis.length);
    return (i) => {
      let x = 0;
      for (const v of vs) {
        if (i < v.start) continue;
        const n = v.n++;
        let y;
        if (n < v.L) y = v.buf[n];
        else {
          const d = n - v.N, i0 = Math.floor(d), fr = d - i0;
          const a = v.buf[i0 % v.L], b = v.buf[(i0 + 1) % v.L], c = v.buf[(i0 - 1 + v.L) % v.L];
          const y0 = a + (b - a) * fr, y1 = c + (a - c) * fr;
          y = v.fb * ((1 - v.s) * y0 + v.s * y1);
          v.buf[n % v.L] = y;
        }
        x += y;
      }
      return x * per * (p.gain ?? 1);
    };
  },
  // two-operator FM (electric piano, FM bass, brass): index falls from index to isus over idecay
  fm(p, midis, sr, r) {
    const vs = midis.map((m) => ({ f: mtof(m), pc: r(), pm: r() }));
    const ratio = p.ratio ?? 1, I0 = p.index ?? 2, Is = p.isus ?? 0.2, Id = p.idecay ?? 0.5, A = p.amp || {}, trem = p.trem;
    const per = 1 / Math.sqrt(vs.length);
    return (i) => {
      const t = i / sr, I = Is + (I0 - Is) * Math.exp(-t / Id);
      let x = 0;
      for (const v of vs) {
        x += Math.sin(TAU * v.pc + I * Math.sin(TAU * v.pm));
        v.pc += v.f / sr; v.pm += (v.f * ratio + (p.detune || 0)) / sr;
        if (v.pc >= 1) v.pc -= 1; if (v.pm >= 1) v.pm -= 1;
      }
      let e = envAt(A, i, sr);
      if (trem) e *= 1 - trem[1] * (0.5 + 0.5 * Math.sin(TAU * trem[0] * t));
      return x * per * e;
    };
  },
  // drawbar organ: bars [[harmonic, gain], ...], perc [harmonic, gain, decay], a slow rotating wobble
  organ(p, midis, sr, r) {
    const parts = [];
    for (const m of midis) for (const [h, g] of p.bars) parts.push({ f: mtof(m) * h, g, ph: r() });
    const perc = p.perc ? midis.map((m) => ({ f: mtof(m) * p.perc[0], ph: 0 })) : [];
    const per = 1 / Math.sqrt(midis.length * 2), A = p.amp || { a: 0.006, d: 9, s: 1 }, rot = p.rot || [5.5, 0.004];
    return (i) => {
      const t = i / sr, w = 1 + Math.sin(TAU * rot[0] * t) * rot[1];
      let x = 0;
      for (const q of parts) { x += Math.sin(TAU * q.ph) * q.g; q.ph += (q.f * w) / sr; if (q.ph >= 1) q.ph -= 1; }
      for (const q of perc) { x += Math.sin(TAU * q.ph) * p.perc[1] * Math.exp(-t / p.perc[2]); q.ph += q.f / sr; if (q.ph >= 1) q.ph -= 1; }
      if (i < sr * 0.004) x += (r() * 2 - 1) * 0.15 * (p.click ?? 1);   // key click
      return x * per * envAt(A, i, sr);
    };
  },
  // a voice: saws through three formant filters (a choir "ah", an "oo")
  vox(p, midis, sr, r) {
    const VOW = { a: [800, 1150, 2900], o: [450, 800, 2830], u: [325, 700, 2530], e: [400, 1700, 2600], i: [300, 2000, 2900] };
    const fm = VOW[p.vowel || 'a'], gains = [1, 0.5, 0.18], qs = [8, 10, 14];
    const src = [];
    for (const m of midis) for (let c = 0; c < (p.voices || 3); c++) src.push([makeOsc('saw', mtof(m) * Math.pow(2, ((c - 1) * (p.spread ?? 9) + (r() - 0.5) * 4) / 1200), sr, r), r() * 10]);
    const fs = fm.map((_, j) => svf('bp', qs[j])), A = p.amp || { a: 0.25, d: 9, s: 1 }, vib = p.vib || [5, 18];
    const per = 1 / Math.sqrt(src.length);
    return (i) => {
      const t = i / sr;
      let x = 0;
      for (const [o, ph] of src) x += o(1 + Math.sin(TAU * vib[0] * t + ph) * vib[1] * 0.000578 * Math.min(1, t * 2));
      x *= per;
      let y = 0;
      for (let j = 0; j < 3; j++) y += fs[j](x, fm[j], sr) * gains[j];
      return y * 2.2 * envAt(A, i, sr);
    };
  },
  // drums and percussion: a pitched body (tone), filtered noise (noise), a metallic cluster (metal), a click
  perc(p, midis, sr, r) {
    const T = p.tone, Z = p.noise, M = p.metal, C = p.click;
    let ph = 0, lfsr = 1, held = 0, hc = 0;
    const nf = Z && svf(Z.type || 'hp', Z.q || 0.8);
    let nfc = Z ? Z.f : 0;
    const MF = [205.3, 304.4, 369.6, 522.7, 540, 800];
    const mo = M ? MF.map((f) => makeOsc('square', f * (M.f / 205.3), sr, r)) : [];
    const mf = M && svf('hp', 1.2);
    return (i) => {
      const t = i / sr;
      let x = 0;
      if (T) {
        const f = T.f1 + (T.f0 - T.f1) * Math.exp(-t / T.pd);
        ph += f / sr; if (ph >= 1) ph -= 1;
        const w = T.wave === 'tri' ? 4 * Math.abs(ph - 0.5) - 1 : Math.sin(TAU * ph);
        x += w * (T.g ?? 1) * (t < 0.0015 ? t / 0.0015 : Math.exp(-(t - 0.0015) / T.d));
      }
      if (Z) {
        let n;
        if (Z.lfsr) {   // the old consoles' noise channel: a shift register clocked at a rate
          if (++hc >= sr / Z.lfsr) { hc = 0; const b = (lfsr ^ (lfsr >> (Z.short ? 6 : 1))) & 1; lfsr = (lfsr >> 1) | (b << 14); held = (lfsr & 1) ? 1 : -1; }
          n = held;
        } else n = r() * 2 - 1;
        if ((i & 15) === 0 && Z.f1) nfc = Z.f1 + (Z.f - Z.f1) * Math.exp(-t / (Z.fd || 0.05));
        n = Z.type === 'none' ? n : nf(n, nfc, sr);
        let e;
        if (Z.bursts) {   // a clap: a few quick bursts, then the tail
          const gap = 0.011, k = Math.floor(t / gap);
          e = k < Z.bursts ? Math.exp(-(t - k * gap) / 0.004) : Math.exp(-(t - Z.bursts * gap) / Z.d);
        } else e = (t < (Z.a || 0.001) ? t / (Z.a || 0.001) : Math.exp(-(t - (Z.a || 0.001)) / Z.d));
        x += n * Z.g * e;
      }
      if (M) { let m = 0; for (const o of mo) m += o(1); x += mf(m / 6, M.hp || 7000, sr) * M.g * Math.exp(-t / M.d); }
      if (C) x += (i < sr * 0.0012 ? (r() * 2 - 1) : 0) * C;
      return x;
    };
  },
  // a sound that is just quiet texture: vinyl crackle and hiss, or a sweep
  texture(p, midis, sr, r) {
    const hf = svf('bp', 0.7), lf = svf('lp', 0.7);
    return (i) => {
      const t = i / sr;
      let x = 0;
      if (p.hiss) x += hf(r() * 2 - 1, 5000, sr) * p.hiss;
      if (p.crackle && r() < p.crackle / sr) x += (r() * 2 - 1) * (0.4 + r());
      if (p.rumble) x += lf(r() * 2 - 1, 120, sr) * p.rumble;
      return x * (p.amp ? envAt(p.amp, i, sr) : 1) * (t < 0.05 ? t / 0.05 : 1);
    };
  },
};
// after the source: drive, a fixed filter, bit crush, the reverb tail
function postFx(p, sr, seed) {
  const drv = p.drive, dn = drv ? sat(drv) : 1, P = p.post, pf = P && svf(P.type || 'lp', P.q || 0.7), C = p.crush;
  const V = p.verb, vb = V && verbFx(sr, V[1] ?? 1, V[2] ?? 0.3, seed), wet = V ? V[0] : 0;
  let held = 0, hc = 0;
  const q = C ? Math.pow(2, C[0] - 1) : 0;
  return (x) => {
    if (drv) x = sat(x * drv) / dn;
    if (pf) x = pf(x, P.f, sr);
    if (C) { if (++hc >= (C[1] || 1)) { hc = 0; held = Math.round(x * q) / q; } x = held; }
    if (vb) x += wet * vb(x);
    return x * (p.gain ?? 1);
  };
}
// a render job: name, recipe, notes -> { n, sr, ch: [Float32Array], fn: [(i) => sample] }
function job(name, p, midis, srFull, seed) {
  const sr = p.hq ? srFull : Math.max(22050, Math.round(srFull / 2));
  const len = p.len ?? 1, tail = p.verb ? Math.min(3, 0.4 + (p.verb[1] ?? 1) * 1.4) : 0.03;
  const n = Math.ceil((len + tail) * sr), srcN = Math.floor(len * sr), fadeN = Math.floor(0.02 * sr);
  // gate (seconds): cut the sound, reverb and all, at that point: the big 80s gated snare
  const gateN = p.gate ? Math.floor(p.gate * sr) : 0, gr = Math.floor(0.03 * sr);
  const make = (s) => {
    const r = rng(s), src = SRC[p.type || 'synth'](p, midis, sr, r), po = postFx(p, sr, s + 7);
    return (i) => {
      let x = i < srcN ? src(i) : 0;
      if (i > srcN - fadeN && i < srcN) x *= (srcN - i) / fadeN;
      x = po(x);
      return gateN && i > gateN ? x * Math.max(0, 1 - (i - gateN) / gr) : x;
    };
  };
  const fn = [make(seed)];
  if (p.wide) fn.push(make(seed + 101));
  return { name, sr, n, ch: fn.map(() => new Float32Array(n)), fn, i: 0 };
}
// slices of work: a few milliseconds at a time, so the game keeps its frame rate
const QUEUE = [];
let pumping = false, BUDGET = 3;
// how many ms of each ~12 ms the rendering may take: 3 in the game (frame rate first); a page with
// nothing else to do (the songs page) can ask for more so a song is ready sooner
export function renderBudget(ms) { BUDGET = Math.max(1, Math.min(10, ms)); }
function pump() {
  const t0 = now();
  while (QUEUE.length && now() - t0 < BUDGET) {
    const j = QUEUE[0], end = Math.min(j.n, j.i + 1024);
    for (let c = 0; c < j.ch.length; c++) { const d = j.ch[c], f = j.fn[c]; for (let i = j.i; i < end; i++) d[i] = f(i); }
    j.i = end;
    if (j.i >= j.n) { QUEUE.shift(); j.done(); }
  }
  if (QUEUE.length) setTimeout(pump, 12); else pumping = false;
}
// render jobs in order; each(name, buffer) is called as each one finishes
function runJobs(ctx, jobs, offline, each) {
  const finish = (j) => {
    const fade = Math.min(j.n, 256);
    for (const d of j.ch) for (let k = 0; k < fade; k++) d[j.n - 1 - k] *= k / fade;
    const b = ctx.createBuffer(j.ch.length, j.n, j.sr);
    j.ch.forEach((d, c) => b.copyToChannel ? b.copyToChannel(d, c) : b.getChannelData(c).set(d));
    j.ch = null; j.fn = null;
    each(j.name, b);
  };
  if (offline) { for (const j of jobs) { for (let c = 0; c < j.ch.length; c++) { const d = j.ch[c], f = j.fn[c]; for (let i = 0; i < j.n; i++) d[i] = f(i); } finish(j); } return; }
  for (const j of jobs) { j.done = () => finish(j); QUEUE.push(j); }
  if (!pumping && QUEUE.length) { pumping = true; setTimeout(pump, 0); }
}

// drum kit starting points (a song changes what it needs: drums: { kick: ['kick', { tone: {...} }] })
export const KIT = {
  kick: { type: 'perc', hq: true, len: 0.6, tone: { f0: 160, f1: 48, pd: 0.035, d: 0.16 }, click: 0.3, drive: 1.6 },
  snare: { type: 'perc', hq: true, len: 0.4, tone: { f0: 260, f1: 190, pd: 0.03, d: 0.06, g: 0.6 }, noise: { type: 'bp', f: 3500, q: 0.6, d: 0.12, g: 0.9 } },
  clap: { type: 'perc', hq: true, len: 0.5, noise: { type: 'bp', f: 1400, q: 1.1, d: 0.09, g: 1, bursts: 3 } },
  hat: { type: 'perc', hq: true, len: 0.12, noise: { type: 'hp', f: 8000, d: 0.03, g: 0.6 } },
  ohat: { type: 'perc', hq: true, len: 0.5, noise: { type: 'hp', f: 7500, d: 0.18, g: 0.5 } },
  ride: { type: 'perc', hq: true, len: 1.4, metal: { f: 420, d: 0.6, g: 0.5, hp: 5000 }, noise: { type: 'hp', f: 9000, d: 0.3, g: 0.15 } },
  crash: { type: 'perc', hq: true, len: 2.2, noise: { type: 'hp', f: 5000, d: 0.7, g: 0.55, a: 0.003 }, metal: { f: 380, d: 0.5, g: 0.3, hp: 4000 } },
  shaker: { type: 'perc', hq: true, len: 0.15, noise: { type: 'bp', f: 7000, q: 1.2, d: 0.04, g: 0.6, a: 0.012 } },
  rim: { type: 'perc', hq: true, len: 0.12, tone: { f0: 1700, f1: 1600, pd: 0.01, d: 0.012, g: 0.5 }, noise: { type: 'bp', f: 2500, q: 2, d: 0.01, g: 0.5 } },
  tom: { type: 'perc', hq: true, len: 0.6, tone: { f0: 220, f1: 110, pd: 0.08, d: 0.18 }, noise: { type: 'lp', f: 2000, d: 0.02, g: 0.2 } },
  conga: { type: 'perc', hq: true, len: 0.4, tone: { f0: 330, f1: 260, pd: 0.02, d: 0.09 }, click: 0.15 },
  impact: { type: 'perc', len: 2, tone: { f0: 110, f1: 32, pd: 0.4, d: 0.6 }, noise: { type: 'lp', f: 4000, f1: 200, fd: 0.4, d: 0.35, g: 0.4 }, drive: 1.5 },
};
const kitOf = (v) => (Array.isArray(v) ? Object.assign({}, KIT[v[0]], v[1]) : typeof v === 'string' ? KIT[v] : v);

// ---------- the player ----------
export class Jukebox {
  // song: an audio/songs/<id>.js default export. Same interface as Redline's player.
  constructor(ctx, dest, level = 0.4, offline = false, song) {
    this.ctx = ctx; this.offline = offline;
    const S = this.S = song; this.style = S.id;
    const c = ctx, g = (v, to) => { const x = c.createGain(); x.gain.value = v; if (to) x.connect(to); return x; };
    const lp = (f, to) => { const x = c.createBiquadFilter(); x.type = 'lowpass'; x.frequency.value = f; x.Q.value = 0.6; if (to) x.connect(to); return x; };
    this.level = level * (S.gain ?? 1);
    this.out = g(this.level, dest);
    this.cut = lp(18000, this.out);
    this.lift = g(1, this.cut);
    this.comp = c.createDynamicsCompressor();
    this.comp.threshold.value = -16; this.comp.knee.value = 8; this.comp.ratio.value = 3; this.comp.attack.value = 0.006; this.comp.release.value = 0.16;
    this.comp.connect(this.lift);
    this.mix = g(1, this.comp);
    this.drums = g(1, this.mix);
    this.pump = g(1, this.mix);
    this.music = lp(9000, this.pump); this.music.Q.value = 0.5;       // the build: opens world by world
    this.dry = g(1, this.pump);                                         // music that skips the build filter
    const E = Object.assign({ beats: 0.75, fb: 0.35, send: 1, cut: 3000 }, S.echo || {});
    this.E = E;
    this.dly = c.createDelay(2); this.dlyFb = g(E.fb); this.dlyF = lp(E.cut, null);
    this.dlyIn = g(E.send, this.dly); this.dly.connect(this.dlyF); this.dlyF.connect(this.dlyFb); this.dlyFb.connect(this.dly); this.dlyF.connect(this.mix);
    this.tracks = S.tracks.map((t, idx) => {
      const T = Object.assign({ id: 't' + idx, from: 1, vol: 0.5 }, t);
      const bus = T.bus === 'dry' ? this.dry : T.kind === 'drum' ? this.drums : this.music;
      T.node = g(T.vol, null);
      if (T.pan) { const p = c.createStereoPanner(); p.pan.value = T.pan; T.node.connect(p); p.connect(bus); } else T.node.connect(bus);
      if (T.echo) { const s = g(T.echo, this.dlyIn); T.node.connect(s); }
      return T;
    });
    this.kit = null; this.kitP = null; this.banks = {}; this.ready = false;
    this.st = { loop: 1, world: 0, boss: false, lane: false, frac: 0, speed: 32, gateEta: Infinity, at: 0 };
    this.playing = false; this.timer = null; this.listeners = [];
    this.bpm = S.bpm[0]; this.key = 0; this.sec = null; this.hand = 0; this.loopNow = 1; this.barN = 0;
  }
  // ---- the song's rules ----
  bpmFor(speed) { const [lo, hi] = this.S.bpm, k = Math.min(1, Math.max(0, (speed - 32) / 98)); return lo + (hi - lo) * Math.pow(k, this.S.curve ?? 0.85); }
  keyOf(loop) { const K = this.S.keys || [0, 2, 4]; return K[(Math.max(1, loop | 0) - 1) % K.length]; }
  kOf(keyOff) { return foldTo(this.S.key || 0, -6) + keyOff; }     // the key root, semitones from C (folded near C)
  pickupSemis() { return foldTo((this.S.key || 0) + this.key + (this.S.minor ? 3 : 0), -6); }
  chord(id) { const c = this.S.chords[id]; return { root: c[0], q: c[1] }; }
  progs() { return this.S.progs; }
  at(T, s, S) { return T + s * S + (s % 2 ? (this.S.swing || 0) * S : 0); }
  on(fn) { this.listeners.push(fn); }
  emit(e) { for (const f of this.listeners) try { f(e); } catch (x) { /* a listener's problem, not the music's */ } }
  inst(name) { const p = this.S.inst[name]; if (!p) throw new Error('no instrument ' + name); return p; }

  // ---- what to render ----
  // every note a track can play in a key (pitched tracks), as midi numbers, and every chord
  notesFor(keyOff) {
    const S = this.S, k = this.kOf(keyOff), notes = new Map(), chords = new Map();
    const add = (inst, m) => { if (!notes.has(inst)) notes.set(inst, new Set()); notes.get(inst).add(m); };
    const ids = new Set([...Object.values(S.progs).flat(), S.hand || S.progs.A[S.progs.A.length - 1]]);
    for (const t of S.tracks) {
      if (t.kind === 'drum') continue;
      const pats = this.allPats(t);
      for (const id of ids) {
        const { root, q } = this.chord(id);
        if (t.kind === 'chord') { if (!chords.has(t.inst)) chords.set(t.inst, new Map()); chords.get(t.inst).set(id, voicing(k + root, q, t.oct ?? 62)); }
        if (t.kind === 'bass') { const b = foldTo(k + root, (t.oct ?? 36) - 6); for (const p of pats) for (const ch of p) { const iv = interval(ch, q); if (iv != null) { add(t.inst, b + iv); if (t.accInst) add(t.accInst, b + iv); } } }
        if (t.kind === 'arp') for (const m of this.arpTones(k + root, q, t)) add(t.inst, m);
      }
      if (t.kind === 'lead') { const base = (t.oct ?? 72) + k; for (const rf of t.riffs) for (const n of rf) { add(t.inst, base + n[2]); if (t.twin) add(t.inst, base + n[2] + 12); } }
    }
    const hand = S.hand || S.progs.A[S.progs.A.length - 1], ht = S.tracks.find((t) => t.kind === 'chord');
    if (ht) { const { root, q } = this.chord(hand); chords.get(ht.inst).set(hand, voicing(k + root, q, ht.oct ?? 62)); }
    return { notes, chords };
  }
  allPats(t) { const out = []; const P = t.pat; if (typeof P === 'string') out.push(P); else if (P) out.push(...Object.values(P)); if (t.top) out.push(...t.top); if (t.lanePat) out.push(t.lanePat); return out; }
  arpTones(root, q, t) { const v = voicing(root, q, t.oct ?? 72); return v.concat(v.map((m) => m + 12)); }
  // the earliest level each instrument and drum is heard at (what to make first)
  firstUse() {
    const S = this.S, inst = {}, drum = {};
    const lv = (t) => (t.lane ? Math.min(t.from ?? 1, 1.5) : t.from ?? 1);
    for (const t of S.tracks) {
      const l = lv(t);
      if (t.kind === 'drum') drum[t.drum] = Math.min(drum[t.drum] ?? 9, l);
      else { inst[t.inst] = Math.min(inst[t.inst] ?? 9, l); if (t.accInst) inst[t.accInst] = Math.min(inst[t.accInst] ?? 9, l); }
    }
    return { inst, drum };
  }
  // make a key's sounds. Resolves as soon as everything world 1 needs is ready (the music can start);
  // the rest keeps coming in the background, in the order it's needed. A sound that isn't ready yet is
  // simply not played. isReady(keyOff) is true once everything is made (the handoff waits for that).
  prepare(keyOff) {
    const sr = this.ctx.sampleRate, S = this.S, use = this.firstUse(), units = [];
    this.full = this.full || {};
    // units of work (a drum, or an instrument's notes), made in the order they're first heard
    let firstLeft = 0, kitP = null, bankP = null;
    const settle = { kit: null, bank: null };
    if (!this.kitP) {
      this.kit = {};
      this.noise = noiseBuf(this.ctx);
      const drums = Object.assign({ impact: 'impact' }, S.drums);
      let seed = 11, left = Object.keys(drums).length;
      kitP = this.kitP = new Promise((ok) => { settle.kit = ok; });
      for (const [id, v] of Object.entries(drums)) {
        const pri = use.drum[id] ?? 3, j = job('d:' + id, kitOf(v), [60], sr, seed += 17);
        units.push({ pri, jobs: [j], each: (name, b) => {
          // each drum to a peak of about -1 dB (textures like vinyl stay as quiet as they were made)
          if (kitOf(v).type !== 'texture') scale([b], 0.89 / Math.max(1e-6, peakOf(b)));
          this.kit[name] = b;
          if (name === 'd:crash') this.kit.rev = reverse(b, this.ctx);
          if (--left === 0) this.kitDone = true;
        } });
      }
    }
    if (!this.banks[keyOff]) {
      const bank = this.banks[keyOff] = {};
      const { notes, chords } = this.notesFor(keyOff), groups = {};
      let seed = 1000 + keyOff * 97;
      for (const [inst, set] of notes) for (const m of set) (groups[inst] = groups[inst] || []).push(job('n:' + inst + ':' + m, this.inst(inst), [m], sr, seed += 13));
      for (const [inst, map] of chords) for (const [id, v] of map) (groups[inst] = groups[inst] || []).push(job('c:' + inst + ':' + id, this.inst(inst), v, sr, seed += 13));
      let instLeft = Object.keys(groups).length;
      bankP = this['bankP' + keyOff] = new Promise((ok) => { settle.bank = ok; });
      if (!instLeft) this.full[keyOff] = true;
      for (const [inst, g] of Object.entries(groups)) {
        const made = {};
        let n = g.length;
        units.push({ pri: use.inst[inst] ?? 9, jobs: g, each: (name, b) => {
          made[name] = b;
          if (--n > 0) return;
          // the instrument is done: level-match it (its loudest note at about -12 dB RMS, peaks at most
          // +6 dB), worked out once from the first key so every key sounds the same; the tracks' vol
          // then sets the mix
          this.norm = this.norm || {};
          const bufs = Object.values(made);
          if (this.norm[inst] == null) {
            const rms = Math.max(...bufs.map(rmsOf)), pk = Math.max(...bufs.map(peakOf));
            this.norm[inst] = Math.min(0.25 / Math.max(1e-6, rms), 2 / Math.max(1e-6, pk));
          }
          scale(bufs, this.norm[inst]);
          Object.assign(bank, made);
          if (--instLeft === 0) this.full[keyOff] = true;
        } });
      }
    }
    units.sort((a, b) => a.pri - b.pri);
    // ready to start once everything world 1 needs is made (the rest keeps coming)
    const first = units.filter((u) => u.pri <= 1);
    firstLeft = first.length;
    const firstDone = () => { if (settle.kit) settle.kit(); if (settle.bank) settle.bank(); };
    for (const u of first) { const each = u.each; let n = u.jobs.length; u.each = (name, b) => { each(name, b); if (--n === 0 && --firstLeft === 0) firstDone(); }; }
    if (!firstLeft) Promise.resolve().then(firstDone);
    for (const u of units) runJobs(this.ctx, u.jobs, this.offline, u.each);
    return Promise.all([this.kitP, this['bankP' + keyOff]]).then(() => { this.ready = true; });
  }
  isReady(keyOff) { return !!(this.kitDone && this.full && this.full[keyOff]); }
  set(s) { Object.assign(this.st, s); this.st.at = this.ctx.currentTime; }
  start(when) {
    this.stop();
    const c = this.ctx;
    this.loopNow = Math.max(1, this.st.loop | 0);
    this.key = this.keyOf(this.loopNow);
    this.bpm = this.bpmFor(this.st.speed);
    this.T = Math.max(c.currentTime + 0.05, when || 0);
    this.sec = null; this.hand = 0; this.barN = 0;
    this.out.gain.cancelScheduledValues(c.currentTime); this.out.gain.setValueAtTime(this.level, c.currentTime);
    this.cut.frequency.cancelScheduledValues(c.currentTime); this.cut.frequency.setValueAtTime(18000, c.currentTime);
    this.playing = true;
    if (!this.offline) { this.timer = setInterval(() => this.tick(), 100); this.tick(); }
  }
  stop() { if (this.timer) clearInterval(this.timer); this.timer = null; this.playing = false; }
  fadeOut(sec = 1.2) {
    const c = this.ctx, t = c.currentTime;
    this.out.gain.cancelScheduledValues(t); this.out.gain.setValueAtTime(this.out.gain.value, t); this.out.gain.linearRampToValueAtTime(0, t + sec);
    this.cut.frequency.cancelScheduledValues(t); this.cut.frequency.setValueAtTime(this.cut.frequency.value, t); this.cut.frequency.exponentialRampToValueAtTime(160, t + sec);
    this.stop();
  }
  tick(until) {
    const c = this.ctx;
    if (!this.playing || !this.kit) return;
    const t = c.currentTime;
    if (until == null) {
      if (t > this.T + 0.05) this.T += Math.ceil((t + 0.05 - this.T) / (240 / this.bpm)) * (240 / this.bpm);
      until = t + 0.4;
    }
    while (this.playing && this.T < until) this.bar();
  }
  renderBars(n, stateAt) { for (let i = 0; i < n && this.playing; i++) { this.set(stateAt(i, this.T)); this.st.at = this.T; this.bar(); } }

  // ---------- one bar ----------
  bar() {
    const st = this.st, T = this.T, Y = this.S;
    const want = this.bpmFor(st.speed);
    this.bpm = Math.max(Y.bpm[0], Math.min(Y.bpm[1], this.bpm + Math.max(-1, Math.min(1, want - this.bpm))));
    const D = 240 / this.bpm, S = D / 16;
    this.dly.delayTime.setValueAtTime(Math.min(1.9, this.E.beats * D / 4), T);
    const loop = Math.max(1, st.loop | 0);
    if (st.world >= 2 || st.boss) this.prepare(this.keyOf(this.loopNow + 1));
    if (this.hand === 0 && loop > this.loopNow) { const nk = this.keyOf(loop); if (this.isReady(nk)) this.hand = 2; else this.prepare(nk); }
    if (this.hand > 0) {
      this.handBar(T, D, S, 2 - this.hand);
      this.hand--;
      if (this.hand === 0) { this.loopNow = loop; this.key = this.keyOf(loop); this.sec = null; this.emit({ type: 'song', loop, key: this.key, time: T + D }); }
      this.T += D; this.barN++;
      return;
    }
    const lvl = st.lane ? 0 : levelFor(this.loopNow, st.world, st.boss);
    let entering = false;
    if (!this.sec || this.sec.lvl !== lvl || this.sec.boss !== !!st.boss) {
      const prev = this.sec ? this.sec.lvl : -1;
      this.sec = { lvl, boss: !!st.boss, k: 0, seed: (this.loopNow * 7919 + lvl * 131 + this.barN) >>> 0, plan: null };
      entering = true;
      this.emit({ type: 'level', level: lvl, from: prev, time: T });
    }
    const sec = this.sec, k = sec.k++, p = k % 8;
    if (p === 0) sec.plan = this.phrase(sec, Math.floor(k / 8));
    const plan = sec.plan;
    const eta = st.gateEta - (T - st.at);
    const gateBar = eta > D * 0.2 && eta <= D * 1.15;
    const fill = gateBar ? 'riser' : p === 7 ? plan.fill : null;
    const brk = plan.brk && p < 4;
    const prog = Y.progs[plan.prog], chordId = prog[(p + (plan.shift || 0)) % prog.length];
    const e = Math.min(1, Math.max(0, st.frac));
    this.open(lvl, e, T, D);
    this.pumpDepth = brk ? 0 : (Array.isArray(Y.pump) ? Y.pump[lvl] : lvl >= 2 ? (Y.pump || 0) : 0);
    if (entering && k === 0 && this.barN > 0) {
      if (lvl === 0) this.sweep(T - 0.4, 1.2, 0.7);
      else { if (this.kit['d:crash'] && lvl >= 2) this.hit('crash', T, 0.75); this.hit('impact', T, lvl >= 3 ? 0.8 : 0.55); }
    } else if (p === 0 && lvl >= 5 && !brk && Y.phraseCrash !== false && this.kit['d:crash']) this.hit('crash', T, 0.5);
    this.emit({ type: 'bar', time: T, bpm: this.bpm, level: lvl, p, fill, riff: plan.riffs && Object.values(plan.riffs)[0], prog: plan.prog, key: this.key, loop: this.loopNow, style: Y.id });
    const cut = fill === 'drop' || fill === 'stutter';
    for (const t of this.tracks) this.playTrack(t, lvl, p, plan, T, S, chordId, cut, brk, fill);
    if (fill) this.fillBar(fill, T, D, S, lvl, chordId);
    if (brk && p === 3) this.riser(T, D, 0.6);
    this.T += D; this.barN++;
  }
  // which tracks play at this level, and with which pattern
  isOn(t, lvl) {
    if (lvl === 0) return !!t.lane;
    if (t.laneOnly) return false;
    return lvl >= t.from && (t.to == null || lvl <= t.to);
  }
  patFor(t, lvl, plan) {
    if (lvl === 0 && t.lanePat) return t.lanePat;
    if (lvl >= 6 && t.top && plan.alt[t.id] != null) return t.top[plan.alt[t.id]];
    const P = t.pat;
    if (typeof P === 'string' || !P) return P;
    let best = null, bk = -1;
    for (const [lv, s] of Object.entries(P)) { const n = +lv; if (n <= Math.max(1, lvl) && n > bk) { bk = n; best = s; } }
    if (best == null) best = P[Math.min(...Object.keys(P).map(Number))];
    return best;
  }
  playTrack(t, lvl, p, plan, T, S, chordId, cut, brk, fill) {
    if (!this.isOn(t, lvl)) return;
    if (brk && t.core) return;
    const bank = this.banks[this.key] || this.banks[Object.keys(this.banks)[0]];
    const D = S * 16, k = this.kOf(this.key), { root, q } = this.chord(chordId);
    const late = (s) => cut && s >= 12 && (t.kind === 'drum' || t.kind === 'bass');
    const fillMute = (s) => (fill === 'roll' || fill === 'riser') && s >= 8 && t.rollMute;
    if (t.kind === 'lead') { this.leadBar(t, lvl, p, plan, T, S, cut); return; }
    const pat = this.patFor(t, lvl, plan);
    if (!pat) return;
    const bars = Math.max(1, Math.round(pat.length / 16)), off = (p % bars) * 16;
    const vel = (t.gain || 1);
    if (t.kind === 'drum') {
      for (let s = 0; s < 16; s++) {
        const v = VEL[pat[off + s]];
        if (!v || late(s) || fillMute(s)) continue;
        this.hit(t.drum, this.at(T, s, S), v * vel, t.node, t.pump, t.rate);
      }
      return;
    }
    // pitched tracks: a note lasts until the next token that isn't '-'
    const lenAt = (s) => { let n = 1; while (s + n < 16 && pat[off + s + n] === '-') n++; return n; };
    if (t.kind === 'chord') {
      for (let s = 0; s < 16; s++) {
        const v = VEL[pat[off + s]];
        if (!v) continue;
        const b = bank['c:' + t.inst + ':' + chordId];
        if (b) this.play(b, this.at(T, s, S), lenAt(s) * S * (t.legato ?? 0.95), v * vel, t.node, this.inst(t.inst).rel);
      }
      return;
    }
    if (t.kind === 'bass') {
      const b0 = foldTo(k + root, (t.oct ?? 36) - 6), acc = t.acc ? t.acc.slice(off, off + 16) : '';
      for (let s = 0; s < 16; s++) {
        const iv = interval(pat[off + s], q);
        if (iv == null || late(s)) continue;
        const a = acc[s] === 'x', inst = a && t.accInst ? t.accInst : t.inst;
        const b = bank['n:' + inst + ':' + (b0 + iv)];
        if (b) this.play(b, this.at(T, s, S), lenAt(s) * S * (t.legato ?? 0.9), (s % 4 === 0 ? 1 : 0.85) * (a ? 1.2 : 1) * vel, t.node, this.inst(inst).rel);
      }
      return;
    }
    if (t.kind === 'arp') {
      const tones = this.arpTones(k + root, q, t);
      for (let s = 0; s < 16; s++) {
        const ch = pat[off + s];
        if (ch < '0' || ch > '9' || late(s)) continue;
        const b = bank['n:' + t.inst + ':' + tones[(+ch) % tones.length]];
        if (b) this.play(b, this.at(T, s, S), lenAt(s) * S * (t.legato ?? 0.9), (s % 4 === 0 ? 1 : 0.8) * vel, t.node, this.inst(t.inst).rel);
      }
    }
  }
  leadBar(t, lvl, p, plan, T, S, cut) {
    const bank = this.banks[this.key] || this.banks[Object.keys(this.banks)[0]];
    const riff = t.riffs[plan.riffs[t.id] ?? 0], base = (t.oct ?? 72) + this.kOf(this.key);
    const bars = riff.reduce((a, n) => Math.max(a, n[0] + 1), 1), b4 = p % bars;
    const twin = t.twin && lvl >= 6;
    for (const n of riff) {
      if (n[0] !== b4 || (cut && n[1] >= 12) || (p === 7 && n[1] >= 12 && !t.keepEnd)) continue;
      const tt = this.at(T, n[1], S), len = n[3] * S * (t.legato ?? 0.92), v = (n[4] ?? 1) * (t.gain || 1);
      const b = bank['n:' + t.inst + ':' + (base + n[2])];
      if (b) this.play(b, tt, len, v, t.node, this.inst(t.inst).rel);
      if (twin) { const b2 = bank['n:' + t.inst + ':' + (base + n[2] + 12)]; if (b2) this.play(b2, tt, len, v * 0.4, t.node, this.inst(t.inst).rel); }
    }
  }
  // what an 8-bar phrase plays
  phrase(sec, n) {
    const Y = this.S, lvl = sec.lvl, r = rng(sec.seed + n * 104729), top = lvl >= 6;
    const plan = { prog: 'A', fill: null, brk: false, alt: {}, riffs: {}, shift: 0 };
    const F = Y.fills || {};
    if (lvl >= 2) plan.fill = top ? pickR(r, F.top || ['roll', 'drop', 'rev']) : pickR(r, F.low || ['roll']);
    for (const t of this.tracks) {
      if (t.top) plan.alt[t.id] = Math.floor(r() * Math.min(t.top.length, 1 + this.loopNow)) % t.top.length;
      if (t.kind === 'lead') { const nr = t.riffs.length; plan.riffs[t.id] = top ? Math.floor(r() * Math.min(nr, 1 + this.loopNow)) % nr : n % Math.min(2, nr); }
    }
    if (top && Y.progs.B && (this.loopNow >= 2 || sec.boss) && r() < 0.35) plan.prog = 'B';
    plan.brk = top && Y.breaks !== false && !sec.boss && this.loopNow >= 3 && n > 0 && r() < 0.2;
    return plan;
  }
  open(lvl, e, T, D) {
    const Y = this.S, O = Y.open || [[9000, 9000], [700, 1500], [1300, 2600], [2400, 4500], [4000, 7000], [6500, 10000], [11000, 15000]];
    const L = Y.lift || [0.7, 0.62, 0.74, 0.84, 0.92, 1, 1.1];
    const [a, b] = O[lvl];
    this.music.frequency.setTargetAtTime(a * Math.pow(b / a, e), T, D / 3);
    this.lift.gain.setTargetAtTime(L[lvl] * (lvl ? 1 + 0.06 * e : 1), T, D / 2);
  }

  // ---------- playing things ----------
  play(buf, t, len, v, node, rel = 0.04, rate = 1) {
    const c = this.ctx, s = c.createBufferSource(), g = c.createGain(), full = buf.duration / rate;
    s.buffer = buf; if (rate !== 1) s.playbackRate.value = rate;
    g.gain.setValueAtTime(v, t);
    let stop = t + full;
    if (len < full) { g.gain.setValueAtTime(v, t + len); g.gain.linearRampToValueAtTime(0, t + len + rel); stop = Math.min(stop, t + len + rel + 0.01); }
    s.connect(g); g.connect(node); s.start(t); s.stop(stop);
  }
  hit(name, t, v, node, pump, rate = 1) {
    const b = this.kit && (this.kit['d:' + name] || this.kit[name]);
    if (!b) return;
    this.play(b, t, Infinity, v, node || this.drums, 0.04, rate);
    if (pump && this.pumpDepth > 0) {
      const p = this.pump.gain, beat = 60 / this.bpm;
      p.setTargetAtTime(1 - this.pumpDepth, t, 0.003);
      p.setTargetAtTime(1, t + 0.025, beat * 0.22);
    }
  }
  // a rising wash of noise into the next bar (gates, breakdowns, the handoff)
  riser(T, len, v) {
    const c = this.ctx, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    s.buffer = this.noise; s.loop = true;
    f.type = 'bandpass'; f.Q.value = 2.2; f.frequency.setValueAtTime(350, T); f.frequency.exponentialRampToValueAtTime(8000, T + len);
    g.gain.setValueAtTime(0.0001, T); g.gain.exponentialRampToValueAtTime(0.32 * v, T + len); g.gain.linearRampToValueAtTime(0, T + len + 0.03);
    s.connect(f); f.connect(g); g.connect(this.mix); s.start(T); s.stop(T + len + 0.05);
  }
  sweep(T, len, v) {   // a whoosh going into a hyperlane
    const c = this.ctx, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(), p = c.createStereoPanner();
    s.buffer = this.noise; s.loop = true;
    f.type = 'bandpass'; f.Q.value = 1.4; f.frequency.setValueAtTime(500, T); f.frequency.exponentialRampToValueAtTime(5000, T + len * 0.5); f.frequency.exponentialRampToValueAtTime(1200, T + len);
    p.pan.setValueAtTime(0.8, T); p.pan.linearRampToValueAtTime(-0.8, T + len);
    g.gain.setValueAtTime(0.0001, T); g.gain.linearRampToValueAtTime(0.3 * v, T + len * 0.45); g.gain.linearRampToValueAtTime(0.0001, T + len);
    s.connect(f); f.connect(g); g.connect(p); p.connect(this.mix); g.connect(this.dlyIn); s.start(T); s.stop(T + len + 0.05);
  }
  fillBar(fill, T, D, S, lvl, chordId) {
    const Y = this.S, roll = Y.roll || 'snare', has = (n) => this.kit && this.kit['d:' + n];
    const rollHits = () => { if (has(roll)) for (let s = 8; s < 16; s++) this.hit(roll, T + s * S, 0.18 + 0.07 * (s - 8)); };
    if (fill === 'riser') { this.riser(T, D, lvl >= 4 ? 1 : 0.7); if (lvl >= 2) rollHits(); return; }
    if (fill === 'roll') { rollHits(); return; }
    if (fill === 'rev' || fill === 'drop') { if (this.kit.rev) this.hit('rev', T + D - this.kit.rev.duration, 0.8); return; }
    if (fill === 'tom' && has('tom')) { [10, 11, 12, 13, 14, 15].forEach((s, i) => this.hit('tom', T + s * S, 0.75, null, false, 1.3 - i * 0.09)); return; }
    if (fill === 'kick' && has('kick')) { for (const s of [12, 13, 14, 15]) this.hit('kick', T + s * S, 0.7); return; }
    if (fill === 'stutter') {
      const t = this.tracks.find((x) => x.kind === 'chord'), bank = this.banks[this.key];
      const b = t && bank && bank['c:' + t.inst + ':' + chordId];
      if (b) for (let i = 0; i < 8; i++) this.play(b, T + 12 * S + i * S / 2, S * 0.4, 0.3 + 0.07 * i, t.node, 0.02);
    }
  }
  // after the Warden: hold the hand chord, a two-bar riser and roll, then the new key's downbeat
  handBar(T, D, S, i) {
    const Y = this.S, bank = this.banks[this.key], hand = Y.hand || Y.progs.A[Y.progs.A.length - 1];
    const ct = this.tracks.find((t) => t.kind === 'chord'), bt = this.tracks.find((t) => t.kind === 'bass');
    if (i === 0) {
      if (ct && bank) { const b = bank['c:' + ct.inst + ':' + hand]; if (b) this.play(b, T, 2 * D - 0.05, 0.9, ct.node, 0.3); }
      if (bt && bank) { const { root } = this.chord(hand), m = foldTo(this.kOf(this.key) + root, (bt.oct ?? 36) - 6), b = bank['n:' + bt.inst + ':' + m]; if (b) this.play(b, T, D * 1.5, 0.9, bt.node); }
      this.music.frequency.setTargetAtTime(4000, T, D);
      this.riser(T, 2 * D, 1.1);
      this.pumpDepth = 0;
      this.emit({ type: 'handoff', time: T });
    } else {
      const roll = Y.roll || 'snare';
      for (let s = 0; s < 16; s++) this.hit(roll, T + s * S, 0.15 + 0.05 * s);
      if (this.kit.rev) this.hit('rev', T + D - this.kit.rev.duration, 0.8);
    }
  }
}
function peakOf(b) { let p = 0; for (let c = 0; c < b.numberOfChannels; c++) { const d = b.getChannelData(c); for (let i = 0; i < d.length; i++) { const x = d[i] < 0 ? -d[i] : d[i]; if (x > p) p = x; } } return p; }
function rmsOf(b) { const d = b.getChannelData(0), n = Math.min(d.length, Math.floor(b.sampleRate * 0.5)); let s = 0; for (let i = 0; i < n; i++) s += d[i] * d[i]; return Math.sqrt(s / Math.max(1, n)); }
function scale(bufs, k) { for (const b of bufs) for (let c = 0; c < b.numberOfChannels; c++) { const d = b.getChannelData(c); for (let i = 0; i < d.length; i++) d[i] *= k; } }
function reverse(buf, ctx) {
  const n = Math.min(buf.length, Math.floor(buf.sampleRate * 1.5)), b = ctx.createBuffer(buf.numberOfChannels, n, buf.sampleRate);
  for (let ch = 0; ch < b.numberOfChannels; ch++) { const src = buf.getChannelData(ch), d = b.getChannelData(ch); for (let i = 0; i < n; i++) d[i] = src[n - 1 - i] * Math.min(1, (n - i) / 200); }
  return b;
}
function noiseBuf(ctx) {
  const n = ctx.sampleRate * 2, b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0), r = rng(4242);
  for (let i = 0; i < n; i++) d[i] = r() * 2 - 1;
  return b;
}
