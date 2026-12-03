// INSERT COIN (v0.26.0): an 8-bit arcade tune. Everything is made the way old game consoles did it:
// thin pulse-wave lead and harmony, a stepped triangle bass that jumps octaves, and drums from the
// noise channel. Fast and heroic: C major borrowing Bb (C, Bb, F, C), then Am F G G. 140-164 BPM.
// Played by audio/jukebox.js; only downloaded when someone picks it.
export default {
  id: 'insert-coin', name: 'Insert Coin',
  blurb: 'A fast 8-bit arcade tune: buzzy square-wave melodies, a bouncing bass and crunchy console drums.',
  key: 0, minor: false, keys: [0, 2, 4], bpm: [140, 164], curve: 0.85,
  chords: { I: [0, 'maj'], bVII: [10, 'maj'], IV: [5, 'maj'], vi: [9, 'min'], V: [7, 'maj'] },
  progs: { A: ['I', 'bVII', 'IV', 'I'], B: ['vi', 'IV', 'V', 'V'] }, hand: 'V',
  inst: {
    lead: { osc: [['rawpulse', 0, 1, 0, 0.125]], amp: { a: 0.002, d: 9, s: 1 }, vib: [6, 25, 0.18], len: 1.2, hq: true, rel: 0.02, gain: 0.45 },
    arp: { osc: [['rawpulse', 0, 1, 0, 0.25]], amp: { a: 0.001, d: 0.12, s: 0.4 }, len: 0.3, hq: true, rel: 0.01, gain: 0.4 },
    bass: { osc: [['tri', 0, 1]], amp: { a: 0.001, d: 9, s: 1 }, crush: [4, 1], len: 0.6, hq: true, rel: 0.01, gain: 0.9 },
    stab: { osc: [['rawpulse', 0, 1, 0, 0.5]], amp: { a: 0.001, d: 0.1, s: 0 }, len: 0.25, hq: true, rel: 0.01, gain: 0.35 },
  },
  drums: {
    kick: { type: 'perc', hq: true, len: 0.2, tone: { f0: 220, f1: 50, pd: 0.03, d: 0.09, wave: 'tri' }, noise: { type: 'none', lfsr: 9000, d: 0.01, g: 0.3 }, crush: [6, 1] },
    snare: { type: 'perc', hq: true, len: 0.25, tone: { f0: 250, f1: 180, pd: 0.02, d: 0.04, wave: 'tri', g: 0.6 }, noise: { type: 'none', lfsr: 14000, d: 0.09, g: 0.6 }, crush: [6, 1] },
    hat: { type: 'perc', hq: true, len: 0.08, noise: { type: 'none', lfsr: 30000, short: true, d: 0.02, g: 0.3 } },
    crash: { type: 'perc', hq: true, len: 1.2, noise: { type: 'none', lfsr: 20000, d: 0.45, g: 0.35 } },
  },
  tracks: [
    { id: 'arp', kind: 'arp', inst: 'arp', oct: 72, pat: { 1: '0.1.2.3.4.3.2.1.', 3: '0.2.4.2.1.3.5.3.', 4: '0246024602460246' }, top: ['0246024602460246', '0123432101234321', '0.4.2.5.1.4.2.6.'], lanePat: '0.1.2.3.4.3.2.1.', from: 1, lane: true, vol: 0.28, pan: 0.25 },
    { id: 'hat', kind: 'drum', drum: 'hat', pat: { 1: 'x...x...x...x...', 2: '..x...x...x...x.', 4: 'x.x.x.x.x.x.x.x.' }, from: 1, vol: 0.2, pan: -0.2 },
    { id: 'kick', kind: 'drum', drum: 'kick', pat: { 2: 'x...x...x...x...', 3: 'x.....x.x.......' }, top: ['x.....x.x.......', 'x...x...x...x...', 'x.x...x.x...x...'], from: 2, vol: 0.7, core: true },
    { id: 'bass', kind: 'bass', inst: 'bass', oct: 36, pat: { 1: 'r-------r-------', 2: 'r.r.r.r.r.r.r.r.', 3: 'r.o.r.o.r.o.5.o.' }, top: ['r.o.r.o.r.o.5.o.', 'rro.rro.rro.r5o.', 'r.o.5.o.r.o.3.5.'], from: 1, vol: 0.55, core: true },
    { id: 'snare', kind: 'drum', drum: 'snare', pat: '....x.......x...', top: ['....x.......x...', '....x..x....x.xx'], from: 3, vol: 0.5 },
    { id: 'stab', kind: 'chord', inst: 'stab', oct: 60, pat: '..x...x...x.x...', top: ['..x...x...x.x...', 'x..x..x...x..x..'], from: 4, vol: 0.28, pan: -0.25 },
    { id: 'lead', kind: 'lead', inst: 'lead', oct: 72, from: 5, vol: 0.32, echo: 0.1,
      riffs: [
        [[0, 0, 12, 2], [0, 2, 16, 2], [0, 4, 19, 4], [0, 8, 16, 2], [0, 10, 19, 2], [0, 12, 24, 4], [1, 0, 22, 4], [1, 4, 17, 2], [1, 6, 14, 2], [1, 8, 17, 4], [1, 12, 22, 4],
          [2, 0, 21, 2], [2, 2, 19, 2], [2, 4, 17, 2], [2, 6, 16, 2], [2, 8, 17, 4], [2, 12, 12, 4], [3, 0, 16, 6], [3, 6, 14, 2], [3, 8, 12, 8]],
        [[0, 0, 19, 1], [0, 1, 17, 1], [0, 2, 16, 2], [0, 4, 12, 2], [0, 6, 7, 2], [0, 8, 12, 4], [0, 12, 16, 4], [1, 0, 14, 2], [1, 2, 17, 2], [1, 4, 22, 4], [1, 8, 17, 2], [1, 10, 14, 2], [1, 12, 10, 4],
          [2, 0, 9, 2], [2, 2, 12, 2], [2, 4, 17, 4], [2, 8, 21, 4], [2, 12, 17, 4], [3, 0, 19, 4], [3, 4, 16, 4], [3, 8, 12, 8]],
      ] },
  ],
  fills: { low: ['roll'], top: ['roll', 'drop', 'kick', 'stutter'] }, roll: 'snare',
  pump: 0, echo: { beats: 0.5, fb: 0.25, cut: 5000 },
  open: [[12000, 12000], [3000, 5000], [4000, 7000], [6000, 9000], [8000, 12000], [12000, 16000], [16000, 18000]],
  gain: 1.75,   // level matched to Redline (world 5 at about -15.5 dB RMS)
};
