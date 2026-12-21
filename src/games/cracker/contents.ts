/**
 * What's inside a Christmas cracker: a paper hat, a terrible joke and a tiny prize. One of each is picked when the host
 * hands the cracker over (see `handOver`), by index, so every screen spills the same ones.
 */

/** The paper hats' colours. Like the light's bulbs, they live here rather than as tokens: they're props, not UI. */
export const HATS = [
  { name: "red", colour: "#c8302a" },
  { name: "green", colour: "#2f7a3a" },
  { name: "gold", colour: "#e0b440" },
  { name: "purple", colour: "#6a3a8a" },
  { name: "blue", colour: "#2f5f9a" },
  { name: "pink", colour: "#d0608a" },
] as const;

/** A question and its answer, read out as the slip falls. */
export const JOKES: readonly (readonly [string, string])[] = [
  ["Why did the turkey join the band?", "Because it had the drumsticks."],
  ["What do you get if you cross a snowman with a vampire?", "Frostbite."],
  ["Who hides in the bakery at Christmas?", "A mince spy."],
  ["What do Santa's elves learn at school?", "The elf-abet."],
  ["Why is it getting harder to buy advent calendars?", "Their days are numbered."],
  ["What do you call a rude reindeer?", "Rude-olph."],
  ["What's the best thing to put into a Christmas pudding?", "Your teeth."],
  ["Why did the elf see a doctor?", "Low elf-esteem."],
  ["What do you call a cat on the beach at Christmas?", "Sandy Claws."],
  ["What do snowmen eat for breakfast?", "Frosted flakes."],
  ["Why was the Christmas tree bad at knitting?", "It kept dropping its needles."],
  ["How do sheep say Merry Christmas?", "Fleece Navidad."],
  ["What's Tarzan's favourite carol?", "Jungle Bells."],
  ["What did Adam say on the day before Christmas?", "It's Christmas, Eve."],
  ["Why does Santa go down the chimney?", "Because it soots him."],
  ["What do you call Santa when he stops moving?", "Santa Pause."],
];

/** The tiny prize, as the tag in the winner's half names it. */
export const PRIZES = [
  "a fortune-telling fish", "a tiny screwdriver set", "a moustache comb", "a jumping plastic frog", "a very small pack of cards",
  "a keyring tape measure", "a bottle opener", "a single golf tee", "a spinning top", "a whistle that doesn't",
  "a pair of nail clippers", "a puzzle with four pieces",
] as const;

const pick = (n: number) => Math.floor(Math.random() * n);

/** What's inside a new cracker. The joke and prize avoid the last cracker's, so the same one never comes out twice running. */
export function fill(last?: { hat: number; joke: number; prize: number }) {
  const other = (n: number, not?: number) => { let i = pick(n); if (i === not) i = (i + 1) % n; return i; };
  return { hat: other(HATS.length, last?.hat), joke: other(JOKES.length, last?.joke), prize: other(PRIZES.length, last?.prize) };
}

export const hatColour = (i: number | undefined) => HATS[(i ?? 0) % HATS.length]!.colour;
