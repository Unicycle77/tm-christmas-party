import type { ScoreboardTask, Session } from "../../types";
import { clearLastRound } from "../../scoreboard/data";
import { limitsOf } from "../../clock/timesIn";
import { decodePage, type Palette, type Stroke } from "../../drawing/strokes";
import { drawRound } from "../drawRound";
import { paperOf, type Paper } from "./paper";

/** The task's words, a paragraph a line, the "-" line kept (as Median duck's in tm-party-games). */
export const SNOWFLAKE_WORDS = [
  "Cut a snowflake.",
  "-",
  "The coolest snowflake wins.",
  "It must stay in one piece.",
  "You have 3 minutes.",
].join("\n");

/** What a new Snowflake task on the list starts with. */
export const snowflakeDefaults = () => ({ text: SNOWFLAKE_WORDS });

/** 3 minutes, used when the task's words give none. */
export const DEFAULT_MS = 180_000;
/** The time the host set in ✎, else the one the task's words give, else 3 minutes. */
export const limitOf = (task: ScoreboardTask | undefined) => limitsOf(task)[0]?.ms ?? DEFAULT_MS;

/** The scissors: one "colour", since a cut has none. Cuts are strokes so the drawing core saves and sends them. */
export const SCISSORS: Palette = [{ name: "Scissors", colour: "#2b1d12" }];

export const snowflakeRound = drawRound("snowflake", limitOf);
export const snowflakeTask = snowflakeRound.taskOf;
export const { dataOf, started, closed, running, holdsScreen, sentCount, useRemaining, useGuestRound, endNow } = snowflakeRound;

/** Host: "Your time starts now". Everything on Points from a round before goes: these are new snowflakes. */
export async function startRound(code: string, session: Session, offset: number) {
  await clearLastRound(code, session, "snowflake", ["given", "results", "dq", "bonus"]);
  await snowflakeRound.startClock(code, session, offset);
}
/** Sent by the guest, or in at time. */
export const snowflakeStatus = snowflakeRound.status;

/** A guest's cuts, from the session. */
export const cutsOf = (session: Session, uid: string): Stroke[] => decodePage(dataOf(session).pages?.[uid]?.p1, SCISSORS.length);

const worked = new Map<string, Paper>();
/** A guest's wedge, cut (once per set of cuts: the TV and the host phone ask often). */
export function paperFor(session: Session, uid: string): Paper {
  const key = dataOf(session).pages?.[uid]?.p1 ?? "";
  let p = worked.get(key);
  if (!p) {
    p = paperOf(cutsOf(session, uid));
    if (worked.size > 64) worked.clear();
    worked.set(key, p);
  }
  return p;
}

/** Timing on the TV, in ms after each "▶ Unfold": the wedge sits, then fans out into six, then (fell apart) drifts. */
export const SIT_MS = 900;
export const FAN_MS = 1800;
export const DRIFT_MS = 1200;
