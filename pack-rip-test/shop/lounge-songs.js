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
