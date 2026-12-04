// COASTLINE (v0.27.0): dreamwave, after Adrian's picks from "Synthwave Night Drive" (c152's
// "Drive" and "Paradise"): a lush wide supersaw pad with a slow tape wobble, a bright plucked
// arpeggio, a pulsing sixteenth-note bass, a big gated 80s snare with tom fills, and a singing
// square-and-saw lead. B minor (Gmaj7, A6, Bm7). 92-110 BPM. Played by audio/jukebox.js; only
// downloaded when someone picks it.
export default {
  id: 'coastline', name: 'Coastline',
  blurb: 'Lush, dreamy and wide: shimmering pads, a bright arpeggio, a pulsing bass and a big 80s snare under a singing lead.',
  key: 11, minor: true, keys: [0, 2, 4], bpm: [92, 110], curve: 0.9,
  chords: { i: [0, 'm7'], iv: [5, 'm7'], VI: [8, 'maj7'], VII: [10, '6'], III: [3, 'maj7'] },
  progs: { A: ['VI', 'VII', 'i', 'i'], B: ['iv', 'VI', 'III', 'VII'] }, hand: 'VII',
  inst: {
    pad: { osc: [['saw', -14, 0.4], ['saw', -6, 0.4], ['saw', 0, 0.4], ['saw', 6, 0.4], ['saw', 14, 0.4]], vib: [0.5, 6, 0], filter: { f: 3200, q: 0.5, key: 0.2 }, amp: { a: 0.25, d: 9, s: 1 }, len: 2.6, wide: true, verb: [0.45, 1.4, 0.4], rel: 0.5 },
    pluck: { osc: [['saw', 0, 0.6], ['square', 3, 0.4]], filter: { f: 1800, q: 1.2, env: 4, d: 0.06 }, amp: { a: 0.001, d: 0.2, s: 0 }, len: 0.4, verb: [0.25, 1, 0.4], rel: 0.02 },
    bass: { osc: [['saw', -5, 0.6], ['saw', 5, 0.6]], filter: { f: 500, q: 1.4, env: 2.5, d: 0.1 }, amp: { a: 0.003, d: 0.25, s: 0.6 }, drive: 1.4, len: 0.5, rel: 0.03 },
    lead: { osc: [['square', 0, 0.5, 0, 0.4], ['saw', -3, 0.4]], filter: { f: 2600, q: 0.8, env: 0.8, d: 0.2, key: 0.3 }, amp: { a: 0.02, d: 9, s: 1 }, vib: [5.4, 18, 0.25], len: 1.8, verb: [0.35, 1.2, 0.4], rel: 0.1 },
  },
  drums: {
    kick: ['kick', { tone: { f0: 140, f1: 50, pd: 0.03, d: 0.14 }, click: 0.3 }],
    snare: ['snare', { tone: { f0: 200, f1: 165, pd: 0.02, d: 0.09, g: 0.7 }, noise: { type: 'bp', f: 2600, q: 0.5, d: 0.3, g: 1 }, verb: [0.7, 1.3, 0.35], gate: 0.32, len: 0.7 }],
    hat: ['hat', { noise: { type: 'hp', f: 9000, d: 0.025, g: 0.5 } }],
    tom: ['tom', { tone: { f0: 200, f1: 100, pd: 0.07, d: 0.25 }, verb: [0.4, 1, 0.4], len: 0.9 }],
    ohat: 'ohat', crash: 'crash',
  },
  tracks: [
    { id: 'pad', kind: 'chord', inst: 'pad', oct: 62, pat: 'x---------------', from: 1, lane: true, vol: 0.26, echo: 0.08 },
    { id: 'pluck', kind: 'arp', inst: 'pluck', oct: 74, pat: { 1: '0..1..2..3..2..1', 4: '0121012301210123' }, top: ['0121012301210123', '0123432101234321', '0.2.4.2.1.3.5.3.'], lanePat: '0..1..2..3..2..1', from: 1, lane: true, vol: 0.26, echo: 0.35, pan: -0.25 },
    { id: 'kick', kind: 'drum', drum: 'kick', pat: 'x...x...x...x...', from: 2, vol: 0.8, pump: true, core: true },
    { id: 'hat', kind: 'drum', drum: 'hat', pat: { 2: '..x...x...x...x.', 3: 'xxxxxxxxxxxxxxxx' }, from: 2, vol: 0.18, pan: 0.2 },
    { id: 'bass', kind: 'bass', inst: 'bass', oct: 36, pat: { 2: 'r.r.r.r.r.r.r.r.', 3: 'rrrrrrrrrrrrrrrr' }, top: ['rrrrrrrrrrrrrrrr', 'rrorrrorrrorrror', 'rrrrrrrr5555oooo'], from: 2, vol: 0.45, core: true },
    { id: 'snare', kind: 'drum', drum: 'snare', pat: '....x.......x...', from: 3, vol: 0.6, rollMute: true },
    { id: 'ohat', kind: 'drum', drum: 'ohat', pat: '..x...x...x...x.', from: 4, vol: 0.16, pan: -0.15 },
    { id: 'lead', kind: 'lead', inst: 'lead', oct: 72, from: 5, vol: 0.38, echo: 0.3, twin: true, pan: 0.1,
      riffs: [
        [[0, 0, 7, 4], [0, 4, 12, 4], [0, 8, 15, 6], [0, 14, 12, 2], [1, 0, 14, 4], [1, 4, 17, 4], [1, 8, 19, 8], [2, 0, 15, 4], [2, 4, 14, 2], [2, 6, 12, 6], [2, 12, 10, 4], [3, 0, 12, 12], [3, 12, 14, 4]],
        [[0, 0, 19, 2], [0, 2, 17, 2], [0, 4, 15, 4], [0, 8, 12, 8], [1, 0, 14, 2], [1, 2, 12, 2], [1, 4, 10, 4], [1, 8, 14, 8], [2, 0, 15, 2], [2, 2, 14, 2], [2, 4, 12, 4], [2, 8, 7, 8], [3, 0, 10, 6], [3, 6, 12, 2], [3, 8, 15, 8]],
      ] },
    { id: 'tom', kind: 'drum', drum: 'tom', pat: '..............xx', from: 6, vol: 0.25 },
  ],
  fills: { low: ['tom', 'roll'], top: ['tom', 'roll', 'drop', 'rev'] }, roll: 'snare',
  pump: 0.25, echo: { beats: 0.75, fb: 0.4, cut: 3000 },
  gain: 1.45,   // level matched to the others (world 5 at about -16 dB RMS; a touch softer, it is chill)
};
