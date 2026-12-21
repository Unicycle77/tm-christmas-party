import { type CSSProperties } from "react";
import { TaskCard } from "../../TaskCard";
import type { Display, Session } from "../../types";
import { FlipClock } from "../../clock/FlipClock";
import { useServerNow } from "../../serverTime";
import { DRIFT_MS, FAN_MS, SIT_MS, SNOWFLAKE_WORDS, closed, cutsOf, paperFor, running, snowflakeTask, useRemaining } from "./data";
import { snowflakeStandings, type SnowflakeStanding } from "./standings";
import { SnowflakeArt } from "./Wedge";

/** While they cut: the show's clock. Before and after it, the task's words, with the stamp once every snowflake is in. */
export function Collecting({ session }: { code: string; session: Session; viewOnly: boolean }) {
  const remaining = useRemaining(session);
  if (running(session)) return <FlipClock ms={remaining} width="93vh" className="tv" />;
  return <TaskCard lines={["", snowflakeTask(session)?.text ?? SNOWFLAKE_WORDS]}>{closed(session) && <span className="stamp all-in">✓ All submitted</span>}</TaskCard>;
}

const reduced = () => typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;

/** The paper label under a snowflake: the name, then its paper or what went wrong. */
function Label({ r, size = true }: { r: SnowflakeStanding; size?: boolean }) {
  return (
    <figcaption>
      <span className="name">{r.name}</span>
      {size && <span className="length">{r.dq ? (r.pieces > 1 ? `DQ · fell apart` : "DQ") : `${r.sqIn} sq in`}</span>}
    </figcaption>
  );
}

/**
 * The reveal. While the host unfolds them (`out` is how many so far): the latest one alone, big, in the middle. It lies
 * folded for a moment, then the six wedges fan out round the point; one that fell apart drifts into its pieces. Its label
 * comes up once it's open. Then "Hang them all" (`out` past the last): every snowflake at once, each falling slowly into
 * its place and swaying there, the winner (least paper, in one piece) with the gold 5.
 */
export function Stage({ session, display }: { code: string; session: Session; display: Display; viewOnly: boolean }) {
  const { rows, order } = snowflakeStandings(session);
  const n = rows.length;
  const out = display.out ?? 0;
  const start = display.revealAt ?? 0;
  const still = reduced();
  const now = useServerNow(Date.now() < start + SIT_MS + FAN_MS + DRIFT_MS + 500);
  const since = still ? Infinity : now - start;

  if (out > n) {
    const cols = n <= 4 ? Math.max(1, n) : Math.ceil(n / 2);
    const rowsN = Math.ceil(n / cols) || 1;
    const size = Math.min(84 / cols, 70 / rowsN);
    return (
      <main className="stage sf-stage hanging" style={{ "--sf": `${size}vmin`, "--cols": cols } as CSSProperties}>
        <div className="sf-line">
          {order.map((uid, i) => {
            const r = rows.find((x) => x.uid === uid)!;
            return (
              <figure key={uid} className={r.won ? "sf-cell won" : "sf-cell"} style={{ "--i": i, "--sway": `${(i % 3) - 1}` } as CSSProperties}>
                <div className="sf-hang">
                  <SnowflakeArt cuts={cutsOf(session, uid)} paper={paperFor(session, uid)} apart={r.dq && r.pieces > 1} />
                  {r.won && <span className="five">5</span>}
                </div>
                <Label r={r} />
              </figure>
            );
          })}
        </div>
        <div className="stage-label"><span>snowflake</span> · least paper wins</div>
      </main>
    );
  }

  const r = rows.find((x) => x.uid === order[Math.max(0, out - 1)]);
  if (!r) return <main className="stage sf-stage" />;
  const uid = r.uid;
  const open = since >= SIT_MS;
  const apart = r.dq && r.pieces > 1 && since >= SIT_MS + FAN_MS;
  return (
    <main className="stage sf-stage" style={{ "--fan": `${FAN_MS}ms`, "--drift": `${DRIFT_MS}ms` } as CSSProperties}>
      <figure key={uid} className="sf-one">
        <SnowflakeArt cuts={cutsOf(session, uid)} paper={paperFor(session, uid)} open={open} apart={apart} />
        {since >= SIT_MS + FAN_MS && <Label r={r} />}
      </figure>
      <div className="stage-label"><span>snowflake</span> · {out} of {n}</div>
    </main>
  );
}
