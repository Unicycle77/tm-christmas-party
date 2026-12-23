/** The task's words, a paragraph a line, the "-" line kept (what's read out, then the rules). Apart from data.ts, which the scoreboard's data would otherwise import in a circle. */
export const SANTA_WORDS = [
  "Find the best present in this house for the person on your phone.",
  "-",
  "You are their secret Santa. Tell no one.",
  "Photograph your present and write its gift tag. You have 3 minutes.",
  "The best present wins. Guess who your own secret Santa was for a bonus point.",
  "Your time starts now.",
].join("\n");

/** What a new Secret Santa task on the list starts with. */
export const santaDefaults = () => ({ text: SANTA_WORDS });
