// DRIFT (v0.25.0): Redline chilled out. Slower (82 to 104 BPM), swung, a soft kick and a snappy
// half-time clap, warm 7th chords (Dmaj7, F#m7, Bm7, Gmaj7), a long round bass, an electric-piano-ish
// arpeggio in eighths and a mellow lead. No crash every phrase. Played by audio/redline.js; only
// downloaded when someone picks it. Settings not listed here are Redline's.
export default {
  id: 'drift', name: 'Drift', vibe: 'Chill',
  blurb: 'Redline, chilled: slower and swung, warm jazzy chords, a soft half-time beat and a round, lazy bass.',
  bpm: [82, 104], swing: 0.2,
  chords: {
    I7: { pad: [0, 4, 7, 11], bass: 0, tones: [0, 4, 7] },
    iii7: { pad: [-1, 2, 4, 7], bass: 4, tones: [4, 7, 11] },
    vi7: { pad: [-3, 0, 4, 7], bass: -3, tones: [9, 12, 16] },
    IV7: { pad: [-7, -3, 0, 4], bass: -7, tones: [5, 9, 12] },
    ii7: { pad: [-3, 0, 2, 5], bass: 2, tones: [2, 5, 9] },
  },
  progA: ['I7', 'iii7', 'vi7', 'IV7'], progB: ['IV7', 'iii7', 'ii7', 'I7'],
  riffs: {
    A: [[0, 2, 4, 2], [0, 4, 7, 2], [0, 6, 11, 6], [0, 12, 9, 4], [1, 0, 7, 6], [1, 6, 4, 2], [1, 8, 2, 8],
      [2, 2, 12, 2], [2, 4, 9, 2], [2, 6, 7, 4], [2, 10, 4, 6], [3, 0, 4, 8], [3, 8, 2, 4], [3, 12, 0, 4]],
    B: [[0, 0, 16, 4], [0, 4, 14, 2], [0, 6, 11, 4], [0, 10, 9, 6], [1, 0, 11, 4], [1, 4, 9, 2], [1, 6, 7, 10],
      [2, 0, 14, 4], [2, 4, 12, 2], [2, 6, 9, 4], [2, 10, 7, 6], [3, 0, 9, 6], [3, 6, 7, 2], [3, 8, 4, 8]],
    D: [[0, 0, 11, 8], [0, 8, 9, 8], [1, 0, 7, 16], [2, 0, 9, 8], [2, 8, 12, 8], [3, 0, 9, 16]],
  },
  kick: { f: [120, 48, 42], drive: 1.2, decay: 0.09, click: 0.08 },
  clap: { f: 2300, verb: [1.4, 0.45] },
  hat: { f: 7000, decay: 0.04 },
  pad: { cut: 2600, det: [-10, -4, 0, 4, 10], verb: [2.8, 0.45], attack: 0.25 },
  stab: { wave: 'triangle', det: [-6, 0, 6], env: [4000, 1200], verb: [1.8, 0.35] },
  bass: { waves: ['sine', 'triangle'], sub: 0.35, env: [1400, 500, 0.3], q: 1, rel: 1.0, len: 1.4 },
  arp: { wave: 'triangle', env: [3800, 1400, 0.3], decay: 0.22, q: 1, len: 0.9 },
  lead: { voices: [['triangle', 0, 0.65], ['sine', 1200, 0.2], ['sawtooth', -6, 0.12]], twin: [['sine', 0, 0.6]], cut: [3200, 2200], vib: [4.6, 10, 6] },
  mix: { drums: 0.8, arp: 0.42, lead: 0.46 },
  echo: { fb: 0.45, send: 0.35, cut: 2400 },
  pump: [0, 0, 0.12, 0.18, 0.22, 0.25, 0.28],
  lift: [0.62, 0.46, 0.62, 0.76, 0.88, 1, 1.14],   // starts lower than Redline, so the build still feels like one
  kicks: [0, 10], kicksTop: [0, 7, 10], topKick: [14],
  claps: [8], bassStyle: 'long', arpEvery: 2, phraseCrash: false,
  pool: [null,
    { riffs: ['A', 'B'], fills: ['rev'], fx: [], progB: false, breaks: false },
    { riffs: ['A', 'B', 'D'], fills: ['rev', 'roll'], fx: ['ping'], progB: false, breaks: false },
    { riffs: ['A', 'B', 'D', 'C'], fills: ['rev', 'roll', 'drop'], fx: ['ping', 'swish'], progB: true, breaks: true },
    { riffs: ['A', 'B', 'D', 'C', 'S'], fills: ['rev', 'roll', 'drop'], fx: ['ping', 'swish', 'arpUp'], progB: true, breaks: true }],
  gain: 1.22,   // level matched to Redline (a touch softer on purpose)
};
