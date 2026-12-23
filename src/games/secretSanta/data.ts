import { onValue, ref, remove, set, update } from "firebase/database";
import { useEffect, useState } from "react";
import { limitsOf } from "../../clock/timesIn";
import { db } from "../../firebase";
import { submitMedia } from "../../media";
import { clearLastRound, enterPoints, taskFor } from "../../scoreboard/data";
import type { SantaData, SantaPresent, Session } from "../../types";

const path = (code: string) => `sessions/${code}/games/secretSanta`;
export const dataOf = (session: Session): SantaData => session.games?.secretSanta ?? {};

/** 3 minutes, used when the task's words give none. */
const DEFAULT_MS = 180_000;
/** The time the host set in ✎, else the one the task's words give, else 3 minutes. */
export const limitFor = (session: Session) => {
  const id = taskFor(session.scoreboard, "secretSanta");
  return limitsOf(id ? session.scoreboard?.tasks?.[id] : undefined)[0]?.ms ?? DEFAULT_MS;
};
/** A photo taken as the time runs out still counts if it lands this soon after. The database rules allow the same. */
const GRACE_MS = 20_000;
/** The most a gift tag can say: it's read out loud, off a tag. The database rules allow the same. */
export const MAX_MESSAGE = 80;
/** A present and a guess need two people. */
export const MIN_GUESTS = 2;

/* ---- where the task is ---- */

export type Phase = "before" | "hunting" | "unwrapping" | "judging" | "guesses" | "results";

export function phaseOf(session: Session, now: number): Phase {
  const { startedAt, endsAt = 0, up, judging, ranking, results } = dataOf(session);
  if (startedAt === undefined) return "before";
  if (results) return "results";
  if (ranking) return "guesses";
  if (judging) return "judging";
  return up === undefined && now < endsAt ? "hunting" : "unwrapping";
}
export const timeLeft = (session: Session, now: number) => Math.max(0, (dataOf(session).endsAt ?? 0) - now);
/** Something on screen depends on the time: the hunt's clock, and the last photos landing after it. */
export const ticking = (session: Session) => {
  const { startedAt, up, judging, ranking, results } = dataOf(session);
  return startedAt !== undefined && up === undefined && !judging && !ranking && !results;
};

/** Everyone who can play now: in the party, and not marked as watching. */
export const guestsReady = (session: Session) => Object.entries(session.players ?? {}).filter(([, p]) => !p.notPlaying).map(([uid]) => uid);
/** Everyone whose name was drawn and who is still here, in the order their presents are opened. */
export const playersIn = (session: Session) => (dataOf(session).order ?? []).filter((uid) => session.players?.[uid]);

export const nameOf = (session: Session, uid: string | undefined) => (uid && session.players?.[uid]?.name) || "Someone";
export const contestantOf = (session: Session, uid: string | undefined) => session.scoreboard?.contestants?.[(uid && session.players?.[uid]?.contestant) || ""];

export const presentFor = (session: Session, to: string): SantaPresent => dataOf(session).presents?.[to] ?? {};
/** A photo is a present: whatever wasn't wrapped when the time ran out counts as it was. */
export const sentFor = (session: Session, to: string) => !!presentFor(session, to).photo;
/** Those whose present is wrapped, in the order they landed under the tree. */
export const wrappedFor = (session: Session) =>
  playersIn(session).filter((to) => presentFor(session, to).wrapped).sort((a, b) => presentFor(session, a).wrapped! - presentFor(session, b).wrapped!);
/** Every present is wrapped, so there's nothing left to wait for. */
export const everyoneIn = (session: Session) => playersIn(session).length > 0 && playersIn(session).every((to) => presentFor(session, to).wrapped);
/** The time is up, but somebody's photo can still land. */
export const settling = (session: Session, now: number) => {
  const { endsAt = 0, up } = dataOf(session);
  return up === undefined && now >= endsAt && now < endsAt + GRACE_MS && playersIn(session).some((to) => !presentFor(session, to).wrapped);
};
export const allPhotos = (session: Session): string[] => Object.values(dataOf(session).presents ?? {}).flatMap((p) => p.photo ?? []);

/* ---- the unwrapping ---- */

/** Whose present is up, if they're still here. */
export const upNow = (session: Session) => {
  const { up } = dataOf(session);
  return up && playersIn(session).includes(up) ? up : undefined;
};
export const isOpen = (session: Session, to: string) => !!dataOf(session).opened?.[to];
/** They've guessed, or the host skipped it. */
export const hasGuessed = (session: Session, to: string) => dataOf(session).guesses?.[to] !== undefined;
export const nextUp = (session: Session) => playersIn(session).find((to) => !isOpen(session, to) || !hasGuessed(session, to));

/* ---- the points and the guesses ---- */

/** Best first: 5, 4, 3 and 2, then 1 for any other present, and nothing for sending nothing. */
export const RANKED = [5, 4, 3, 2] as const;
/** How many presents the host can put in order. */
export const toRank = (session: Session) => Math.min(RANKED.length, playersIn(session).filter((to) => sentFor(session, to)).length);
export const pointsFor = (session: Session, to: string, ranking = dataOf(session).ranking ?? []) =>
  sentFor(session, to) ? RANKED[ranking.indexOf(to)] ?? 1 : 0;

/** The guesses to show, in the order the presents were opened. A skipped one has nothing to show. */
export const guessers = (session: Session) => playersIn(session).filter((to) => dataOf(session).guesses?.[to]);
/** Whether the room has been told who it was. */
export const isTold = (session: Session, to: string) => dataOf(session).santas?.[to] !== undefined;
export const guessedRight = (session: Session, to: string) => {
  const { guesses, santas } = dataOf(session);
  return !!guesses?.[to] && guesses[to] === santas?.[to];
};

/** A line of the results: a Santa, and the present they gave. */
export interface Result { by: string; to: string; photo?: string; points: number; bonus: boolean; best: boolean }
/** Every Santa who is still here, best present first. */
export function resultsOf(session: Session): Result[] {
  const { santas = {}, ranking = [] } = dataOf(session);
  return Object.entries(santas)
    .filter(([, by]) => session.players?.[by])
    .map(([to, by]) => ({ by, to, photo: presentFor(session, to).photo, points: pointsFor(session, to), bonus: guessedRight(session, by), best: ranking[0] === to }))
    .sort((a, b) => b.points - a.points || Number(b.best) - Number(a.best) || Number(b.bonus) - Number(a.bonus) || nameOf(session, a.by).localeCompare(nameOf(session, b.by)));
}

/* ---- the draw: who gives to whom, outside the session (santaDraws/{code}) so no guest can look it up ---- */

/** Each guest's name to buy for, by giver. */
export type Draw = Record<string, string>;
export const santaOf = (draw: Draw, to: string) => Object.keys(draw).find((by) => draw[by] === to);

const shuffle = <T,>(xs: readonly T[]) => xs.map((x) => [Math.random(), x] as const).sort(([a], [b]) => a - b).map(([, x]) => x);
/** Everybody gives one and gets one, never their own: shuffled until nobody has drawn themselves. */
export function drawNames(uids: readonly string[]): Draw {
  for (;;) {
    const to = shuffle(uids);
    if (uids.every((uid, i) => to[i] !== uid)) return Object.fromEntries(uids.map((uid, i) => [uid, to[i]!]));
  }
}

/** Host: the whole draw. Undefined while loading. No screen says any of it before its reveal. */
export function useDraw(code: string): Draw | undefined {
  const [draw, setDraw] = useState<Draw>();
  useEffect(() => onValue(ref(db(), `santaDraws/${code}`), (s) => setDraw((s.val() as Draw | null) ?? {}), () => setDraw(undefined)), [code]);
  return draw;
}
/** Guest: who they're buying for. The database lets each phone read only its own. */
export function useMyDraw(code: string, uid: string): string | undefined {
  const [to, setTo] = useState<string>();
  useEffect(() => {
    setTo(undefined);
    return onValue(ref(db(), `santaDraws/${code}/${uid}`), (s) => setTo((s.val() as string | null) ?? undefined), () => {});
  }, [code, uid]);
  return to;
}

/* ---- the guest's writes ---- */

/** Santa: their photo goes up as soon as it's taken, under the name of whoever it's for, so the party never says who sent it. */
export const sendPhoto = (code: string, uid: string, to: string, file: File, onProgress: (fraction: number) => void, signal: AbortSignal) =>
  submitMedia(code, "secretSanta", uid, "photo", file, onProgress, { signal, publish: (url) => update(ref(db(), `${path(code)}/presents/${to}`), { photo: url }) });
const cleaned = (message: string) => message.trim().slice(0, MAX_MESSAGE) || null;
/** Santa: the tag so far, kept as it's written in case the time runs out. */
export const saveMessage = (code: string, to: string, message: string) => update(ref(db(), `${path(code)}/presents/${to}`), { message: cleaned(message) });
/** Santa: wrapped, for good. */
export const wrap = (code: string, to: string, message: string, now: number) =>
  update(ref(db(), `${path(code)}/presents/${to}`), { message: cleaned(message), wrapped: now });

/** The recipient taps to unwrap their present (or the host does, if their phone can't). */
export const unwrap = (code: string, to: string) => set(ref(db(), `${path(code)}/opened/${to}`), true);
/** The recipient's guess, for good. "": the host skipped it. */
export const guess = (code: string, to: string, who: string) => set(ref(db(), `${path(code)}/guesses/${to}`), who);

/* ---- the host's writes ---- */

/** With Secret Santa on the big screen, as every write to the display does it. */
const onStage = { display: { step: "santa" }, conversion: null, "clock/shown": null };
const step = (code: string, patch: Record<string, unknown>) =>
  update(ref(db(), `sessions/${code}`), { ...Object.fromEntries(Object.entries(patch).map(([k, v]) => [`games/secretSanta/${k}`, v])), ...onStage });

export const backToStage = (code: string) => step(code, {});

/** Host: the names are drawn and the clock starts, in one write. Anything from a go before this one is cleared, its points and hat too. */
export async function startHunt(code: string, session: Session, offset: number) {
  const guests = guestsReady(session);
  if (guests.length < MIN_GUESTS) return;
  const now = Date.now() + offset;
  await clearLastRound(code, session, "secretSanta", ["given", "bonus"]);
  await update(ref(db()), {
    [`santaDraws/${code}`]: drawNames(guests),
    [path(code)]: { startedAt: now, endsAt: now + limitFor(session), order: shuffle(guests) },
    ...Object.fromEntries(Object.entries(onStage).map(([k, v]) => [`sessions/${code}/${k}`, v])),
  });
}
/** Host: no more time. Photos on their way still land. */
export const stopClock = (code: string, now: number) => set(ref(db(), `${path(code)}/endsAt`), now);
export const putUp = (code: string, to: string) => step(code, { up: to });
export const allTogether = (code: string) => step(code, { judging: true });
/** Host: the presents in order, best first (up to four; the database keeps no empty list, so "" when there were none). The points wait for the results. */
export const rank = (code: string, ranking: string[]) => step(code, { ranking: ranking.length ? ranking : [""] });
/** Host: back to the presents, to change the order. */
export const rankAgain = (code: string) => step(code, { ranking: null, reveal: null });
export const showGuess = (code: string, to: string) => step(code, { reveal: to });
/** Host: who it really was, for the room ("" if their Santa has gone home). */
export const tellSanta = (code: string, to: string, draw: Draw) => step(code, { reveal: to, [`santas/${to}`]: santaOf(draw, to) ?? "" });

/** Host: every Santa, on one screen. The points go on the scoreboard, and the best present's giver gets the Santa hat. */
export async function showResults(code: string, session: Session, draw: Draw) {
  const data = dataOf(session);
  const santas = Object.fromEntries(Object.entries(draw).map(([by, to]) => [to, by]));
  const done: Session = { ...session, games: { ...session.games, secretSanta: { ...data, santas } } };
  const best = santas[data.ranking?.[0] ?? ""];
  await step(code, { santas, reveal: null, results: true, hat: (best && session.players?.[best]?.contestant) || null });
  const id = taskFor(session.scoreboard, "secretSanta");
  if (!id) return;
  const given: Record<string, number> = {}, bonus: Record<string, number> = {};
  for (const r of resultsOf(done)) {
    const c = session.players?.[r.by]?.contestant;
    if (!c || !session.scoreboard?.contestants?.[c]) continue;
    given[c] = r.points;
    if (r.bonus) bonus[c] = 1;
  }
  await enterPoints(code, session.scoreboard, false, id, { given, bonus });
}

/** Clears the draw (with the rest of the task, when the scores are reset). */
export const clearDraw = (code: string) => remove(ref(db(), `santaDraws/${code}`));
