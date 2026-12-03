// AFTERGLOW (v0.25.0): Redline as melodic deep house. A steady four-on-the-floor at house tempo (112
// to 124 BPM), a light swing, a warm bass off the kick, organ-style chord stabs, 7th chords (Bm7,
// Gmaj7, Dmaj7, A) and a plucky lead, with a deep pump. Played by audio/redline.js; only downloaded
// when someone picks it. Settings not listed here are Redline's.
export default {
  id: 'afterglow', name: 'Afterglow', vibe: 'Deep house',
  blurb: 'Redline as melodic deep house: a steady four-on-the-floor, a warm bass between the kicks, organ stabs and jazzy chords.',
  bpm: [112, 124], swing: 0.1,
  chords: {
    I7: { pad: [0, 4, 7, 11], bass: 0, tones: [0, 4, 7] },
    vi7: { pad: [-3, 0, 4, 7], bass: -3, tones: [9, 12, 16] },
    IV7: { pad: [-7, -3, 0, 4], bass: -7, tones: [5, 9, 12] },
    ii7: { pad: [-3, 0, 2, 5], bass: 2, tones: [2, 5, 9] },
  },
  progA: ['vi7', 'IV7', 'I7', 'V'], progB: ['ii7', 'IV7', 'vi7', 'V'],
  riffs: {
    A: [[0, 0, 9, 2], [0, 3, 12, 2], [0, 6, 16, 3], [0, 10, 14, 2], [0, 12, 12, 3], [1, 0, 9, 2], [1, 3, 12, 2], [1, 6, 14, 3], [1, 10, 12, 2], [1, 12, 9, 3],
      [2, 0, 11, 2], [2, 3, 9, 2], [2, 6, 7, 3], [2, 10, 4, 2], [2, 12, 7, 3], [3, 0, 7, 2], [3, 3, 11, 2], [3, 6, 14, 3], [3, 10, 11, 2], [3, 12, 7, 3]],
    B: [[0, 2, 16, 2], [0, 6, 14, 2], [0, 10, 12, 4], [1, 2, 14, 2], [1, 6, 12, 2], [1, 10, 9, 4], [2, 2, 11, 2], [2, 6, 9, 2], [2, 10, 7, 4], [3, 2, 11, 2], [3, 6, 14, 2], [3, 10, 16, 4]],
    D: [[0, 0, 16, 16], [1, 0, 14, 16], [2, 0, 11, 16], [3, 0, 11, 8], [3, 8, 14, 8]],
  },
  kick: { f: [150, 50, 43], drive: 1.8, decay: 0.12, click: 0.2 },
  clap: { f: 1700, verb: [1.3, 0.35] },
  hat: { f: 9000, decay: 0.03 },
  pad: { cut: 3400, det: [-12, -5, 0, 5, 12], verb: [2.6, 0.4], attack: 0.15 },
  stab: { wave: 'square', det: [0], env: [3200, 500], verb: [1.4, 0.32] },
  bass: { waves: ['sine', 'square'], sub: 0.25, env: [900, 350, 0.2], q: 2, rel: 0.45, len: 0.7 },
  arp: { wave: 'triangle', env: [4000, 1000, 0.18], decay: 0.12, q: 2 },
  lead: { voices: [['square', 0, 0.45], ['triangle', 1200, 0.3]], twin: [['triangle', 0, 0.5]], cut: [3600, 2400], vib: [5, 6, 4] },
  mix: { lead: 0.32, arp: 0.28, bass: 0.7 },
  pump: [0, 0, 0.3, 0.42, 0.5, 0.55, 0.58],
  bassStyle: 'house',
  pool: [null,
    { riffs: ['A', 'S'], fills: ['roll', 'rev'], fx: [], progB: false, breaks: false },
    { riffs: ['A', 'B', 'S'], fills: ['roll', 'rev', 'drop'], fx: ['ping'], progB: false, breaks: false },
    { riffs: ['A', 'B', 'D', 'S', 'C'], fills: ['roll', 'rev', 'drop', 'stutter'], fx: ['ping', 'swish'], progB: true, breaks: true },
    { riffs: ['A', 'B', 'D', 'S', 'C'], fills: ['roll', 'rev', 'drop', 'stutter', 'tom'], fx: ['ping', 'swish', 'arpUp'], progB: true, breaks: true }],
  gain: 0.95,   // level matched to Redline
};
