import type { ScoreboardTask, Session } from "../../types";
import { limitsOf } from "../../clock/timesIn";
import { decodePage, type Stroke } from "../../drawing/strokes";
import { drawRound } from "../drawRound";
import { clearLastRound } from "../../scoreboard/data";
import { icingCover, type Icing } from "./shape";
import { PALETTE } from "./Biscuit";

/** The task's words, a paragraph a line, the "-" line kept (the show's way of splitting what's read out from the rules). */
export const GINGERBREAD_WORDS = [
  "Ice the gingerbread person.",
  "-",
  "The most icing on the biscuit wins.",
  "Any icing on the plate is a disqualification.",
  "You have 90 seconds.",
  "There will also be a bonus point for the best biscuit.",
].join("\n");

/** What a new Gingerbread task on the list starts with. */
export const gingerbreadDefaults = () => ({ text: GINGERBREAD_WORDS });

/** 90 seconds, used when the task's words give none. */
export const DEFAULT_MS = 90_000;
/** The time the host set in ✎, else the one the task's words give, else 90 seconds. */
export const limitOf = (task: ScoreboardTask | undefined) => limitsOf(task)[0]?.ms ?? DEFAULT_MS;

const round = drawRound("gingerbread", limitOf);
export const gingerbreadRound = round;
export const gingerbreadTask = round.taskOf;
export const { dataOf, started, closed, running, holdsScreen, sentCount, useRemaining, useGuestRound, endNow } = round;

/** Host: "Your time starts now". Everything on Points from a round before goes, so this round's icing and DQs take its place. */
export async function startRound(code: string, session: Session, offset: number) {
  await clearLastRound(code, session, "gingerbread", ["results", "dq", "given", "bonus"]);
  await round.startClock(code, session, offset);
}

/** Sent by the guest, or in at time. */
export const gingerbreadStatus = round.status;

/** A guest's icing, decoded from the session. */
export const icingOf = (session: Session, uid: string): Stroke[] => decodePage(dataOf(session).pages?.[uid]?.p1, PALETTE.length);

const measured = new Map<string, Icing>();
/** A guest's biscuit, measured (once per biscuit: the TV and the host phone ask often). */
export function coverOf(session: Session, uid: string): Icing {
  const key = dataOf(session).pages?.[uid]?.p1 ?? "";
  let m = measured.get(key);
  if (!m) {
    m = icingCover(icingOf(session, uid));
    if (measured.size > 64) measured.clear();
    measured.set(key, m);
  }
  return m;
}

/** The biscuits in the oven, in the order the guests joined (the trays' order). */
export const biscuitsOf = (session: Session) =>
  Object.entries(session.players ?? {}).filter(([uid]) => gingerbreadStatus(session, uid) === "submitted")
    .sort(([, a], [, b]) => (a.joinedAt ?? 0) - (b.joinedAt ?? 0)).map(([uid]) => uid);

/** Biscuits to a baking tray: one row of three, so even a small party gets more than one tray out of the oven. */
export const PER_TRAY = 3;
export const traysOf = (n: number) => Math.max(1, Math.ceil(n / PER_TRAY));
