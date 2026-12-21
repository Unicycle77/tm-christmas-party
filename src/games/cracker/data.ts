import { ref, remove, runTransaction, serverTimestamp, set, update } from "firebase/database";
import { db } from "../../firebase";
import { setDisplay } from "../../session";
import { enterPoints, taskFor } from "../../scoreboard/data";
import type { CrackerData, CrackerPull, CrackerRound, Session } from "../../types";
import { fill } from "./contents";
import { judge, randomDelay } from "./pull";

const path = (code: string) => `sessions/${code}/games/cracker`;

export const crackerOf = (session: Session): CrackerData => session.games?.cracker ?? {};
export const roundOf = (session: Session): CrackerRound | undefined => session.games?.cracker?.round;

/** A player's name, or "Someone" for a guest who has left. */
export const nameOf = (session: Session, uid: string | undefined) => (uid && session.players?.[uid]?.name) || "Someone";

/** Host: hands a new cracker to two guests (`a` holds the left end). The big screen shows them holding it. */
export async function handOver(code: string, session: Session, a: string, b: string) {
  const round: CrackerRound = { a, b, startedAt: Date.now(), ...fill(roundOf(session)) };
  await set(ref(db(), `${path(code)}/round`), round);
  await setDisplay(code, { step: "cracker" });
}

/** Host: "Pull!" Every screen says it a surprise 2 to 5 seconds later, on the database's clock. */
export const sayPull = (code: string) =>
  update(ref(db(), `${path(code)}/round`), { armedAt: serverTimestamp(), delay: randomDelay(), pulls: null, result: null });

/** Host: the same two pull again, with the same cracker (nobody won it). */
export const pullAgain = (code: string) =>
  update(ref(db(), `${path(code)}/round`), { armedAt: null, delay: null, pulls: null, result: null });

/** Host: puts the cracker away, ready for the next two. The big screen goes back to the curtain. */
export async function putAway(code: string) {
  await setDisplay(code, { step: "list" });
  await remove(ref(db(), `${path(code)}/round`));
}

/** A guest's phone: their pull, measured on the phone. */
export const sendPull = (code: string, uid: string, pull: CrackerPull) => set(ref(db(), `${path(code)}/round/pulls/${uid}`), pull);

/**
 * Host remote and main screen: decides the round once it can be told (see `judge`). Whichever gets there first writes it,
 * and only that one counts the cracker: a pull each, a win and the winner's hat, and, when Christmas cracker is on the run
 * of show, the two's counts on its points (most crackers wins). Only those two, so a number the host changed there stays.
 * A cracker nobody won isn't counted: the same two pull it again.
 */
export async function settle(code: string, session: Session, now: number) {
  const round = roundOf(session);
  if (!round || round.result) return;
  const result = judge(round, now);
  if (!result) return;
  const done = await runTransaction(ref(db(), `${path(code)}/round/result`), (was) => (was ? undefined : result));
  if (!done.committed || !result.winner) return;
  const cracker = crackerOf(session);
  const won = { ...cracker.won };
  const contestant = (uid: string) => session.players?.[uid]?.contestant;
  const patch: Record<string, number> = {};
  for (const uid of [round.a, round.b]) {
    const c = contestant(uid);
    if (c) patch[`pulled/${c}`] = (cracker.pulled?.[c] ?? 0) + 1;
  }
  const winner = contestant(result.winner);
  if (winner) {
    won[winner] = (won[winner] ?? 0) + 1;
    patch[`won/${winner}`] = won[winner];
    patch[`hats/${winner}`] = round.hat;
  }
  await update(ref(db(), path(code)), patch);

  const board = session.scoreboard;
  const id = taskFor(board, "cracker");
  const task = id ? board?.tasks?.[id] : undefined;
  if (!task) return;
  const results: Record<string, number> = {};
  for (const uid of [round.a, round.b]) {
    const c = contestant(uid);
    if (c && board?.contestants?.[c] && task.results?.[c] !== (won[c] ?? 0)) results[c] = won[c] ?? 0;
  }
  if (Object.keys(results).length) await enterPoints(code, board, session.display?.step === "scoreboard", id!, { results });
}
