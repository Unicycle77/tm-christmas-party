/** The task's words, a paragraph a line, the "-" line kept (what's read out, then the rules). Apart from data.ts, which the scoreboard's data would otherwise import in a circle. */
export const JUMPER_WORDS = [
  "Knit the worst jumper you can.",
  "-",
  "Someone else has to wear it for the rest of the night.",
  "They will score it from 1 to 5. The more they hate it, the more points you get.",
  "You have 3 minutes.",
].join("\n");

/** What a new Ugly jumper task on the list starts with. */
export const uglyJumperDefaults = () => ({ text: JUMPER_WORDS });
