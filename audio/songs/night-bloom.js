// NIGHT BLOOM (v0.27.0): chillsynth, after Adrian's picks from "Synthwave Night Drive" (HOME,
// "Resonance" above all): warm, slightly wobbling saw chords pulsing in eighths, a plucky arpeggio
// thrown into a dotted echo, a round analog bass in eighths, a big gated snare, a soft saw lead.
// F minor, jazzy (Fm9, Dbmaj7, Abmaj7, Eb add9). 100-114 BPM. Played by audio/jukebox.js; only
// downloaded when someone picks it.
export default {
  id: 'night-bloom', name: 'Night Bloom',
  blurb: 'Warm, wobbly synth chords, a plucky arpeggio echoing into the night, a big soft snare and a dreamy lead.',
  key: 5, minor: true, keys: [0, 2, 4], bpm: [100, 114], curve: 0.9,
  chords: { i: [0, 'm9'], VI: [8, 'maj7'], III: [3, 'maj7'], VII: [10, 'add9'], iv: [5, 'm7'] },
  progs: { A: ['i', 'VI', 'III', 'VII'], B: ['iv', 'VI', 'i', 'VII'] }, hand: 'VII',
  inst: {
    wob: { osc: [['saw', -7, 0.5], ['saw', 7, 0.5], ['tri', 0, 0.4, -1]], vib: [0.7, 9, 0], filter: { f: 2400, q: 0.8, env: 0.6, d: 0.4 }, amp: { a: 0.03, d: 1.2, s: 0.6 }, len: 1.6, wide: true, verb: [0.3, 1.1, 0.4], rel: 0.2 },
    pad: { osc: [['saw', -10, 0.4], ['saw', 10, 0.4], ['tri', 0, 0.4]], spread: 12, vib: [0.5, 8, 0], filter: { f: 1200, q: 0.6 }, amp: { a: 0.8, d: 9, s: 1 }, len: 2.6, wide: true, verb: [0.4, 1.3, 0.45], rel: 0.7 },
    bass: { osc: [['saw', 0, 0.7], ['square', 0, 0.4, -1]], filter: { f: 600, q: 1, env: 2, d: 0.12 }, amp: { a: 0.004, d: 0.3, s: 0.5 }, len: 0.6, rel: 0.04 },
    pluck: { osc: [['pulse', 0, 1, 0, 0.3]], filter: { f: 2600, q: 1, env: 1.5, d: 0.08 }, amp: { a: 0.002, d: 0.14, s: 0 }, len: 0.35, rel: 0.02 },
    lead: { osc: [['saw', -4, 0.5], ['saw', 4, 0.5]], filter: { f: 2200, q: 0.7, key: 0.3 }, amp: { a: 0.04, d: 9, s: 1 }, vib: [5, 14, 0.3], len: 1.6, verb: [0.3, 1, 0.4], rel: 0.12 },
  },
  drums: {
    kick: ['kick', { tone: { f0: 120, f1: 48, pd: 0.035, d: 0.16 }, click: 0.15 }],
    snare: ['snare', { tone: { f0: 190, f1: 160, pd: 0.02, d: 0.08, g: 0.6 }, noise: { type: 'bp', f: 2200, q: 0.5, d: 0.25, g: 1 }, verb: [0.6, 1.2, 0.4], gate: 0.28, len: 0.6 }],
    hat: ['hat', { noise: { type: 'hp', f: 8500, d: 0.025, g: 0.45 } }],
    ohat: 'ohat', shaker: 'shaker', crash: 'crash',
    tape: { type: 'texture', hiss: 0.016, crackle: 1.5, len: 5 },
  },
  tracks: [
    { id: 'tape', kind: 'drum', drum: 'tape', pat: 'x' + '.'.repeat(31), from: 1, lane: true, vol: 0.35 },
    { id: 'pad', kind: 'chord', inst: 'pad', oct: 60, pat: 'x---------------', from: 1, to: 3, lane: true, vol: 0.32 },
    { id: 'pluck', kind: 'arp', inst: 'pluck', oct: 72, pat: { 1: '0...2...1...3...', 4: '0.2.1.3.2.4.3.1.' }, top: ['0.2.1.3.2.4.3.1.', '0123012301230123', '0..2..1..3..4.2.'], lanePat: '0...2...1...3...', from: 1, lane: true, vol: 0.3, echo: 0.4, pan: 0.25 },
    { id: 'kick', kind: 'drum', drum: 'kick', pat: { 2: 'x.......x.x.....', 4: 'x...x...x...x...' }, from: 2, vol: 0.8, pump: true, core: true },
    { id: 'hat', kind: 'drum', drum: 'hat', pat: { 2: 'x.x.x.x.x.x.x.x.', 4: 'xoxoxoxoxoxoxoxo' }, from: 2, vol: 0.22, pan: -0.2 },
    { id: 'bass', kind: 'bass', inst: 'bass', oct: 36, pat: { 2: 'r.r.r.r.r.r.r.r.', 4: 'r.ror.r.r.ror.5.' }, top: ['r.ror.r.r.ror.5.', 'rrrrrrrrrrrrrror', 'r.r.o.r.r.r.o.3.'], from: 2, vol: 0.5, core: true },
    { id: 'snare', kind: 'drum', drum: 'snare', pat: '....x.......x...', from: 3, vol: 0.55, rollMute: true },
    { id: 'wob', kind: 'chord', inst: 'wob', oct: 62, pat: { 3: 'x.o.x.o.x.o.x.o.' }, top: ['x.o.x.o.x.o.x.o.', 'x--.x--.x.x-x...', 'xoxoxoxoxoxoxoxo'], from: 3, vol: 0.5, echo: 0.1 },
    { id: 'ohat', kind: 'drum', drum: 'ohat', pat: '..x...x...x...x.', from: 4, vol: 0.18, pan: 0.2 },
    { id: 'lead', kind: 'lead', inst: 'lead', oct: 60, from: 5, vol: 0.4, echo: 0.3, twin: true, pan: 0.1,
      riffs: [
        [[0, 0, 12, 4], [0, 4, 15, 2], [0, 6, 14, 2], [0, 8, 12, 6], [0, 14, 10, 2], [1, 0, 8, 6], [1, 6, 12, 2], [1, 8, 15, 8], [2, 0, 15, 4], [2, 4, 14, 2], [2, 6, 12, 2], [2, 8, 10, 8], [3, 0, 10, 4], [3, 4, 12, 2], [3, 6, 14, 10]],
        [[0, 0, 7, 2], [0, 2, 8, 2], [0, 4, 10, 4], [0, 8, 12, 8], [1, 0, 12, 4], [1, 4, 10, 2], [1, 6, 8, 10], [2, 0, 7, 2], [2, 2, 8, 2], [2, 4, 10, 4], [2, 8, 15, 8], [3, 0, 14, 8], [3, 8, 10, 4], [3, 12, 7, 4]],
      ] },
    { id: 'shaker', kind: 'drum', drum: 'shaker', pat: '.x.x.x.x.x.x.x.x', from: 6, vol: 0.15, pan: 0.35 },
  ],
  fills: { low: ['roll', 'rev'], top: ['roll', 'rev', 'drop', 'stutter'] }, roll: 'snare',
  pump: 0.22, echo: { beats: 0.75, fb: 0.42, cut: 2600 },
  gain: 1.45,   // level matched to the others (world 5 at about -16 dB RMS; a touch softer, it is chill)
};
