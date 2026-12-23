import { ref, set, update } from "firebase/database";
import { useEffect } from "react";
import { limitsOf } from "../../clock/timesIn";
import { db } from "../../firebase";
import { enterPoints, lockedAt, taskFor } from "../../scoreboard/data";
import { setDisplay } from "../../session";
import type { Display, JumperLook, ScoreboardTask, Session } from "../../types";
import { decodePage, type Stroke } from "../../drawing/strokes";
import { drawRound } from "../drawRound";
import { WOOLS, knit } from "./knit";
import { JUMPER_WORDS } from "./words";

/** 3 minutes, used when the task's words give none. */
export const DEFAULT_MS = 180_000;
/** The time the host set in ✎, else the one the task's words give, else 3 minutes. */
export const limitOf = (task: ScoreboardTask | undefined) => limitsOf(task)[0]?.ms ?? DEFAULT_MS;

/** The round. `looks` (who wears what) belongs to it, so starting afresh takes the old jumpers off. */
export const uglyJumperRound = drawRound("uglyJumper", limitOf, ["looks"]);
export const { dataOf, started, closed, running, holdsScreen, sentCount, useRemaining, useGuestRound, startClock, endNow } = uglyJumperRound;
/** Sent by the guest, or in at time. */
export const uglyJumperStatus = uglyJumperRound.status;
export const wordsOf = (session: Session) => uglyJumperRound.taskOf(session)?.text ?? JUMPER_WORDS;

const path = (code: string) => `sessions/${code}/games/uglyJumper`;

/** A guest's stitches, a stroke for each drag, from the session. */
export const stitchesOf = (session: Session, uid: string): Stroke[] => decodePage(dataOf(session).pages?.[uid]?.p1, WOOLS.length);

/** A jumper and who wears it, by the wearer. */
export interface Look extends JumperLook { wearer: string }

/** Who wears what, in runway order. Empty until the runway starts. */
export const looksOf = (session: Session): Look[] =>
  Object.entries(session.games?.uglyJumper?.looks ?? {}).map(([wearer, l]) => ({ ...l, wearer })).sort((a, b) => a.order - b.order);

/** A guest as the looks know them: their scoreboard contestant, so it stays theirs on a new phone, or their phone if they have none. */
export const lookId = (session: Session, uid: string) => {
  const c = session.players?.[uid]?.contestant;
  return c && session.scoreboard?.contestants?.[c] ? c : uid;
};

export const nameOf = (session: Session, id: string) =>
  session.scoreboard?.contestants?.[id]?.name ?? session.players?.[id]?.name ?? "Someone";

/** The jumpers put on so far, by scoreboard contestant: the scoreboard dresses their headshot in it for the rest of the night. */
export const jumpersWorn = (session: Session): Record<string, string> =>
  Object.fromEntries(looksOf(session).filter((l) => l.on).map((l) => [l.wearer, l.knit]));

/**
 * Hands every jumper to the guest on the designer's left: the next one on the host's guest list, and the last one's to the
 * first. Nobody wears their own (unless they're alone).
 */
export function dealJumpers(session: Session): Record<string, JumperLook> {
  const place = (uid: string) => session.scoreboard?.contestants?.[session.players![uid]!.contestant ?? ""]?.order ?? Infinity;
  const guests = Object.entries(session.players ?? {})
    .sort(([a, p], [b, q]) => (place(a) === place(b) ? (p.joinedAt ?? 0) - (q.joinedAt ?? 0) : place(a) - place(b)))
    .map(([uid]) => uid);
  return Object.fromEntries(guests.map((uid, i) => [
    lookId(session, guests[(i + 1) % guests.length]!),
    { by: lookId(session, uid), knit: knit(stitchesOf(session, uid)), order: i },
  ]));
}

/**
 * The runway's beats (`display.out`): two for each jumper, walking then worn, and one last for everybody.
 */
export const beatOf = (display: Display, looks: number) => {
  const out = display.out ?? 0;
  return { at: Math.min(Math.floor(out / 2), Math.max(0, looks - 1)), worn: out % 2 === 1, everyone: out >= looks * 2 };
};

/** Host: puts one beat of the runway on the big screen. */
export const showBeat = (code: string, out: number) => setDisplay(code, { step: "runway", out });

/** Host: hands the jumpers out (once: they stay as dealt) and sends the first one down the runway. */
export async function startRunway(code: string, session: Session) {
  await update(ref(db(), path(code)), { looks: dealJumpers(session) });
  await showBeat(code, 0);
}

/** Host: puts a jumper on its wearer, on the big screen and on the scoreboard from now on. Their phone asks how much they hate it. */
export async function putOn(code: string, look: Look, out: number) {
  await set(ref(db(), `${path(code)}/looks/${look.wearer}/on`), true);
  await showBeat(code, out);
}

/** Guest: how much they hate the jumper they're in, 1 to 5. Once. */
export const sendHate = (code: string, wearer: string, hate: number) => set(ref(db(), `${path(code)}/looks/${wearer}/hate`), hate);

/**
 * Host remote: each wearer's hate becomes the designer's points, as it comes in. Only the host remote does it, so two
 * screens never write over each other. Points the host gave first stay, and nothing changes on a locked party.
 */
export function useHateCounter(code: string, session: Session) {
  const board = session.scoreboard;
  const id = taskFor(board, "uglyJumper");
  const due = id && lockedAt(board) === undefined ? looksOf(session).filter((l) => l.hate && !l.counted) : [];
  const key = due.map((l) => `${l.wearer}:${l.hate}`).join();
  useEffect(() => {
    if (!id || !due.length) return;
    const given: Record<string, number> = {};
    for (const l of due) if (board?.contestants?.[l.by] && board.tasks?.[id]?.given?.[l.by] === undefined) given[l.by] = l.hate!;
    if (Object.keys(given).length) void enterPoints(code, board, session.display?.step === "scoreboard", id, { given });
    void update(ref(db(), path(code)), Object.fromEntries(due.map((l) => [`looks/${l.wearer}/counted`, true])));
  }, [key, code, id]);
}
