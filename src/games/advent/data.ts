import { get, onValue, ref, set, update } from "firebase/database";
import { useEffect, useState } from "react";
import { db } from "../../firebase";
import { submitMedia } from "../../media";
import { enterPoints, taskFor } from "../../scoreboard/data";
import type { AdventData, Session } from "../../types";
import { DOORS, DOOR_NUMBERS, MAX_PROMPT, ROUND_MS, builtIn, dealDoors, doorKey, roundsFor } from "./doors";

const path = (code: string) => `sessions/${code}/games/advent`;
export const dataOf = (session: Session): AdventData => session.games?.advent ?? {};

/** The calendar is on the run of show, so its prompts are worth setting up. */
export const adventPlanned = (session: Session) => !!taskFor(session.scoreboard, "advent");

/** A photo taken as the bells ring still counts if it lands this soon after. The database rules allow the same. */
export const GRACE_MS = 20_000;
/** From the host's tap to the first door, so every screen has the news before the bells. */
const LEAD_IN = 1000;

/* ---- the rounds, all worked out from when the doors started opening, so nobody has to press anything ---- */

export type Phase = "before" | "opening" | "judging";
export interface Round {
  phase: Phase;
  /** The round on now, from 0, and how many there are. */
  round: number;
  rounds: number;
  /** Until the next door (or the end, in the last round), in ms. */
  left: number;
  held: boolean;
  /** The time is up, but photos from the last doors can still land. */
  settling: boolean;
}

/** Where the calendar is at database time `now`. */
export function roundAt(session: Session, now: number): Round {
  const { startedAt, heldAt, finished, rounds = DOORS } = dataOf(session);
  const held = heldAt !== undefined;
  if (startedAt === undefined) return { phase: "before", round: 0, rounds, left: 0, held: false, settling: false };
  const t = Math.max(0, (held ? heldAt : now) - startedAt);
  const round = Math.floor(t / ROUND_MS);
  if (finished || round >= rounds) return { phase: "judging", round: rounds, rounds, left: 0, held: false, settling: !finished && t < rounds * ROUND_MS + GRACE_MS };
  return { phase: "opening", round, rounds, left: (round + 1) * ROUND_MS - t, held, settling: false };
}
/** Something on screen depends on the time: while the doors open, and while the last photos land. */
export const ticking = (session: Session) => {
  const { startedAt, finished, view, lineup } = dataOf(session);
  return startedAt !== undefined && !finished && !view && !lineup;
};

/** The door a guest is at in a round (undefined: they're sitting it out, or came too late to play). */
export const doorIn = (session: Session, uid: string, round: number): number | undefined =>
  DOOR_NUMBERS.find((n) => dataOf(session).turns?.[uid]?.[doorKey(n)] === round);
/** The guests playing, who were here when the doors started opening. */
export const playersIn = (session: Session) => Object.keys(dataOf(session).turns ?? {}).filter((uid) => session.players?.[uid]);
/** Who's at a door in a round. */
export const guestAt = (session: Session, door: number, round: number) => playersIn(session).find((uid) => doorIn(session, uid, round) === door);
export const sittingOut = (session: Session, round: number) => playersIn(session).filter((uid) => doorIn(session, uid, round) === undefined);

export const photoOf = (session: Session, uid: string, door: number): string | undefined => dataOf(session).media?.[uid]?.[doorKey(door)];
export const allPhotos = (session: Session): string[] => Object.values(dataOf(session).media ?? {}).flatMap((m) => Object.values(m ?? {}));

/** Everyone who can play now: in the party, and not marked as watching. */
export const guestsReady = (session: Session) => Object.entries(session.players ?? {}).filter(([, p]) => !p.notPlaying).map(([uid]) => uid);

/* ---- the judging: a door at a time, without names until the host has picked ---- */

/** A photo in a door's line-up: its letter, and whose it is (kept off every screen until the door is won). */
export interface Entry { uid: string; letter: string; name: string; photo: string }

/** A door's photos in the order they were shuffled into when it was opened for judging, lettered. */
export const lineupOf = (session: Session, door: number): Entry[] =>
  (dataOf(session).lineup?.[doorKey(door)] ?? []).flatMap((uid, i) => {
    const photo = photoOf(session, uid, door);
    return photo ? [{ uid, letter: String.fromCharCode(65 + i), name: session.players?.[uid]?.name ?? "Someone", photo }] : [];
  });
/** Those who had this door and sent nothing. */
export const nothingFrom = (session: Session, door: number) =>
  playersIn(session).filter((uid) => dataOf(session).turns?.[uid]?.[doorKey(door)] !== undefined && !photoOf(session, uid, door)).map((uid) => session.players![uid]!.name);

/** The door has been judged, with a winner or none. */
export const judged = (session: Session, door: number) => dataOf(session).won?.[doorKey(door)] !== undefined;
export const winnerOf = (session: Session, door: number): Entry | undefined => {
  const uid = dataOf(session).won?.[doorKey(door)];
  return uid ? lineupOf(session, door).find((e) => e.uid === uid) : undefined;
};
export const nextToJudge = (session: Session) => DOOR_NUMBERS.find((n) => !judged(session, n));
/** Every door is judged and the last one is in the tree: the star is lit. */
export const allJudged = (session: Session) => nextToJudge(session) === undefined;

/** What the prompt says, once the door has been opened for judging. */
export const promptOf = (session: Session, door: number) => dataOf(session).prompts?.[doorKey(door)] ?? builtIn(door);

export type Beat = { door: number; show: "prompt" } | { door: number; show: "photo"; entry: Entry; nth: number; of: number } | { door: number; show: "all" };
/** What's up of the door being judged: its prompt, one photo, or all of them. Undefined: the tree. */
export function beatOf(session: Session): Beat | undefined {
  const view = dataOf(session).view;
  if (!view) return undefined;
  const photos = lineupOf(session, view.door);
  if (view.at === 0) return { door: view.door, show: "prompt" };
  const entry = photos[view.at - 1];
  return entry ? { door: view.door, show: "photo", entry, nth: view.at, of: photos.length } : { door: view.door, show: "all" };
}

/** Doors won, most first. */
export function standingsOf(session: Session) {
  const wins = new Map<string, { name: string; n: number }>();
  for (const d of DOOR_NUMBERS) {
    const w = winnerOf(session, d);
    if (w) wins.set(w.uid, { name: w.name, n: (wins.get(w.uid)?.n ?? 0) + 1 });
  }
  return [...wins].map(([uid, w]) => ({ uid, ...w })).sort((a, b) => b.n - a.n || a.name.localeCompare(b.name));
}

/* ---- the host's writes ---- */

const shuffle = <T,>(xs: T[]) => xs.map((x) => [Math.random(), x] as const).sort(([a], [b]) => a - b).map(([, x]) => x);
/** With the calendar on the big screen, as every write to the display does it. */
const onStage = { display: { step: "advent" }, conversion: null, "clock/shown": null };

/** Host: the first doors open, on every phone. Anything from a go before this one is cleared. */
export function openDoors(code: string, session: Session, offset: number) {
  const guests = guestsReady(session);
  return update(ref(db(), `sessions/${code}`), {
    "games/advent": { startedAt: Date.now() + offset + LEAD_IN, rounds: roundsFor(guests.length), turns: dealDoors(shuffle(guests)) },
    ...onStage,
  });
}
export const pause = (code: string, now: number) => set(ref(db(), `${path(code)}/heldAt`), now);
export function carryOn(code: string, session: Session, now: number) {
  const { startedAt, heldAt } = dataOf(session);
  if (startedAt === undefined || heldAt === undefined) return;
  return update(ref(db(), path(code)), { startedAt: startedAt + Math.max(0, now - heldAt), heldAt: null });
}
/** Host: no more doors, straight to the judging. */
export const finishNow = (code: string) => update(ref(db(), path(code)), { finished: true, heldAt: null });

/** Host: opens a door for judging: its photos are shuffled and lettered, and its prompt goes up for the room. */
export function judgeDoor(code: string, session: Session, door: number, prompt: string) {
  const k = doorKey(door);
  const sent = playersIn(session).filter((uid) => photoOf(session, uid, door));
  return update(ref(db(), `sessions/${code}`), {
    ...(!dataOf(session).lineup?.[k] && { [`games/advent/lineup/${k}`]: shuffle(sent) }),
    [`games/advent/prompts/${k}`]: prompt,
    // no photo can land from here on, so the letters stay put
    "games/advent/finished": true,
    "games/advent/view": { door, at: judged(session, door) ? sent.length + 1 : 0 },
    ...onStage,
  });
}
export const showBeat = (code: string, door: number, at: number) =>
  update(ref(db(), `sessions/${code}`), { "games/advent/view": { door, at }, ...onStage });

/** Host: this photo wins the door ("" when nobody sent one), and the names go up. `null` takes it back. */
export const pickWinner = (code: string, door: number, uid: string | null) => set(ref(db(), `${path(code)}/won/${doorKey(door)}`), uid);

/** Host: back to the tree. Once every door is judged, a point for each one goes on the scoreboard (again, if a winner was changed). */
export async function toTree(code: string, session: Session, won: Record<string, string> = dataOf(session).won ?? {}) {
  await update(ref(db(), `sessions/${code}`), { "games/advent/won": won, "games/advent/view": null, "games/advent/last": dataOf(session).view?.door ?? null, ...onStage });
  const id = taskFor(session.scoreboard, "advent");
  if (!id || DOOR_NUMBERS.some((n) => won[doorKey(n)] === undefined)) return;
  const given: Record<string, number> = {};
  for (const uid of playersIn(session)) {
    const c = session.players?.[uid]?.contestant;
    if (c && session.scoreboard?.contestants?.[c]) given[c] = Object.values(won).filter((w) => w === uid).length;
  }
  await enterPoints(code, session.scoreboard, false, id, { given });
}

/* ---- the prompts, kept outside the session (adventDoors/{code}) so no guest can read one before their door opens ---- */

/** What the database holds at adventDoors/{code}, by door number: only the prompts the host has written themselves. */
export const ownDoors = (v: unknown): Record<number, string> => {
  const own = (v ?? {}) as Record<string, string>;
  return Object.fromEntries(DOOR_NUMBERS.flatMap((n) => { const text = own[doorKey(n)]; return text ? [[n, text]] : []; }));
};
/** Host: the prompts they've written themselves. Undefined while loading; the built-in ones fill the rest (see `behind`). */
export function useOwnDoors(code: string): Record<number, string> | undefined {
  const [own, setOwn] = useState<Record<number, string>>();
  useEffect(() => {
    setOwn(undefined);
    return onValue(ref(db(), `adventDoors/${code}`), (s) => setOwn(ownDoors(s.val())), () => setOwn({}));
  }, [code]);
  return own;
}
export const behind = (own: Record<number, string> | undefined, n: number) => own?.[n] ?? builtIn(n);

/** Host: writes a door's prompt. Emptied, or put back to the built-in words, it's the app's own again. */
export function writeDoor(code: string, n: number, text: string) {
  const t = text.trim().slice(0, MAX_PROMPT);
  return set(ref(db(), `adventDoors/${code}/${doorKey(n)}`), t && t !== builtIn(n) ? t : null);
}

/**
 * Guest: what's behind their door. The database only lets it be read once their round has come, by its own clock, so a phone
 * that asks a moment early asks again.
 */
export function usePrompt(code: string, door: number | undefined): string | undefined {
  const [got, setGot] = useState<{ door: number; text: string }>();
  useEffect(() => {
    if (!door) return;
    let gone = false, timer = 0;
    const ask = () => get(ref(db(), `adventDoors/${code}/${doorKey(door)}`))
      .then((s) => { if (!gone) setGot({ door, text: (s.val() as string | null) ?? builtIn(door) }); })
      .catch(() => { if (!gone) timer = window.setTimeout(ask, 700); });
    void ask();
    return () => { gone = true; window.clearTimeout(timer); };
  }, [code, door]);
  return got?.door === door ? got?.text : undefined;
}

export const sendPhoto = (code: string, uid: string, door: number, file: File, onProgress: (fraction: number) => void, signal: AbortSignal) =>
  submitMedia(code, "advent", uid, doorKey(door), file, onProgress, { signal });
