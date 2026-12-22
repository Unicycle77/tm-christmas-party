import { useState, type ReactNode } from "react";
import { LockedLine, LockState, useTaskLock } from "../../scoreboard/partyLock";
import { taskFor } from "../../scoreboard/data";
import { useServerNow } from "../../serverTime";
import { setDisplay } from "../../session";
import type { CrackerRound, Display, Session } from "../../types";
import { crackerOf, handOver, nameOf, pullAgain, putAway, roundOf, sayPull } from "./data";
import { WINDOW, pullAtOf, seconds } from "./pull";
import { phaseOf, useReferee, verdict } from "./Stage";

/** The host's phone, above the points: pick two and hand them a cracker, then say Pull! and follow it. */
export function HostLobby({ code, session, display }: { code: string; session: Session; display: Display; head?: ReactNode }) {
  const round = roundOf(session);
  return (
    <>
      {round ? <RoundControls code={code} session={session} display={display} round={round} /> : <PickTwo code={code} session={session} />}
      <Tally session={session} />
    </>
  );
}

/** The guests in the order they joined. */
const playersOf = (session: Session) =>
  Object.entries(session.players ?? {}).sort(([, x], [, y]) => (x.joinedAt ?? 0) - (y.joinedAt ?? 0));

/** How many crackers a guest has pulled and won, from their scoreboard contestant (none if they aren't on it). */
const countsOf = (session: Session, uid: string) => {
  const c = session.players?.[uid]?.contestant;
  const { won, pulled } = crackerOf(session);
  return { won: (c && won?.[c]) || 0, pulled: (c && pulled?.[c]) || 0 };
};

function PickTwo({ code, session }: { code: string; session: Session }) {
  const lock = useTaskLock();
  const players = playersOf(session);
  const [picked, setPicked] = useState<string[]>([]);
  const [tapped, setTapped] = useState(false);
  const two = picked.filter((uid) => session.players?.[uid]);
  const tap = (uid: string) => setPicked((p) => p.includes(uid) ? p.filter((u) => u !== uid) : [...p, uid].slice(-2));
  // The two who've pulled fewest, so everyone gets a go; ties at random.
  const fewest = () => setPicked(players.map(([uid]) => [uid, countsOf(session, uid).pulled + Math.random() / 2] as const)
    .sort(([, x], [, y]) => x - y).slice(0, 2).map(([uid]) => uid));
  const go = () => {
    if (two.length !== 2) return;
    if (lock.locked) return setTapped(true);
    void handOver(code, session, two[0]!, two[1]!);
  };
  return (
    <div className="slot cracker-setup">
      <h3>Who's pulling?</h3>
      <p className="muted small">Tap two. The first holds the left end on the big screen.</p>
      <div className="choices marks" role="group" aria-label="Who's pulling">
        {players.map(([uid, p]) => (
          <button key={uid} aria-pressed={two.includes(uid)} onClick={() => tap(uid)}>{p.name}</button>
        ))}
      </div>
      {players.length >= 2 && <button className="link" onClick={fewest}>Pick two who've pulled least</button>}
      <button className={lock.locked ? undefined : "big"} disabled={two.length !== 2} onClick={go}>
        {two.length === 2 ? `🎄 Hand ${nameOf(session, two[0])} and ${nameOf(session, two[1])} the cracker` : "🎄 Pick two to pull"}
      </button>
      {lock.locked && tapped && <LockedLine what="Christmas cracker stays as it ended" to="pull another" />}
    </div>
  );
}

function RoundControls({ code, session, display, round }: { code: string; session: Session; display: Display; round: CrackerRound }) {
  const lock = useTaskLock();
  const [tapped, setTapped] = useState(false);
  const now = useServerNow(!round.result);
  useReferee(code, session, now, true);
  const phase = phaseOf(round, now);
  const a = nameOf(session, round.a), b = nameOf(session, round.b);
  const again = phase === "done" && !round.result?.winner;
  const pull = () => {
    if (lock.locked) return setTapped(true);
    void (again ? pullAgain(code).then(() => sayPull(code)) : sayPull(code));
  };
  // Nobody moved in the time a pull takes: say it's waiting for them, not stuck.
  const slow = phase === "pulling" && !Object.keys(round.pulls ?? {}).length && now > pullAtOf(round)! + WINDOW;
  const line = phase === "holding" ? `Hands on their ends. Say Pull! when you're ready: the TV says it a moment later.`
    : phase === "waiting" ? "Pull! is coming…" : slow ? "Nobody's pulled yet. It waits until one of them does." : phase === "pulling" ? "Pulling…" : undefined;
  const v = phase === "done" ? verdict(session, round) : undefined;
  return (
    <div className="slot cracker-round">
      <h3>{a} ✕ {b}</h3>
      {line ? <p className="box-wait">{line}</p> : <p className="box-wait"><strong>{v!.head}</strong>{v!.how && ` ${v!.how}`}</p>}
      {phase === "done" && <Pulls session={session} round={round} />}
      {phase === "done" && round.result?.winner && <Saved session={session} round={round} />}
      {display.step !== "cracker" && <button onClick={() => void setDisplay(code, { step: "cracker" })}>Show it on the big screen</button>}
      <div className="steps two">
        <button className={(phase === "holding" || again) && !lock.locked ? "big" : undefined} disabled={phase !== "holding" && !again} onClick={pull}>
          {again ? "Pull it again" : "Pull!"}
        </button>
        <button className={phase === "done" && !again ? "big" : undefined}
          onClick={() => { if (phase === "done" || confirm(`Take the cracker off ${a} and ${b}? Nobody wins it.`)) void putAway(code); }}>
          Next two →
        </button>
      </div>
      {lock.locked && tapped && <LockedLine what="Christmas cracker stays as it ended" to="pull it" />}
    </div>
  );
}

/** Each end's pull, so the host can say why: how far, how soon, or too soon. */
function Pulls({ session, round }: { session: Session; round: CrackerRound }) {
  const pullAt = pullAtOf(round)!;
  return (
    <ul className="cracker-pulls">
      {[round.a, round.b].map((uid) => {
        const p = round.pulls?.[uid];
        const how = !p ? "didn't pull" : p.early ? `pulled ${seconds(pullAt - p.at)} too soon` : `${Math.round(p.reach * 100)}% of the way, ${seconds(p.peakAt - pullAt)} after Pull!`;
        return <li key={uid}><span>{nameOf(session, uid)}</span> <span className="muted small">{how}</span></li>;
      })}
    </ul>
  );
}

/** Where a won cracker went: the winner's count on the points below, or why it isn't there. */
function Saved({ session, round }: { session: Session; round: CrackerRound }) {
  const winner = round.result!.winner!;
  const name = nameOf(session, winner);
  const c = session.players?.[winner]?.contestant;
  const onList = !!taskFor(session.scoreboard, "cracker");
  const { won } = countsOf(session, winner);
  const text = !c || !session.scoreboard?.contestants?.[c] ? `${name} isn't on the scoreboard, so it isn't scored. The hat's theirs anyway.`
    : !onList ? "Not on the run of show, so it isn't scored. The hat's on the scoreboard anyway."
    : `${name} has won ${won === 1 ? "1 cracker" : `${won} crackers`}, and wears the hat on the scoreboard. Most crackers wins.`;
  return <p className="muted small">{text}<LockState /></p>;
}

/** Everyone's crackers so far, for picking who pulls next. */
function Tally({ session }: { session: Session }) {
  const rows = playersOf(session).map(([uid, p]) => ({ uid, name: p.name, ...countsOf(session, uid) })).filter((r) => r.pulled);
  if (!rows.length) return null;
  return (
    <>
      <h3 className="cracker-tally-head">Crackers so far</h3>
      <ul className="run-list cracker-tally">
        {rows.map((r) => (
          <li key={r.uid}><span>{r.name}</span><span className="muted">{r.won} won of {r.pulled}</span></li>
        ))}
      </ul>
    </>
  );
}
