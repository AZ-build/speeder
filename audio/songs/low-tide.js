// LOW TIDE (v0.26.0): dub techno. One deep minor chord stab thrown into a long echo, a soft round
// kick, a sub bass between the kicks, rim shots that bounce off the echo, tape hiss, a slow pad, and
// later a melodica-like organ motif. C minor, mostly one chord (Cm9), then Ab and Fm at the top.
// 114-124 BPM. Played by audio/jukebox.js; only downloaded when someone picks it.
export default {
  id: 'low-tide', name: 'Low Tide',
  blurb: 'Deep and hypnotic: echoing chord stabs, a soft rolling kick, rim shots bouncing in the dark and tape hiss.',
  key: 0, minor: true, keys: [0, 2, 4], bpm: [114, 124], swing: 0.04,
  chords: { i: [0, 'm9'], VI: [8, 'maj7'], iv: [5, 'm9'], VII: [10, 'sus2'] },
  progs: { A: ['i', 'i', 'i', 'i'], B: ['i', 'VI', 'iv', 'i'] }, hand: 'VII',
  inst: {
    dub: { osc: [['saw', -6, 0.5], ['saw', 6, 0.5], ['square', 0, 0.3, -1]], filter: { f: 900, q: 1.4, env: 2.5, d: 0.09, key: 0.2 }, amp: { a: 0.003, d: 0.22, s: 0 }, len: 0.6, verb: [0.5, 1.5, 0.6], wide: true, rel: 0.05, gain: 1.1 },
    sub: { osc: [['sine', 0, 1]], amp: { a: 0.004, d: 0.3, s: 0.5 }, len: 0.6, drive: 1.3, rel: 0.04 },
    pad: { osc: [['saw', -10, 0.4], ['saw', 10, 0.4]], spread: 16, filter: { f: 700, q: 0.7 }, amp: { a: 1.2, d: 9, s: 1 }, len: 3.8, wide: true, verb: [0.5, 1.6, 0.5], rel: 1, gain: 0.9 },
    melodica: { type: 'organ', bars: [[1, 0.8], [2, 0.5], [3, 0.3], [4, 0.15]], rot: [6, 0.003], amp: { a: 0.01, d: 9, s: 1 }, click: 0.3, post: { type: 'lp', f: 2500 }, len: 1.2, rel: 0.08, gain: 0.8 },
  },
  drums: {
    kick: ['kick', { tone: { f0: 110, f1: 44, pd: 0.035, d: 0.22 }, click: 0.1, drive: 1.3 }],
    rim: ['rim', { verb: [0.3, 1, 0.5], len: 0.6 }],
    hat: ['hat', { noise: { type: 'hp', f: 9000, d: 0.02, g: 0.5 } }],
    shaker: 'shaker', crash: ['crash', { post: { type: 'lp', f: 5000 } }],
    hiss: { type: 'texture', hiss: 0.02, crackle: 2, rumble: 0.05, len: 6 },
  },
  tracks: [
    { id: 'hiss', kind: 'drum', drum: 'hiss', pat: 'x' + '.'.repeat(31), from: 1, lane: true, vol: 0.4 },
    { id: 'pad', kind: 'chord', inst: 'pad', oct: 58, pat: 'x---------------', from: 1, lane: true, vol: 0.22 },
    { id: 'dub', kind: 'chord', inst: 'dub', oct: 62, pat: { 1: '..x.............', 3: '..x.....x.......', 5: '..x..x....x.....' }, top: ['..x..x....x.....', '.x....x...x..x..', '..x.......x.x...', '...x..x.......x.'], lanePat: '..x.............', from: 1, lane: true, vol: 0.42, echo: 0.6, pan: -0.1 },
    { id: 'kick', kind: 'drum', drum: 'kick', pat: 'x...x...x...x...', from: 2, vol: 0.8, pump: true, core: true },
    { id: 'sub', kind: 'bass', inst: 'sub', oct: 36, pat: { 2: '..r...r...r...r.', 4: '..r...r...r.r.r.' }, from: 2, vol: 0.55, core: true },
    { id: 'rim', kind: 'drum', drum: 'rim', pat: '......x.......x.', top: ['......x.......x.', '...x..x....x..x.', '......x..x....x.'], from: 3, vol: 0.45, echo: 0.3, pan: 0.3 },
    { id: 'hat', kind: 'drum', drum: 'hat', pat: { 3: '..x...x...x...x.', 5: 'gox.gox.gox.gox.' }, from: 3, vol: 0.22, pan: -0.25 },
    { id: 'shaker', kind: 'drum', drum: 'shaker', pat: '.x.x.x.x.x.x.x.x', from: 4, vol: 0.16, pan: 0.35 },
    { id: 'melodica', kind: 'lead', inst: 'melodica', oct: 60, from: 5, vol: 0.28, echo: 0.6, pan: 0.15,
      riffs: [
        [[0, 2, 15, 4], [0, 8, 14, 2], [0, 10, 12, 6], [1, 0, 10, 8], [1, 10, 7, 6], [2, 2, 15, 4], [2, 8, 17, 2], [2, 10, 15, 6], [3, 0, 14, 12]],
        [[0, 0, 7, 2], [0, 4, 10, 2], [0, 8, 12, 8], [1, 2, 14, 2], [1, 6, 15, 10], [2, 0, 12, 2], [2, 4, 10, 2], [2, 8, 7, 8], [3, 4, 3, 12]],
      ] },
  ],
  fills: { low: ['none', 'rev'], top: ['rev', 'drop', 'none'] }, roll: 'rim', phraseCrash: false,
  pump: 0.3, echo: { beats: 0.75, fb: 0.58, cut: 2200 },
  open: [[3000, 3000], [600, 1100], [900, 1700], [1400, 2600], [2000, 3600], [3000, 5000], [4500, 7000]],
  gain: 1.06,   // level matched to Redline (world 5 at about -15.5 dB RMS)
};
