import { ref, update } from "firebase/database";
import { db } from "../../firebase";
import { enterPoints, type TaskEntry } from "../../scoreboard/data";
import { limitsOf } from "../../clock/timesIn";
import { decodePage, encodePage } from "../../drawing/strokes";
import { useServerNow } from "../../serverTime";
import type { ScoreboardTask, Session } from "../../types";
import { drawRound } from "../drawRound";
import type { Spot } from "./poster";

/** The task's words, a paragraph a line, the "-" line kept (as Gingerbread's). */
export const RUDOLPH_WORDS = [
  "Pin the red nose on Rudolph.",
  "-",
  "Nine reindeer will show on your phone. Rudolph is the one with no nose.",
  "Then the lights go out. Tap once, where his nose goes.",
  "Hands off the screen until it's dark.",
  "The closest nose wins.",
  "You have 10 seconds.",
].join("\n");

/** What a new Rudolph task on the list starts with. */
export const rudolphDefaults = () => ({ text: RUDOLPH_WORDS });

/** After "Your time starts now": eyes on the phone, then the nine reindeer, then the dark. */
export const READY_MS = 3000;
export const LOOK_MS = 3000;
/** 10 seconds in the dark, used when the task's words give none. */
export const DEFAULT_MS = 10_000;
/** The time to tap: what the host set in ✎, else what the task's words give, else 10 seconds. */
export const darkOf = (task: ScoreboardTask | undefined) => limitsOf(task)[0]?.ms ?? DEFAULT_MS;

/** The round's clock covers the look as well as the dark. */
export const rudolphRound = drawRound("rudolph", (task) => READY_MS + LOOK_MS + darkOf(task));
export const rudolphTask = rudolphRound.taskOf;
export const { dataOf, started, closed, running, holdsScreen, sentCount, useRemaining, endNow } = rudolphRound;
/** Tapped, or the time is up. */
export const rudolphStatus = rudolphRound.status;

const path = (code: string) => `sessions/${code}/games/rudolph`;

/** The harder round: guests turn their phones upside down once it's dark. */
export const turnedOf = (session: Session) => !!session.games?.rudolph?.turned;
export const setTurned = (code: string, on: boolean) => update(ref(db(), path(code)), { turned: on ? true : null });

/** This round's herd: which face is Rudolph (see poster.ts). A new one each time the clock starts. */
export const seedOf = (session: Session) => session.games?.rudolph?.herd ?? 0;

export type Moment = "before" | "ready" | "look" | "dark" | "over";
/** Where the round is, the same on every screen (off the database's clock), and the time left to tap. */
export function useMoment(session: Session): { moment: Moment; left: number } {
  const now = useServerNow(running(session));
  const { startedAt, endsAt } = dataOf(session);
  const dark = darkOf(rudolphTask(session));
  if (closed(session)) return { moment: "over", left: 0 };
  if (startedAt === undefined || endsAt === undefined) return { moment: "before", left: dark };
  if (now >= endsAt) return { moment: "over", left: 0 };
  const since = now - startedAt;
  return { moment: since < READY_MS ? "ready" : since < READY_MS + LOOK_MS ? "look" : "dark", left: Math.min(dark, endsAt - now) };
}

/** A guest's tap, on the poster; undefined if they never tapped. Kept as a one-point stroke, so the drawing round saves, moves and resets it. */
export function tapOf(session: Session, uid: string): Spot | undefined {
  const p = decodePage(dataOf(session).pages?.[uid]?.p1, 1)[0]?.p;
  return p && { x: p[0]!, y: p[1]! };
}

/** The guest's one tap: the nose and "it's in" go together, so there's no second go. */
export const pinNose = (code: string, uid: string, { x, y }: Spot) =>
  update(ref(db(), path(code)), { [`pages/${uid}/p1`]: encodePage([{ c: 0, p: [Math.round(x), Math.round(y)] }]), [`submitted/${uid}`]: true });

/** Host: "Your time starts now". The numbers and DQs from a round before go, so this round's take their place, and Rudolph
 * turns up somewhere new. The herd goes first, so no phone shows the last round's. */
export async function startRound(code: string, session: Session, offset: number) {
  const board = session.scoreboard;
  const [id, task] = Object.entries(board?.tasks ?? {}).find(([, t]) => t.game === "rudolph") ?? [];
  if (id && task && (task.results || task.dq)) {
    const none = (o: object | undefined) => Object.fromEntries(Object.keys(o ?? {}).map((c) => [c, null]));
    const entry: TaskEntry = { results: none(task.results), dq: none(task.dq) };
    await enterPoints(code, board, session.display?.step === "scoreboard", id, entry);
  }
  await update(ref(db(), path(code)), { herd: Math.floor(Math.random() * 1e9) });
  await rudolphRound.startClock(code, session, offset);
}

/** On the TV, in ms: from one nose flying in to the next, and how long each takes. */
export const PIN_EVERY_MS = 900;
export const PIN_MS = 700;
