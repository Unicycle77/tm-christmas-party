/**
 * The calendar's six doors: what's behind each one (unless the host writes their own), and who opens which when. Apart from
 * data.ts, which the scoreboard's data would otherwise import in a circle.
 */

export const DOORS = 6;
export const DOOR_NUMBERS: readonly number[] = Array.from({ length: DOORS }, (_, i) => i + 1);
/** How long everyone has at a door. The database rules use the same number. */
export const ROUND_MS = 3 * 60_000;
/** The most a door's prompt can say: it has to be read off a phone in a hurry. The database rules allow the same. */
export const MAX_PROMPT = 200;

/** Numbered keys would make the database store a list, so door 5 is "door5". */
export const doorKey = (n: number) => `door${n}`;

/** The built-in prompts, door 1 first: each can be photographed in three minutes with what's in any house, and none pokes fun at the house. */
const BEHIND: readonly string[] = [
  "Something red that has nothing to do with Christmas.",
  "A tower of five things that were never meant to be stacked.",
  "A snowman made of anything but snow.",
  "A hat that is not a hat.",
  "Something in the fridge wearing a scarf.",
  "A Christmas carol, captured in one picture.",
];
export const builtIn = (n: number) => BEHIND[n - 1] ?? "";

/** Bottom row first, as the tree stands: three doors, two, then one under the star. */
export const TREE: readonly (readonly number[])[] = [[6], [4, 5], [1, 2, 3]];

/** One round for each guest once there are more than six, so everyone still opens every door. */
export const roundsFor = (guests: number) => Math.max(DOORS, guests);

/**
 * Which round each guest opens each door in, from 0: everyone opens all six, in a different order, and nobody shares a door
 * in a round. With more than six guests the extra "doors" are rounds sat out. The seats are a cyclic Latin square with its
 * rounds taken in a zigzag (0, 1, last, 2, last but one…), so guests don't trail each other from door to door and the rounds
 * sat out are spread. `uids` come shuffled.
 */
export function dealDoors(uids: readonly string[]): Record<string, Record<string, number>> {
  const rounds = roundsFor(uids.length);
  const step = (r: number) => (r % 2 ? (r + 1) / 2 : (rounds - r / 2) % rounds);
  return Object.fromEntries(uids.map((uid, seat) => {
    const turns: Record<string, number> = {};
    for (let r = 0; r < rounds; r++) {
      const door = (seat + step(r)) % rounds + 1;
      if (door <= DOORS) turns[doorKey(door)] = r;
    }
    return [uid, turns];
  }));
}

/** The task's words, a paragraph a line, the "-" line kept (what's read out, then the rules). */
export const ADVENT_WORDS = [
  "Photograph what is behind each door.",
  "-",
  "A door will open on your phone every three minutes. You will not all have the same one.",
  "Send one photo for each door before the next one opens.",
  "The photos will be judged without names. The best photo behind each door wins a point.",
  "Your time starts when the bells ring.",
].join("\n");

/** What a new Advent calendar task on the list starts with. */
export const adventDefaults = () => ({ text: ADVENT_WORDS });
