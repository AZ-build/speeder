// MIRRORBALL (v0.26.0): nu-disco funk. Four-on-the-floor with open hats on the off-beats, a slap
// bass that pops octaves (a plucked-string model), muted funk guitar chops through a wah, a clavinet,
// a string section and a brassy synth hook. E dorian vamp (Em9 to A9). 108-124 BPM, a little swing.
// Played by audio/jukebox.js; only downloaded when someone picks it.
export default {
  id: 'mirrorball', name: 'Mirrorball',
  blurb: 'Late-night disco funk: slap bass, choppy wah guitar, clavinet, a string section and a brassy hook.',
  key: 4, minor: true, keys: [0, 2, 4], bpm: [108, 124], swing: 0.08,
  chords: { i: [0, 'm9'], IV: [5, '9'], VI: [8, 'maj7'], v: [7, 'm7'] },
  progs: { A: ['i', 'i', 'IV', 'IV'], B: ['VI', 'v', 'IV', 'IV'] }, hand: 'v',
  inst: {
    slap: { type: 'ks', bright: 0.85, damp: 0.2, decay: 0.9, len: 0.7, drive: 1.6, post: { type: 'lp', f: 3500 }, gain: 1.6, rel: 0.04 },
    gtr: { type: 'ks', bright: 0.7, damp: 0.35, decay: 0.25, strum: 0.008, post: { type: 'bp', f: 1400, q: 1.2 }, drive: 1.3, len: 0.35, verb: [0.12, 0.5, 0.4], gain: 1.6, rel: 0.03 },
    clav: { osc: [['pulse', 0, 1, 0, 0.25]], filter: { type: 'bp', f: 1200, q: 1.5, env: 2, d: 0.08 }, amp: { a: 0.002, d: 0.18, s: 0 }, len: 0.4, drive: 1.4, rel: 0.03 },
    strings: { osc: [['saw', -10, 0.5], ['saw', 0, 0.5], ['saw', 10, 0.5]], spread: 14, filter: { f: 3500, q: 0.5 }, amp: { a: 0.12, d: 9, s: 1 }, len: 2.4, wide: true, verb: [0.3, 1.1, 0.35], rel: 0.25, gain: 0.7 },
    brass: { osc: [['saw', -6, 0.6], ['saw', 6, 0.6]], filter: { f: 900, q: 1, env: 3, d: 0.12, key: 0.5 }, amp: { a: 0.02, d: 9, s: 1 }, vib: [5.5, 12, 0.25], len: 1.6, drive: 1.3, rel: 0.08, gain: 0.8 },
  },
  drums: {
    kick: ['kick', { tone: { f0: 140, f1: 52, pd: 0.03, d: 0.14 }, click: 0.35 }],
    clap: ['clap', { verb: [0.25, 0.8, 0.4], len: 0.7 }],
    hat: ['hat', { noise: { type: 'hp', f: 8500, d: 0.03, g: 0.5 } }],
    ohat: 'ohat', crash: 'crash',
    tamb: { type: 'perc', hq: true, len: 0.2, noise: { type: 'bp', f: 9000, q: 3, d: 0.06, g: 0.8, a: 0.004 }, metal: { f: 600, d: 0.05, g: 0.15, hp: 6000 } },
    conga: ['conga', { tone: { f0: 360, f1: 290, pd: 0.02, d: 0.1 } }],
    snare: 'snare',
  },
  tracks: [
    { id: 'strings', kind: 'chord', inst: 'strings', oct: 64, pat: { 1: 'x---------------', 4: 'x-------x-------' }, top: ['x-------x-------', 'x---..x-x---..x-', 'x-------------x-'], from: 1, lane: true, vol: 0.26, echo: 0.1 },
    { id: 'tamb', kind: 'drum', drum: 'tamb', pat: { 1: '..x...x...x...x.', 3: '.xx..xx..xx..xx.' }, from: 1, vol: 0.25, pan: 0.3 },
    { id: 'gtr', kind: 'chord', inst: 'gtr', oct: 64, pat: { 1: '..x...x...x.x...', 3: 'x.ox.oxo..x.o.xo' }, top: ['x.ox.oxo..x.o.xo', '.ox.x.o..ox.x.o.', 'xoxoxoxoxoxoxoxo'], lanePat: '..x.....x.....x.', from: 1, lane: true, vol: 0.3, pan: -0.35, echo: 0.1 },
    { id: 'kick', kind: 'drum', drum: 'kick', pat: 'x...x...x...x...', from: 2, vol: 0.85, pump: true, core: true },
    { id: 'ohat', kind: 'drum', drum: 'ohat', pat: '..x...x...x...x.', from: 2, vol: 0.3, pan: 0.15 },
    { id: 'slap', kind: 'bass', inst: 'slap', oct: 40, pat: { 2: 'r-..r-..r-..o-..', 3: 'r..ro.r.5.r.o.ro' }, top: ['r..ro.r.5.r.o.ro', 'r.or..o.r.5o..r.', 'r..r.oo.r..5.o3.'], from: 2, vol: 0.55, core: true },
    { id: 'clap', kind: 'drum', drum: 'clap', pat: '....x.......x...', from: 3, vol: 0.6 },
    { id: 'hat', kind: 'drum', drum: 'hat', pat: 'xoxoxoxoxoxoxoxo', from: 3, vol: 0.22, pan: 0.25 },
    { id: 'clav', kind: 'chord', inst: 'clav', oct: 60, pat: { 4: 'x..x..x...x..x..' }, top: ['x..x..x...x..x..', '.x..x..x.x..x...', 'x.x...x.x.x...x.'], from: 4, vol: 0.38, pan: 0.3 },
    { id: 'brass', kind: 'lead', inst: 'brass', oct: 64, from: 5, vol: 0.32, echo: 0.15, twin: true,
      riffs: [
        [[0, 0, 7, 2], [0, 3, 10, 2], [0, 6, 12, 3], [0, 10, 10, 2], [0, 12, 7, 3], [1, 0, 7, 2], [1, 3, 10, 2], [1, 6, 12, 2], [1, 8, 14, 4], [1, 12, 15, 2], [1, 14, 14, 2],
          [2, 0, 9, 2], [2, 3, 12, 2], [2, 6, 14, 3], [2, 10, 12, 2], [2, 12, 9, 3], [3, 0, 7, 6], [3, 8, 5, 4], [3, 12, 7, 4]],
        [[0, 0, 19, 4], [0, 4, 17, 4], [0, 8, 15, 4], [0, 12, 14, 4], [1, 0, 12, 8], [1, 8, 10, 8], [2, 0, 17, 4], [2, 4, 14, 4], [2, 8, 12, 4], [2, 12, 9, 4], [3, 0, 7, 16]],
      ] },
    { id: 'conga', kind: 'drum', drum: 'conga', pat: '...x..x....x.x..', from: 6, vol: 0.3, pan: -0.4 },
  ],
  fills: { low: ['roll', 'rev'], top: ['roll', 'drop', 'stutter', 'rev'] }, roll: 'snare',
  pump: 0.22, echo: { beats: 0.75, fb: 0.3 },
  gain: 1.2,   // level matched to Redline (world 5 at about -15.5 dB RMS)
};
