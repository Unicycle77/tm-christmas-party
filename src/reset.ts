import { get, ref, remove, update } from "firebase/database";
import { db } from "./firebase";
import { DRAW_GAMES, GUEST_PARTS, drawingOf } from "./games/drawGames";
import type { SecretTasks, Session } from "./types";

/** What a task's points page enters and works out, all produced on the night (a task's setup, like `dqStays`, stays). */
const SCORED = ["scores", "given", "results", "dq", "overDq", "bonus"] as const;

/**
 * Host: resets the party's scores, keeping its setup (contestants, tasks, the tiebreaker task, the Secret Tasks pool). Clears every task's points, the shown totals, the winner, the app games' progress (Christmas
 * cracker's hats, Ugly jumper's jumpers and the Santa hat too), the dealt secret tasks (back on the pile), and
 * everyone's photos in Photos (every photo task's) and The twelve days, with the days dealt, so the same guests can play
 * again. With `guests`, every player goes too, with their check-in, headshot and prize photos. The big screen goes back to
 * the curtain. It can't be undone.
 *
 * Each path is written on its own, because the rules give the host phone write access leaf by leaf, not to `games`.
 */
export async function resetScores(code: string, session: Session, guests: boolean) {
  const board = session.scoreboard;
  const games = session.games;
  const keys = (o: object | undefined) => Object.keys(o ?? {});
  const patch: Record<string, unknown> = {
    "scoreboard/shown": null,
    "scoreboard/final": null,
    // A reset is only offered on an unlocked party; clearing "unlocked" lets the night's offer to lock come back.
    "scoreboard/locked": null,
    "scoreboard/tiebreaker/winner": null,
    game: null,
    display: { step: "curtain" },
    conversion: null,
    clock: null,
    phoneText: null,
    "games/secretTasks/reveal": null,
    "games/bells/round": null,
    // Christmas cracker: the pull on now (the counts and every paper hat go below, one by one).
    "games/cracker/round": null,
    // Ugly jumper: every jumper comes off too (the knitting goes with the drawing rounds below).
    "games/uglyJumper/looks": null,
    "games/uglyJumper/necks": null,
    // The twelve days' song; the days dealt and their photos go below, guest by guest.
    "games/twelveDays/sing": null,
    // Every door of the advent calendar shuts, with its photos (what's behind them is setup, outside the session, and stays).
    "games/advent": null,
    // Secret Santa: every present, tag, guess and the hat (the draw, outside the session, goes below).
    "games/secretSanta": null,
    // Deck the tree: the game, wherever it had got to (what everything was made of, outside the session, goes below).
    "games/deckTree/round": null,
    // Rudolph's harder round goes back to off, and his herd is forgotten.
    "games/rudolph/turned": null,
    "games/rudolph/herd": null,
    // The winner's red nose comes off.
    "games/rudolph/noses": null,
    "games/rudolph/worn": null,
  };
  for (const t of keys(board?.tasks)) for (const k of SCORED) patch[`scoreboard/tasks/${t}/${k}`] = null;
  for (const id of keys(games?.headshots?.shown)) patch[`games/headshots/shown/${id}`] = null;
  for (const id of keys(games?.prize?.presented)) patch[`games/prize/presented/${id}`] = null;
  for (const id of keys(games?.secretTasks?.picks)) patch[`games/secretTasks/picks/${id}`] = null;
  for (const uid of keys(games?.bells?.played)) patch[`games/bells/played/${uid}`] = null;
  for (const part of ["won", "pulled", "hats"] as const) for (const id of keys(games?.cracker?.[part])) patch[`games/cracker/${part}/${id}`] = null;
  for (const g of DRAW_GAMES) {
    // Only what's there: the rules allow a round just the marks it uses, and one refused path refuses the whole reset.
    for (const k of ["startedAt", "endsAt", "closed", "heldAt"] as const) if (drawingOf(session, g)[k] !== undefined) patch[`games/${g}/${k}`] = null;
    for (const part of GUEST_PARTS) for (const uid of keys(drawingOf(session, g)[part])) patch[`games/${g}/${part}/${uid}`] = null;
  }

  // The guests' photos go too, so nobody opens a game on last time's entries.
  for (const part of ["media", "unlocked", "shown"] as const) {
    for (const uid of keys(games?.photos?.[part])) patch[`games/photos/${part}/${uid}`] = null;
  }
  if (games?.photos?.sets) patch["games/photos/sets"] = null;
  for (const part of ["dealt", "media"] as const) {
    for (const uid of keys(games?.twelveDays?.[part])) patch[`games/twelveDays/${part}/${uid}`] = null;
  }

  if (guests) {
    for (const uid of keys(session.players)) patch[`players/${uid}`] = null;
    for (const uid of keys(session.moves)) patch[`moves/${uid}`] = null;
    for (const id of keys(board?.contestants)) {
      patch[`scoreboard/contestants/${id}/uid`] = null;
      patch[`scoreboard/contestants/${id}/photo`] = null;
      patch[`scoreboard/contestants/${id}/crop`] = null;
    }
    for (const id of keys(games?.prize?.photos)) patch[`games/prize/photos/${id}`] = null;
  }

  const secret = ((await get(ref(db(), `secretTasks/${code}`))).val() ?? {}) as SecretTasks;
  const secretPatch: Record<string, unknown> = { assigned: null };
  for (const uid of keys(secret.seen)) secretPatch[`seen/${uid}`] = null;

  await Promise.all([
    update(ref(db(), `sessions/${code}`), patch),
    update(ref(db(), `secretTasks/${code}`), secretPatch),
    // Ring the bells' table for the go that was on.
    remove(ref(db(), `bellsSecrets/${code}`)),
    // Who Secret Santa drew for whom.
    remove(ref(db(), `santaDraws/${code}`)),
    // What everything on Deck the tree's trees was made of.
    remove(ref(db(), `deckDeals/${code}`)),
  ]);
}
