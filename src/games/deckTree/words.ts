/** The task's words, a paragraph a line (what's read out, then the rules). Apart from data.ts, which the scoreboard's data would otherwise import in a circle. */
export const DECK_WORDS = [
  "Decorate the tree.",
  "-",
  "If it falls on your turn, you're out.",
  "Last one standing wins.",
].join("\n");

/** What a new Deck the tree task on the list starts with. */
export const deckDefaults = () => ({ text: DECK_WORDS });
