import { useState } from "react";
import { setDisplay } from "../../session";
import type { Session } from "../../types";
import { FlipClock } from "../../clock/FlipClock";
import { enterPoints } from "../../scoreboard/data";
import { LockedLine, useTaskLock } from "../../scoreboard/partyLock";
import { useServerNow, useServerOffset } from "../../serverTime";
import { DRIFT_MS, FAN_MS, SIT_MS, closed, endNow, running, sentCount, startClock, started, useRemaining } from "./data";
import { snowflakeStandings } from "./standings";

/** No one-at-a-time look: the unfold is the whole reveal. */
export function HostPlayer() { return null; }
export function HostLobby() { return null; }

/**
 * Host: puts every snowflake's paper on the task's Points, with the ones that fell apart DQ'd (so the places are already
 * there, and the host can change either on Points), then unfolds the first one on the TV. On a locked party the points
 * stay as they were: it only unfolds.
 */
function firstUnfold(code: string, session: Session, offset: number, score: boolean) {
  const board = session.scoreboard;
  const entry = Object.entries(board?.tasks ?? {}).find(([, t]) => t.game === "snowflake");
  if (entry && score) {
    const results: Record<string, number> = {}, dq: Record<string, true | null> = {};
    for (const r of snowflakeStandings(session, undefined).rows) {
      if (!r.contestant) continue;
      results[r.contestant] = r.sqIn;
      dq[r.contestant] = r.pieces !== 1 ? true : null;
    }
    if (Object.keys(results).length) void enterPoints(code, board, session.display?.step === "scoreboard", entry[0], { results, dq });
  }
  return setDisplay(code, { step: "snowflakes", revealAt: Date.now() + offset, out: 1 });
}

/**
 * The round, where the gold "next thing" sits on the task page. Before and during: the clock, "Your time starts now" and
 * "End now". After: one gold button that moves on: "▶ Unfold Alex's" for each guest in the TV's order (the ones that fell
 * apart first, then most paper to least), waiting for each unfold to finish, then "❄ Hang them all", pressed in while
 * they're up. Under it each snowflake's paper, in the same order, the winner marked.
 */
export function Round({ code, session }: { code: string; session: Session }) {
  const offset = useServerOffset();
  const remaining = useRemaining(session);
  const lock = useTaskLock();
  const [tapped, setTapped] = useState(false);
  const display = session.display ?? { step: "list" as const };
  const up = display.step === "snowflakes" && display.revealAt !== undefined;
  const now = useServerNow(up);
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
        ) : <button className="big" disabled={started(session)} onClick={guarded(() => void startClock(code, session, offset))}>Your time starts now</button>}
        {lock.locked && tapped && <LockedLine what="the snowflakes stay as they are" />}
      </div>
    );
  }

  const { rows, order } = snowflakeStandings(session);
  const byOrder = order.map((uid) => rows.find((r) => r.uid === uid)!);
  const out = up ? display.out ?? 0 : 0;
  const hanging = out > rows.length;
  const settled = !up || now - display.revealAt! >= SIT_MS + FAN_MS + DRIFT_MS;
  const next = byOrder[out];
  return (
    <div className="snake-round">
      {!up ? <button className="big" disabled={!rows.length} onClick={() => void firstUnfold(code, session, offset, !lock.locked)}>▶ Unfold {byOrder[0]?.name ?? "the first"}'s</button>
        : next ? <button className="big" disabled={!settled} onClick={() => void setDisplay(code, { ...display, revealAt: Date.now() + offset, out: out + 1 })}>▶ Unfold {next.name}'s</button>
        : <button className={hanging ? "big pressed" : "big"} aria-pressed={hanging} disabled={!settled && !hanging}
            onClick={() => void setDisplay(code, hanging ? { ...display, out: rows.length } : { ...display, revealAt: Date.now() + offset, out: rows.length + 1 })}>❄ Hang them all</button>}
      {!rows.length && <p className="muted">No snowflakes came in.</p>}
      <ul className="ranked-list">
        {byOrder.map((r, i) => (
          <li key={r.uid} className={up && i < out ? undefined : "waiting"}>
            <span className="who">
              {r.name}
              {r.pieces === 0 ? <span className="sub warn">Cut it all away</span>
                : r.pieces > 1 ? <span className="sub warn">Fell apart: {r.pieces} pieces</span>
                : <span className="sub">One piece</span>}
            </span>
            <span className="len">
              <b>{r.sqIn} sq in</b>
              <span className={r.won ? "rank win" : "rank"}>{r.dq ? "DQ" : r.won ? "least paper · 5" : ""}</span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
