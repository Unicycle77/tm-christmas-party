import { useState } from "react";
import { FlipClock } from "../../clock/FlipClock";
import { LockedLine, LockState, useTaskLock } from "../../scoreboard/partyLock";
import { useServerOffset } from "../../serverTime";
import type { Session } from "../../types";
import { beatOf, closed, endNow, looksOf, nameOf, putOn, running, sentCount, showBeat, startClock, startRunway, started, useRemaining } from "./data";
import { stitchCount } from "./knit";

/** No one-at-a-time look: the runway is the whole reveal. */
export function HostPlayer() { return null; }
export function HostLobby() { return null; }

/**
 * The round, where the gold "next thing" sits on the task page. Before and during: the clock, "Your time starts now" and
 * "End now". After: one gold button that moves on: "▶ Start the runway", then for each jumper "▶ Put it on Greg" and
 * "▶ Send out Greg's", then "Show everyone", pressed in while they're up. Under it who wears whose, and how much they hate
 * it as their phones say. On a locked party the runway plays again, but nobody new is dressed.
 */
export function Round({ code, session }: { code: string; session: Session }) {
  const offset = useServerOffset();
  const remaining = useRemaining(session);
  const lock = useTaskLock();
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
        ) : <button className="big" disabled={started(session)} onClick={guarded(() => void startClock(code, session, offset))}>Your time starts now</button>}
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
  const { at, worn, everyone } = beatOf(display, looks.length);
  const look = looks[at]!;
  const next = looks[at + 1];
  const name = (id: string) => nameOf(session, id);
  // Coming back after something else was up: on from the first one still to dress, or everybody.
  const undressed = looks.findIndex((l) => !l.on);
  const back = undressed < 0 ? looks.length * 2 : undressed * 2;
  return (
    <div className="uj-round">
      {!up ? <button className="big" onClick={() => void showBeat(code, back)}>▶ Back to the runway</button>
        : everyone ? <button className="big pressed" aria-pressed onClick={() => void showBeat(code, looks.length * 2 - 1)}>Show everyone</button>
        : !worn ? <button className="big" onClick={() => void (lock.locked ? (look.on ? showBeat(code, at * 2 + 1) : setTapped(true)) : putOn(code, look, at * 2 + 1))}>▶ Put it on {name(look.wearer)}</button>
        : next ? <button className="big" onClick={() => void showBeat(code, at * 2 + 2)}>▶ Send out {name(next.by)}'s</button>
        : <button className="big" aria-pressed={false} onClick={() => void showBeat(code, looks.length * 2)}>Show everyone</button>}
      {up && undressed < 0 && <button className="link" onClick={() => void showBeat(code, 0)}>Run it again from the start</button>}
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
              <b>{l.hate ? `${l.hate} out of 5` : l.on ? "…" : ""}</b>
              <span className="rank">{l.hate ? "hated" : l.on ? `waiting for ${name(l.wearer)}` : ""}</span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
