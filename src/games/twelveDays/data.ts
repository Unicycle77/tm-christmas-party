import { ref, set, update } from "firebase/database";
import { db } from "../../firebase";
import { setDisplay } from "../../session";
import type { SubmissionStatus } from "../../submission";
import type { Session, TwelveDaysData } from "../../types";
import { DAYS, dayFromKey, dayKey } from "./days";
import { SONG } from "./song";

const path = (code: string) => `sessions/${code}/games/twelveDays`;

/** The task's words, a paragraph a line, the "-" line kept (the show's way of splitting what's read out from the rules). */
export const TWELVE_DAYS_WORDS = [
  "Photograph your day of Christmas.",
  "-",
  "Your phone will deal you a day. Photograph its gifts, with exactly that many things.",
  "Send one photo for each day you're dealt.",
  "A point off if the count is wrong.",
  "You have 5 minutes.",
].join("\n");

/** What a new The twelve days task on the list starts with. */
export const twelveDaysDefaults = () => ({ text: TWELVE_DAYS_WORDS });

export const dataOf = (session: Session): TwelveDaysData => session.games?.twelveDays ?? {};

/** A guest's days, lowest first. */
export const daysOf = (session: Session, uid: string): number[] =>
  Object.keys(dataOf(session).dealt?.[uid] ?? {}).map(dayFromKey).filter((n): n is number => !!n).sort((a, b) => a - b);

/** A guest's photo of one of their days. */
export const photoOf = (session: Session, uid: string, day: number): string | undefined => dataOf(session).media?.[uid]?.[dayKey(day)];

/** The guests who have a day, in the order they joined. */
export function holdersOf(session: Session, day: number): string[] {
  const dealt = dataOf(session).dealt ?? {};
  return Object.entries(session.players ?? {}).filter(([uid]) => dealt[uid]?.[dayKey(day)])
    .sort(([, a], [, b]) => (a.joinedAt ?? 0) - (b.joinedAt ?? 0)).map(([uid]) => uid);
}

/** What the TV shows for a day: everyone who has it, with their photo if they sent one. */
export const entriesOf = (session: Session, day: number) =>
  holdersOf(session, day).map((uid) => ({ uid, name: session.players?.[uid]?.name ?? "", photo: photoOf(session, uid, day) }));

/** Sent once there's a photo for every day the guest was dealt. Nothing dealt yet: waiting. */
export function twelveDaysStatus(session: Session, uid: string): SubmissionStatus {
  const days = daysOf(session, uid);
  return days.length && days.every((d) => photoOf(session, uid, d)) ? "submitted" : "waiting";
}

/** Every photo sent, for the main screen to fetch ahead of the song. */
export const allPhotos = (session: Session): string[] =>
  Object.values(dataOf(session).media ?? {}).flatMap((m) => Object.values(m ?? {})).filter(Boolean);

/** The days nobody in the party has been dealt. */
export const undealtOf = (session: Session) => DAYS.map((d) => d.n).filter((n) => !holdersOf(session, n).length);

const shuffle = <T,>(xs: T[]) => xs.map((x) => [Math.random(), x] as const).sort(([a], [b]) => a - b).map(([, x]) => x);

/**
 * Host: deals a day to every guest who has none, at random, from the days nobody has. With more than twelve guests the
 * days go round again, the ones with fewest guests first, so two guests can share a day (the TV shows both photos).
 */
export function dealDays(code: string, session: Session) {
  const players = Object.keys(session.players ?? {});
  const count = new Map(DAYS.map((d) => [d.n, holdersOf(session, d.n).length]));
  const u: Record<string, true> = {};
  for (const uid of shuffle(players.filter((p) => !daysOf(session, p).length))) {
    const fewest = Math.min(...count.values());
    const day = shuffle([...count].filter(([, c]) => c === fewest).map(([n]) => n))[0]!;
    count.set(day, fewest + 1);
    u[`dealt/${uid}/${dayKey(day)}`] = true;
  }
  return update(ref(db(), path(code)), u);
}

/** Host: deals the days nobody has as second days, one each to the guests with the fewest days, until they run out. */
export function dealTheRest(code: string, session: Session) {
  const counts = new Map(Object.keys(session.players ?? {}).map((uid) => [uid, daysOf(session, uid).length]));
  const u: Record<string, true> = {};
  for (const day of shuffle(undealtOf(session))) {
    if (!counts.size) break;
    const fewest = Math.min(...counts.values());
    const uid = shuffle([...counts].filter(([, c]) => c === fewest).map(([id]) => id))[0]!;
    counts.set(uid, fewest + 1);
    u[`dealt/${uid}/${dayKey(day)}`] = true;
  }
  return update(ref(db(), path(code)), u);
}

/** Host: takes back a day (and its photo), for the guest or the day to be dealt again. */
export const takeBack = (code: string, uid: string, day: number) =>
  update(ref(db(), path(code)), { [`dealt/${uid}/${dayKey(day)}`]: null, [`media/${uid}/${dayKey(day)}`]: null });

/** The song, read at database time `now`: where it is, in seconds, and whether it's still going. */
export function songAt(session: Session, now: number) {
  const sing = dataOf(session).sing;
  if (!sing) return { started: false, playing: false, s: -1 };
  const s = (now - sing.at) / 1000;
  return { started: true, playing: !sing.stopped && s < SONG.length, s, stopped: !!sing.stopped };
}

/** Sung (or singing): the photos are final, and the round's controls take over the host's page. */
export const sung = (session: Session) => !!dataOf(session).sing;

/** The main screen rings the carol while the song is up and hasn't been stopped (the jukebox pauses for it). */
export function ringing(session: Session) {
  const sing = dataOf(session).sing;
  return session.display?.step === "days" && !session.display.day && !!sing && !sing.stopped;
}

/** How long the host's tap waits before the first note, so every screen has the song before it starts. */
const LEAD_IN = 1500;

/** Host: starts the song on the big screen from verse `verse` (1: the start), a moment from now. */
export async function sing(code: string, offset: number, verse = 1) {
  const at = Date.now() + offset + LEAD_IN - (SONG.verses[verse - 1] ?? 0) * 1000;
  await set(ref(db(), `${path(code)}/sing`), { at });
  await setDisplay(code, { step: "days" });
}

/** Host: stops the song where it is; the TV shows every day's photos. */
export const stopSong = (code: string) => set(ref(db(), `${path(code)}/sing/stopped`), true);

/** Host: one day's photos big on the TV, or (undefined) back to the board of all twelve. */
export const lookAt = (code: string, day: number | undefined) => setDisplay(code, day ? { step: "days", day } : { step: "days" });
