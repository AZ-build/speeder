// PAPER LANTERNS (v0.26.0): lo-fi hip hop. A lazy swung boom-bap beat with dusty, crushed drums,
// vinyl crackle, a warm electric piano on jazzy 9th chords (Em9, A9, Dmaj9, Bm9), an upright-ish
// plucked bass and a nylon-guitar melody. 76-90 BPM. Played by audio/jukebox.js; only downloaded
// when someone picks it.
export default {
  id: 'paper-lanterns', name: 'Paper Lanterns',
  blurb: 'Dusty, swung beats with vinyl crackle, a warm electric piano, an upright bass and a nylon guitar.',
  key: 2, minor: false, keys: [0, 2, 4], bpm: [76, 90], curve: 0.9, swing: 0.22,
  chords: { ii: [2, 'm9'], V: [7, '9'], I: [0, 'maj9'], vi: [9, 'm9'], IV: [5, 'maj7'], iii: [4, 'm7'] },
  progs: { A: ['ii', 'V', 'I', 'vi'], B: ['IV', 'iii', 'ii', 'V'] }, hand: 'V',
  inst: {
    ep: { type: 'fm', ratio: 1, index: 1.1, isus: 0.15, idecay: 0.6, amp: { a: 0.006, d: 1.8, s: 0.2 }, trem: [3.8, 0.12], len: 2.6, crush: [10, 1], post: { type: 'lp', f: 4200 }, verb: [0.3, 1, 0.5], rel: 0.3, gain: 0.8 },
    bass: { type: 'ks', bright: 0.25, damp: 0.6, decay: 1.2, len: 1.2, post: { type: 'lp', f: 900 }, drive: 1.3, gain: 2.4, rel: 0.06 },
    nylon: { type: 'ks', bright: 0.55, damp: 0.4, decay: 1.6, len: 1.8, post: { type: 'lp', f: 3800 }, verb: [0.25, 0.9, 0.5], gain: 1.6, rel: 0.1 },
    tape: { osc: [['tri', 0, 0.7], ['sine', 0, 0.5, 1]], vib: [0.6, 14, 0], filter: { f: 1400, q: 0.6 }, amp: { a: 0.9, d: 9, s: 1 }, len: 3.6, wide: true, verb: [0.35, 1.2, 0.5], rel: 0.9, gain: 0.7 },
  },
  drums: {
    kick: ['kick', { tone: { f0: 120, f1: 48, pd: 0.04, d: 0.16 }, click: 0.1, crush: [9, 2], post: { type: 'lp', f: 3000 } }],
    snare: ['snare', { tone: { f0: 200, f1: 170, pd: 0.02, d: 0.06, g: 0.5 }, noise: { type: 'bp', f: 2500, q: 0.7, d: 0.1, g: 0.8 }, crush: [9, 2], verb: [0.15, 0.6, 0.6] }],
    rim: ['rim', { crush: [9, 2] }],
    hat: ['hat', { noise: { type: 'hp', f: 7000, d: 0.025, g: 0.5 }, crush: [8, 2] }],
    vinyl: { type: 'texture', hiss: 0.014, crackle: 9, len: 6 },
    shaker: 'shaker', crash: ['crash', { post: { type: 'lp', f: 6000 } }],
  },
  tracks: [
    { id: 'vinyl', kind: 'drum', drum: 'vinyl', pat: 'x' + '.'.repeat(31), from: 1, lane: true, vol: 0.45 },
    { id: 'tape', kind: 'chord', inst: 'tape', oct: 60, pat: 'x---------------', from: 1, to: 2, lane: true, vol: 0.3 },
    { id: 'ep', kind: 'chord', inst: 'ep', oct: 62, pat: { 1: 'x---------------', 4: 'x-----x---..x---' }, top: ['x-----x---..x---', 'x---..x-x-----..', '..x---x---x-x---'], lanePat: 'x-------x-------', from: 1, lane: true, vol: 0.38, echo: 0.15 },
    { id: 'kick', kind: 'drum', drum: 'kick', pat: 'x......x..x.....', top: ['x......x..x.....', 'x.....x...x..x..', 'x......xx.x.....'], from: 2, vol: 0.8, pump: true, core: true },
    { id: 'snare', kind: 'drum', drum: 'snare', pat: { 2: '....x.......x...', 3: '....x.......x..g' }, from: 2, vol: 0.8 },
    { id: 'hat', kind: 'drum', drum: 'hat', pat: { 2: 'x.x.x.x.x.x.x.x.', 4: 'x.xox.x.x.xox.xo' }, top: ['x.xox.x.x.xox.xo', 'xoxoxoxoxoxoxoxo'], from: 2, vol: 0.25, pan: 0.2 },
    { id: 'bass', kind: 'bass', inst: 'bass', oct: 38, pat: { 3: 'r-------r-----5-', 5: 'r-----r-5-..o-5-' }, top: ['r-----r-5-..o-5-', 'r---3---5---7-5-'], from: 3, vol: 0.6, core: true },
    { id: 'rim', kind: 'drum', drum: 'rim', pat: '.......x.......x', from: 4, vol: 0.2, pan: -0.3 },
    { id: 'nylon', kind: 'lead', inst: 'nylon', oct: 62, from: 5, vol: 0.6, echo: 0.2, pan: 0.15,
      riffs: [
        [[0, 2, 14, 2], [0, 4, 12, 2], [0, 6, 9, 4], [0, 12, 7, 2], [0, 14, 9, 2], [1, 0, 7, 6], [1, 8, 4, 4], [1, 12, 2, 4], [2, 2, 4, 2], [2, 4, 7, 2], [2, 6, 9, 6], [2, 14, 12, 2], [3, 0, 14, 4], [3, 4, 12, 2], [3, 6, 9, 10]],
        [[0, 0, 7, 3], [0, 3, 9, 3], [0, 6, 12, 2], [0, 10, 14, 6], [1, 0, 16, 4], [1, 4, 14, 2], [1, 6, 12, 4], [1, 12, 9, 4], [2, 0, 9, 2], [2, 2, 7, 2], [2, 4, 4, 4], [2, 10, 2, 6], [3, 0, 4, 3], [3, 3, 7, 3], [3, 6, 9, 10]],
      ] },
    { id: 'shaker', kind: 'drum', drum: 'shaker', pat: '..x...x...x...x.', from: 6, vol: 0.18, pan: 0.35 },
  ],
  fills: { low: ['none', 'rev'], top: ['rev', 'drop', 'none'] }, roll: 'rim', phraseCrash: false,
  pump: 0.12, echo: { beats: 0.75, fb: 0.3, cut: 2500 },
  open: [[5000, 5000], [1200, 1800], [1500, 2400], [2000, 3200], [2600, 4000], [3200, 5000], [4000, 6500]],
  gain: 1.27,   // level matched to Redline (world 5 at about -15.5 dB RMS)
};
