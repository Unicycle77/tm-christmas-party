import { useState } from "react";
import { GuestCard, Status, useGuest } from "../../guest";
import { useServerNow } from "../../serverTime";
import type { DeckRound, Session } from "../../types";
import { ThingPicture } from "./Art";
import { choose, letGo, nameOf, roundOf, tryHook, useMyThing } from "./data";
import { VERDICT_MS } from "./motion";
import { hookOf } from "./physics";
import { HURRY_MS, after, pickersOf, stillIn } from "./play";
import { Tree } from "./Tree";
import "./deckTree.css";

/**
 * A guest's phone. Your turn: the same tree as the big screen, what you've been given in words (only you can read them), and a tap for
 * the hook; "Let go" is final. Picking: three pictures and no words. Everyone else: no card, a line saying who's up and when they're next.
 */
export function PlayerView({ code, uid, session }: { code: string; uid: string; session: Session }) {
  const round = roundOf(session);
  const now = useServerNow(!!round && (round.phase === "swing" || round.hurryAt !== undefined));
  const words = useMyThing(code, round, uid);
  const { task } = useGuest();
  const label = task?.label ?? "Deck the tree";
  if (!round) return <Status>Waiting for the host to put the tree up.</Status>;
  if (!round.order.includes(uid)) return <Status>You're just in time to watch this one. Eyes on the big screen.</Status>;
  if (round.phase === "hang" && round.hanger === uid) return <Hanging key={round.turn} code={code} session={session} round={round} words={words} label={label} now={now} />;
  if (round.phase === "pick" && round.picker === uid) return <Picking key={round.turn} code={code} uid={uid} session={session} round={round} label={label} now={now} />;
  return <Status>{waiting(session, round, uid, now)}</Status>;
}

function waiting(session: Session, round: DeckRound, uid: string, now: number): string {
  const hanger = nameOf(session, round.hanger), out = round.out?.includes(uid);
  if (round.phase === "over") {
    const left = stillIn(round);
    if (left.includes(uid)) return "The tree fell over. You didn't. You win.";
    return left.length === 1 ? `${nameOf(session, left[0])} wins.` : "That's the last tree.";
  }
  if (round.phase === "swing") {
    // Never a hint of which way it goes until it has gone.
    if (!round.tips || now < round.swingAt! + VERDICT_MS[0]) return round.hanger === uid ? "Look up." : `${hanger} let go. Look up.`;
    if (round.fell?.by === uid) return "You tipped it. You're out, but you're not finished: you're picking now.";
    if (round.fell?.picker === uid) return round.fell.bonus ? `${hanger} tipped it with the one you picked. That's a bonus point.` : `${hanger} tipped it with the one you picked. Again.`;
    return `${hanger} tipped it.`;
  }
  if (round.gone?.[uid]) return "You've been taken out of this one. Watch the big screen.";
  const doing = round.phase === "pick" ? `${nameOf(session, round.picker)} is picking for ${hanger}.` : `${hanger} is up.`;
  if (out) {
    const pool = pickersOf(round);
    return pool[round.picks % pool.length] === uid ? `${doing} You pick next.` : `${doing} You're out, but you'll pick again.`;
  }
  const before = stillIn(round).find((id) => after(round, id) === uid);
  return round.hanger === uid ? `You're next. ${nameOf(session, round.picker)} is picking something for you.`
    : before === round.hanger ? `${doing} You're after that.` : `${doing} You're after ${nameOf(session, before)}.`;
}

const secondsLeft = (round: DeckRound, now: number) => round.hurryAt === undefined ? undefined : Math.max(0, Math.ceil((round.hurryAt + HURRY_MS - now) / 1000));
const FAILED = "That didn't go through. Try again.";

function Hanging({ code, session, round, words, label, now }: { code: string; session: Session; round: DeckRound; words: string | undefined; label: string; now: number }) {
  const [error, setError] = useState(false);
  const [gone, setGone] = useState(false);
  // On the hook at once here; the big screen follows.
  const [mine, setMine] = useState<string>();
  const hook = mine ?? round.hook, left = secondsLeft(round, now);
  const hung = Object.entries(round.hung ?? {}).map(([id, kind]) => ({ hook: id, kind }));
  const save = (what: Promise<unknown>) => { setError(false); void what.catch(() => { setError(true); setGone(false); }); };
  return (
    <>
      <Status>{left !== undefined ? `Hurry up. ${left}.` : "It's your turn. Everyone's watching."}</Status>
      <GuestCard label={label} title={words ?? "…"}>
        <div className="deck-hand">
          <Tree lean={round.lean} hung={hung} trying={hook && hookOf(hook) ? { hook, kind: round.kind! } : undefined} label="The tree. Pick a hook."
            onHook={gone ? undefined : (h) => { setMine(h.id); save(tryHook(code, h.id)); }} />
          {!hook && <ThingPicture kind={round.kind!} className="deck-given" />}
        </div>
        <p className="deck-say">{hook ? "Tap another hook to move it." : "Tap a hook."}</p>
        <button className="big" disabled={!hook || gone} onClick={() => { setGone(true); save(tryHook(code, hook!).then(() => letGo(code))); }}>Let go</button>
        {error && <p className="error">{typeof session.scoreboard?.locked === "number" ? "The party is over, so the tree stays as it is." : FAILED}</p>}
      </GuestCard>
    </>
  );
}

function Picking({ code, uid, session, round, label, now }: { code: string; uid: string; session: Session; round: DeckRound; label: string; now: number }) {
  const [picked, setPicked] = useState<number>();
  const [sent, setSent] = useState(false);
  const [error, setError] = useState(false);
  const name = nameOf(session, round.hanger), out = round.out?.includes(uid), left = secondsLeft(round, now);
  return (
    <>
      <Status>{left !== undefined ? `Hurry up. ${left}.` : out ? "You're out. Take someone with you." : `It held. Now it's ${name}'s problem.`}</Status>
      <GuestCard label={label} title={`What does ${name} hang next?`}>
        <div className="choices marks deck-pick" role="group" aria-label={`What ${name} hangs next`}>
          {round.offer.map((kind, i) => <button key={kind} aria-label={`The ${kind}`} aria-pressed={picked === i} disabled={sent} onClick={() => setPicked(i)}><ThingPicture kind={kind} /></button>)}
        </div>
        <p className="deck-say">{out && !round.bonus?.[uid] ? "If it tips the tree, you get a bonus point." : `${name} finds out what it's made of. You don't.`}</p>
        <button className="big" disabled={picked === undefined || sent}
          onClick={() => { setSent(true); setError(false); void choose(code, picked!).catch(() => { setSent(false); setError(true); }); }}>Give it to {name}</button>
        {error && <p className="error">{typeof session.scoreboard?.locked === "number" ? "The party is over, so the tree stays as it is." : FAILED}</p>}
      </GuestCard>
    </>
  );
}
