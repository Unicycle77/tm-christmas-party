/** The twelve days of Christmas: each day's gifts as the carol sings them, and what the TV says when nobody brought them. */
export interface Day {
  n: number;
  /** As sung: "seven swans a-swimming". */
  gift: string;
  /** "the swans": for "Nobody brought the swans." */
  things: string;
  /** "seventh" */
  nth: string;
}

export const DAYS: Day[] = [
  { n: 1, gift: "a partridge in a pear tree", things: "the partridge", nth: "first" },
  { n: 2, gift: "two turtle doves", things: "the turtle doves", nth: "second" },
  { n: 3, gift: "three French hens", things: "the French hens", nth: "third" },
  { n: 4, gift: "four calling birds", things: "the calling birds", nth: "fourth" },
  { n: 5, gift: "five gold rings", things: "the gold rings", nth: "fifth" },
  { n: 6, gift: "six geese a-laying", things: "the geese", nth: "sixth" },
  { n: 7, gift: "seven swans a-swimming", things: "the swans", nth: "seventh" },
  { n: 8, gift: "eight maids a-milking", things: "the maids", nth: "eighth" },
  { n: 9, gift: "nine ladies dancing", things: "the ladies", nth: "ninth" },
  { n: 10, gift: "ten lords a-leaping", things: "the lords", nth: "tenth" },
  { n: 11, gift: "eleven pipers piping", things: "the pipers", nth: "eleventh" },
  { n: 12, gift: "twelve drummers drumming", things: "the drummers", nth: "twelfth" },
];

export const dayOf = (n: number): Day => DAYS[Math.min(12, Math.max(1, n)) - 1]!;

/** "A partridge in a pear tree", "Seven swans a-swimming": a gift at the start of a line. */
export const giftLine = (n: number) => { const g = dayOf(n).gift; return g[0]!.toUpperCase() + g.slice(1); };

/** The database key of a day (numbered keys would turn the map into an array). */
export const dayKey = (n: number) => `day${n}`;
export const dayFromKey = (key: string): number | undefined => {
  const m = /^day(\d{1,2})$/.exec(key);
  const n = m ? +m[1]! : NaN;
  return n >= 1 && n <= 12 ? n : undefined;
};
