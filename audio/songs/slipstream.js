// SLIPSTREAM (v0.26.0): liquid drum & bass. 160-174 BPM two-step breakbeat (kick on 1 and the "and"
// of 3, snare on 2 and 4, ghost notes), a growling detuned "reese" bass over a deep sub, soft
// electric piano chords, a wide airy pad and a voice-like "oo" lead. F minor, 7th and 9th chords.
// Played by audio/jukebox.js; only downloaded when someone picks it.
export default {
  id: 'slipstream', name: 'Slipstream',
  blurb: 'Rolling breakbeats at full tilt, a growling bass, soft electric piano and a floating voice.',
  key: 5, minor: true, keys: [0, 2, 4], bpm: [160, 174], curve: 0.9,
  chords: { i: [0, 'm9'], VI: [8, 'maj7'], iv: [5, 'm9'], v: [7, 'm7'], VII: [10, 'add9'] },
  progs: { A: ['i', 'VI', 'iv', 'v'], B: ['VI', 'VII', 'i', 'i'] }, hand: 'v',
  inst: {
    pad: { osc: [['saw', -8, 0.5], ['saw', 8, 0.5], ['tri', 0, 0.4, -1]], spread: 10, filter: { f: 1600, q: 0.6, key: 0.2 }, amp: { a: 0.6, d: 9, s: 1 }, len: 1.8, wide: true, verb: [0.45, 1.3, 0.4], rel: 0.8, gain: 0.8 },
    keys: { type: 'fm', ratio: 1, index: 1.6, isus: 0.25, idecay: 0.4, amp: { a: 0.004, d: 1.4, s: 0.25 }, trem: [4.5, 0.15], len: 1.6, verb: [0.25, 0.8, 0.3], rel: 0.25, gain: 0.8 },
    reese: { osc: [['saw', -14, 0.6], ['saw', 14, 0.6], ['sine', 0, 0.5, -1]], filter: { f: 380, q: 1.6, key: 0.3, env: 1.2, d: 0.25 }, amp: { a: 0.01, d: 9, s: 1 }, drive: 2.2, len: 1.4, rel: 0.06, gain: 0.7 },
    sub: { osc: [['sine', 0, 1]], amp: { a: 0.005, d: 9, s: 1 }, len: 1.4, drive: 1.2, rel: 0.05 },
    voice: { type: 'vox', vowel: 'u', voices: 2, spread: 6, amp: { a: 0.05, d: 9, s: 1 }, vib: [5.2, 22], len: 1.8, verb: [0.3, 1.2, 0.4], rel: 0.15, gain: 0.9 },
  },
  drums: {
    kick: ['kick', { tone: { f0: 150, f1: 50, pd: 0.03, d: 0.12 }, click: 0.4 }],
    snare: ['snare', { tone: { f0: 220, f1: 180, pd: 0.02, d: 0.08, g: 0.7 }, noise: { type: 'bp', f: 4200, q: 0.7, d: 0.14, g: 1 }, verb: [0.18, 0.6, 0.4], len: 0.5 }],
    hat: ['hat', { noise: { type: 'hp', f: 9000, d: 0.025, g: 0.55 } }],
    ride: 'ride', shaker: 'shaker', crash: 'crash',
    vinyl: { type: 'texture', hiss: 0.02, crackle: 6, len: 4 },
  },
  tracks: [
    { id: 'vinyl', kind: 'drum', drum: 'vinyl', pat: 'x' + '.'.repeat(31), from: 1, lane: true, vol: 0.35 },
    { id: 'pad', kind: 'chord', inst: 'pad', oct: 60, pat: 'x---------------', from: 1, lane: true, vol: 0.3, echo: 0.1 },
    { id: 'tick', kind: 'drum', drum: 'hat', pat: { 1: '..x...x...x...x.', 3: 'x.xox.x.xox.xoxx' }, top: ['x.xox.x.xox.xoxx', 'xoxxxoxoxoxxxoxo', 'x.x.xox.x.xox.xx'], from: 1, to: 6, vol: 0.32, pan: 0.2 },
    { id: 'kick', kind: 'drum', drum: 'kick', pat: 'x.........x.....', top: ['x.........x.....', 'x.........x..x..', 'x.....x...x.....', 'x.x.......x.....'], from: 2, vol: 0.85, pump: true, core: true },
    { id: 'snare', kind: 'drum', drum: 'snare', pat: { 2: '....x.......x...', 3: '....x..g.g..x..g' }, top: ['....x..g.g..x..g', '....x.g....gx.g.', '....x..g..g.x...', 'g...x.g..g..x.gg'], from: 2, vol: 0.6, rollMute: true },
    { id: 'sub', kind: 'bass', inst: 'sub', oct: 36, pat: 'r-------r---r---', from: 2, vol: 0.55, core: true },
    { id: 'reese', kind: 'bass', inst: 'reese', oct: 48, pat: { 3: 'r-------------r-', 5: 'r-----5---r---o-' }, top: ['r-------r-----o-', 'r---r---5---r-3-', 'r-----5---r---o-'], from: 3, vol: 0.3, core: true },
    { id: 'shaker', kind: 'drum', drum: 'shaker', pat: '.x.x.x.x.x.x.x.x', from: 3, vol: 0.2, pan: -0.3 },
    { id: 'keys', kind: 'chord', inst: 'keys', oct: 64, pat: { 4: 'x-----x---x-----' }, top: ['x-----x---x-----', '..x---x-..x---x-', 'x--x--x---x-x---'], lanePat: 'x---------------', from: 4, lane: true, vol: 0.36, echo: 0.25, pan: -0.15 },
    { id: 'voice', kind: 'lead', inst: 'voice', oct: 72, from: 5, vol: 0.6, echo: 0.3, twin: true, pan: 0.1,
      riffs: [
        [[0, 0, 7, 6], [0, 6, 10, 2], [0, 8, 12, 8], [1, 0, 8, 6], [1, 6, 7, 2], [1, 8, 5, 8], [2, 0, 3, 4], [2, 4, 5, 4], [2, 8, 8, 8], [3, 0, 7, 12], [3, 12, 10, 4]],
        [[0, 0, 12, 3], [0, 3, 10, 3], [0, 6, 7, 2], [0, 8, 3, 8], [1, 0, 5, 3], [1, 3, 8, 3], [1, 6, 12, 2], [1, 8, 15, 8], [2, 0, 15, 3], [2, 3, 12, 3], [2, 6, 8, 2], [2, 8, 5, 8], [3, 0, 7, 8], [3, 8, 10, 4], [3, 12, 14, 4]],
      ] },
    { id: 'ride', kind: 'drum', drum: 'ride', pat: '..x...x...x...x.', top: ['..x...x...x...x.', 'x.x.x.x.x.x.x.x.'], from: 6, vol: 0.22, pan: 0.35 },
  ],
  fills: { low: ['roll', 'rev'], top: ['roll', 'drop', 'rev', 'stutter'] }, roll: 'snare',
  pump: 0.25, echo: { beats: 0.75, fb: 0.38, cut: 3000 },
  gain: 1.45,   // level matched to Redline (world 5 at about -15.5 dB RMS)
};
