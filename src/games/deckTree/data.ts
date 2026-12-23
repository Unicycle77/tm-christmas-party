import { onValue, ref, runTransaction, serverTimestamp, set, update } from "firebase/database";
import { useEffect, useRef, useState } from "react";
import { db } from "../../firebase";
import { clearLastRound, enterPoints, taskFor } from "../../scoreboard/data";
import { pointsForPlace } from "../../scoreboard/measured";
import { setDisplay } from "../../session";
import { useServerNow } from "../../serverTime";
import type { DeckRound, Session } from "../../types";
import { dealFor, endHere, newRound, placeOf, standUp, step, takeOut, turnKey, type Deal } from "./play";

const path = (code: string) => `sessions/${code}/games/deckTree/round`;
export const roundOf = (session: Session): DeckRound | undefined => session.games?.deckTree?.round;

/** Somebody has to be left standing. */
export const MIN_PLAYERS = 2;

export const nameOf = (session: Session, uid: string | undefined) => (uid && session.players?.[uid]?.name) || "Someone";
/** Everyone who can play now: in the party, and not marked as watching. */
export const playersReady = (session: Session) => Object.entries(session.players ?? {}).filter(([, p]) => !p.notPlaying).map(([uid]) => uid);

/* ---- what there is to hang: outside the session (deckDeals/{code}), so nobody can look up what a picture is made of ---- */

/** Host remote and main screen: the whole deal, to weigh each thing. Undefined while loading. No screen shows a material before it brings the tree down. */
function useDeal(code: string, enabled: boolean): Deal | undefined {
  const [deal, setDeal] = useState<Deal>();
  useEffect(() => {
    if (!enabled) return;
    return onValue(ref(db(), `deckDeals/${code}`), (s) => setDeal((s.val() as Deal | null) ?? undefined), () => setDeal(undefined));
  }, [code, enabled]);
  return enabled ? deal : undefined;
}
/** A guest hanging something: what it is. The database lets a phone read only the one that's theirs to hang, while it is. */
export function useMyThing(code: string, round: DeckRound | undefined, uid: string): string | undefined {
  const mine = round && round.hanger === uid && round.phase === "hang" ? `${turnKey(round.turn)}/${round.pick ?? 0}/words` : undefined;
  const [words, setWords] = useState<{ at: string; words: string }>();
  useEffect(() => {
    if (!mine) return;
    return onValue(ref(db(), `deckDeals/${code}/${mine}`), (s) => { if (s.exists()) setWords({ at: mine, words: s.val() as string }); }, () => {});
  }, [code, mine]);
  return words?.at === mine ? words?.words : undefined;
}

/* ---- the guests' writes ---- */

export const choose = (code: string, i: number) => set(ref(db(), `${path(code)}/pick`), i);
/** Tries it on a hook: the big screen shows it there. */
export const tryHook = (code: string, hook: string) => set(ref(db(), `${path(code)}/hook`), hook);
export const letGo = (code: string) => set(ref(db(), `${path(code)}/go`), true);

/* ---- the host's ---- */

/** Deals, and the first tree goes up. Anything from a game before this one goes, its points too. */
export async function start(code: string, session: Session, order: string[], now: number) {
  if (order.length < MIN_PLAYERS) return;
  const deal = dealFor(order.length);
  await clearLastRound(code, session, "deckTree", ["given", "dq", "bonus"]);
  await set(ref(db(), `deckDeals/${code}`), deal);
  await set(ref(db(), path(code)), plain(newRound(order, deal, now)));
  await setDisplay(code, { step: "tree" });
}
export const hurryUp = (code: string) => update(ref(db(), path(code)), { hurryAt: serverTimestamp() });
export const backToStage = (code: string) => setDisplay(code, { step: "tree" });

/** The database takes no undefined, and drops an empty list. */
const plain = (r: DeckRound) => JSON.parse(JSON.stringify(r)) as DeckRound;

/** Moves the round on, once, whichever screen gets there first. The one that ends the game puts its points on the scoreboard. */
async function moveOn(code: string, session: Session, next: (r: DeckRound) => DeckRound | undefined) {
  const done = await runTransaction(ref(db(), path(code)), (r: DeckRound | null) => {
    if (!r) return r;
    const to = next(r);
    return to && plain(to);
  });
  const r = done.snapshot.val() as DeckRound | null;
  if (done.committed && r?.phase === "over") await score(code, session, r);
}
type Move = (code: string, session: Session, deal: Deal) => Promise<void>;
export const standItUp: Move = (code, session, deal) => moveOn(code, session, (r) => standUp(r, deal));
export const takeThemOut = (code: string, session: Session, deal: Deal, uid: string) => moveOn(code, session, (r) => takeOut(r, deal, uid));
export const endItHere = (code: string, session: Session) => moveOn(code, session, endHere);

/** 5 for the last one standing, then 4, 3, 2 and 1 by how long each lasted, and the pickers' bonus points. */
async function score(code: string, session: Session, r: DeckRound) {
  const id = taskFor(session.scoreboard, "deckTree");
  if (!id) return;
  const given: Record<string, number> = {}, bonus: Record<string, number> = {};
  for (const uid of r.order) {
    const c = session.players?.[uid]?.contestant;
    if (!c || !session.scoreboard?.contestants?.[c]) continue;
    given[c] = pointsForPlace(placeOf(r, uid));
    if (r.bonus?.[uid]) bonus[c] = 1;
  }
  await enterPoints(code, session.scoreboard, session.display?.step === "scoreboard", id, { given, bonus });
}

/** Host remote and main screen: keeps the turns going, a few times a second, with nobody pressing anything. Gives back the deal, for the host's own moves. */
export function useReferee(code: string, session: Session, enabled: boolean): { deal: Deal | undefined; now: number } {
  const round = roundOf(session);
  const live = enabled && !!round && round.phase !== "over";
  const deal = useDeal(code, enabled && !!round);
  const now = useServerNow(live);
  const busy = useRef(false);
  useEffect(() => {
    if (!live || !deal || busy.current) return;
    // A finished party stays as it was.
    if (typeof session.scoreboard?.locked === "number") return;
    const next = (r: DeckRound) => step(r, deal, (uid) => !!session.players?.[uid], now);
    if (!next(round)) return;
    busy.current = true;
    void moveOn(code, session, next).catch(() => {}).finally(() => { busy.current = false; });
  }, [live, deal, code, session, round, now]);
  return { deal, now };
}
