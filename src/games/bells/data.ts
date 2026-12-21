import { onValue, push, ref, remove, serverTimestamp, set, update } from "firebase/database";
import { useEffect, useState } from "react";
import { db } from "../../firebase";
import { setDisplay } from "../../session";
import type { BellsRound, BellsSecret, Session } from "../../types";
import { ALL_BELLS, bellsOf, type Carol } from "./carols";

/** The table is always 4 rows of 4 handbells. */
export const BELLS = 16;

const path = (code: string) => `sessions/${code}/games/bells`;

export const roundOf = (session: Session): BellsRound | undefined => session.games?.bells?.round;

const shuffle = <T,>(xs: T[]) => xs.map((x) => [Math.random(), x] as const).sort(([a], [b]) => a - b).map(([, x]) => x);

/** The carol's bells and decoys from the rest of the set to make 16, shuffled across the table. */
export function deal(carol: Carol): string[] {
  const needed = bellsOf(carol);
  const decoys = shuffle(ALL_BELLS.filter((n) => !needed.includes(n))).slice(0, BELLS - needed.length);
  return shuffle([...needed, ...decoys]);
}

/**
 * Which note is on which bell. Only the host and the main screen can read it (see the rules), so the player has
 * to find out by ringing; for anyone else, or before a go, this is null. Undefined while loading.
 */
export function useBellsSecret(code: string, enabled: boolean): BellsSecret | null | undefined {
  const [secret, setSecret] = useState<BellsSecret | null | undefined>(enabled ? undefined : null);
  useEffect(() => {
    if (!enabled) { setSecret(null); return; }
    setSecret(undefined);
    return onValue(ref(db(), `bellsSecrets/${code}`), (s) => setSecret(s.exists() ? (s.val() as BellsSecret) : null), () => setSecret(null));
  }, [code, enabled]);
  return secret;
}

/** Host: sets up a go on a fresh table (the secret first, so the main screen has it before the first ring). */
export async function startRound(code: string, player: string, carol: Carol) {
  await set(ref(db(), `bellsSecrets/${code}`), { board: deal(carol) });
  await set(ref(db(), `${path(code)}/round`), { player, carol: carol.id, startedAt: Date.now() });
  await set(ref(db(), `${path(code)}/played/${player}`), true);
  await setDisplay(code, { step: "bells" });
}

/** Host: the same player, carol and table again, from the first ring (the clock stops and resets). */
export const restartRound = (code: string, round: BellsRound) =>
  set(ref(db(), `${path(code)}/round`), { player: round.player, carol: round.carol, startedAt: Date.now() });

/** The player's phone: one ring of bell `i`. */
export const press = (code: string, i: number) =>
  push(ref(db(), `${path(code)}/round/presses`), { i, at: serverTimestamp() });

/** Main screen: where the go stands after a ring it has checked. */
export const recordPress = (code: string, result: Required<Pick<BellsRound, "progress" | "mistakes" | "firstAt" | "last">> & { doneAt: number | null }) =>
  update(ref(db(), `${path(code)}/round`), result);

/** Host: clears the go, ready to set up the next one. */
export async function newRound(code: string) {
  await setDisplay(code, { step: "list" });
  await Promise.all([remove(ref(db(), `${path(code)}/round`)), remove(ref(db(), `bellsSecrets/${code}`))]);
}

/** How long the go has taken: from the first ring to the last note, or to `now` while it's going. */
export const elapsedOf = (round: BellsRound, now: number): number =>
  round.firstAt ? Math.max(0, (round.doneAt ?? now) - round.firstAt) : 0;

/** "0:41.2" */
export function formatTime(ms: number): string {
  const tenths = Math.floor(ms / 100);
  const minutes = Math.floor(tenths / 600);
  const seconds = Math.floor((tenths % 600) / 10);
  return `${minutes}:${String(seconds).padStart(2, "0")}.${tenths % 10}`;
}

/** "0:42.3", "42.3" or "1:05" back to ms; undefined if it isn't a time. */
export function parseClock(text: string): number | undefined {
  const m = /^\s*(?:(\d+):)?(\d+(?:[.,]\d*)?)\s*$/.exec(text);
  if (!m) return undefined;
  return Math.round(((m[1] ? +m[1] * 60 : 0) + +m[2]!.replace(",", ".")) * 1000);
}
