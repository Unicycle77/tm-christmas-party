import { useState } from "react";
import { setDisplay } from "../../session";
import type { Session } from "../../types";
import { FlipClock } from "../../clock/FlipClock";
import { enterPoints, taskFor } from "../../scoreboard/data";
import { LockedLine, useTaskLock } from "../../scoreboard/partyLock";
import { useServerNow, useServerOffset } from "../../serverTime";
import { DRIFT_MS, FAN_MS, SIT_MS, closed, endNow, running, sentCount, startRound, started, useRemaining } from "./data";
import { allJudged, revealTimes, snowflakeStandings, stageOf, type SnowflakeStanding } from "./standings";

/** No one-at-a-time look: the unfold is the whole reveal. */
export function HostPlayer() { return null; }
export function HostLobby() { return null; }

/**
 * Host: unfolds the next one on the TV. If it falls apart its DQ goes on Points as it does, not before, so the host finds out
 * with the room. One the host has already judged stays as it is, and so does a locked party.
 */
function unfold(code: string, session: Session, offset: number, r: SnowflakeStanding, out: number, locked: boolean) {
  const board = session.scoreboard;
  const id = taskFor(board, "snowflake");
  const c = r.contestant;
  if (id && c && !locked && r.pieces !== 1 && r.points === undefined) void enterPoints(code, board, session.display?.step === "scoreboard", id, { dq: { [c]: true } });
  return setDisplay(code, { step: "snowflakes", revealAt: Date.now() + offset, out });
}

/**
 * The round, where the gold "next thing" sits on the task page. Before and during: the clock, "Your time starts now" and
 * "End now". After: one gold button that moves on: "▶ Unfold A" for each snowflake, waiting for each unfold to finish, then
 * "❄ Hang them all", pressed in while they're up. The snowflakes themselves are on Points below, each beside its 1 to 5, and
 * "Show the scores" is under them.
 */
export function Round({ code, session }: { code: string; session: Session }) {
  const offset = useServerOffset();
  const remaining = useRemaining(session);
  const lock = useTaskLock();
  const [tapped, setTapped] = useState(false);
  const now = useServerNow(session.display?.step === "snowflakes");
  const guarded = (go: () => void) => () => { if (lock.locked) setTapped(true); else go(); };

  if (!closed(session)) {
    const live = running(session);
    const players = Object.keys(session.players ?? {}).length;
    return (
      <div className="fc-round">
        <FlipClock ms={remaining} width="215px" />
        {live ? (
          <div className="row fc-round-links">
            <button className="link" onClick={guarded(() => {
              const cutting = players - sentCount(session);
              if (confirm(`Send everyone's snowflakes now?${cutting ? ` ${cutting} ${cutting === 1 ? "is" : "are"} still cutting.` : ""}`)) void endNow(code, offset);
            })}>End now: send everyone's</button>
          </div>
        ) : <button className="big" disabled={started(session)} onClick={guarded(() => void startRound(code, session, offset))}>Your time starts now</button>}
        {lock.locked && tapped && <LockedLine what="the snowflakes stay as they are" />}
      </div>
    );
  }

  const rows = snowflakeStandings(session);
  const n = rows.length;
  const { up, unfolded, hanging, revealAt } = stageOf(session, n);
  const start = session.display?.revealAt ?? 0;
  const settled = !up || now - start >= (revealAt !== undefined ? revealTimes(rows).done : SIT_MS + FAN_MS + DRIFT_MS);
  const next = rows[unfolded];
  return (
    <div className="snake-round">
      {next ? <button className="big" disabled={!settled} onClick={() => void unfold(code, session, offset, next, unfolded + 1, lock.locked)}>▶ Unfold {next.letter}</button>
        : n > 0 && <button className={hanging ? "big pressed" : "big"} aria-pressed={hanging} disabled={!settled}
            onClick={() => void setDisplay(code, hanging ? { step: "snowflakes", revealAt: start, out: n } : { step: "snowflakes", revealAt: Date.now() + offset, out: n + 1 })}>❄ Hang them all</button>}
      {!n && <p className="muted">No snowflakes came in.</p>}
      {/* Played off the run of show there's no Points to put it under. */}
      {!taskFor(session.scoreboard, "snowflake") && <ShowScores code={code} session={session} />}
    </div>
  );
}

/** Whether "Show the scores" (or what it's waiting for) stands where Points' "Done" would: they're hanging, and the names aren't all up. */
export function scoresToShow(session: Session, now: number) {
  const rows = snowflakeStandings(session);
  const { hanging, revealAt } = stageOf(session, rows.length);
  return hanging && (revealAt === undefined || now < revealAt + revealTimes(rows).done);
}

/** Under the points while the snowflakes hang: gold "Show the scores" once every one is judged. It plays through by itself. */
export function ShowScores({ code, session }: { code: string; session: Session }) {
  const offset = useServerOffset();
  const now = useServerNow(session.display?.step === "snowflakes");
  const { locked } = useTaskLock();
  if (!scoresToShow(session, now)) return null;
  const rows = snowflakeStandings(session);
  if (stageOf(session, rows.length).revealAt !== undefined) return <p className="muted small">The names are going up, the coolest last.</p>;
  const scored = !!taskFor(session.scoreboard, "snowflake");
  if (scored && !locked && !allJudged(rows)) return <p className="muted small">Score every snowflake, then show the scores.</p>;
  return (
    <button className="big" onClick={() => void setDisplay(code, { step: "snowflakes", revealAt: Date.now() + offset, out: rows.length + 2 })}>
      {scored ? "Show the scores" : "Show the names"}
    </button>
  );
}
