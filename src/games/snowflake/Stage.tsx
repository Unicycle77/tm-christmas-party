import { type CSSProperties } from "react";
import { TaskCard } from "../../TaskCard";
import type { Display, Session } from "../../types";
import { FlipClock } from "../../clock/FlipClock";
import { useServerNow, useServerOffset } from "../../serverTime";
import { DRIFT_MS, FAN_MS, SIT_MS, SNOWFLAKE_WORDS, closed, cutsOf, paperFor, running, snowflakeTask, useRemaining } from "./data";
import { Hanging } from "./Hanging";
import { revealTimes, snowflakeStandings, stageOf, type SnowflakeStanding } from "./standings";
import { SnowflakeArt } from "./Wedge";

/** While they cut: the show's clock. Before and after it, the task's words, with the stamp once every snowflake is in. */
export function Collecting({ session }: { code: string; session: Session; viewOnly: boolean }) {
  const remaining = useRemaining(session);
  if (running(session)) return <FlipClock ms={remaining} width="93vh" className="tv" />;
  return <TaskCard lines={["", snowflakeTask(session)?.text ?? SNOWFLAKE_WORDS]}>{closed(session) && <span className="stamp all-in">✓ All submitted</span>}</TaskCard>;
}

const reduced = () => typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;

/** What went wrong, on its own label: a snowflake that fell apart, or one the host DQ'd. */
const Dq = ({ r }: { r: SnowflakeStanding }) => r.dq ? <span className="length">{r.pieces > 1 ? "DQ · fell apart" : "DQ"}</span> : null;

/**
 * The reveal. While the host unfolds them: the latest one alone, big, in the middle. It lies folded for a moment, then the
 * six wedges fan out round the point; one that fell apart drifts into its pieces. Its label (a letter: the names wait) comes
 * up once it's open. Then "Hang them all": every snowflake lowered in on a thread, turning a little, for the host to judge.
 * Then "Show the scores": the letters turn over to names, fewest points first, a pause, and the coolest in gold.
 */
export function Stage({ session, display }: { code: string; session: Session; display: Display; viewOnly: boolean }) {
  const rows = snowflakeStandings(session);
  const n = rows.length;
  const { unfolded, hanging, revealAt } = stageOf({ ...session, display }, n);
  const { at, done } = revealTimes(rows);
  const start = display.revealAt ?? 0;
  // Database time on both sides: `start` is, and a TV whose own clock is a few seconds fast would stop here before the snowflake opened.
  const offset = useServerOffset();
  const now = useServerNow(Date.now() + offset < start + (revealAt !== undefined ? done : SIT_MS + FAN_MS + DRIFT_MS) + 500);

  if (hanging) {
    // Few enough for one line: all at one height, and bigger.
    const line = n <= 3;
    return (
      <main className={line ? "stage sf-stage sf-line" : "stage sf-stage"} style={{ "--n": n } as CSSProperties}>
        <div className="sf-rail">
          {rows.map((r, i) => {
            const named = revealAt !== undefined && now - revealAt >= at[r.uid]!;
            return (
              <figure key={r.uid} className={i % 2 && !line ? "sf-hung low" : "sf-hung"} style={{ "--i": i } as CSSProperties}>
                <div className="sf-spot"><Hanging cuts={cutsOf(session, r.uid)} paper={paperFor(session, r.uid)} i={i} /></div>
                <figcaption className={[named && "named", r.top && "top"].filter(Boolean).join(" ")}>
                  <div className="sf-flip">
                    <span className="name front" aria-hidden={named}>{r.letter}</span>
                    {/* The name isn't on the page until it's up. */}
                    {named && <span className="name back">{r.name}</span>}
                    {named && r.points !== undefined && <b className="sf-points">{r.points}{r.bonus > 0 && <i>+{r.bonus}</i>}</b>}
                  </div>
                  <Dq r={r} />
                </figcaption>
              </figure>
            );
          })}
        </div>
        <div className="stage-label"><span>snowflake</span> · the coolest wins</div>
      </main>
    );
  }

  const r = rows[Math.max(0, unfolded - 1)];
  if (!r) return <main className="stage sf-stage" />;
  const since = reduced() ? Infinity : now - start;
  const open = since >= SIT_MS;
  const apart = r.pieces > 1 && since >= SIT_MS + FAN_MS;
  return (
    <main className="stage sf-stage" style={{ "--fan": `${FAN_MS}ms`, "--drift": `${DRIFT_MS}ms` } as CSSProperties}>
      <figure key={r.uid} className="sf-one">
        <SnowflakeArt cuts={cutsOf(session, r.uid)} paper={paperFor(session, r.uid)} open={open} apart={apart} />
        {since >= SIT_MS + FAN_MS && <figcaption><span className="name">{r.letter}</span><Dq r={r} /></figcaption>}
      </figure>
      <div className="stage-label"><span>snowflake</span> · {unfolded} of {n}</div>
    </main>
  );
}
