// Checks database.rules.json against the games in src/types.ts, and the drawing tasks in
// src/games/drawGames.ts, so a game or a clock the rules don't know about can't ship.
// The database refuses those writes silently: the phone shows the change for a moment, then goes back.
// Runs before every commit (.githooks/pre-commit) and every build: node scripts/check-rules.mjs
import { readFileSync } from "node:fs";

const read = (f) => readFileSync(new URL(`../${f}`, import.meta.url), "utf8");
const ids = read("src/types.ts").match(/export const GAME_IDS = \[([^\]]*)\]/)?.[1].match(/"[^"]+"/g)?.map((s) => s.slice(1, -1));
if (!ids?.length) {
  console.error("check-rules: couldn't find GAME_IDS in src/types.ts.");
  process.exit(1);
}
const drawing = read("src/games/drawGames.ts").match(/DRAW_GAMES[^=]*= \[([^\]]*)\]/)?.[1].match(/"[^"]+"/g)?.map((s) => s.slice(1, -1));
if (!drawing?.length) {
  console.error("check-rules: couldn't find DRAW_GAMES in src/games/drawGames.ts.");
  process.exit(1);
}
// The marks drawRound.ts writes for every drawing task. They go in one write, so one the rules don't have refuses the lot
// (without heldAt, "End now" does nothing and the clock runs on).
const MARKS = ["startedAt", "endsAt", "closed", "heldAt"];
const session = JSON.parse(read("database.rules.json")).rules.sessions.$code;
const on = session.game?.[".validate"] ?? "";
const problems = ids.flatMap((id) => [
  ...(on.includes(`'${id}'`) ? [] : [`"${id}" is missing from the \`game\` .validate list, so it can never be the game that's on.`]),
  ...(session.games?.[id] ? [] : [`"${id}" has no \`games/${id}\` block, so none of its data can be saved.`]),
]);
for (const id of drawing) for (const mark of MARKS) {
  if (session.games?.[id] && !session.games[id][mark]?.[".write"]) problems.push(`"${id}" has no \`games/${id}/${mark}\` rule, so its clock can't be ended or cleared.`);
}
if (problems.length) {
  console.error(`database.rules.json doesn't match the games in src:\n${problems.map((p) => `  - ${p}`).join("\n")}`);
  process.exit(1);
}
