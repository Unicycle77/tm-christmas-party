// Ugly jumper in the ABCD party: each guest's knitting, and the party at each moment of the task. Used by shots.tsx.
import { encodePage, type Stroke } from "../../src/drawing/strokes";
import { COLS, ROWS, knit, onJumper } from "../../src/games/uglyJumper/knit";
import { JUMPER_WORDS } from "../../src/games/uglyJumper/words";
import { dealJumpers } from "../../src/games/uglyJumper/data";
import type { JumperLook, Session } from "../../src/types";

const RED = 0, GREEN = 1, MUSTARD = 2, PINK = 3, CREAM = 4;

/** A jumper from a rule for each stitch (undefined: not knitted), as a finger would do it: along each row, a drag a colour. */
function rows(wool: (c: number, r: number) => number | undefined): Stroke[] {
  const out: Stroke[] = [];
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
    const w = onJumper(c, r) ? wool(c, r) : undefined;
    if (w === undefined) continue;
    const last = out.at(-1);
    if (last && last.c === w && last.p.at(-1) === r && last.p.at(-2) === c - 1) last.p.push(c, r);
    else out.push({ c: w, p: [c, r] });
  }
  return out;
}

/** A picture on the front, its top left stitch at `x`, `y`: a digit is a wool, a space leaves what's behind. */
const picture = (x: number, y: number, art: string[]) => (c: number, r: number) => {
  const ch = art[r - y]?.[c - x];
  return ch === undefined || ch === " " ? undefined : Number(ch);
};
const sleeve = (c: number, r: number) => r >= 2 && (c < 6 || c > 19);

/** Alex: a reindeer with a red nose, on green. */
const deer = picture(7, 3, [
  "4 4      4 4",
  "444      444",
  "  4      4  ",
  "  44    44  ",
  "   222222   ",
  " 2222222222 ",
  "   242242   ",
  "   222222   ",
  "   220022   ",
  "   220022   ",
  "    2222    ",
]);
/** Mei: a snowman, on pink. */
const snowman = picture(9, 4, [
  "  0000  ",
  "  0000  ",
  " 000000 ",
  "  4444  ",
  "  4144  ",
  "  4422  ",
  "  4444  ",
  " 111111 ",
  " 444444 ",
  "44411444",
  "44444444",
  "44411444",
  "44444444",
  " 444444 ",
]);

/** Everyone's jumper, finished. Tom ran out of patience. */
export const KNITTED: Record<string, Stroke[]> = {
  alex: rows((c, r) => deer(c, r) ?? (r >= 19 ? RED : sleeve(c, r) && r % 4 === 0 ? CREAM : GREEN)),
  greg: rows((c, r) => (c < 6 ? undefined : Math.floor(r / 2) % 2 ? MUSTARD : PINK)),
  mei: rows((c, r) => snowman(c, r) ?? (sleeve(c, r) ? (r % 2 ? RED : GREEN) : PINK)),
  priya: rows((c, r) => ((Math.floor(c / 2) + Math.floor(r / 2)) % 2 ? RED : GREEN)),
  sam: rows((c, r) => (sleeve(c, r) ? PINK : [RED, CREAM, MUSTARD, GREEN][Math.floor((r + Math.abs((c % 6) - 3)) / 2) % 4])),
  tom: rows((c, r) => (r < 5 && !sleeve(c, r) ? MUSTARD : r === 12 && c > 8 && c < 17 ? RED : undefined)),
};
/** How much each jumper's wearer hates it, by who knitted it. */
const HATED: Record<string, number> = { alex: 2, greg: 4, mei: 3, priya: 3, sam: 4, tom: 5 };

/**
 * The party for an Ugly jumper shot: task 6, the game on, the hates and points following the runway.
 * - `uj-before`, `uj-knitting`, `uj-sent`, `host-uj-clock`: the clock not started, then 68 seconds in.
 * - `host-uj-done`: time's up, the runway not started.
 * - `tv-uj-walk`: Greg's, second down the runway. `tv-uj-worn`, `uj-wearing`, `host-uj-worn`: Mei is in it.
 * - `tv-uj-everyone`, `host-uj-everyone`, `uj-hated`: everyone's dressed, every hate in, the scores still to go up.
 *   `host-uj-waiting`: Mei hasn't scored Greg's.
 * - `tv-uj-landed`, `host-uj-landed`, `host-uj-locked`: the scores are up. `host-uj-adhoc`: the same, off the run of show.
 * - `tv-uj-scores`: the scoreboard after.
 */
export function uglyJumperShot(shot: string, tasks: Record<string, unknown>, session: Record<string, unknown>, ids: string[]) {
  const now = Date.now();
  const task: Record<string, unknown> = { order: 6, game: "uglyJumper", text: JUMPER_WORDS };
  tasks.t6 = task;
  session.game = "uglyJumper";
  session.begun = true;
  const page = (s: Stroke[]) => ({ p1: encodePage(s) });
  const games = session.games as Record<string, unknown>;
  if (shot === "uj-before") { games.uglyJumper = {}; return; }
  if (shot === "uj-knitting" || shot === "uj-sent" || shot === "host-uj-clock") {
    const sam = KNITTED.sam!;
    games.uglyJumper = {
      startedAt: now - 68_000, endsAt: now + 112_000,
      pages: { alex: page(KNITTED.alex!), mei: page(KNITTED.mei!.slice(0, 40)), sam: page(shot === "uj-sent" ? sam : sam.filter((s) => s.p[1]! < 12)) },
      submitted: { alex: true, ...(shot === "uj-sent" ? { sam: true } : {}) },
    };
    return;
  }
  const round: Record<string, unknown> = {
    startedAt: now - 300_000, endsAt: now - 120_000, closed: true,
    pages: Object.fromEntries(ids.map((id) => [id, page(KNITTED[id]!)])),
    submitted: Object.fromEntries(ids.map((id) => [id, true])),
  };
  games.uglyJumper = round;
  if (shot === "host-uj-done") return;
  const looks: Record<string, JumperLook> = dealJumpers(session as unknown as Session);
  round.looks = looks;
  const partway = shot === "tv-uj-walk" || shot === "tv-uj-worn" || shot === "uj-wearing" || shot === "host-uj-worn";
  const landed = ["tv-uj-landed", "host-uj-landed", "host-uj-locked", "host-uj-adhoc", "tv-uj-scores"].includes(shot);
  const given: Record<string, number> = {};
  for (const l of Object.values(looks)) {
    if (partway && l.order > (shot === "tv-uj-walk" ? 0 : 1)) continue;
    l.on = true;
    if (partway && l.order === 1 && shot !== "tv-uj-worn") continue;
    if (shot === "host-uj-waiting" && l.order === 1) continue;
    l.hate = HATED[l.by]!;
    if (landed) { given[l.by] = l.hate; l.counted = true; }
  }
  if (landed) { task.given = given; task.scores = given; }
  if (shot === "host-uj-adhoc") delete tasks.t6;
  session.display = shot === "tv-uj-scores" ? { step: "scoreboard" } : { step: "runway", out: partway ? (shot === "tv-uj-walk" ? 2 : 3) : landed ? 13 : 12, ...(landed ? { revealAt: now - 60_000 } : {}) };
  if (shot === "tv-uj-scores") {
    (session.scoreboard as Record<string, unknown>).shown = { t6: given };
    games.cracker = { hats: { mei: 2 } };
  }
  if (shot === "host-uj-locked") (session.scoreboard as Record<string, unknown>).locked = new Date(2026, 11, 19, 23, 40).getTime();
}

/** Everyone in the next guest's jumper, as the runway leaves them: for a scoreboard from later in the night. */
export const knittedLooks = (ids: string[]): Record<string, JumperLook> =>
  Object.fromEntries(ids.map((by, i) => [ids[(i + 1) % ids.length]!, { by, knit: knit(KNITTED[by]!), order: i, on: true }]));
