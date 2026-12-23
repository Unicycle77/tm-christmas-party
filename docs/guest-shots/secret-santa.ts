// Secret Santa in the ABCD party, as task 8: who drew whom, the presents (photos from the other shots), and the moments the shots stop at.
import { SANTA_WORDS } from "../../src/games/secretSanta/words";
import type { SantaData } from "../../src/types";

const shot = (name: string) => `/docs/guest-shots/${name}.jpg`;
/** The draw, by giver, with what they found and wrote. */
const GAVE: Record<string, [to: string, photo: string, message: string]> = {
  greg: ["mei", "prizes/jerky-flowers", "I saw this and thought of you."],
  sam: ["alex", "prizes/goat", "He's stylish, like you."],
  mei: ["tom", "advent/door1", "For the next time you cook."],
  priya: ["greg", "prizes/sock-puppet", "Someone who'll finally listen."],
  alex: ["priya", "prizes/voltron", "For protection."],
  tom: ["sam", "twelve-days/day1", "You said you never eat fruit."],
};
export const SANTA_DRAW = Object.fromEntries(Object.entries(GAVE).map(([by, [to]]) => [by, to]));
/** The order they're opened in. */
const ORDER = ["mei", "alex", "tom", "greg", "priya", "sam"];
const GUESSES = { mei: "tom", alex: "sam", tom: "greg", greg: "priya", priya: "mei", sam: "mei" };
/** Best first, by who each was for: Priya's, Sam's, Mei's, Alex's. */
const RANKING = ["greg", "alex", "tom", "priya"];
const POINTS = { priya: 5, sam: 4, mei: 3, alex: 2, greg: 1, tom: 1 };

/**
 * - `*-before`: the task is on, no names drawn. `*-hunt`: 2:41 left, four wrapped (`ss-drawn`: Greg has just found out who for;
 *   `ss-tag`: his photo is in, with 1:12 left; `ss-wrapped`: his is under the tree).
 * - `*-up`: Mei's present is up, wrapped. `*-open`: she's unwrapped it. `ss-guessed`: and guessed.
 * - `*-judging`: all of them together. `*-guess`, `*-wrong`: Mei's guess, then who it was. `*-right`: Greg's, right.
 * - `*-results`, `*-scores`, `host-ss-locked`: it's over, the points in.
 */
export function secretSantaShot(name: string, tasks: Record<string, unknown>, session: Record<string, unknown>) {
  const now = Date.now();
  const moment = name.replace(/^.*ss-/, "");
  const task: Record<string, unknown> = { order: 8, game: "secretSanta", text: SANTA_WORDS };
  tasks.t8 = task;
  session.begun = true;
  session.game = "secretSanta";
  session.display = { step: moment === "scores" ? "scoreboard" : "santa" };
  if (moment === "before") return;

  const left = moment === "tag" || moment === "clock" ? 72_000 : 161_000;
  const s: SantaData = { startedAt: now - 180_000 + left, endsAt: now + left, order: ORDER, presents: {} };
  (session.games as Record<string, unknown>).secretSanta = s;
  const give = (by: string, at?: number) => { const [to, photo, message] = GAVE[by]!; s.presents![to] = { photo: shot(photo), message, ...(at !== undefined && { wrapped: at }) }; };
  if (moment === "drawn") return;
  if (["clock", "tag", "wrapped"].includes(moment)) {
    ["priya", "mei", "alex", "sam"].forEach((by, i) => give(by, i + 1));
    if (moment !== "clock") give("greg", moment === "wrapped" ? 5 : undefined);
    return;
  }

  Object.keys(GAVE).forEach((by, i) => give(by, i + 1));
  s.endsAt = now - 60_000;
  if (moment === "back") return;
  s.up = "mei";
  if (moment === "up") return;
  s.opened = { mei: true };
  if (moment === "open") return;
  s.guesses = { mei: GUESSES.mei };
  if (moment === "guessed") return;
  s.up = "sam";
  s.opened = Object.fromEntries(ORDER.map((id) => [id, true as const]));
  s.guesses = GUESSES;
  s.judging = true;
  if (moment === "judging") return;
  s.ranking = RANKING;
  s.reveal = moment === "right" ? "greg" : "mei";
  if (moment === "guess") return;
  s.santas = Object.fromEntries(Object.entries(GAVE).filter(([, [to]]) => moment !== "wrong" || to === "mei").map(([by, [to]]) => [to, by]));
  if (moment === "wrong" || moment === "right") return;

  delete s.reveal;
  s.results = true;
  s.hat = "priya";
  task.given = POINTS;
  task.bonus = { alex: 1, greg: 1 };
  task.scores = { ...POINTS, alex: 3, greg: 2 };
  const board = session.scoreboard as Record<string, unknown>;
  // Priya won a cracker earlier, so she wears both hats; Greg has a crown too.
  if (moment === "scores") {
    (session.games as Record<string, unknown>).cracker = { hats: { priya: 2, greg: 0 } };
    tasks.t1 = { ...(tasks.t1 as object), given: { alex: 4, greg: 2, mei: 3, priya: 5, sam: 1, tom: 2 }, scores: { alex: 4, greg: 2, mei: 3, priya: 5, sam: 1, tom: 2 } };
    board.shown = Object.fromEntries(["t1", "t8"].map((t) => [t, (tasks[t] as { scores: unknown }).scores]));
  }
  if (moment === "locked") board.locked = new Date(2026, 11, 19, 23, 40).getTime();
}
