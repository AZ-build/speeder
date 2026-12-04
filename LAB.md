# The Lab — Speeder's test mode

> Read this before adding, changing or removing an experiment. It is written for whoever
> picks the project up next (Adrian, or Claude in a new session).

The Lab is a third mode (added in v0.10.0) where new ideas are tried out **without touching
Classic or Warp Run**. Anyone can open it, switch experiments on or off, play, and vote.
It also has a **test setup** card (v0.11.0) for getting to high speed quickly, or (v0.12.0)
straight into a hyperlane.

---

## The rules of the Lab

1. **Classic and Warp Run must not change.** Every piece of experiment code sits behind
   `LAB.on` or `labOn('<id>')`, which are only true during a Lab run. The test
   `tests/same-as-before.sh` proves it (see "Before you publish").
2. **A Lab run plays by Warp Run's rules** (worlds, gates, boss, cells, close calls), with the
   switched-on experiments layered over the top.
3. **Lab runs never reach a leaderboard.** No world board, no "This device" board, no share
   card. The Lab keeps only its own best score on the device (`speeder.lab.best`).
4. **The Lab is never the saved mode.** The game always opens on the last real mode played.
   You step into the Lab on purpose each time.
5. **Every experiment gets a vote.** The game-over screen asks for a thumbs up or down on each
   experiment that was on.
6. **An idea leaves the Lab one of two ways:** it graduates into Warp Run (or becomes its own
   mode), or it is retired. Adrian decides. Nothing graduates without a human playtest.

## How players get there

- Title screen → **LAB** (the lime flask icon at the end of the button row) → switch things on →
  **Ride in the Lab**.
- A link ending in `?lab` opens the Lab panel directly:
  `https://speeder-game.com/?lab`. Good for inviting testers.
- After a Lab run: **Ride again** stays in the Lab, **Change the experiments** reopens the
  panel, **Play WARP RUN instead** leaves.

## Reading the results

Analytics: the **Lab verdicts** section of https://speeder-game.com/stats/ (votes per variant side by side), or https://speeder.goatcounter.com (filter for `lab/`). A new experiment's votes show up there by themselves; add its name and options to `LAB_EXP` in `stats/index.html` so they read nicely.

| Event | Meaning |
|-------|---------|
| `mode/lab`, `play/lab` | Someone chose the Lab / started a Lab run |
| `lab/link` | The game was opened from a `?lab` link |
| `lab/play/<variant>` | A run started with this experiment and these options |
| `lab/run/<distance>km` | How far Lab runs get |
| `lab/vote/<variant>/up` or `/down` | A thumbs up or down |
| `lab/jump/<variant>/<n>-jumps` | How many jumps happened in a run (0, 1-4, 5-14, 15+) |
| `lab/ramps/took-most` / `took-some` / `took-few` | Share of the sky ramps offered in a run that the player actually took |
| `lab/ramps/4-5-rings` / `2-3-rings` / `0-1-rings` | Average rings threaded per flight in a run |
| `lab/lane/<variant>/rings-most` / `rings-some` / `rings-few` | Share of lane rings threaded in a run |
| `lab/lane/<variant>/hits-0-per-lane` / `hits-1-per-lane` / `hits-2plus-per-lane` | Hits taken per hyperlane, on average |
| `lab/lane/<variant>/0-barrel-rolls` / `1-4-` / `5+-` | Barrel rolls in a run (Barrel rolls style only): do people find them? |
| `lab/lane/<variant>/died-in-lane`, `no-lanes` | The run ended inside a lane / before the first one |
| `lab/setup/loop<N>`, `loop<N>-loaded`, `...-lane` | A run used the test setup (later loop, fully loaded, started in a hyperlane) |
| `lab/music/song-<n>`, `song-6plus`, `none`; `lab/music/studio` = a run on Studio songs; `lab/music/<song>/loop-<n>` = how far a run on Redline or one of the Lab's own songs got | MUSIC: the furthest song a run reached (song n = loop n), or no music at all (sound off or still loading) |

A **variant** is the experiment plus its options, for example `jump.flick.charges` or
`jump.tap.free`. Votes are counted per variant, so two ways of doing the same idea can be
compared. A device's vote is remembered (`speeder.lab.votes`) and only sent when it is new or
changes, so the counts are roughly people, not runs.

---

## Experiments

| Experiment | Since | Status | What it tests |
|------------|-------|--------|---------------|
| **JUMP** (`jump`) | v0.10.0, made bigger in v0.11.0 | In the Lab. Adrian's first note (2026-11-13): make it higher and longer. Done; needs another try. | A jump you can do anywhere. Options: gesture (flick up / second-finger tap) and fuel (2 earned charges / unlimited). |
| **SKY RAMPS** (`ramps`) | v0.11.0 | In the Lab. No human has played it yet. | Big ramps that launch a long flight with five rings to steer through. No options yet. |
| **HYPERLANE** (`lane`) | v0.12.0 | In the Lab. No human has played it yet. | A zero-gravity tunnel between every two worlds, steering up and down as well as sideways. Option: flying style (barrel rolls / smooth banks). |
| **MUSIC** (`music`) | v0.18.0, Studio songs in v0.20.0, Redline in v0.22.0, the Lab's own songs in v0.26.0 | In the Lab. Redline went into Warp Run in v0.23.0 and came back out in v0.23.2 (battery; performance first). Redline is the card's default. Adrian wants the songs he likes to become a music choice in Settings for everyone. | Music that builds world by world, changing on the beat. Option: soundtrack, a button grid (Redline / Slipstream / Mirrorball / Paper Lanterns / Furnace / Canopy / Insert Coin / Live Wire / Low Tide / Sunset Drive; My Studio songs only on a phone that opened the Studio), with a link to the songs page. |

### JUMP: how it works

- Since v0.11 a jump is a little bigger than a ramp jump: about 2.4 high for 1.1 s (ramp: 2.2,
  0.95 s). In v0.10 it was 1.5 high for 0.7 s; Adrian asked for higher and longer "so you can
  do more and earn more".
- It clears whatever it visibly flies over, the same as a ramp jump: **mines, walls (jump
  barriers too), laser fences, trucks, meteor craters, ram bikes, turrets, chasms**. Pylons
  and crystals are taller than any jump. (`HOP_OVER` lists what a jump may clear. In v0.10
  lasers and trucks were left out so ramps kept a job; with the bigger jump that looked wrong,
  because you could be seen flying over a truck and still hit it.)
- **Known trade-off:** the jump now does everything an ordinary ramp does, so only the charge
  cost keeps ordinary ramps meaningful. With "Unlimited" on they aren't.
- You can only jump from the road (not in the air, not on a ramp).
- **Fuel:** "Earned" = hold 2 charges, each close call gives half a charge back. "Unlimited" =
  no cost. Charges show as lime arrows in the top bar.
- **Gestures:** "Flick up" = the steering thumb rises 34 points within 150 ms and moves up
  more than sideways. "2nd finger" = any second finger touching down while the first steers
  (it does not take over the steering), or a quick one-finger tap. On a computer: Space, Up or W.
- AIR bonus (+150 per thing you fly over) applies to hops as well as ramp jumps.
- A perfect sky-ramp flight also gives a jump charge.
- Knobs (in the "Experiment: JUMP" block of `index.html`): `HOP_H`, `HOP_T`, `HOP_MAX`,
  `HOP_PER_CLOSE`, `HOP_OVER`, `FLICK_PX`, `FLICK_MS`, `FLICK_RATIO`, `TAP_MS`, `TAP_PX`.
- **Open questions for the playtest:** does flick-up misfire while steering hard? Is the
  second-finger tap comfortable one-handed? Do charges make a jump feel like a decision, or
  just get in the way? Does a free jump make mines and walls pointless? On an iPhone, a flick
  that starts at the very bottom edge can trigger the phone's own home gesture.

### SKY RAMPS: how it works

- Every 11-17 seconds of ordinary road (the first one after about 5 seconds) a **sky ramp**
  appears: lime like every ramp, but wider (5), longer (9) and taller (1.4). "SKY RAMP" is
  announced under the speeder as it comes into view.
- Taking it launches a flight about **6 high for 2.6 seconds**, with low gravity so there is
  time to steer.
- **Five rings** hang along the flight path, about half a second apart, each a step of 1.7-2.6
  to one side of the last, so you always have to steer and can always reach the next one. The
  brightest ring is the next one.
- In flight the rings keep time with you (each sits where you will be at its moment, whatever
  your speed does), so their height always matches your arc. Only steering decides a hit.
- **Points:** +200, +400, +600, +800, +1,000 (times the loop multiplier). All five is a
  **perfect flight**: +1,000 more, 2 power cells, and a jump charge if JUMP is on.
- The road under the whole flight is kept clear, so skipping the ramp is always safe. Sky
  ramps never appear in a tunnel, in the run-up to a world gate, or during the boss.
- Ordinary AIR bonuses still apply on landing.
- Knobs (in the "Experiment: SKY RAMPS" block): `SKY_W`, `SKY_LEN`, `SKY_H` the ramp's size ·
  `SKY_PEAK`, `SKY_T` how high and how long the flight is · `SKY_RINGS`, `RING_R` how many
  rings and how big · `RING_PTS`, `RING_PERFECT` points · `SKY_EVERY` seconds between ramps.
- How it plugs in: a sky ramp is an ordinary `ramp` object carrying its own height and launch
  speed (`h`, `vy`, `mega: true`); rings are objects tagged `lab: 'ring'`. It is spawned through
  `labPattern()`, flown with `player.mega` (its own gravity in `jumpG()`).
- **Open questions for the playtest:** is the flight long and high enough to feel like a mega
  jump? Are five rings in 2 seconds too quick at 500+ km/h? Should the ramp be something you
  must take (full width) rather than a choice? Is the empty road underneath boring if you skip?

### HYPERLANE: how it works

Adrian's idea (2026-11-13): the space tunnel shouldn't wait for the end of a loop. Put it
between worlds: through the portal into hyperspace, at high speed, dodging things and grabbing
power-ups, with the speeder rolling and flipping naturally as you move.

- **When:** every world gate (including the one after the Warden) opens onto the lane instead
  of the next world; the gate's window shows the tunnel. You're in it for about **11 seconds**
  (`LANE_T`), then out through an exit that shows the next world, which loads in as usual
  (`enterWorld()`). The first lane of a run comes at the first gate, about 55 seconds in, or
  straight away with the test setup's **Start in a hyperlane**.
- **The road waits.** While you're in the lane, nothing on the road moves and `G.d` doesn't
  change; the lane has its own distance (`LANE.d`). The score, timers (RAPID, 2X, OVERDRIVE,
  AEGIS), hull, shields and guns carry on as normal.
- **Speed:** 1.05x the road's speed (`LANE_SPEEDUP`; 1.25 until v0.12.4, Adrian: too fast),
  never under 60 (about 300 km/h, `LANE_MIN_V`). On the way out the road eases back down to its own speed.
- **Steering:** the same relative drag and the same sensitivity, in two directions, held
  inside a circle (`LANE_LIM`). Arrow keys / WASD on a computer. A thumb already down when you
  enter keeps steering. No jumps in a lane (flick-up would clash with steering up).
- **What's in it** (`LANE_SECTIONS`, picked in `laneNextSection()`): a lane always opens with
  `rings`, has the `orb` third, and otherwise picks from `rocks`, `laser`, `spin`, `iris`,
  `cells`, `rings` (plus `cross` and more rocks from loop 2), never the same twice in a row,
  with 0.75-1.1 s of open tunnel between, and the last ~2 s clear before the exit.
  - **Rocks** (orange edges, like mines: shootable): 3 HP on loop 1, +2 a loop (to loop 5).
    +60 each; 35% drop a cell where they were. Hitting one costs a hit and smashes it. Some
    drift from loop 2.
  - **Lasers** (red, like everywhere): a beam across the tunnel; bullets pass through.
    `spin` beams turn; `cross` is two at right angles, turning together.
  - **Iris walls** (pink, like walls): a wall right across with one hole (radius 1.6, a little
    smaller each loop, never under 1.3; was 1.2 / 0.95 until v0.12.6, too hard to hit). Bullets only get through the hole.
  - **Rings** (yellow, radius 1.3; 1.0 until v0.12.6): six in a snaking line, +150 x how many you've threaded so far; all six
    is +800, 2 cells and a zoom.
  - **Cells** (green): a spiral of 8, each charges OVERDRIVE. MAGNET pulls them in.
  - **Orb:** one power-up per lane, only ones that would do something (shield, guns, repair,
    rapid, 2X), with a rock parked right in front of it (shoot through it or go round).
  - Close calls (passing a rock, laser or iris rim with a little room) count as in Warp Run.
- **Flying style** (the option being compared, `labOpt('lane', 'feel')`):
  - **Barrel rolls** (`roll`, default): the speeder rolls so its top points the way it's
    moving, like a fighter turning: moving up it stays upright, sideways it banks right over,
    diving fast it flips upside down, then rights itself when you stop. The faster the move,
    the further round it rolls (`ROLL_V`). A fast swipe sideways (`SPIN_V`, about 1,400
    points a second) throws in a full barrel roll (`SPIN_T`). Rolls are only for looks: they
    don't change what hits you.
  - **Smooth banks** (`bank`): banks into sideways moves (up to `LANE_BANK`) and tips its nose up
    and down. Never upside down, no barrel rolls.
  - Both: the nose points a little toward where it's going (pitch and yaw), and the gun
    spread turns with the speeder (rolled on its side, the bullets fan out up and down).
- **The look (v0.12.1, after Adrian's first look):** a lit tunnel, dark hazards edged in neon,
  bright pickups. The walls are filled panels in blue-violet (`LANE_PANEL`), shaded like a
  solid surface (lit from above, dark grooves between panels; v0.12.4, after Adrian found them
  see-through), fading to a deep dark blue far off (`LANE_DEEP`) so everything coming at you
  glows against it, with rings of light rushing at you (`LT_PULSE`,
  `LT_PULSE_V`, lightening to `LANE_PULSE`; their seam is in the next world's colour). The walls
  never take the next world's colour, so danger colours always stand out. Rocks are near-black
  with orange edges and get red target brackets on a collision course; lasers sit on a dark
  band; iris walls are glowing pink honeycomb force fields with energy waves, hazard stripes
  round the opening and visible thickness inside it (v0.12.7: Adrian found the dark version
  didn't read as a wall; `drawIris()`, `IRIS_HEX`, `IRIS_DEPTH`). The tunnel forms around you as you drop in
  (`LANE.form`, 0.7 s), streaks stretch with speed, boosts and the exit, and a dark vignette
  frames the screen. Each ring gives a speed burst (`LANE.boost`, +20%). Light-speed walls:
  the walls ripple (`LANE_WARP`, drawing only) and wide, faint bands of light pour down them,
  painted onto the walls in the walls' own colours under the seams (`LANE_STREAKS`,
  `laneWarpStreak()`, `drawLaneWarp()`; Adrian found the first ones too striking, v0.12.2
  softened them and v0.12.3 blended them into the walls). The camera sits above the speeder (`LANE_CAM_UP`) and
  follows more of its up-and-down (`LANE_FOLLOW_Y`) so the speeder stays below the far end.
- **Coming out (v0.12.5):** `exitLane()` drops you onto the road in the air, still rolled
  however you were (`LANE.land`); `updateLaneLanding()` / `laneLandTilt()` ease the roll back to
  level the short way round over `LAND_T` (0.6 s) while the road's own gravity brings you down to
  a normal landing. One guarded line in `drawPlayer` adds the leftover roll.
- **How it plugs in:** `startLane()` is called from the world gate (one guarded line in
  `updateWarpObj`), and while `LANE.on` the game's `update()` and `render()` hand over to
  `updateLane()` / `drawLane()` (one guarded line each). The lane writes its own camera into the
  shared camera values (`laneView()`), so the usual drawing helpers (`sx`/`sy`, `drawMesh`,
  particles, popups) work in the tunnel; the road's horizon is put back by `exitLane()` and
  `resetLane()`. The tunnel's bends are drawing only, like the road's: gameplay is straight.
- Knobs (in the "Experiment: HYPERLANE" block): `LANE_T`, `LANE_R`, `LANE_SPEEDUP`,
  `LANE_MIN_V`, `LANE_CAM_Z`, `LANE_ZOOM` (how big the speeder is on screen), `LANE_CAM_UP`, `LANE_FOLLOW`, `LANE_FOLLOW_Y`, `LANE_WARP`, `LANE_STREAKS`, `LANE_BEND`, `LANE_GAP`, `ROLL_V`,
  `LANE_ROLL_RATE`, `LANE_BANK`, `SPIN_V`, `SPIN_T`, `LROCK_HP`, `LRING_R`, `LRING_PTS`,
  `LRING_PERFECT`, `LIRIS_HOLE`, `LASER_HALF`; what's in a lane: `LANE_SECTIONS`.
- **Known trade-off:** five lanes a loop add about a minute (11 s each), so a Lab loop takes
  ~5 minutes instead of ~4. If it should graduate, the obvious variants are "every other gate" or
  "only after the Warden".
- **Open questions for the playtest:** Is the new look (v0.12.1) right: walls light enough,
  hazards easy to read at speed, zoom right? Barrel rolls or Smooth banks? Is up/down with the same
  thumb natural, or does it fight the left/right? Is 11 s right (16 until v0.12.6)? Too much or too little in a
  lane? Is the barrel-roll swipe too easy or too hard to trigger? Does the lane break the flow
  between worlds that Adrian liked in v0.9, or is it a welcome change of pace?

### MUSIC: how it works

**v0.26.0: the Lab's own songs, made from scratch.** Adrian, 2026-12-02, on v0.25.0's five Redline
variations: too much carried over from Redline, he doesn't like "the bells" (Redline's sonar pings), and
wants songs made from scratch with different sounds and instruments, real variety, Claude's own names and
genres (no category tags on them), as many good options as possible, a music section in the Lab with all
of them, a link to preview them all, and thumbs up/down. Next: once he likes a few, they go into
**Settings** as a music choice for everyone.

- **The engine:** `audio/jukebox.js` (`Jukebox`, the same interface as Redline's player: `set()`,
  `start()`, `fadeOut()`, `prepare(keyOff)`, `keyOf()`, `pickupSemis()`, `sec.lvl`, events). Nothing is
  shared with Redline. It renders every note, chord and drum of a song into buffers once per key, in 3 ms
  slices (`renderBudget()`), and plays the song's patterns bar by bar.
- **A song file** (`audio/songs/<id>.js`, default export): `key` (semitones from C), `minor`, `keys`
  (key offsets per loop), `bpm` [at 160 km/h, at top speed], `curve`, `swing`, `chords` (`id: [root,
  quality]`; qualities in `QUAL`: maj, min, m7, maj7, 7, 9, m9, maj9, add9, sus2, sus4, 5, 6, m6, m11),
  `progs` {A, B}, `hand` (the handoff chord), `inst` (recipes), `drums` (start from `KIT` presets:
  `['kick', { tone: {...} }]`), `tracks`, `fills` {low, top}, `roll` (the drum for rolls), `pump`, `echo`
  {beats, fb, cut}, `open` / `lift` (the build, per level), `phraseCrash`, `breaks`, `gain`.
- **Recipes** (`type`): `synth` (osc list `[type, cents, gain, octave, pulse width]`: saw, square/pulse,
  tri, sine, rawsaw/rawpulse for chip, noise; `filter` {type, f, q, key, env, d}; `amp` {a, d, s}; `vib`;
  `pitch`), `ks` (plucked string: bright, damp, decay, strum), `fm` (ratio, index, isus, idecay, trem),
  `organ` (bars, perc, rot), `vox` (vowel a/o/u/e/i, voices, spread, vib), `perc` (tone, noise with
  bursts or an `lfsr` 8-bit channel, metal, click), `texture` (hiss, crackle, rumble). Shared: `len`,
  `rel`, `drive`, `post` filter, `crush` [bits, hold], `verb` [mix, size, damp], `wide`, `hq` (full
  sample rate), `gain`. Every instrument is level-matched (`norm`), so a track's `vol` sets the mix.
- **Tracks:** `kind` drum / bass / chord / arp / lead; `from` / `to` levels (1-5 = loop 1's worlds, 6 =
  the Warden and the top; `lane: true` also plays in a hyperlane, `lanePat` there); `pat` (a string, or
  per level `{2: '...', 4: '...'}`), `top` (alternatives at level 6, picked per 8-bar phrase, more
  unlocked each loop); `vol`, `pan`, `echo`, `pump` (a kick that ducks the music), `core` (out in a
  breakdown), `rollMute`, `oct` (register). Pattern characters, one per 16th: drums `x` `X` `o` `g`
  (velocities) and `.`; chords `x`/`o` hits, `-` holds; bass `r` root, `o` octave, `5`, `3` (the
  chord's third), `7`, `4`, `6`, `2`, `9`, `l` octave down, `f` fifth down, `b` a tone down, `-` hold;
  arp digits index the chord's notes. A pattern can be several bars long (32 characters = 2 bars).
  Lead `riffs`: `[bar, step, semitones above the key at oct, length in steps]`; `twin` doubles at the top.
- **v0.27.0, chillsynth:** Adrian shared his Spotify playlist "Synthwave Night Drive" (Kurate Music)
  and six favourites from it (HOME "Resonance", c152 "Paradise" and "Drive", MoonlightFM "Waves",
  Foudroie "Photons 88", hushy "sun goes down"); none can be used in the game (commercial releases),
  so Claude wrote three in that style: **Night Bloom** (warm wobbly pulsing saw chords, echoing pluck
  arp, gated snare; F minor, 100-114 BPM), **Coastline** (wide supersaw pad, bright arp, 16th bass,
  gated snare and toms; B minor, 92-110), **Fogline** (lo-fi synthwave: tape hiss, crushed soft kit,
  wobbly keys, the borrowed minor iv; D major, 84-100). New engine option: `gate` (seconds) on any
  sound cuts it and its reverb there, for the 80s gated snare.
- **The songs:** Night Bloom, Coastline, Fogline (chillsynth), Slipstream (drum & bass), Mirrorball (disco funk), Paper Lanterns (lo-fi hip hop),
  Furnace (acid techno), Canopy (afro house), Insert Coin (8-bit), Live Wire (guitar big beat), Low Tide
  (dub techno). Details at the top of each file. Genres are for us; the game and the songs page show
  only names and a one-line description.
- **In the game:** `RL_SONGS` and `rlLoad(kind)` in index.html: the jukebox engine and a song's file
  load only when that song is the soundtrack (Redline's engine only for Redline). sw.js keeps them once
  fetched. Keep `RL_SONGS`, the Soundtrack choices, `SONGS` in `songs/index.html` and `SONG_NAMES` /
  `LAB_EXP` in `stats/index.html` in step when adding one.
- **The Lab's music section:** the MUSIC card shows every soundtrack as a button grid (`grid: true` on
  the option) and links to the songs page (`link` on the experiment).
- **Songs page:** https://speeder-game.com/songs/ (`songs/index.html`, `noindex`, "Back to the Lab"
  link): each song live, a ride in ~3 minutes with stage chips, thumbs up/down sent on Submit
  (`music/vote/<song>/up|down`, `music/submit`; stats page → Sound votes → Songs).
- **Checking a song without ears:** `STYLE=<id> node sound-picker/tools/redline/preview.mjs "$PWD"
  out.wav` (loudness per world, NaN check). Mix balance: render with one track at a time and compare
  (each part's level against the full mix; a lead should sit ~6-9 dB under the whole).
- **Before Settings:** battery and frame rate on a real phone (playback costs about what Redline does;
  rendering runs in slices), what the default is, and whether sound stays off by default.
- **Performance (v0.26.1), measured with Chrome's CPU slowed 4x:** the songs never stall a frame more
  than Warp Run with no music does (~85-95 ms worst); they start 6-11 s into a run (they make world 1's
  sounds first: `firstUse()`, units sorted by the level they're first heard). The same test found
  **Redline froze the game ~1.3 s at a run's start and ~1 s in world 3** (all its sounds set up at once;
  each pad's reverb ~100 ms on the main thread), likely what Adrian felt in v0.23.0; `renderBank()` now
  does one at a time (worst ~120-165 ms). To remove even that: render all pads in one
  OfflineAudioContext with one convolver.
- **Test:** `node tests/songs.mjs "$PWD"`, `tests/redline.mjs` (the grid, the link, a Lab run on Furnace).

**v0.25.0 (replaced in v0.26.0):** five Redline variations (Starfall, Afterburner, Drift, Neon Highway,
Afterglow) made as `style` settings of `audio/redline.js` (still supported there, unused). Adrian found
them too close to Redline.

**v0.23.2: back in the Lab only.** Redline was Warp Run's music in v0.23.0-0.23.1; Adrian found it
drained his battery and put performance first, so Warp Run plays the old track again and Redline is
the Lab's MUSIC default once more (MUSIC off = the old track). The same release made Redline ~56%
cheaper (no live reverb: it's rendered into the sounds; lead notes rendered per key; hats and
shaker pre-mixed; a 100 ms scheduler) and stopped all audio while sound is muted (it used to play
through a volume of zero). Before it graduates again: measure it on a real phone (battery and frame
rate, music on vs off).

**v0.22.0: Redline (the default).** Adrian, 2026-11-27: the Studio "didn't really work for me, too
hard to control on a phone, hard to see the whole song and change certain things". He asked Claude
for a slow-building, big electronic synth sound that starts low, with a beat that builds slowly and
speeds up with the levels; past top speed it shouldn't get faster but can bring in different riffs
or effects. And the game's sounds tuned to work with it.

- **The engine:** `audio/redline.js`, an ES module loaded only when Redline is the soundtrack. The
  game calls `set()` every frame with `rlState()`: loop, world, boss, lane, `frac` (how far through
  the world), `speed` (the road's target speed, `baseSpeed(G.d)`) and `gateEta` (seconds to the next
  world gate, to the boss in world 5, or to a hyperlane's exit; none while paused or after the
  Warden). It keeps its own beat and decides everything on bar lines: a bar is scheduled about 0.3 s
  before it starts (a 50 ms timer).
- **Levels** (`levelFor()`): loop 1 = world + 1 (1-5), the Warden = 6, loop 2 = 4, 5, 6, 6, 6,
  loop 3 on = 6. A hyperlane = 0. What each adds: 1 pad, drone, heartbeat kick, shaker · 2 kick,
  pulsing bass, hats · 3 claps, rolling bass, open hats · 4 arpeggio · 5 the hook · 6 everything, lead
  doubled. A new level starts a new section on the next bar line, with a crash and a boom (a swish
  going into a lane). `OPEN` = each layer's filter at the start and end of a world (the slow build),
  `LIFT` = output level per level, `PUMP` = how hard the kick ducks the pad and bass.
- **Tempo** (`bpmFor()`): `BPM_MIN` 96 at 160 km/h to `BPM_MAX` 128 at 655 km/h (curve power 0.85:
  ~117 at loop 1's 450 km/h), at most 1 BPM a bar. Slowing down (a hit) muffles it, as before, but
  doesn't change the tempo.
- **Gates:** the bar the gate falls in (eta between 0.2 and 1.15 bars) plays a riser and, from
  level 2, a snare roll.
- **Loops** (`LOOP_KEYS`): D, E, F#, then round again. When the loop number goes up (the Warden is
  down: `rlState()` reports the next loop during `WP.phase === 'reward'`), two bars hold the old V
  chord with a riser and a snare roll, then the next key starts with a crash. The next key's
  sounds are rendered from world 3 on (`prepare()`); if they're late it keeps the old key.
- **Variety at level 6** (`phrase()`, `POOL`): every 8 bars a riff (A hook, B answer, D soaring, C
  staccato, S chord stabs), sometimes progression B (IV V I V instead of I V vi IV, from loop 3), an
  arpeggio pattern, a fill for bar 8 (roll, rev, tom, zap, stutter, drop) and an effect in bar 4
  (zap, ping, swish, arpUp), and from loop 3 the odd 4-bar breakdown (never during the Warden). The
  pool grows each loop. Its own seeded random numbers: it never touches `Math.random`.
- **Sounds:** drums and effects (`KIT`) are rendered once per run into buffers; pads, stabs, bass,
  arpeggio and lead notes (`leadPitches()`, `drawLead()`) once per key (`prepare()`, small
  OfflineAudioContexts). Since v0.23.2 there is no live reverb: it's rendered into the pads, stabs,
  claps, toms and effects (`withVerb()`, `impulseFor()`). One dotted-eighth echo synced to the tempo,
  a compressor, then `out` (level 0.4: level 5 sits at about -15.5 dBFS
  RMS like the Sunset Drive files) into the Lab's music filter and bus (`LM.filter`, `LM.bus`).
- **In the game:** the RL block in index.html (`RL`, `lmSong()`, `rlState()`, `rlManage()`,
  `rlReset()`), and three guarded lines in `lmTick()`. Same muffles as Sunset Drive (slowed down,
  world gate, tunnels, paused); a crash calls `fadeOut()` (a fade, a filter sweep and a falling tone).
- **Effects with it:** the soft bus follows Redline's level (`SFX_FOLLOW`), the engine hum is lower
  (`ENGINE_VOL_LAB`); see the sound section of index.html.
- **Preview:** `node sound-picker/tools/redline/preview.mjs "$PWD" out.wav` renders a whole run
  squeezed into about 4 minutes and prints each part's tempo and loudness. `PLAN='[[bars, {loop,
  world, boss, lane, speed: [from, to]}, "label"], ...]'` renders your own plan.
- **Test:** `node tests/redline.mjs "$PWD"`.
- **Open questions for the playtest:** does world 1 start low enough without being boring (about
  55 s of pad, drone and heartbeat)? Is the hook catchy, and does the Warden feel like a peak? Is
  128 BPM the right top? Do the riff changes at the top keep it fresh over a 30-minute run? Does it
  stay smooth on a phone (frame rate with music on vs off)? Are the effects now quiet enough, or too
  quiet (shots especially)?

**v0.20.0: Studio songs (hidden since v0.20.1).** Adrian played Sunset Drive in a run and found it too chill
and out of place: he liked the build-up but wanted more beat and fewer moody turns, and asked for a
beat composer with knobs, melodies to make or pick, and guardrails to stay in key and on rhythm.
That's the **Speeder Studio**, https://speeder-game.com/studio/ (`studio/`).

- **Hidden for now (v0.20.1):** Adrian doesn't want it seen in the Lab yet, so nothing in the game
  links to it. It's reached by its address only (and `noindex` keeps it out of search engines).
  **Which songs play is per device:** opening the Studio sets `speeder.studio.use` to on; its "In
  the Lab" card has a switch for it. Since v0.22.0 a device with it on also gets a third Soundtrack
  choice, **My Studio songs** (`only: () => stWanted()` on the choice; no other phone sees it), and
  plays Studio songs live when that's picked (`lmSong()`, read at the start of each run in
  `lmBegin()`). Until v0.22.0 such a device always played Studio songs; everyone else Sunset Drive. To show it to everyone later: put back a link
  (`link` in its `LAB_EXPERIMENTS` entry is still supported) and decide the default.
- **The engine** (`studio/engine.js`, an ES module the game imports only when needed): a WebAudio
  synth (kick, snare, clap, hats, shaker, crash, bass, pads, a "sparkle" arpeggio, a lead) and a
  16-step sequencer with a look-ahead scheduler. Its own beat clock; `setWorld(w)` takes effect on
  the next bar line; `handoff(song)` plays two bars (chord held, riser, snare roll) and starts the
  next song on its first beat with a crash; `fadeOut()` on a crash. World 5 + the Warden adds a
  crash every 8 bars. Output level 0.36: World 5 sits at about -15.5 dBFS RMS like the recordings.
- **Guardrails:** every melody note is a step of the song's scale (`melodyRows`, "Safe notes" =
  the five-note pentatonic), every hit is on the 16-step grid, chords are only those the mood
  allows (Bright = major chords only: I, IV, V; Mixed = major key with ii, iii, vi; Moody = minor
  key), and `cleanSong()` repairs anything out of range (tempo 80-140, chords outside the mood).
- **Songs** live in the browser (`speeder.studio.songs`, `speeder.studio.cur`); the Lab plays the
  five chosen on the Studio's "In the Lab" card (`speeder.studio.lab`, song ids for loops 1-5),
  or, if none chosen, the player's own songs and then the built-in ones (`PRESETS`: Sunset Drive
  (punchy), Neon Pulse, Night Cruise, Sky Rush, Final Lap; punchy: a kick from World 1). Song
  codes (`SPDR1:` + base64 JSON) move a song between devices. Because songs are kept per browser,
  an installed iPhone app only sees songs made from inside it (Lab → Open the Studio).
- **In a run** (`stManage()`): the song is the loop's (`lmWant()`), the layers are the world's
  (W1-W5 from `WP.theme`, the Warden = W5, a hyperlane = the Lane column), the pickups are retuned
  to the song's key, the same muffles as below apply, and the old track is muted.
- **The Studio page:** Play, world chips and "Play the build" (4 bars a world, then the handoff),
  Song (library, new from a built-in, duplicate, delete), Feel (tempo, key, mood, swing), Beat (a
  6 x 16 grid: tap = hit, again = loud, again = off; presets; punch, level, fills), Chords (4
  bars, only fitting chords offered; presets per mood; rich 7ths; pad sound, brightness), Bass
  (rhythm, tone), Melody (8 bars x 16 steps, one note a step, it lasts until the next; Surprise
  me, Sunset theme, safe notes, sound, level), Sparkle (pattern, speed, sound, reverb), Build (9
  layers x W1-W5 + Lane), In the Lab (playlist, song codes). `window.STUDIO` is there for tests.
- **Test:** `node tests/studio.mjs "$PWD"` (engine timing, guardrails, loudness, the page, a Lab
  run on Studio songs). `tests/music.mjs` tests the Sunset Drive option.
- **Not known yet:** how it sounds and performs on a real phone during a run (the synth runs
  alongside the game; nodes are made per note). If a phone struggles, lower the arpeggio to 8ths
  or turn layers off in the busiest worlds.

**v0.18.0: Sunset Drive recordings** (the `sunset` option):

Adrian's brief (2026-11-25/26): more chill (his reference: his Spotify playlist "e-Jamz"), slowly
getting more intense; a different song each loop so a 30-minute run doesn't repeat; five parts per
song mapped to the five worlds; after the Warden, a new song that's "similar but different and a
hair faster"; five songs before anything repeats; and it must stay in sync and change smoothly. Of
three sketches he loved the chillwave one, Sunset Drive, so all five songs are variations of it.

- **The songs** (`LM_SONGS`): Sunset Drive (D, 96 BPM), II (E, 100, adds marimba), III (F#, 104,
  electric piano), IV (G, 108, strings), V (A, 112, all of them). Loop 6 starts again at song 1.
  Each song ends on the chord the next one starts on, so the handoffs pivot smoothly.
- **The parts:** World 1 pads, bells, a soft bass note, shaker · 2 swung hats, bassline, plucks and
  the song's colour · 3 the lazy half-time beat · 4 the melody · 5 and the Warden: everything, the
  beat doubled, the melody with a higher twin. Every part is a seamless 8-bar loop (`LM_BARS`) on the
  same grid, so it can be swapped on any bar line.
- **Staying in sync:** the music keeps its own clock (`LM.t0`, `LM.bar`); the game only says which
  song and part it wants (`lmWant()`). A change waits for the next bar line (2.1-2.5 s at most) and
  crossfades over `LM_FADE` (0.09 s) centred on it; the new part starts at the same place in the
  8-bar loop, so chords and beat carry straight on. Slowing down just loops a part for longer.
- **After the Warden** (`WP.phase === 'reward'`): at the next bar line the song's two-bar handoff
  plays (drums out, riser, snare roll), and the next song starts on its first beat with a crash.
- **Hyperlane:** part 1 (no drums) while you're in a lane, then the next world's part at its gate.
- **Feel:** muffled while you're below 92% of the speed you should be doing (after a hit), the same
  dip as the old music at a world gate and in tunnels, muffled and quieter while paused, and a tape
  stop when you crash. The old track is silent during a Lab run with MUSIC on, and comes back on
  the game-over screen.
- **Pickups in key:** the Heavy set's power-up and shield sounds are chords in C, so while MUSIC
  plays they're retuned to the song's key (`AU.key`).
- **Files:** `audio/lab-music/<song>-w1..w5.mp3` and `<song>-gate.mp3` (8 MB in all), made with
  `sound-picker/tools/music5/` (see its README). They load a song at a time: the current one when
  the run starts, the next once you reach the third world of a loop. Each loop file has 0.25 s
  (`LM_ROLL`) of its own end before the loop and its start after it, so it loops cleanly whether or
  not a phone trims the MP3's built-in silence.
- **Analytics:** `lab/music/song-<n>` (or `song-6plus`) = how far through the songs a run got;
  `lab/music/none` = it never started (sound or music off, or still loading).
- Knobs: `LM_SONGS`, `LM_BARS`, `LM_ROLL`, `LM_VOL` (music level, matched to the old `MUSIC_VOL`),
  `LM_FADE`, `LM_AHEAD`. A new song or part means re-rendering with the tools and matching
  `LM_SONGS` (tempo and key).
- **Open questions for the playtest:** does each world's step up feel right (is World 1 too sparse
  at 160 km/h)? Is the handoff after the Warden exciting? Are the songs different enough from each
  other, or too different? Too quiet or loud against the Heavy effects? Should a lane have its own
  part rather than part 1? If it graduates: Warp Run, and maybe Classic (one song, parts by distance).

## Test setup (not an experiment)

A card at the bottom of the Lab panel, for testing at high speed without playing for 20
minutes first. It has no vote. Saved on the device (`speeder.lab.setup`).

- **Start on: Loop 1-6.** Loop 1 is a normal start. Any other loop places the run as far
  along the track as a real run would be by then (speed and difficulty both follow distance),
  sets the loop and its score multiplier, and starts you at 70% of that loop's speed, reaching
  full speed within a couple of seconds. Roughly: loop 2 = 455 km/h, loop 3 = 505, loop 4 =
  555, loop 5 = 605, loop 6 = 655 (top speed). The distance shown at the end counts only what
  you flew (`LAB.d0` is where the run began).
- **Fully loaded.** Start with guns at level 8 and 2 shields. It does not add prototypes.
- **Start in a hyperlane** (shown while HYPERLANE is on). The run begins inside a lane and
  comes out into the world it started in.
- Code: `labStartOnLoop()` and `startLabRun()`.

---

## Ideas waiting for the Lab

Each should arrive as its own experiment. (Mega ramps and air rings from the first list became
SKY RAMPS in v0.11.)

1. **New roads.** Raised or split roads, a road in the sky you land on.
2. **Forks in the road.** A safe path and a risky one with more power cells. Fits the
   "choose by steering" design.

(The space tunnel became HYPERLANE in v0.12: it turned out it could be a layer on Warp Run
after all, by pausing the road while the lane runs.)

---

## How to add an experiment

All of it lives in `index.html`, in the block headed `THE LAB (v0.10)`.

1. **Register it.** Add an entry to `LAB_EXPERIMENTS`:

   ```js
   {
     id: 'megaramp',            // short, lowercase, never reused: it names saved switches, votes and analytics
     name: 'MEGA RAMPS',        // shown in the Lab panel, the game-over screen and the vote
     since: '0.11.0',
     on: false,                 // is it switched on for someone opening the Lab for the first time?
     blurb: 'One or two plain sentences on what it does.',
     opts: [                    // optional: ways of doing it that should be compared
       { id: 'size', name: 'Ramp size', def: 'big', choices: [
         { id: 'big', name: 'Big', hint: 'One line on what this choice does.' },
         { id: 'huge', name: 'Huge', hint: '...' },
       ] },
     ],
   }
   ```

   That alone gives it a switch and option buttons in the Lab panel, saved settings, a vote
   row on the game-over screen and analytics names.

2. **Give it its own block** under the others: `// ---- Experiment: MEGA RAMPS ----`, with its
   constants, state and functions together.

3. **Hook it into the game only through `labOn('megaramp')`** (and `labOpt('megaramp', 'size')`
   for an option). Shared hook points that already exist:

   | Hook | When it runs |
   |------|--------------|
   | `resetLab()` | every run reset: put the experiment's reset here |
   | `startLabRun()` | a Lab run starts (after Warp Run is set up) |
   | `updateLab(dt)` | every frame of a Lab run |
   | `labCloseCall()` | a close call just happened |
   | `labPattern(at)` | the game is about to pick its next hazard pattern: spawn your own at `at` and return the length of road it needs, or -1 to pass |
   | `labObj(o, rel, playing)` / `drawLabObj(o, z)` | update and draw objects tagged `lab: '<name>'` (they skip the game's own collisions, bullets and close calls) |
   | `labChips(x, y)` | draw on the HUD's timers row; return the width used |
   | `drawLabHints()` | draw helper text (keep it below the speeder) |
   | `labPointerDown / Move / Up(e)`, `labKey()` | touches and keys during a Lab run |
   | `labRunEnded(km)` | the run ended: send the experiment's analytics |
   | `labStatsLine()` | add a line to the game-over stats |

   If the experiment has to change a line in the main game (a collision rule, a spawn), keep
   it to one guarded line, written so it does nothing when the Lab is off.

4. **Add it to the How to play page** (the "The Lab" section) and to the table above.

5. **Bump the version** (`VERSION` in `index.html`, `CACHE` in `sw.js`), add a CHANGELOG entry,
   update `PROJECT_CONTEXT.md`.

### A bigger experiment (its own kind of run)

(HYPERLANE shows a middle way: a stretch that takes over the game for a while inside a normal
Lab run. While `LANE.on`, `update()` and `render()` hand over to the lane's own functions, and
the road simply waits. Copy that if your idea is "a different kind of play for a while".)

Today every Lab run is Warp Run plus layers. Something that replaces the whole run (a
different game, not a stretch of one) should start its own run instead: in `startLabRun()`, check
for it first and call its own setup rather than `startWarpRun()`. Give its entry a flag such
as `solo: true` and have the Lab panel switch the other experiments off while it is on. Not
built yet; build it when the first such experiment arrives.

### Graduating or retiring

- **Graduate:** move the experiment's code out from behind `labOn()` into Warp Run (behind
  `WP.on`), delete its entry from `LAB_EXPERIMENTS`, raise `W_BOARD_MIN_V` if it changes what
  a fair score is, and update How to play.
- **Retire:** delete its entry and its block. Saved switches and votes for an id that no
  longer exists are ignored.
- Either way, move its row in the table above to a "Past experiments" table with the outcome.

---

## Before you publish

From the repo folder (needs Node and Chrome with Playwright, as in Claude's workspace):

```
bash tests/same-as-before.sh     # Classic and Warp Run play exactly as in the last published version
node tests/lab.mjs "$PWD"        # the Lab: screens, jump rules, gestures, no leaderboard writes
node tests/lane.mjs "$PWD"       # HYPERLANE: steering, rolls, hits, pick-ups, in and out of a lane
node tests/soak.mjs "$PWD"       # a bot plays three long Lab runs (lanes included); any script error fails
node tests/music.mjs "$PWD"      # MUSIC (Sunset Drive), in real time with audio: parts on bar lines, the handoff, tape stop
node tests/studio.mjs "$PWD"     # MUSIC (Studio songs) and the Studio page, in real time with audio
node tests/redline.mjs "$PWD"    # MUSIC (Redline): rules, tempo cap, variety, cost, and a real Lab run
node tests/songs.mjs "$PWD"      # MUSIC (the Lab's own songs on audio/jukebox.js) and the songs/ preview page
```

`same-as-before.sh` plays a fixed, seeded run of each main mode in the last committed
`index.html` and in the working copy and compares the game state every 5 seconds. If a change
was *meant* to alter Classic or Warp Run, expect it to differ and say so in the CHANGELOG.

These tests cannot judge feel. A new experiment is "untested by a human" until Adrian has
played it on a phone.
