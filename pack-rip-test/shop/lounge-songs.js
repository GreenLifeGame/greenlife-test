/* GLG LOUNGE: the pack page soundtrack (upbeat techno, 5 tracks) + the pack-buy suspense cue.
   Same engine style as Simple Farmer's music, but these tracks are the Lounge's own: no GLG game reuses another's tracks. */
const N = (s) => { const m = /^([A-G])(#|b)?(\d)$/.exec(s); const k = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }[m[1]] + (m[2] === "#" ? 1 : m[2] === "b" ? -1 : 0); return +(440 * 2 ** ((k + (Number(m[3]) + 1) * 12 - 69) / 12)).toFixed(2); };
const C = (root, ...notes) => ({ root: N(root), notes: notes.map(N) });
const ALL16 = [...Array(16).keys()];
const OFF4 = [2, 6, 10, 14];
const FOUR = [0, 4, 8, 12];

const EIGHT = [0, 2, 4, 6, 8, 10, 12, 14];

export const SONGS = [
  { name: "Foil Fever", bpm: 128,
    chords: [C("D1", "D3", "F3", "A3"), C("Bb1", "D3", "F3", "Bb3"), C("F1", "C3", "F3", "A3"), C("C2", "C3", "E3", "G3")],
    drums: { kick: FOUR, kickTone: "punch", hats: ALL16, hatOpen: OFF4, snare: [4, 12], snareType: "clap" },
    bass: { wave: "sawtooth", steps: [2, 3, 6, 7, 10, 11, 14, 15], up: [7, 15], wobble: true, cutoffStart: 1100, q: 7, len: 0.95, gain: 0.28 },
    chord: { wave: "sawtooth", steps: [2, 6, 10, 14], cutoff: 2400, gain: 0.09, len: 1.6, detune: [-9, 9] },
    lead: { wave: "square", pattern: [0, 2, 1, 3, 2, 3, 1, 0], octave: 2, every: 1 } },
  { name: "Slab City", bpm: 126,
    chords: [C("G1", "G3", "Bb3", "D4"), C("Eb1", "G3", "Bb3", "Eb4"), C("Bb1", "F3", "Bb3", "D4"), C("F1", "F3", "A3", "C4")],
    drums: { kick: FOUR, hats: EIGHT, hatOpen: OFF4, snare: [4, 12], snareType: "snare", perc: { type: "shaker", steps: [1, 3, 5, 7, 9, 11, 13, 15] } },
    bass: { wave: "sawtooth", steps: [0, 3, 6, 8, 11, 14], up: [3, 11], cutoff: 650, cutoffStart: 2400, q: 12, len: 1.5, gain: 0.23 },
    chord: { wave: "sawtooth", steps: [0, 6, 12], cutoff: 2600, cutoffStart: 900, q: 4, gain: 0.08, len: 2.4, detune: [-12, 0, 12] },
    lead: { wave: "sawtooth", pattern: [0, 3, 2, 3, 1, 3, 2, 0], octave: 2, every: 2, gain: 0.04 } },
  { name: "Aurora Pull", bpm: 132,
    chords: [C("C#1", "C#3", "E3", "G#3"), C("A1", "C#3", "E3", "A3"), C("E1", "B2", "E3", "G#3"), C("B1", "B2", "D#3", "F#3")],
    drums: { kick: FOUR, kickTone: "punch", hats: ALL16, hatOpen: OFF4, snare: [4, 12], snareType: "clap" },
    bass: { wave: "sawtooth", steps: OFF4, cutoff: 480, q: 3, len: 1.9, gain: 0.22, detune: [-16, 0, 16] },
    chord: { wave: "sawtooth", steps: [0, 3, 6], cutoff: 2200, gain: 0.07, len: 1.8, detune: [-10, 10], echo: true },
    lead: { wave: "square", pattern: [3, 2, 1, 2, 3, 0, 1, 2], octave: 4, every: 1, gain: 0.03 } },
  { name: "Lucky Streak", bpm: 124, swing: 0.14,
    chords: [C("F1", "A3", "C4", "E4"), C("D1", "A3", "C4", "F4"), C("G1", "B3", "D4", "F4"), C("C2", "G3", "C4", "E4")],
    drums: { kick: FOUR, hats: ALL16, hatOpen: OFF4, snare: [4, 12], snareType: "clap", perc: { type: "cowbell", steps: [3, 10] } },
    bass: { wave: "triangle", steps: [0, 3, 6, 10, 13], up: [13], cutoff: 520, q: 1, len: 2.2, gain: 0.42 },
    chord: { wave: "triangle", steps: [2, 5, 8, 11, 14], cutoff: 3000, gain: 0.11, len: 1.3 },
    lead: { wave: "triangle", pattern: [0, 1, 3, 2, 0, 2, 3, 1], octave: 4, every: 1, gain: 0.045 } },
  { name: "Rip It", bpm: 130,
    chords: [C("E1", "E3", "G3", "B3"), C("G1", "D3", "G3", "B3"), C("A1", "E3", "A3", "C4"), C("C2", "E3", "G3", "C4")],
    drums: { kick: FOUR, kickTone: "punch", hats: EIGHT, hatOpen: OFF4, snare: [4, 12], snareType: "snare" },
    bass: { wave: "sawtooth", steps: [1, 2, 3, 5, 6, 7, 9, 10, 11, 13, 14, 15], up: [2, 6, 10, 14], wobble: true, cutoffStart: 800, q: 6, len: 0.9, gain: 0.27 },
    chord: { wave: "sawtooth", steps: [0, 8], cutoff: 1700, q: 2, gain: 0.07, len: 6, detune: [-8, 8], echo: true },
    lead: { wave: "square", pattern: [1, 3, 0, 3, 2, 3, 1, 2], octave: 2, every: 1 } },
];

// pack-buy suspense: a metal tick, a heartbeat and an arpeggio climbing in D minor
export const SUSPENSE = { root: N("D2"), bpmFrom: 104, bpmTo: 172, riseSec: 10, tick: "metal", heartbeat: true,
  arp: ["D4", "F4", "A4", "D5", "E4", "A4", "C5", "E5"].map(N), arpWave: "square", droneWave: "sawtooth", siren: true, volume: 0.45 };
