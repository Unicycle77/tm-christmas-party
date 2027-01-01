// The scoreboard at the end of a night of every app game in the ABCD party, its winners wearing their flair. Used by shots.tsx.
import { FLAIR_GAMES } from "../../src/scoreboard/flair";
import { knittedLooks } from "./ugly-jumper";
import { PAGES } from "./snowflakes";

/** Who wins what in `tv-flair-each`: a game each. The bells and the biscuit hang on the right, beside a snowflake and a partridge on the left. */
const EACH: Record<(typeof FLAIR_GAMES)[number], string> = { advent: "tom", bells: "sam", snowflake: "mei", gingerbread: "greg", twelveDays: "alex", deckTree: "priya" };
/** Everyone else's points on a game, and the points from before, which set the order on the scoreboard. */
const BEFORE: Record<string, number> = { tom: 0, sam: 3, mei: 6, greg: 9, alex: 12, priya: 15 };

/**
 * - `tv-flair-each`: a winner each, one piece on everyone.
 * - `tv-flair-all`: Priya has won the lot: the six, and the crown, the Santa hat, the red nose and a jumper.
 */
export function flairShot(shot: string, tasks: Record<string, unknown>, session: Record<string, unknown>, contestants: Record<string, { photo?: string; crop?: object }>) {
  const ids = Object.keys(contestants);
  const all = shot === "tv-flair-all";
  const games = session.games as Record<string, unknown>;
  const shown: Record<string, Record<string, number>> = { t1: BEFORE };
  Object.assign(tasks.t1 as object, { scores: BEFORE });
  FLAIR_GAMES.forEach((game, i) => {
    const winner = all ? "priya" : EACH[game];
    const scores = Object.fromEntries(ids.map((id) => [id, id === winner ? 5 : 2]));
    tasks[`t${20 + i}`] = { order: 20 + i, game, given: scores, scores };
    shown[`t${20 + i}`] = scores;
  });
  games.snowflake = { closed: true, pages: PAGES, submitted: Object.fromEntries(ids.map((id) => [id, true])) };
  Object.assign(session.scoreboard as object, { shown });
  session.game = "deckTree";
  session.begun = true;
  session.display = { step: "scoreboard" };
  if (!all) return;
  const of = (id: string) => contestants[id]!.photo!.slice(-60);
  // Priya's photo is neck up, as most headshots are.
  contestants.priya!.crop = { x: 0.27, y: 0.14, w: 0.46, h: 0.484 };
  // What the TV's face finder reads off these drawn headshots.
  games.rudolph = { worn: { priya: true }, noses: { priya: { of: of("priya"), x: 0.5, y: 0.459, r: 0.057, ratio: 0.8 } } };
  games.uglyJumper = { closed: true, looks: knittedLooks(ids), necks: Object.fromEntries(ids.map((id) => [id, { of: of(id), x: 0.506, y: 0.735, w: 0.41, ratio: 0.8 }])) };
  games.cracker = { hats: { priya: 2 } };
  games.secretSanta = { hat: "priya" };
}
