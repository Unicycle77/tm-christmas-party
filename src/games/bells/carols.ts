/*
 * The carols the host can pick, each the opening line the player has to ring: one note per bell rung, with the
 * syllable it's sung on (a syllable ending in "-" runs into the next; "" is a note held over from the one before)
 * and how many beats it lasts, for the stage's play-through once the line is done.
 */

/** A note as a name with its octave: "C4" is middle C, "F#4" the F sharp above it. */
export type Note = string;

export interface Carol {
  id: string;
  name: string;
  /** Seconds a beat lasts in the play-through. */
  beat: number;
  line: { sing: string; note: Note; beats: number }[];
}

const line = (...xs: [string, Note, number][]) => xs.map(([sing, note, beats]) => ({ sing, note, beats }));

export const CAROLS: Carol[] = [
  {
    id: "jingle", name: "Jingle Bells", beat: 0.3,
    line: line(["Jin-", "E4", 1], ["gle", "E4", 1], ["bells,", "E4", 2], ["jin-", "E4", 1], ["gle", "E4", 1], ["bells,", "E4", 2],
      ["jin-", "E4", 1], ["gle", "G4", 1], ["all", "C4", 1.5], ["the", "D4", 0.5], ["way!", "E4", 4]),
  },
  {
    id: "silent", name: "Silent Night", beat: 0.42,
    line: line(["Si-", "G4", 1.5], ["", "A4", 0.5], ["lent", "G4", 1], ["night,", "E4", 3], ["ho-", "G4", 1.5], ["", "A4", 0.5], ["ly", "G4", 1], ["night,", "E4", 3],
      ["all", "D5", 2], ["is", "D5", 1], ["calm,", "B4", 3], ["all", "C5", 2], ["is", "C5", 1], ["bright", "G4", 3]),
  },
  {
    id: "deck", name: "Deck the Halls", beat: 0.32,
    line: line(["Deck", "G4", 1.5], ["the", "F4", 0.5], ["halls", "E4", 1], ["with", "D4", 1], ["boughs", "C4", 1], ["of", "D4", 1], ["hol-", "E4", 1], ["ly,", "C4", 1],
      ["fa", "D4", 0.5], ["la", "E4", 0.5], ["la", "F4", 0.5], ["la", "D4", 0.5], ["la,", "E4", 1.5], ["la", "D4", 0.5], ["la", "C4", 1], ["la", "B3", 1], ["la!", "C4", 2]),
  },
  {
    id: "wish", name: "We Wish You a Merry Christmas", beat: 0.36,
    line: line(["We", "G4", 1], ["wish", "C5", 1], ["you", "C5", 0.5], ["a", "D5", 0.5], ["mer-", "C5", 0.5], ["ry", "B4", 0.5], ["Christ-", "A4", 1], ["mas", "A4", 2]),
  },
];

export const carolOf = (id: string | undefined): Carol | undefined => CAROLS.find((c) => c.id === id);

/** The notes to ring, in order. */
export const notesOf = (carol: Carol): Note[] => carol.line.map((n) => n.note);

/** Each different note once: the bells the line needs. */
export const bellsOf = (carol: Carol): Note[] => [...new Set(notesOf(carol))];

const NAMES = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];

/** "C4" → 60 (MIDI's numbering). */
export function midiOf(note: Note): number {
  const m = /^([A-G]#?)(\d)$/.exec(note);
  if (!m) return 60;
  return NAMES.indexOf(m[1]!) + 12 * (+m[2]! + 1);
}

export const noteOf = (midi: number): Note => `${NAMES[midi % 12]}${Math.floor(midi / 12) - 1}`;

/** How a note is written for the host: "C♯4". */
export const labelOf = (note: Note) => note.replace("#", "♯");

/** Every bell in the set, A3 to A5 by semitones: the decoys come from here. */
export const ALL_BELLS: Note[] = Array.from({ length: 25 }, (_, k) => noteOf(57 + k));

/** The sung words of a line, each with the note it starts on (`at`): a syllable ending in "-" joins the next, a held note adds none. */
export function sungOf(carol: Carol): { text: string; at: number }[] {
  const out: { text: string; at: number }[] = [];
  carol.line.forEach((n, k) => {
    if (!n.sing) return;
    const prev = out[out.length - 1];
    if (prev?.text.endsWith("-")) prev.text = prev.text.slice(0, -1) + n.sing;
    else out.push({ text: n.sing, at: k });
  });
  return out;
}
