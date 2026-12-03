// FURNACE (v0.26.0): acid techno with an industrial edge. A hard distorted kick and a rumbling
// low-end tail under it, a squelching resonant "303" acid line (accented notes bite harder),
// metallic clanks, a big reverbed clap, echoing minor chord stabs, and a higher acid riff on top.
// A minor with a dark Bb (phrygian). 124-140 BPM. Played by audio/jukebox.js; only downloaded when
// someone picks it.
export default {
  id: 'furnace', name: 'Furnace',
  blurb: 'Hard, pounding and metallic: a squelching acid line, clanking percussion and a kick that shakes the floor.',
  key: 9, minor: true, keys: [0, 2, 4], bpm: [124, 140], curve: 0.8,
  chords: { i: [0, 'min'], bII: [1, 'maj'], bVII: [10, 'maj'], iv: [5, 'min'] },
  progs: { A: ['i', 'i', 'i', 'i'], B: ['i', 'bII', 'i', 'bVII'] }, hand: 'bVII',
  inst: {
    acid: { osc: [['saw', 0, 1]], filter: { f: 380, q: 9, key: 0.3, env: 5, d: 0.12 }, amp: { a: 0.003, d: 0.25, s: 0.5 }, drive: 3, len: 0.6, rel: 0.03, gain: 0.6 },
    acidAcc: { osc: [['saw', 0, 1]], filter: { f: 420, q: 12, key: 0.3, env: 9, d: 0.18 }, amp: { a: 0.003, d: 0.3, s: 0.6 }, drive: 3.6, len: 0.6, rel: 0.03, gain: 0.6 },
    stab: { osc: [['saw', -8, 0.5], ['saw', 8, 0.5], ['square', 0, 0.4, -1]], filter: { f: 1800, q: 2, env: 3, d: 0.06 }, amp: { a: 0.002, d: 0.16, s: 0 }, len: 0.5, verb: [0.35, 1.2, 0.5], drive: 1.4, rel: 0.05 },
    drone: { osc: [['saw', -5, 0.5], ['saw', 5, 0.5], ['sine', 0, 0.6, -1]], filter: { f: 300, q: 1.2, key: 0.1 }, amp: { a: 1.0, d: 9, s: 1 }, len: 3.6, wide: true, verb: [0.4, 1.5, 0.5], rel: 0.8, gain: 0.9 },
  },
  drums: {
    kick: ['kick', { tone: { f0: 180, f1: 46, pd: 0.03, d: 0.2 }, click: 0.45, drive: 3 }],
    rumble: ['kick', { tone: { f0: 120, f1: 44, pd: 0.03, d: 0.18 }, click: 0, verb: [0.9, 1.6, 0.75], post: { type: 'lp', f: 180, q: 0.8 }, len: 0.9, gain: 0.8 }],
    clank: { type: 'perc', hq: true, len: 0.35, metal: { f: 600, d: 0.08, g: 0.7, hp: 2500 }, noise: { type: 'bp', f: 3000, q: 4, d: 0.05, g: 0.5 }, verb: [0.25, 0.8, 0.4] },
    clap: ['clap', { verb: [0.4, 1.4, 0.4], len: 0.9 }],
    hat: ['hat', { noise: { type: 'hp', f: 9500, d: 0.02, g: 0.55 } }],
    ride: ['ride', { metal: { f: 480, d: 0.4, g: 0.5, hp: 5500 } }], crash: 'crash',
  },
  tracks: [
    { id: 'drone', kind: 'chord', inst: 'drone', oct: 52, pat: 'x---------------', from: 1, to: 3, lane: true, vol: 0.4 },
    { id: 'clank', kind: 'drum', drum: 'clank', pat: { 1: '..x.......x..x..', 4: '..x...x...x..x.x' }, top: ['..x...x...x..x.x', '.x..x..x..x...x.', '..x.x.....x.xx..'], lanePat: '..x.......x.....', from: 1, lane: true, vol: 0.3, echo: 0.3, pan: 0.25 },
    { id: 'kick', kind: 'drum', drum: 'kick', pat: 'x...x...x...x...', top: ['x...x...x...x...', 'x...x...x...x..x', 'x...x...x.x.x...'], from: 2, vol: 0.75, pump: true, core: true },
    { id: 'hat', kind: 'drum', drum: 'hat', pat: { 2: '..x...x...x...x.', 3: 'xoxxxoxxxoxxxoxx' }, from: 2, vol: 0.25, pan: -0.2 },
    { id: 'rumble', kind: 'drum', drum: 'rumble', pat: '.xx..xx..xx..xx.', from: 3, vol: 0.25, core: true },
    { id: 'clap', kind: 'drum', drum: 'clap', pat: '....x.......x...', top: ['....x.......x...', '....x.......x..x'], from: 3, vol: 0.45 },
    { id: 'acid', kind: 'bass', inst: 'acid', accInst: 'acidAcc', oct: 45, acc: '..x...x.....x...', pat: { 3: 'r.r.o.r.5.r.o.rr', 5: 'r.or.5.ro.rb.r5.' }, top: ['r.or.5.ro.rb.r5.', 'rro.r5.rb.o.r.3.', 'r.r.rob.r.5.o3r.'], from: 3, vol: 0.55, core: true, echo: 0.12 },
    { id: 'stab', kind: 'chord', inst: 'stab', oct: 62, pat: '..x.....x..x....', top: ['..x.....x..x....', '...x..x....x..x.', '..x..x..x.......'], from: 4, vol: 0.3, echo: 0.45, pan: -0.2 },
    { id: 'hi', kind: 'lead', inst: 'acid', oct: 57, from: 5, vol: 0.45, echo: 0.3, pan: 0.2,
      riffs: [
        [[0, 0, 12, 1], [0, 3, 12, 1], [0, 6, 15, 2], [0, 10, 12, 1], [0, 12, 19, 2], [1, 0, 12, 1], [1, 3, 12, 1], [1, 6, 15, 2], [1, 10, 17, 1], [1, 12, 13, 2],
          [2, 0, 12, 1], [2, 3, 15, 1], [2, 6, 19, 2], [2, 10, 17, 1], [2, 12, 15, 2], [3, 0, 12, 2], [3, 4, 10, 2], [3, 8, 7, 4], [3, 12, 8, 2]],
        [[0, 0, 24, 1], [0, 2, 19, 1], [0, 4, 15, 1], [0, 6, 12, 1], [0, 8, 24, 1], [0, 10, 19, 1], [0, 12, 15, 1], [0, 14, 13, 1]],
      ] },
    { id: 'ride', kind: 'drum', drum: 'ride', pat: '..x...x...x...x.', from: 5, vol: 0.2, pan: 0.3 },
  ],
  fills: { low: ['roll', 'kick'], top: ['drop', 'rev', 'kick', 'roll'] }, roll: 'clap',
  pump: 0.35, echo: { beats: 0.75, fb: 0.45, cut: 2500 },
  gain: 1.05,   // level matched to Redline (world 5 at about -15.5 dB RMS)
};
