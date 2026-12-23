import { useState } from "react";
import { LockedLine, LockState, useTaskLock } from "../../scoreboard/partyLock";
import type { DeckRound, Display, Session } from "../../types";
import { MIN_PLAYERS, backToStage, endItHere, hurryUp, nameOf, playersReady, roundOf, standItUp, start, takeThemOut, useReferee } from "./data";
import { after, shuffled, stillIn, treesOf, type Deal } from "./play";
import { hasCrashed, seenFall } from "./Stage";
import "./deckTree.css";

type Guard = (go: () => unknown) => () => void;

/**
 * The host's page. The turns pass from phone to phone by themselves; the host starts it, hurries a slow one, stands the tree up again when the
 * room has had its laugh, and can take out somebody whose phone has died. Nothing here says what a thing is made of, or which way the
 * tree is going, before the TV does. `quiet`: gold is on "Show the task".
 */
export function HostLobby({ code, session, display, quiet = false }: { code: string; session: Session; display: Display; quiet?: boolean }) {
  const round = roundOf(session);
  const { deal, now } = useReferee(code, session, true);
  const lock = useTaskLock();
  const [tapped, setTapped] = useState(false);
  const [again, setAgain] = useState(false);
  const guard: Guard = (go) => () => { if (lock.locked) setTapped(true); else void go(); };
  const before = !round || again;
  return (
    <section className="host-deck">
      {round && !before && display.step !== "tree" && <button onClick={() => void backToStage(code)}>Put the tree back on the big screen</button>}
      {before ? <Before code={code} session={session} guard={guard} quiet={quiet} onStarted={() => setAgain(false)} />
        : round.phase === "over" ? <Over session={session} round={round} />
        : <Playing code={code} session={session} round={round} deal={deal} now={now} guard={guard} />}
      {round?.phase === "over" && !again && <button className="link" onClick={guard(() => { if (confirm("Start again? This game's points go, and everyone's back in.")) setAgain(true); })}>Start again…</button>}
      {lock.locked && tapped && <LockedLine what="Deck the tree stays as it ended" to="play it again" />}
    </section>
  );
}

function Before({ code, session, guard, quiet, onStarted }: { code: string; session: Session; guard: Guard; quiet: boolean; onStarted: () => void }) {
  const [drawn, setDrawn] = useState<string[]>([]);
  const ready = playersReady(session);
  // The order as shuffled, with anyone who has turned up since at the end.
  const order = [...drawn.filter((uid) => ready.includes(uid)), ...ready.filter((uid) => !drawn.includes(uid))];
  if (ready.length && !drawn.length) setDrawn(shuffled(ready));
  const enough = ready.length >= MIN_PLAYERS;
  return (
    <>
      <div className="slot">
        <h3>Who goes when</h3>
        <p className="box-wait">{enough ? `${nameOf(session, order[0])} hangs first. ${order.length === 2 ? "One tree decides it." : `${order.length - 1} trees, one player out with each.`}` : "It takes two to tip a tree. Waiting for contestants."}</p>
        <button className={quiet ? undefined : "big"} disabled={!enough} onClick={guard(async () => { await start(code, session, order, Date.now()); onStarted(); })}>Start</button>
        <p className="muted small">Anyone who arrives after that watches this one.<LockState /></p>
      </div>
      {enough && <>
        <h3 className="deck-head">Playing order</h3>
        <ul className="run-list deck-order">{order.map((uid) => <li key={uid}><span>{nameOf(session, uid)}</span></li>)}</ul>
        <button className="link" onClick={() => setDrawn(shuffled(ready))}>Shuffle again</button>
      </>}
    </>
  );
}

function Playing({ code, session, round, deal, now, guard }: { code: string; session: Session; round: DeckRound; deal: Deal | undefined; now: number; guard: Guard }) {
  const hanger = nameOf(session, round.hanger), picker = nameOf(session, round.picker);
  const crashed = hasCrashed(round, now), fell = seenFall(round, now) ? round.fell : undefined;
  const still = crashed ? stillIn(round) : round.order.filter((uid) => uid === round.hanger || stillIn(round).includes(uid));
  const hurrying = round.hurryAt !== undefined, waitingOn = round.phase === "pick" ? picker : hanger;
  const next = after(round, round.hanger);
  // Three lines at most: what's happening, and never how it's going to end.
  const line = fell ? `${fell.words}.${fell.picker ? ` ${nameOf(session, fell.picker)} picked it${fell.bonus ? ", for a bonus point" : ""}.` : ""}`
    : round.phase === "pick" ? `${picker}'s choosing something for ${hanger}.`
    : round.phase === "swing" ? `${hanger} let go. Look up.`
    : round.picker ? `${picker}'s given ${hanger} something to hang. ${hanger}'s looking for a hook.` : `${hanger} has something to hang, and is looking for a hook.`;
  const say = (uid: string) => {
    const bonus = round.bonus?.[uid] && (crashed || round.fell?.picker !== uid || !round.fell.bonus) ? "+1" : "";
    const state = !still.includes(uid) ? (round.gone?.[uid] ? "gone" : round.phase === "pick" && round.picker === uid ? "out · picking" : "out")
      : crashed ? "" : uid === round.hanger ? "up now" : uid === next ? "next" : "";
    return [bonus, state].filter(Boolean).join(" · ");
  };
  const takeOut = (uid: string) => {
    const name = nameOf(session, uid);
    if (deal && confirm(`Take ${name} out? They won't hang or pick anything else.`)) return takeThemOut(code, session, deal, uid);
  };
  return (
    <>
      <div className="slot">
        <h3>{fell ? `${hanger} tipped it` : `${hanger}'s turn`}</h3>
        <p className="box-wait">{line}</p>
        {fell ? <button className="big" disabled={!deal} onClick={guard(() => standItUp(code, session, deal!))}>{still.length < 2 ? "Show the winner" : "Stand it up again"}</button>
          : <>
            <button disabled={hurrying || round.phase === "swing"} onClick={guard(() => hurryUp(code))}>{hurrying ? "Hurrying…" : "Hurry up"}</button>
            {round.phase !== "swing" && <p className="muted small">{hurrying ? `${waitingOn} has ten seconds, on the big screen.` : `Gives ${waitingOn} ten seconds, on the big screen.`}</p>}
          </>}
      </div>
      <h3 className="deck-head">Tree {round.tree} of {treesOf(round)}</h3>
      <ul className="run-list deck-order">
        {round.order.map((uid) => (
          <li key={uid} className={still.includes(uid) ? undefined : "muted"}>
            {round.gone?.[uid] ? <span>{nameOf(session, uid)}</span>
              : <button className="link" aria-label={`${nameOf(session, uid)}: take them out`} onClick={guard(() => takeOut(uid))}>{nameOf(session, uid)}</button>}
            <span className="muted">{say(uid)}</span>
          </li>
        ))}
      </ul>
      <p className="muted small">Phone died, or gone home? Tap their name to take them out.</p>
      {round.phase !== "swing" && <button className="link" onClick={guard(() => {
        if (confirm(`End it here? ${still.map((uid) => nameOf(session, uid)).join(", ")} share first place.`)) return endItHere(code, session);
      })}>End it here…</button>}
    </>
  );
}

function Over({ session, round }: { session: Session; round: DeckRound }) {
  const left = stillIn(round).map((uid) => nameOf(session, uid));
  return (
    <div className="slot">
      <h3>{left.length === 1 ? `${left[0]} wins` : `${left.join(", ")} share it`}</h3>
      <p className="box-wait">{session.scoreboard && Object.values(session.scoreboard.tasks ?? {}).some((t) => t.game === "deckTree") ? "The points are below." : "Not on the run of show, so it isn't scored."}<LockState /></p>
    </div>
  );
}
