import type { ScoreboardTask, Session } from "../../types";
import { bonusOf, workOut } from "../../scoreboard/measured";
import { closed, dataOf, snowflakeTask, paperFor, snowflakeStatus } from "./data";

export interface SnowflakeStanding {
  uid: string;
  name: string;
  /** What every screen calls it until the scores go up. */
  letter: string;
  contestant?: string;
  /** How many pieces it unfolds into (1 is whole). */
  pieces: number;
  /** Disqualified on Points, or fallen apart and not given points since. */
  dq: boolean;
  /** The Taskmaster's points: 0 for a DQ, undefined while it isn't scored (or its guest isn't on the scoreboard). */
  points?: number;
  bonus: number;
  /** The coolest: the most points, on their own or tied. */
  top: boolean;
}

/** A, B … Z, then AA, AB … */
const letterOf = (i: number): string => (i >= 26 ? letterOf(Math.floor(i / 26) - 1) : "") + String.fromCharCode(65 + (i % 26));

/** A number for some text that looks random but always comes out the same (FNV-1a, stirred). */
function stir(text: string) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  h = Math.imul(h ^ (h >>> 16), 2246822507);
  h = Math.imul(h ^ (h >>> 13), 3266489909);
  return (h ^ (h >>> 16)) >>> 0;
}

/**
 * Every snowflake that was sent, in the order of its letter. The letters are dealt from the round's start time, so every
 * screen works out the same ones with nothing stored, and a new round deals them again.
 */
export function snowflakeStandings(session: Session, task: ScoreboardTask | undefined = snowflakeTask(session)): SnowflakeStanding[] {
  const round = dataOf(session).startedAt ?? 0;
  const worked = task && workOut(task);
  const rows = Object.entries(session.players ?? {})
    .filter(([uid]) => snowflakeStatus(session, uid) === "submitted")
    .map(([uid, player]) => ({ uid, player, at: stir(`${round}:${uid}`) }))
    .sort((a, b) => a.at - b.at || (a.uid < b.uid ? -1 : 1))
    .map(({ uid, player }, i): SnowflakeStanding => {
      const c = player.contestant && session.scoreboard?.contestants?.[player.contestant] ? player.contestant : undefined;
      const { pieces } = paperFor(session, uid);
      const points = c ? worked?.points[c] : undefined;
      const dq = (!!c && !!task?.dq?.[c]) || (pieces !== 1 && points === undefined);
      return { uid, name: player.name, letter: letterOf(i), contestant: c, pieces, dq, points, bonus: c && task ? bonusOf(task, c) : 0, top: false };
    });
  const most = Math.max(0, ...rows.filter((r) => !r.dq).map((r) => r.points ?? 0));
  for (const r of rows) r.top = !r.dq && most > 0 && r.points === most;
  return rows;
}

/** Everyone on the scoreboard whose snowflake is hanging has points or a DQ, so the scores can go up. */
export const allJudged = (rows: SnowflakeStanding[]) => rows.every((r) => !r.contestant || r.points !== undefined);

/** The reveal, in ms after "Show the scores": the first name, the gap to each one after it, and the longer wait before the winner. */
const FIRST_MS = 800;
const NEXT_MS = 1200;
const WINNER_WAIT_MS = 2400;
/** A name turning over and its points landing. */
const LAND_MS = 1300;

/** When each name goes up: the fewest points first, a second or so apart, then a pause, then the winner (tied winners together). */
export function revealTimes(rows: SnowflakeStanding[]) {
  const at: Record<string, number> = {};
  let t = FIRST_MS;
  const rest = rows.filter((r) => !r.top).sort((a, b) => (a.points ?? 0) - (b.points ?? 0));
  for (const r of rest) { at[r.uid] = t; t += NEXT_MS; }
  if (rest.length) t += WINNER_WAIT_MS - NEXT_MS;
  for (const r of rows) if (r.top) at[r.uid] = t;
  return { at, done: Math.max(0, ...Object.values(at)) + LAND_MS };
}

/**
 * Where the TV is: `unfolded` of them so far, all `hanging`, and `revealAt` once the scores are going up (`display.out` counts
 * the unfolds, then one for hanging them all, then one for the scores).
 */
export function stageOf(session: Session, n: number) {
  const { step, out = 0, revealAt } = session.display ?? { step: "list" as const };
  const up = step === "snowflakes" && revealAt !== undefined;
  return { up, unfolded: up ? Math.min(out, n) : 0, hanging: up && out > n, revealAt: up && out > n + 1 ? revealAt : undefined };
}

/**
 * Whether the host's phone calls the snowflakes by letter: from the end of the clock until their names have gone up on the
 * TV. Off the TV, until they're all judged. A completed party is past keeping it secret.
 */
export function byLetter(session: Session, rows: SnowflakeStanding[], locked: boolean, now: number) {
  if (!closed(session) || locked) return false;
  const { up, revealAt } = stageOf(session, rows.length);
  if (!up) return !allJudged(rows);
  return revealAt === undefined || now < revealAt + revealTimes(rows).done;
}
