// STARFALL (v0.25.0): Redline in space. Floaty and wide: half-time claps, soft round kick, long
// shimmering pads, a sine-ish lead with slow vibrato, sonar pings all the way up, lots of echo.
// The "I to II" chord move (D to E major) is the classic sci-fi sound. Played by audio/redline.js;
// only downloaded when someone picks it. Settings not listed here are Redline's.
export default {
  id: 'starfall', name: 'Starfall', vibe: 'Space',
  blurb: 'Redline floating in space: wide shimmering pads, a soft half-time beat, sonar pings and long echoes.',
  bpm: [90, 120],
  chords: { II: { pad: [-3, 2, 6, 9], bass: 2, tones: [2, 6, 9] } },
  progA: ['I', 'II', 'vi', 'IV'], progB: ['IV', 'II', 'I', 'V'],
  riffs: {
    A: [[0, 0, 16, 6], [0, 6, 14, 2], [0, 8, 9, 4], [0, 12, 7, 4], [1, 0, 14, 6], [1, 6, 9, 2], [1, 8, 14, 4], [1, 12, 16, 4],
      [2, 0, 12, 4], [2, 4, 9, 4], [2, 8, 4, 8], [3, 0, 9, 6], [3, 6, 7, 2], [3, 8, 2, 8]],
    B: [[0, 0, 12, 2], [0, 2, 16, 2], [0, 4, 19, 4], [0, 8, 16, 2], [0, 10, 14, 2], [0, 12, 12, 4], [1, 0, 14, 2], [1, 2, 9, 2], [1, 4, 14, 4], [1, 8, 16, 8],
      [2, 0, 12, 2], [2, 2, 9, 2], [2, 4, 16, 4], [2, 8, 14, 4], [2, 12, 12, 4], [3, 0, 9, 4], [3, 4, 7, 4], [3, 8, 9, 8]],
    D: [[0, 0, 16, 16], [1, 0, 14, 16], [2, 0, 12, 12], [2, 12, 9, 4], [3, 0, 7, 16]],
  },
  kick: { f: [140, 50, 42], drive: 1.4, decay: 0.13, click: 0.15 },
  clap: { f: 2000, verb: [2.2, 0.55] },
  snare: { verb: [2.0, 0.5] },
  pad: { det: [-24, -12, -5, 5, 12, 24], cut: 6500, verb: [3.6, 0.55], attack: 0.4 },
  stab: { wave: 'triangle', det: [-8, 0, 8], verb: [2.4, 0.45], env: [5000, 1500] },
  bass: { waves: ['triangle', 'sine'], sub: 0.6, env: [2400, 500, 0.2], q: 1.5, rel: 0.35, len: 0.6 },
  arp: { wave: 'triangle', env: [6000, 1800, 0.25], decay: 0.16, q: 2, len: 0.7 },
  lead: { voices: [['triangle', 0, 0.7], ['sine', 1200, 0.25], ['sawtooth', 5, 0.15]], twin: [['sine', 0, 0.7]], cut: [5200, 3400], vib: [4.2, 18, 10] },
  mix: { pad: 0.62, arp: 0.4, lead: 0.42, drums: 0.8 },
  echo: { fb: 0.5, send: 0.42, cut: 2600 },
  open: { pad: [[7000, 7000], [500, 1100], [1200, 2200], [2200, 3800], [3600, 5600], [5600, 7000], [7500, 9000]] },
  pump: [0, 0, 0.15, 0.2, 0.25, 0.3, 0.32],
  claps: [8], pings: 'all',
  gain: 1.12,   // level matched to Redline (measured with the preview tool)
};
