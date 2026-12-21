import type { Note } from "../bells/carols";

/*
 * The Twelve Days of Christmas, rung on the handbells (Frederic Austin's 1909 tune, the one everyone sings), worked out
 * into a timeline: every note's moment, and which line is being sung when, so the TV can put each day's photo up as its
 * line comes round. Each verse opens "On the nth day of Christmas my true love sent to me", then counts down from that
 * day's gift to the partridge. From the fifth verse on, "five gold rings" is the long line and the four, three and two
 * that follow it go down the scale.
 *
 * Lengths are in eighth notes. Notes use the bells' names (Bb is A#).
 */

type Bar = [Note, number][];

const INTRO: Bar = [["C4", 1], ["C4", 1], ["C4", 2], ["F4", 1], ["F4", 1], ["F4", 2], ["E4", 1], ["F4", 1], ["G4", 1], ["A4", 1], ["A#4", 1], ["G4", 1]];
/** "me": held, except in the first verse, where "a" (the partridge's pickup) takes its last eighth. */
const ME_FIRST: Bar = [["A4", 3]];
const ME: Bar = [["A4", 4]];
/** "a partridge in a pear tree" */
const PARTRIDGE: Bar = [["C5", 2], ["D5", 1], ["A#4", 1], ["A4", 1], ["F4", 1], ["G4", 2], ["F4", 6]];
/** The partridge's pickup: "a" in the first verse, "and a" after. */
const A: Bar = [["A#4", 1]];
const AND_A: Bar = [["A4", 1], ["A#4", 1]];
/** Days 2 to 4 before the fifth verse, and days 6 to 12 always: "two turtle doves", "six geese a-laying". */
const UP_EARLY: Bar = [["C5", 2], ["G4", 1], ["A4", 1], ["A#4", 2]];
const UP_LATE: Bar = [["C5", 2], ["G4", 1], ["A4", 1], ["A#4", 1], ["G4", 1]];
const FIVE: Bar = [["C5", 4], ["D5", 2], ["B4", 2], ["C5", 6]];
const DOWN: Record<number, Bar> = {
  4: [["C5", 1], ["A#4", 1], ["A4", 1], ["G4", 1], ["F4", 2]],
  3: [["A#4", 2], ["D4", 2], ["F4", 2]],
  2: [["G4", 1], ["F4", 1], ["E4", 1], ["D4", 1], ["C4", 2]],
};
/** A breath between verses. */
const REST = 2;

/** Seconds an eighth note lasts: a brisk sing-along, about three minutes for all twelve verses. */
export const EIGHTH = 0.19;

/** One stretch of the song: a verse's opening ("day" 0), or one day's line. Times in seconds from the start of the song. */
export interface Line { verse: number; day: number; start: number; end: number }

export interface Song {
  notes: { at: number; note: Note }[];
  lines: Line[];
  /** Where each verse starts (index 0 is verse 1). */
  verses: number[];
  /** When the last note has rung out. */
  length: number;
}

function build(): Song {
  const notes: Song["notes"] = [];
  const lines: Line[] = [];
  const verses: number[] = [];
  let t = 0;
  const play = (bar: Bar) => { for (const [note, len] of bar) { notes.push({ at: t * EIGHTH, note }); t += len; } };
  const line = (verse: number, day: number, ...bars: Bar[]) => {
    const start = t * EIGHTH;
    for (const b of bars) play(b);
    lines.push({ verse, day, start, end: t * EIGHTH });
  };
  for (let v = 1; v <= 12; v++) {
    verses.push(t * EIGHTH);
    line(v, 0, INTRO, v === 1 ? ME_FIRST : ME);
    for (let d = v; d >= 2; d--) {
      if (v < 5) line(v, d, UP_EARLY);
      else if (d > 5) line(v, d, UP_LATE);
      else if (d === 5) line(v, d, FIVE);
      else line(v, d, DOWN[d]!);
    }
    line(v, 1, v === 1 ? A : AND_A, PARTRIDGE);
    t += REST;
  }
  return { notes, lines, verses, length: t * EIGHTH + 1.5 };
}

export const SONG = build();

/** Where the song is `s` seconds in: the line being sung (the last one started), or undefined before it starts and after it ends. */
export function lineAt(s: number): Line | undefined {
  if (s < 0 || s >= SONG.length) return undefined;
  let found: Line | undefined;
  for (const l of SONG.lines) { if (l.start <= s) found = l; else break; }
  return found;
}
