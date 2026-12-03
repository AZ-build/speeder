// NEON HIGHWAY (v0.25.0): Redline as 80s synthwave. A big gated snare on 2 and 4, the classic
// root-and-octave eighth-note bass, brassy pads, a square-and-saw lead with a wide vibrato, tom fills
// from the start, the vi-IV-I-V progression. Played by audio/redline.js; only downloaded when someone
// picks it. Settings not listed here are Redline's.
export default {
  id: 'neon-highway', name: 'Neon Highway', vibe: 'Synthwave',
  blurb: 'Redline as 80s synthwave: a big gated snare, the pumping octave bass, brassy synths and tom fills.',
  bpm: [92, 118],
  progA: ['vi', 'IV', 'I', 'V'], progB: ['IV', 'V', 'I', 'vi'],
  riffs: {
    A: [[0, 0, 9, 4], [0, 4, 12, 4], [0, 8, 16, 6], [0, 14, 14, 2], [1, 0, 12, 4], [1, 4, 9, 4], [1, 8, 7, 6], [1, 14, 9, 2],
      [2, 0, 12, 4], [2, 4, 16, 4], [2, 8, 19, 6], [2, 14, 16, 2], [3, 0, 16, 6], [3, 6, 14, 2], [3, 8, 11, 8]],
    B: [[0, 0, 16, 2], [0, 2, 14, 2], [0, 4, 12, 2], [0, 6, 9, 2], [0, 8, 12, 8], [1, 0, 14, 2], [1, 2, 12, 2], [1, 4, 9, 2], [1, 6, 7, 2], [1, 8, 11, 8],
      [2, 0, 12, 2], [2, 2, 14, 2], [2, 4, 16, 2], [2, 6, 19, 2], [2, 8, 16, 8], [3, 0, 14, 4], [3, 4, 16, 4], [3, 8, 19, 8]],
    D: [[0, 0, 16, 16], [1, 0, 14, 8], [1, 8, 12, 8], [2, 0, 12, 8], [2, 8, 16, 8], [3, 0, 14, 16]],
  },
  snare: { f: 190, nf: 2400, decay: 0.3, verb: [1.8, 0.85], gate: 0.3 },
  pad: { det: [-9, 0, 9], cut: 5200, verb: [2.4, 0.38] },
  stab: { wave: 'square', det: [-7, 7], env: [6000, 1100] },
  bass: { waves: ['sawtooth', 'square'], sub: 0.3, env: [3000, 600, 0.12], q: 4 },
  arp: { wave: 'square', env: [7000, 900, 0.1] },
  lead: { voices: [['square', -6, 0.45], ['sawtooth', 6, 0.45], ['square', -1200, 0.15]], twin: [['square', 0, 0.5]], cut: [5200, 3600], vib: [5.8, 22, 12] },
  echo: { send: 0.36 },
  kicks: [0, 8], kicksTop: [0, 4, 8, 12],
  backbeat: 'snare', bassStyle: 'octave',
  pool: [null,
    { riffs: ['A', 'B'], fills: ['roll', 'tom'], fx: [], progB: false, breaks: false },
    { riffs: ['A', 'B', 'D'], fills: ['roll', 'tom', 'rev'], fx: ['zap'], progB: false, breaks: false },
    { riffs: ['A', 'B', 'D', 'C'], fills: ['roll', 'tom', 'rev', 'zap', 'stutter'], fx: ['zap', 'swish'], progB: true, breaks: true },
    { riffs: ['A', 'B', 'D', 'C', 'S'], fills: ['roll', 'tom', 'rev', 'zap', 'stutter', 'drop'], fx: ['zap', 'swish', 'arpUp'], progB: true, breaks: true }],
  gain: 1.04,   // level matched to Redline
};
