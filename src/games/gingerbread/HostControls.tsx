import { setDisplay } from "../../session";
import type { Display, Session } from "../../types";
import { FlipClock } from "../../clock/FlipClock";
import { enterPoints, type TaskEntry } from "../../scoreboard/data";
import { ordinal } from "../../scoreboard/measured";
import { LockState, useTaskLock } from "../../scoreboard/partyLock";
import { useServerOffset } from "../../serverTime";
import { closed, endNow, running, sentCount, startClock, started, traysOf, useRemaining } from "./data";
import { gingerbreadStandings } from "./standings";

/** No one-at-a-time look: the trays are the whole reveal. */
export function HostPlayer() { return null; }
export function HostLobby() { return null; }

/**
 * Host: puts each biscuit's icing on the task's Points, with a DQ for icing on the plate, and brings the first tray out on
 * the TV. Only biscuits not measured on Points yet: a number or a DQ the host changed there stays as it is. On a completed
 * party nothing is entered; the trays still come out.
 */
function outOfTheOven(code: string, session: Session, offset: number, locked: boolean) {
  const board = session.scoreboard;
  const entry = Object.entries(board?.tasks ?? {}).find(([, t]) => t.game === "gingerbread");
  if (entry && !locked) {
    const [id, task] = entry;
    const patch: TaskEntry = { results: {}, dq: {} };
    for (const r of gingerbreadStandings(session, task).rows) {
      if (!r.contestant || task.results?.[r.contestant] !== undefined) continue;
      patch.results![r.contestant] = r.percent;
      if (r.onPlate) patch.dq![r.contestant] = true;
    }
    if (Object.keys(patch.results!).length) void enterPoints(code, board, session.display?.step === "scoreboard", id, patch);
  }
  return setDisplay(code, { step: "biscuits", revealAt: Date.now() + offset, out: 0 });
}

/**
 * The round, where the gold "next thing" sits on the task page. Before and during: the clock, "Your time starts now" and
 * "End now". After: one gold button that changes with the moment: "▶ Out of the oven", "Next tray" while there are more,
 * then "Show the icing", pressed in while it's up. Under it every biscuit, most iced first (the TV's order once the icing is
 * up), with what to read out: how much is iced, and the place and points, or DQ and how much icing is on the plate.
 */
export function Round({ code, session }: { code: string; session: Session }) {
  const offset = useServerOffset();
  const remaining = useRemaining(session);
  const lock = useTaskLock();
  const display = session.display ?? { step: "list" as const };
  const up = display.step === "biscuits";

  if (!closed(session)) {
    const live = running(session);
    const players = Object.keys(session.players ?? {}).length;
    return (
      <div className="fc-round">
        <FlipClock ms={remaining} width="215px" />
        {live ? (
          <div className="row fc-round-links">
            <button className="link" onClick={() => {
              const icing = players - sentCount(session);
              if (confirm(`Send everyone's biscuits now?${icing ? ` ${icing} ${icing === 1 ? "is" : "are"} still icing.` : ""}`)) void endNow(code, offset);
            }}>End now: send everyone's</button>
          </div>
        ) : <button className="big" disabled={started(session)} onClick={() => void startClock(code, session, offset)}>Your time starts now</button>}
      </div>
    );
  }

  const { ranked } = gingerbreadStandings(session);
  const trays = traysOf(ranked.length);
  const out = display.out ?? 0;
  const go = (d: Display) => void setDisplay(code, d);
  const withoutNumbers = ({ numbers: _, ...d }: Display) => d;
  return (
    <div className="gb-round">
      {!up ? <button className="big" disabled={!ranked.length} onClick={() => void outOfTheOven(code, session, offset, lock.locked)}>▶ Out of the oven</button>
        : out < trays - 1 && !display.numbers ? <button className="big" onClick={() => go({ ...display, out: out + 1 })}>Next tray ({out + 2} of {trays})</button>
        : <button className={display.numbers ? "big pressed" : "big"} aria-pressed={!!display.numbers}
            onClick={() => go(display.numbers ? withoutNumbers(display) : { ...display, numbers: true })}>Show the icing</button>}
      {up && (
        <>
          <p className="muted small">Most iced first · 5, 4, 3, 2, 1 on Points<LockState /></p>
          <ul className="ranked-list">
            {ranked.map((r) => (
              <li key={r.uid}>
                <span className="who">
                  {r.name}
                  {r.bare && <span className="sub">No icing</span>}
                  {r.plateSqIn > 0 && <span className={r.dq ? "sub warn" : "sub"}>{r.plateSqIn} sq in on the plate</span>}
                </span>
                <span className="len">
                  <b>{r.percent}% iced</b>
                  <span className={r.place === 1 && r.percent > 0 ? "rank win" : "rank"}>
                    {r.dq ? "DQ" : r.place !== undefined ? `${ordinal(r.place)}${r.points !== undefined ? ` · ${r.points}` : ""}` : ""}
                  </span>
                </span>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
