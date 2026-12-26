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
// Three versions of Synthwave (Cody, Dec 25, after comparing five styles). The pack show's musical hits are played by the engine's
// sting() in the current track's key, on the beat, with that track's own sounds.
export const SONGS = [
  { name: "Night Drive", bpm: 108,
    chords: [C("A1", "A3", "C4", "E4"), C("F1", "A3", "C4", "F4"), C("C2", "G3", "C4", "E4"), C("G1", "G3", "B3", "D4")],
    drums: { kick: FOUR, hats: EIGHT, hatOpen: [], snare: [4, 12], snareType: "gated", toms: [[13, 140], [14, 110], [15, 85]], tomsEvery: 4 },
    bass: { wave: "sawtooth", steps: EIGHT, cutoff: 520, q: 4, len: 1.6, gain: 0.24 },
    chord: { wave: "sawtooth", steps: [0, 8], cutoff: 1800, q: 2, gain: 0.07, len: 7, detune: [-14, 0, 14], echo: true },
    lead: { wave: "sawtooth", pattern: [3, 2, 1, 2, 0, 1, 2, 3], octave: 2, every: 2, gain: 0.045, len: 1.4 },
    sting: { wave: "sawtooth", detune: [-14, 0, 14], cutoff: 2000, echo: true, toms: true } },
  { name: "Neon Sunset", bpm: 96,
    chords: [C("F1", "A3", "C4", "E4"), C("G1", "B3", "D4", "G4"), C("E1", "G3", "B3", "E4"), C("A1", "A3", "C4", "E4")],
    drums: { kick: [0, 7, 8], kickTone: "soft", hats: EIGHT, hatOpen: [14], snare: [4, 12], snareType: "gated", perc: { type: "shaker", steps: [2, 6, 10, 14] } },
    bass: { wave: "triangle", steps: [0, 3, 8, 11], cutoff: 480, q: 1, len: 3.2, gain: 0.4 },
    chord: { wave: "sawtooth", steps: [0], cutoff: 1500, q: 1, gain: 0.075, len: 15, detune: [-16, 0, 16], echo: true },
    lead: { wave: "triangle", pattern: [0, 1, 2, 3, 2, 3, 1, 2], octave: 4, every: 2, gain: 0.05, len: 1.6 },
    sting: { wave: "sawtooth", detune: [-16, 0, 16], cutoff: 1600, echo: true, slow: true } },
  { name: "Chrome Chase", bpm: 122,
    chords: [C("D1", "D3", "F3", "A3"), C("Bb0", "D3", "F3", "Bb3"), C("C1", "E3", "G3", "C4"), C("A0", "E3", "A3", "C4")],
    drums: { kick: FOUR, kickTone: "punch", hats: ALL16, hatOpen: OFF4, snare: [4, 12], snareType: "gated", toms: [[12, 150], [13, 125], [14, 100], [15, 80]], tomsEvery: 4 },
    bass: { wave: "sawtooth", steps: ALL16, up: [2, 6, 10, 14], cutoff: 700, cutoffStart: 1800, q: 6, len: 0.85, gain: 0.2 },
    chord: { wave: "sawtooth", steps: [0, 6, 12], cutoff: 2400, q: 3, gain: 0.07, len: 2.5, detune: [-12, 0, 12], echo: true },
    lead: { wave: "sawtooth", pattern: [0, 2, 3, 2, 1, 3, 2, 0], octave: 4, every: 1, gain: 0.03, len: 0.9 },
    sting: { wave: "sawtooth", detune: [-12, 0, 12], cutoff: 2600, echo: true, toms: true } },
];

// pack-buy suspense: a metal tick, a heartbeat and an arpeggio climbing in D minor
export const SUSPENSE = { root: N("D2"), bpmFrom: 104, bpmTo: 172, riseSec: 10, tick: "metal", heartbeat: true,
  arp: ["D4", "F4", "A4", "D5", "E4", "A4", "C5", "E5"].map(N), arpWave: "square", droneWave: "sawtooth", siren: true, volume: 0.45 };
