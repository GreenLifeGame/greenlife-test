/* GLG LOUNGE: the pack page soundtrack (upbeat techno, 5 tracks) + the pack-buy suspense cue.
   Same engine style as Simple Farmer's music, but these tracks are the Lounge's own: no GLG game reuses another's tracks. */
const N = (s) => { const m = /^([A-G])(#|b)?(\d)$/.exec(s); const k = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }[m[1]] + (m[2] === "#" ? 1 : m[2] === "b" ? -1 : 0); return +(440 * 2 ** ((k + (Number(m[3]) + 1) * 12 - 69) / 12)).toFixed(2); };
const C = (root, ...notes) => ({ root: N(root), notes: notes.map(N) });
const ALL16 = [...Array(16).keys()];
const OFF4 = [2, 6, 10, 14];
const FOUR = [0, 4, 8, 12];

const EIGHT = [0, 2, 4, 6, 8, 10, 12, 14];

// Five sound sets, each a different style. The pack show's musical hits (clue, rarity, prize) are played by the engine's sting()
// in the current track's key with that track's "sting" sound, so the game sounds belong to the music.
export const SONGS = [
  { name: "Techno", bpm: 128,
    chords: [C("D1", "D3", "F3", "A3"), C("Bb1", "D3", "F3", "Bb3"), C("F1", "C3", "F3", "A3"), C("C2", "C3", "E3", "G3")],
    drums: { kick: FOUR, kickTone: "punch", hats: ALL16, hatOpen: OFF4, snare: [4, 12], snareType: "clap" },
    bass: { wave: "sawtooth", steps: [2, 3, 6, 7, 10, 11, 14, 15], up: [7, 15], wobble: true, cutoffStart: 1100, q: 7, len: 0.95, gain: 0.28 },
    chord: { wave: "sawtooth", steps: [2, 6, 10, 14], cutoff: 2400, gain: 0.09, len: 1.6, detune: [-9, 9] },
    lead: { wave: "square", pattern: [0, 2, 1, 3, 2, 3, 1, 0], octave: 2, every: 1 },
    sting: { wave: "sawtooth", detune: [-10, 10], cutoff: 2600, runWave: "square" } },
  { name: "Trap", bpm: 140, pump: false,
    chords: [C("C1", "C4", "Eb4", "G4"), C("Ab0", "C4", "Eb4", "Ab4"), C("F1", "C4", "F4", "Ab4"), C("G1", "B3", "D4", "G4")],
    drums: { kick: [0, 6, 10], kickTone: "deep", hats: ALL16, hatOpen: [14], snare: [8], snareType: "clap", perc: { type: "metal", steps: [3, 11, 13] } },
    bass: { wave: "sine", steps: [0, 6, 10], up: [10], cutoff: 400, q: 1, len: 5, gain: 0.55 },
    chord: { wave: "triangle", steps: [0], cutoff: 1500, gain: 0.1, len: 14, echo: true },
    lead: { wave: "square", pattern: [0, 2, 3, 2, 1, 2, 3, 0], octave: 2, every: 2, gain: 0.03, len: 0.5 },
    sting: { wave: "square", detune: [-6, 6], cutoff: 1700, sub: true, tick: "metal", runWave: "triangle", fast: true } },
  { name: "Synthwave", bpm: 108,
    chords: [C("A1", "A3", "C4", "E4"), C("F1", "A3", "C4", "F4"), C("C2", "G3", "C4", "E4"), C("G1", "G3", "B3", "D4")],
    drums: { kick: FOUR, hats: EIGHT, hatOpen: [], snare: [4, 12], snareType: "gated", toms: [[13, 140], [14, 110], [15, 85]], tomsEvery: 4 },
    bass: { wave: "sawtooth", steps: EIGHT, cutoff: 520, q: 4, len: 1.6, gain: 0.24 },
    chord: { wave: "sawtooth", steps: [0, 8], cutoff: 1800, q: 2, gain: 0.07, len: 7, detune: [-14, 0, 14], echo: true },
    lead: { wave: "sawtooth", pattern: [3, 2, 1, 2, 0, 1, 2, 3], octave: 2, every: 2, gain: 0.045, len: 1.4 },
    sting: { wave: "sawtooth", detune: [-14, 0, 14], cutoff: 2000, echo: true, toms: true, runWave: "sawtooth" } },
  { name: "Epic", bpm: 92, pump: false,
    chords: [C("D1", "D3", "F3", "A3"), C("Bb0", "D3", "F3", "Bb3"), C("G1", "D3", "G3", "Bb3"), C("A1", "E3", "A3", "C#4")],
    drums: { kick: [0, 10], kickTone: "deep", hats: [], hatOpen: [], snare: [8], snareType: "gated", perc: { type: "anvil", steps: [4, 12] }, toms: [[12, 95], [14, 72]], tomsEvery: 2 },
    bass: { wave: "triangle", steps: [0, 8], cutoff: 320, q: 1, len: 7.5, gain: 0.42 },
    chord: { wave: "sawtooth", steps: [0], cutoff: 950, q: 1, gain: 0.08, len: 15, detune: [-8, 8] },
    lead: { wave: "triangle", pattern: [0, 2, 1, 3, 2, 0, 3, 1], octave: 2, every: 4, gain: 0.06, len: 3 },
    sting: { wave: "sawtooth", detune: [-9, 0, 9], cutoff: 1300, slow: true, toms: true, tick: "anvil", runWave: "triangle" } },
  { name: "Arcade", bpm: 150, pump: false,
    chords: [C("C2", "C4", "E4", "G4"), C("A1", "A3", "C4", "E4"), C("F1", "F3", "A3", "C4"), C("G1", "G3", "B3", "D4")],
    drums: { kick: FOUR, kickTone: "soft", hats: EIGHT, hatOpen: [], snare: [4, 12], snareType: "rim" },
    bass: { wave: "square", steps: EIGHT, up: [2, 6, 10, 14], cutoff: 2000, q: 1, len: 0.8, gain: 0.12 },
    chord: { wave: "square", steps: FOUR, cutoff: 4200, gain: 0.035, len: 0.9 },
    lead: { wave: "square", pattern: [0, 1, 2, 3, 2, 1, 3, 0], octave: 4, every: 1, gain: 0.035, len: 0.7 },
    sting: { wave: "square", detune: [0], cutoff: 6000, tick: "wood", runWave: "square", fast: true } },
];
// pack-buy suspense: a metal tick, a heartbeat and an arpeggio climbing in D minor
export const SUSPENSE = { root: N("D2"), bpmFrom: 104, bpmTo: 172, riseSec: 10, tick: "metal", heartbeat: true,
  arp: ["D4", "F4", "A4", "D5", "E4", "A4", "C5", "E5"].map(N), arpWave: "square", droneWave: "sawtooth", siren: true, volume: 0.45 };
