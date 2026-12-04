// FOGLINE (v0.27.0): lo-fi synthwave, after Adrian's picks from "Synthwave Night Drive"
// (MoonlightFM's "Waves", hushy's "sun goes down", Foudroie's "Photons 88"): tape hiss, a soft
// worn-out drum kit, a warm wobbly synth-keys part, a deep fogged pad, a round slow bass and a
// mellow lead drowned in echo. D major with the nostalgic borrowed minor iv (Dmaj7, F#m7, Gmaj7,
// Gm6). 84-100 BPM, straight (not swung). Played by audio/jukebox.js; only downloaded when picked.
export default {
  id: 'fogline', name: 'Fogline',
  blurb: 'A foggy late-night cruise: tape hiss, soft worn-out drums, warm wobbly synths and a mellow lead lost in echo.',
  key: 2, minor: false, keys: [0, 2, 4], bpm: [84, 100], curve: 0.9,
  chords: { I: [0, 'maj7'], iii: [4, 'm7'], IV: [5, 'maj7'], iv: [5, 'm6'], vi: [9, 'm7'], V: [7, 'sus4'] },
  progs: { A: ['I', 'iii', 'IV', 'iv'], B: ['vi', 'iii', 'IV', 'iv'] }, hand: 'V',
  inst: {
    keys: { osc: [['tri', 0, 0.6], ['saw', 0, 0.3]], vib: [0.4, 14, 0], filter: { f: 1600, q: 0.7, env: 1.5, d: 0.3 }, amp: { a: 0.005, d: 1.2, s: 0.3 }, crush: [11, 2], len: 2, verb: [0.35, 1.1, 0.5], rel: 0.25 },
    pad: { osc: [['saw', -9, 0.4], ['saw', 9, 0.4]], spread: 14, vib: [0.35, 16, 0], filter: { f: 900, q: 0.6 }, amp: { a: 1.0, d: 9, s: 1 }, len: 2.8, wide: true, verb: [0.45, 1.4, 0.5], rel: 0.8 },
    bass: { osc: [['sine', 0, 1], ['tri', 0, 0.4]], amp: { a: 0.006, d: 0.8, s: 0.6 }, drive: 1.3, len: 1.4, rel: 0.08 },
    lead: { osc: [['pulse', 0, 0.6, 0, 0.35], ['tri', 0, 0.5]], filter: { f: 1800, q: 0.7, key: 0.3 }, amp: { a: 0.03, d: 9, s: 1 }, vib: [4.8, 14, 0.3], crush: [11, 2], len: 1.8, verb: [0.35, 1.2, 0.5], rel: 0.15 },
  },
  drums: {
    kick: ['kick', { tone: { f0: 115, f1: 46, pd: 0.04, d: 0.15 }, click: 0.1, crush: [10, 2], post: { type: 'lp', f: 3500 } }],
    snare: ['snare', { tone: { f0: 190, f1: 165, pd: 0.02, d: 0.06, g: 0.5 }, noise: { type: 'bp', f: 2300, q: 0.6, d: 0.14, g: 0.8 }, crush: [10, 2], verb: [0.4, 1.1, 0.55], len: 0.8 }],
    hat: ['hat', { noise: { type: 'hp', f: 7000, d: 0.025, g: 0.45 }, crush: [9, 2] }],
    rim: ['rim', { crush: [10, 2], verb: [0.25, 0.9, 0.5], len: 0.5 }],
    shaker: 'shaker', crash: ['crash', { post: { type: 'lp', f: 5500 } }],
    tape: { type: 'texture', hiss: 0.02, crackle: 4, rumble: 0.03, len: 6 },
  },
  tracks: [
    { id: 'tape', kind: 'drum', drum: 'tape', pat: 'x' + '.'.repeat(31), from: 1, lane: true, vol: 0.45 },
    { id: 'pad', kind: 'chord', inst: 'pad', oct: 58, pat: 'x---------------', from: 1, lane: true, vol: 0.22 },
    { id: 'keys', kind: 'chord', inst: 'keys', oct: 64, pat: { 1: 'x---------------', 3: 'x-----x---..x---' }, top: ['x-----x---..x---', 'x---..x-x-----..', 'x--x--x---x-----'], lanePat: 'x-------x-------', from: 1, lane: true, vol: 0.36, echo: 0.2 },
    { id: 'kick', kind: 'drum', drum: 'kick', pat: { 2: 'x.......x.......', 4: 'x.....x...x.....' }, top: ['x.....x...x.....', 'x.......x.x.....', 'x..x....x.......'], from: 2, vol: 0.8, pump: true, core: true },
    { id: 'hat', kind: 'drum', drum: 'hat', pat: { 2: 'x.x.x.x.x.x.x.x.', 4: 'x.xox.x.x.xox.xo' }, from: 2, vol: 0.22, pan: 0.2 },
    { id: 'bass', kind: 'bass', inst: 'bass', oct: 38, pat: { 2: 'r-------r---5---', 4: 'r-----r-5---o-5-' }, top: ['r-----r-5---o-5-', 'r---3---5---7---', 'r-------r-5-o---'], from: 2, vol: 0.55, core: true },
    { id: 'snare', kind: 'drum', drum: 'snare', pat: { 3: '....x.......x...', 5: '....x.......x..g' }, from: 3, vol: 0.6 },
    { id: 'shaker', kind: 'drum', drum: 'shaker', pat: '.x.x.x.x.x.x.x.x', from: 4, vol: 0.15, pan: -0.3 },
    { id: 'lead', kind: 'lead', inst: 'lead', oct: 62, from: 5, vol: 0.3, echo: 0.45, pan: 0.1,
      riffs: [
        [[0, 0, 16, 4], [0, 4, 14, 2], [0, 6, 11, 6], [0, 12, 9, 4], [1, 0, 9, 4], [1, 4, 11, 2], [1, 6, 7, 10], [2, 0, 14, 4], [2, 4, 11, 2], [2, 6, 9, 6], [2, 12, 7, 4], [3, 0, 14, 4], [3, 4, 12, 2], [3, 6, 8, 10]],
        [[0, 0, 7, 2], [0, 2, 9, 2], [0, 4, 11, 4], [0, 8, 12, 8], [1, 0, 16, 4], [1, 4, 14, 4], [1, 8, 9, 8], [2, 0, 11, 2], [2, 2, 9, 2], [2, 4, 7, 4], [2, 8, 2, 8], [3, 0, 5, 4], [3, 4, 8, 4], [3, 8, 12, 8]],
      ] },
    { id: 'rim', kind: 'drum', drum: 'rim', pat: '.......x.......x', from: 6, vol: 0.2, echo: 0.3, pan: -0.25 },
  ],
  fills: { low: ['none', 'rev'], top: ['rev', 'drop', 'none'] }, roll: 'rim', phraseCrash: false,
  pump: 0.15, echo: { beats: 0.75, fb: 0.45, cut: 2200 },
  open: [[4000, 4000], [900, 1500], [1200, 2200], [1700, 3000], [2300, 3800], [3000, 5000], [4000, 6500]],
  gain: 1.45,   // level matched to the others (world 5 at about -16 dB RMS; a touch softer, it is chill)
};
