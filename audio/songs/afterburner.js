// AFTERBURNER (v0.25.0): Redline gone hard. Minor key (D minor: i, bVI, bIII, bVII), a distorted
// punchy kick that pumps everything, a gritty driven bass, a distorted saw lead an octave lower, faster
// (112 to 142 BPM), double kicks at the top. Played by audio/redline.js; only downloaded when someone
// picks it. Settings not listed here are Redline's.
export default {
  id: 'afterburner', name: 'Afterburner', vibe: 'Hard',
  blurb: 'Redline gone hard: a minor key, a distorted kick that pumps everything, a gritty bass and a screaming lead. Faster too.',
  bpm: [112, 142], pickup: 3,
  chords: {
    i: { pad: [-5, 0, 3, 7], bass: 0, tones: [0, 3, 7] },
    bVI: { pad: [-4, 0, 3, 8], bass: -4, tones: [8, 12, 15] },
    bIII: { pad: [-2, 3, 7, 10], bass: 3, tones: [3, 7, 10] },
    bVII: { pad: [-2, 2, 5, 10], bass: -2, tones: [10, 14, 17] },
  },
  progA: ['i', 'bVI', 'bIII', 'bVII'], progB: ['bVI', 'bVII', 'i', 'i'], hand: 'bVII',
  leadBase: 62,
  riffs: {
    A: [[0, 0, 12, 2], [0, 2, 12, 1], [0, 3, 15, 2], [0, 6, 12, 2], [0, 8, 19, 3], [0, 11, 17, 3], [0, 14, 15, 2],
      [1, 0, 12, 2], [1, 2, 12, 1], [1, 3, 15, 2], [1, 6, 12, 2], [1, 8, 20, 3], [1, 11, 19, 3], [1, 14, 15, 2],
      [2, 0, 15, 2], [2, 2, 15, 1], [2, 3, 19, 2], [2, 6, 15, 2], [2, 8, 19, 3], [2, 11, 17, 3], [2, 14, 15, 2],
      [3, 0, 14, 3], [3, 3, 17, 3], [3, 6, 14, 2], [3, 8, 12, 4], [3, 12, 10, 4]],
    B: [[0, 0, 7, 3], [0, 3, 10, 3], [0, 6, 12, 2], [0, 8, 15, 6], [0, 14, 12, 2], [1, 0, 8, 3], [1, 3, 12, 3], [1, 6, 15, 2], [1, 8, 20, 4], [1, 12, 19, 4],
      [2, 0, 10, 3], [2, 3, 15, 3], [2, 6, 19, 2], [2, 8, 17, 6], [2, 14, 15, 2], [3, 0, 14, 3], [3, 3, 12, 3], [3, 6, 10, 2], [3, 8, 14, 8]],
    D: [[0, 0, 19, 8], [0, 8, 17, 8], [1, 0, 15, 16], [2, 0, 19, 8], [2, 8, 22, 8], [3, 0, 19, 16]],
  },
  kick: { f: [210, 55, 42], drive: 5, decay: 0.13, click: 0.5 },
  clap: { f: 1300, verb: [0.8, 0.3] },
  snare: { f: 200, nf: 2600, decay: 0.18, verb: [0.6, 0.25] },
  hat: { f: 9500, decay: 0.035 },
  pad: { det: [-22, -11, 0, 11, 22], cut: 7500, verb: [1.6, 0.25] },
  stab: { det: [-14, -5, 5, 14], env: [9000, 700] },
  bass: { waves: ['sawtooth', 'sawtooth'], sub: 0.6, env: [3800, 500, 0.12], q: 5, drive: 3 },
  arp: { wave: 'sawtooth', env: [6500, 600, 0.1], decay: 0.05 },
  lead: { voices: [['sawtooth', -14, 0.5], ['sawtooth', 14, 0.5], ['square', -1200, 0.35]], twin: [['sawtooth', 0, 0.55]], cut: [6000, 3600], vib: [6, 8, 5], drive: 2.5 },
  mix: { lead: 0.34, bass: 0.66 },
  echo: { fb: 0.28, send: 0.22 },
  pump: [0, 0, 0.3, 0.42, 0.5, 0.55, 0.6],
  topKick: [14, 15], topKickEvery: 1,
  gain: 0.86,   // level matched to Redline (a touch hotter on purpose)
};
