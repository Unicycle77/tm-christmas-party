import { ref, set, update } from "firebase/database";
import { useEffect } from "react";
import { limitsOf } from "../../clock/timesIn";
import { db } from "../../firebase";
import { clearLastRound, enterPoints, lockedAt, taskFor } from "../../scoreboard/data";
import { useServerNow } from "../../serverTime";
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
export const { dataOf, started, closed, running, holdsScreen, sentCount, useRemaining, useGuestRound, endNow } = uglyJumperRound;
/** Host: "Your time starts now". Everything on Points from a round before goes: these are new jumpers. */
export async function startRound(code: string, session: Session, offset: number) {
  await clearLastRound(code, session, "uglyJumper", ["given", "dq", "bonus"]);
  await uglyJumperRound.startClock(code, session, offset);
}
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
 * The runway's beats (`display.out`): two for each jumper, walking then worn, one for everybody, and one more once their
 * scores go up (`scoresAt`, when "Show the scores" was tapped).
 */
export const beatOf = (display: Display, looks: number) => {
  const out = display.out ?? 0;
  return { at: Math.min(Math.floor(out / 2), Math.max(0, looks - 1)), worn: out % 2 === 1, everyone: out >= looks * 2, scoresAt: out > looks * 2 ? display.revealAt : undefined };
};

/** The scores going up, in ms after "Show the scores": the first, the gap to each one after it, and the longer wait before the winner (as Snowflake's). */
const FIRST_MS = 800;
const NEXT_MS = 1200;
const WINNER_WAIT_MS = 2400;
/** A score landing. */
const LAND_MS = 1300;

/** The most hated: the winner's jumper, or several if they tie. */
export const isMost = (looks: Look[], look: Look) => !!look.hate && look.hate === Math.max(...looks.map((l) => l.hate ?? 0));

/** When each score lands, by wearer: the least hated first, then a pause, then the most hated (tied ones together). One nobody has scored has no time. */
export function scoreTimes(looks: Look[]) {
  const at: Record<string, number> = {};
  let t = FIRST_MS;
  const scored = looks.filter((l) => l.hate);
  const rest = scored.filter((l) => !isMost(looks, l)).sort((a, b) => a.hate! - b.hate!);
  for (const l of rest) { at[l.wearer] = t; t += NEXT_MS; }
  if (rest.length) t += WINNER_WAIT_MS - NEXT_MS;
  for (const l of scored) if (isMost(looks, l)) at[l.wearer] = t;
  return { at, done: scored.length ? t + LAND_MS : 0 };
}

/** Whether the scores are up on the TV and have all landed: the host's gold is "Done". */
export function scoresLanded(session: Session, now: number) {
  if (session.game !== "uglyJumper" || session.display?.step !== "runway") return false;
  const looks = looksOf(session);
  const { scoresAt } = beatOf(session.display, looks.length);
  return looks.length > 0 && scoresAt !== undefined && now >= scoresAt + scoreTimes(looks).done;
}

/** Whether the host may know the scores: they've landed on the TV at some point, or the party is completed. Until then nobody does but the wearers. */
export const scoresKnown = (session: Session, now: number) =>
  lockedAt(session.scoreboard) !== undefined || looksOf(session).some((l) => l.counted) || scoresLanded(session, now);

/** Host: puts one beat of the runway on the big screen. */
export const showBeat = (code: string, out: number) => setDisplay(code, { step: "runway", out });

/** Host: the scores go up over everybody, from `revealAt` (database time). A time long gone puts them all up at once. */
export const showScores = (code: string, looks: number, revealAt: number) => setDisplay(code, { step: "runway", out: looks * 2 + 1, revealAt });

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
 * Host remote: each wearer's hate becomes the designer's points once the scores have landed on the TV, so Points doesn't
 * give them away, or once the game is over if the host never showed them. One sent after that counts as it comes in. Only
 * the host remote does it, so two screens never write over each other. Points the host gave first stay, and nothing changes
 * on a locked party. Off the run of show there are no points, only the note that the scores have been seen (`counted`).
 */
export function useHateCounter(code: string, session: Session) {
  const board = session.scoreboard;
  const id = taskFor(board, "uglyJumper");
  const waiting = lockedAt(board) === undefined ? looksOf(session).filter((l) => l.hate && !l.counted) : [];
  const now = useServerNow(waiting.length > 0 && session.display?.step === "runway");
  const due = session.game !== "uglyJumper" || scoresKnown(session, now) ? waiting : [];
  const key = due.map((l) => `${l.wearer}:${l.hate}`).join();
  useEffect(() => {
    if (!due.length) return;
    const given: Record<string, number> = {};
    if (id) for (const l of due) if (board?.contestants?.[l.by] && board.tasks?.[id]?.given?.[l.by] === undefined) given[l.by] = l.hate!;
    if (id && Object.keys(given).length) void enterPoints(code, board, session.display?.step === "scoreboard", id, { given });
    void update(ref(db(), path(code)), Object.fromEntries(due.map((l) => [`looks/${l.wearer}/counted`, true])));
  }, [key, code, id]);
}
