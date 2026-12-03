// CANOPY (v0.26.0): afro house. Hand drums (high and low congas) and shakers, a deep four-on-the-
// floor, a choir singing "ah", a booming pitched log-drum bass, a plucked harp, and a chanted "oh"
// melody that calls and answers. G minor (Gm7, Ebmaj7, Cm9, Dm7). 114-124 BPM. Played by
// audio/jukebox.js; only downloaded when someone picks it.
export default {
  id: 'canopy', name: 'Canopy',
  blurb: 'Hand drums and a deep groove under a choir, a booming log-drum bass and a chanted melody.',
  key: 7, minor: true, keys: [0, 2, 4], bpm: [114, 124], swing: 0.06,
  chords: { i: [0, 'm7'], VI: [8, 'maj7'], iv: [5, 'm9'], v: [7, 'm7'] },
  progs: { A: ['i', 'i', 'VI', 'iv'], B: ['iv', 'v', 'i', 'VI'] }, hand: 'v',
  inst: {
    choir: { type: 'vox', vowel: 'a', voices: 3, spread: 12, amp: { a: 0.35, d: 9, s: 1 }, vib: [4.8, 16], len: 3.4, wide: true, verb: [0.45, 1.4, 0.4], rel: 0.6, gain: 0.9 },
    chant: { type: 'vox', vowel: 'o', voices: 2, spread: 5, amp: { a: 0.04, d: 9, s: 1 }, vib: [5.5, 24], len: 1.8, verb: [0.3, 1.1, 0.4], rel: 0.12, gain: 1.1 },
    log: { osc: [['sine', 0, 1]], pitch: [7, 0.05], amp: { a: 0.002, d: 0.35, s: 0 }, drive: 2.4, post: { type: 'lp', f: 1800 }, len: 0.8, rel: 0.05, gain: 0.8 },
    sub: { osc: [['sine', 0, 1]], amp: { a: 0.01, d: 9, s: 1 }, len: 1.6, rel: 0.08 },
    harp: { type: 'ks', bright: 0.45, damp: 0.35, decay: 1.4, len: 1.4, post: { type: 'lp', f: 3000 }, verb: [0.3, 1, 0.4], gain: 1.5, rel: 0.12 },
  },
  drums: {
    kick: ['kick', { tone: { f0: 130, f1: 45, pd: 0.035, d: 0.2 }, click: 0.25 }],
    hi: ['conga', { tone: { f0: 400, f1: 330, pd: 0.015, d: 0.1 }, click: 0.2 }],
    lo: ['conga', { tone: { f0: 260, f1: 200, pd: 0.02, d: 0.16 }, click: 0.15 }],
    shaker: 'shaker', ohat: ['ohat', { noise: { type: 'hp', f: 8000, d: 0.12, g: 0.45 } }],
    clap: ['clap', { verb: [0.3, 1, 0.4], len: 0.7 }],
    tom: ['tom', { tone: { f0: 160, f1: 90, pd: 0.06, d: 0.22 } }], crash: 'crash',
  },
  tracks: [
    { id: 'choir', kind: 'chord', inst: 'choir', oct: 62, pat: 'x---------------', from: 1, lane: true, vol: 0.3, echo: 0.1 },
    { id: 'hi', kind: 'drum', drum: 'hi', pat: { 1: '..x..x....x..x..', 4: '..x..x.x..x..xx.' }, top: ['..x..x.x..x..xx.', '.x.x..x...x.x.x.', '..xx.x....x..x.x'], lanePat: '..x.......x.....', from: 1, lane: true, vol: 0.4, pan: 0.35 },
    { id: 'lo', kind: 'drum', drum: 'lo', pat: 'x......x...x....', top: ['x......x...x....', 'x..x...x...x..x.'], from: 1, vol: 0.35, pan: -0.25 },
    { id: 'kick', kind: 'drum', drum: 'kick', pat: 'x...x...x...x...', from: 2, vol: 0.85, pump: true, core: true },
    { id: 'ohat', kind: 'drum', drum: 'ohat', pat: '..x...x...x...x.', from: 2, vol: 0.28, pan: 0.15 },
    { id: 'sub', kind: 'bass', inst: 'sub', oct: 36, pat: 'r-------r-------', from: 2, to: 2, vol: 0.55, core: true },
    { id: 'shaker', kind: 'drum', drum: 'shaker', pat: '.x.x.x.x.x.x.x.x', from: 3, vol: 0.22, pan: -0.35 },
    { id: 'log', kind: 'bass', inst: 'log', oct: 40, pat: { 3: 'r.....r...5.r...', 5: 'r..r..5.r.o..r5.' }, top: ['r..r..5.r.o..r5.', 'r.....r.r..5..o.', 'r..5..r...o.3.r.'], from: 3, vol: 0.5, core: true },
    { id: 'clap', kind: 'drum', drum: 'clap', pat: '....x.......x...', from: 3, vol: 0.32 },
    { id: 'harp', kind: 'arp', inst: 'harp', oct: 72, pat: { 4: '0..2..1..3..2.4.' }, top: ['0..2..1..3..2.4.', '0.1.2.3.4.3.2.1.', '4..3..2..1..0...'], from: 4, vol: 0.5, echo: 0.25, pan: 0.25 },
    { id: 'chant', kind: 'lead', inst: 'chant', oct: 67, from: 5, vol: 0.55, echo: 0.25, pan: -0.1,
      riffs: [
        [[0, 0, 7, 4], [0, 4, 10, 2], [0, 6, 12, 6], [0, 14, 10, 2], [1, 0, 7, 8], [1, 8, 3, 8], [2, 0, 5, 4], [2, 4, 7, 2], [2, 6, 10, 6], [2, 14, 12, 2], [3, 0, 10, 6], [3, 6, 7, 2], [3, 8, 5, 8]],
        [[0, 0, 12, 2], [0, 2, 12, 2], [0, 4, 10, 4], [0, 10, 7, 6], [1, 0, 12, 2], [1, 2, 15, 2], [1, 4, 12, 4], [1, 10, 10, 6], [2, 0, 7, 2], [2, 2, 7, 2], [2, 4, 5, 4], [2, 10, 3, 6], [3, 0, 5, 4], [3, 4, 7, 4], [3, 8, 10, 8]],
      ] },
    { id: 'tom', kind: 'drum', drum: 'tom', pat: '.......x......x.', from: 6, vol: 0.3 },
  ],
  fills: { low: ['roll', 'tom'], top: ['tom', 'drop', 'rev', 'roll'] }, roll: 'hi',
  pump: 0.3, echo: { beats: 0.75, fb: 0.35 },
  gain: 1.06,   // level matched to Redline (world 5 at about -15.5 dB RMS)
};
