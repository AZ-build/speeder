// LIVE WIRE (v0.26.0): big beat with a rock band in it. Distorted power-chord guitars (a plucked-
// string model through heavy overdrive), palm-muted chugs, a picked bass, a live-sounding drum kit
// with a roomy snare and tom fills, and a screaming overdriven lead. E minor power chords.
// 116-138 BPM. Played by audio/jukebox.js; only downloaded when someone picks it.
export default {
  id: 'live-wire', name: 'Live Wire',
  blurb: 'Loud guitars: crunchy power chords, palm-muted chugs, a pounding live drum kit and a screaming lead.',
  key: 4, minor: true, keys: [0, 2, 4], bpm: [116, 138],
  chords: { E5: [0, '5'], G5: [3, '5'], A5: [5, '5'], C5: [8, '5'], D5: [10, '5'], B5: [7, '5'] },
  progs: { A: ['E5', 'E5', 'G5', 'A5'], B: ['C5', 'D5', 'E5', 'B5'] }, hand: 'B5',
  inst: {
    gtr: { type: 'ks', bright: 0.75, damp: 0.3, decay: 3, strum: 0.006, drive: 9, post: { type: 'lp', f: 3200, q: 0.9 }, len: 2.2, verb: [0.15, 0.6, 0.5], gain: 0.5, rel: 0.06 },
    mute: { type: 'ks', bright: 0.5, damp: 0.6, decay: 0.18, drive: 7, post: { type: 'lp', f: 1800 }, len: 0.3, gain: 0.6, rel: 0.02 },
    bass: { type: 'ks', bright: 0.6, damp: 0.3, decay: 1.2, drive: 2.5, post: { type: 'lp', f: 1500 }, len: 0.8, gain: 1.8, rel: 0.04 },
    lead: { osc: [['saw', 0, 0.7], ['square', -5, 0.5]], filter: { f: 2800, q: 0.8, key: 0.2 }, amp: { a: 0.01, d: 9, s: 1 }, vib: [5.8, 30, 0.25], drive: 6, post: { type: 'lp', f: 3500 }, len: 1.8, gain: 0.45, rel: 0.08 },
  },
  drums: {
    kick: ['kick', { tone: { f0: 120, f1: 55, pd: 0.03, d: 0.18 }, click: 0.5, drive: 2 }],
    snare: ['snare', { tone: { f0: 200, f1: 170, pd: 0.02, d: 0.1, g: 0.8 }, noise: { type: 'bp', f: 2500, q: 0.5, d: 0.2, g: 1 }, verb: [0.3, 0.7, 0.5], len: 0.7 }],
    hat: ['hat', { noise: { type: 'hp', f: 7000, d: 0.04, g: 0.55 } }],
    ohat: 'ohat', crash: 'crash', ride: 'ride',
    tom: ['tom', { tone: { f0: 180, f1: 95, pd: 0.07, d: 0.25 }, verb: [0.25, 0.7, 0.5], len: 0.8 }],
  },
  tracks: [
    { id: 'gtr', kind: 'chord', inst: 'gtr', oct: 52, pat: { 1: 'x---------------', 4: 'x-------x-----x-' }, top: ['x-------x-----x-', 'x-----x-x---x---', 'x--x--x-x-------'], lanePat: 'x---------------', from: 1, lane: true, vol: 0.5, pan: -0.25 },
    { id: 'hat', kind: 'drum', drum: 'hat', pat: { 1: 'x...x...x...x...', 2: 'x.x.x.x.x.x.x.x.' }, from: 1, vol: 0.28, pan: 0.2 },
    { id: 'kick', kind: 'drum', drum: 'kick', pat: { 2: 'x.......x.x.....', 4: 'x.....x.x.x.....' }, top: ['x.....x.x.x.....', 'x..x....x.x..x..', 'x.......x.x.x...'], from: 2, vol: 0.85, core: true },
    { id: 'snare', kind: 'drum', drum: 'snare', pat: { 2: '....x.......x...', 5: '....x.......x..x' }, from: 2, vol: 0.75, rollMute: true },
    { id: 'mute', kind: 'chord', inst: 'mute', oct: 52, pat: { 1: 'x...x...x...x...', 3: 'x.x.x.x.xxx.x.x.' }, top: ['x.x.x.x.xxx.x.x.', 'xxx.xxx.xxx.x.x.', 'x.xxx.xxx.xxx.x.'], from: 1, vol: 0.4, pan: 0.3, core: true },
    { id: 'bass', kind: 'bass', inst: 'bass', oct: 36, pat: { 3: 'r.r.r.r.r.r.r.r.', 5: 'r.r.r.r.r.r.o.r.' }, from: 3, vol: 0.5, core: true },
    { id: 'ohat', kind: 'drum', drum: 'ohat', pat: '..x...x...x...x.', from: 4, vol: 0.2, pan: 0.25 },
    { id: 'lead', kind: 'lead', inst: 'lead', oct: 64, from: 5, vol: 0.45, echo: 0.2, pan: 0.1,
      riffs: [
        [[0, 0, 12, 3], [0, 3, 15, 3], [0, 6, 17, 2], [0, 8, 19, 6], [0, 14, 17, 2], [1, 0, 15, 4], [1, 4, 12, 4], [1, 8, 10, 8], [2, 0, 15, 3], [2, 3, 17, 3], [2, 6, 19, 2], [2, 8, 22, 4], [2, 12, 24, 4], [3, 0, 22, 8], [3, 8, 19, 4], [3, 12, 17, 4]],
        [[0, 0, 7, 2], [0, 2, 10, 2], [0, 4, 12, 8], [0, 12, 10, 2], [0, 14, 7, 2], [1, 0, 12, 2], [1, 2, 15, 2], [1, 4, 17, 8], [1, 12, 15, 4], [2, 0, 19, 4], [2, 4, 17, 2], [2, 6, 15, 2], [2, 8, 15, 8], [3, 0, 17, 6], [3, 6, 15, 2], [3, 8, 12, 8]],
      ] },
    { id: 'ride', kind: 'drum', drum: 'ride', pat: 'x.x.x.x.x.x.x.x.', from: 6, vol: 0.16, pan: -0.3 },
  ],
  fills: { low: ['tom', 'roll'], top: ['tom', 'roll', 'drop', 'kick'] }, roll: 'snare',
  pump: 0, echo: { beats: 0.75, fb: 0.25, cut: 2500 },
  open: [[9000, 9000], [1500, 3000], [2500, 5000], [4000, 7000], [6000, 10000], [9000, 13000], [12000, 16000]],
  gain: 1.1,   // level matched to Redline (world 5 at about -15.5 dB RMS)
};
