import { useState } from "react";
import { FlipClock } from "../../clock/FlipClock";
import { LockedLine, LockState, useTaskLock } from "../../scoreboard/partyLock";
import { useServerNow, useServerOffset } from "../../serverTime";
import { taskFor } from "../../scoreboard/data";
import { list } from "../../scoreboard/tasks";
import type { Session } from "../../types";
import { beatOf, closed, endNow, looksOf, nameOf, putOn, running, scoresKnown, scoresLanded, sentCount, showBeat, showScores, startRound, startRunway, started, useRemaining } from "./data";
import { stitchCount } from "./knit";

/** No one-at-a-time look: the runway is the whole reveal. */
export function HostPlayer() { return null; }
export function HostLobby() { return null; }

/**
 * The round, where the gold "next thing" sits on the task page. Before and during: the clock, "Your time starts now" and
 * "End now". After: one gold button that moves on: "▶ Start the runway", then for each jumper "▶ Put it on Greg" and
 * "▶ Send out Greg's", then "Show everyone", then "Show the scores" once every wearer has scored (or the host goes ahead
 * without them), then, once they've all landed, "Done". Under it who wears whose; how much they hate it only once the TV has
 * said, so the host finds out with the room. On a locked party it all plays again, but nobody new is dressed.
 */
export function Round({ code, session, onDone }: { code: string; session: Session; onDone?: () => void }) {
  const offset = useServerOffset();
  const remaining = useRemaining(session);
  const lock = useTaskLock();
  const now = useServerNow(session.display?.step === "runway");
  const [tapped, setTapped] = useState(false);
  const guarded = (go: () => void) => () => { if (lock.locked) setTapped(true); else go(); };
  const locked = lock.locked && tapped && <LockedLine what="the jumpers stay as they are" />;

  if (!closed(session)) {
    const live = running(session);
    const players = Object.keys(session.players ?? {}).length;
    return (
      <div className="fc-round">
        <FlipClock ms={remaining} width="215px" />
        {live ? (
          <div className="row fc-round-links">
            <button className="link" onClick={guarded(() => {
              const knitting = players - sentCount(session);
              if (confirm(`Send everyone's jumpers now?${knitting ? ` ${knitting} ${knitting === 1 ? "is" : "are"} still knitting.` : ""}`)) void endNow(code, offset);
            })}>End now: send everyone's</button>
          </div>
        ) : <button className="big" disabled={started(session)} onClick={guarded(() => void startRound(code, session, offset))}>Your time starts now</button>}
        {locked}
      </div>
    );
  }

  const looks = looksOf(session);
  if (!looks.length) {
    const players = Object.keys(session.players ?? {}).length;
    return (
      <div className="uj-round">
        <button className="big" disabled={!players} onClick={guarded(() => void startRunway(code, session))}>▶ Start the runway</button>
        <p className="muted small">Each jumper goes to the next guest on your list.</p>
        {locked}
      </div>
    );
  }

  const display = session.display ?? { step: "list" as const };
  const up = display.step === "runway";
  const { at, worn, everyone, scoresAt } = beatOf(display, looks.length);
  const look = looks[at]!;
  const next = looks[at + 1];
  const name = (id: string) => nameOf(session, id);
  // Coming back after something else was up: on from the first one still to dress, or everybody.
  const undressed = looks.findIndex((l) => !l.on);
  const known = scoresKnown(session, now);
  const landed = scoresLanded(session, now);
  // Once the scores have been up, back to them, all landed.
  const back = () => void (undressed >= 0 ? showBeat(code, undressed * 2) : known ? showScores(code, looks.length, 1) : showBeat(code, looks.length * 2));
  const reveal = () => void showScores(code, looks.length, Date.now() + offset);
  // Whose phones haven't said. On a locked party they can't any more.
  const missing = lock.locked ? [] : looks.filter((l) => !l.hate);
  const listed = !!taskFor(session.scoreboard, "uglyJumper");
  return (
    <div className="uj-round">
      {!up ? <button className="big" onClick={back}>▶ Back to the runway</button>
        : landed ? <button className="big" onClick={onDone}>{listed ? "Done: back to Run of show →" : "Done: end Ugly jumper"}</button>
        : scoresAt !== undefined ? <button className="big" disabled>Show the scores</button>
        : everyone && missing.length ? (
          <div className="uj-waiting">
            <p>{missing.length === 1 ? `Waiting for ${name(missing[0]!.wearer)} to score ${name(missing[0]!.by)}'s jumper.` : `Waiting for ${list(missing.map((l) => name(l.wearer)))} to score their jumpers.`}</p>
            <button className="link" onClick={reveal}>Show the scores without {missing.length === 1 ? name(missing[0]!.wearer) : "them"}</button>
          </div>
        )
        : everyone ? <button className="big" onClick={reveal}>Show the scores</button>
        : !worn ? <button className="big" onClick={() => void (lock.locked ? (look.on ? showBeat(code, at * 2 + 1) : setTapped(true)) : putOn(code, look, at * 2 + 1))}>▶ Put it on {name(look.wearer)}</button>
        : next ? <button className="big" onClick={() => void showBeat(code, at * 2 + 2)}>▶ Send out {name(next.by)}'s</button>
        : <button className="big" onClick={() => void showBeat(code, looks.length * 2)}>Show everyone</button>}
      {landed ? <button className="link" onClick={reveal}>Show the scores again</button>
        : up && undressed < 0 && scoresAt === undefined && <button className="link" onClick={() => void showBeat(code, 0)}>Run it again from the start</button>}
      {locked}
      <p className="muted small">The wearer's hate is the designer's points<LockState /></p>
      <ul className="ranked-list">
        {looks.map((l, i) => (
          <li key={l.wearer} className={l.on || (up && i === at) ? undefined : "waiting"}>
            <span className="who">
              {name(l.by)}'s
              <span className="sub">{l.on ? `${name(l.wearer)} is wearing it` : `for ${name(l.wearer)}`}{stitchCount(l.knit) === 0 && " · not a stitch"}</span>
            </span>
            <span className="len">
              <b>{l.hate ? (known ? `${l.hate} out of 5` : "✓") : l.on ? "…" : ""}</b>
              <span className="rank">{l.hate ? "hated" : l.on ? (known ? "not scored" : `waiting for ${name(l.wearer)}`) : ""}</span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
