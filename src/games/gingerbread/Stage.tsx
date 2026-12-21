import { useEffect, useState, type CSSProperties } from "react";
import { TaskCard } from "../../TaskCard";
import type { Display, Session } from "../../types";
import { FlipClock } from "../../clock/FlipClock";
import { Biscuit, CROP } from "./Biscuit";

/** A biscuit off the plate, height to width. */
const TALL = CROP[3] / CROP[2];
import { GINGERBREAD_WORDS, PER_TRAY, closed, coverOf, gingerbreadTask, icingOf, running, traysOf, useRemaining } from "./data";
import { gingerbreadStandings, type BiscuitStanding } from "./standings";

/** While they ice: the show's clock. Before and after it, the task's words, with the stamp once every biscuit is in. */
export function Collecting({ session }: { code: string; session: Session; viewOnly: boolean }) {
  const remaining = useRemaining(session);
  if (running(session)) return <FlipClock ms={remaining} width="93vh" className="tv" />;
  return <TaskCard lines={["", gingerbreadTask(session)?.text ?? GINGERBREAD_WORDS]}>{closed(session) && <span className="stamp all-in">✓ All submitted</span>}</TaskCard>;
}

function useViewport() {
  const read = () => ({ w: window.innerWidth, h: window.innerHeight });
  const [v, setV] = useState(read);
  useEffect(() => {
    const on = () => setV(read());
    window.addEventListener("resize", on);
    return () => window.removeEventListener("resize", on);
  }, []);
  return v;
}

/**
 * Out of the oven. A baking tray at a time slides up out of the oven's glow, three biscuits to a tray,
 * each with its baker's name on a paper label, icing and all (icing on the plate shows on the tray). The host's "Next tray"
 * brings the next one up. "Show the icing" then lays every biscuit out together, most iced first, each with how much of it
 * is iced; a biscuit with icing on the plate goes last, the icing ringed in red, labelled DQ. The most iced glows gold with
 * its 5 (more than one when they tie); a bonus point sits on its corner as +1.
 */
export function Stage({ session, display }: { code: string; session: Session; display: Display; viewOnly: boolean }) {
  const { rows, ranked } = gingerbreadStandings(session);
  const vp = useViewport();
  if (display.numbers) return <Measured session={session} ranked={ranked} vp={vp} />;

  const trays = traysOf(rows.length);
  const tray = Math.min(display.out ?? 0, trays - 1);
  const on = rows.slice(tray * PER_TRAY, (tray + 1) * PER_TRAY);
  // A tray's biscuits as big as fit: three across, with room for the labels.
  const size = Math.min((vp.w * 0.7) / 3, (vp.h * 0.58) / TALL);
  return (
    <main className="stage gb-stage">
      <div className="gb-glow" />
      <div key={tray} className="gb-tray" style={{ "--bs": `${size}px` } as CSSProperties}>
        {on.map((r, i) => (
          <figure key={r.uid} className="gb-cell" style={{ animationDelay: `${600 + i * 180}ms` }}>
            <div className="gb-biscuit"><Biscuit strokes={icingOf(session, r.uid)} /></div>
            <figcaption><span className="name">{r.name}</span></figcaption>
          </figure>
        ))}
      </div>
      {trays > 1 && <p className="gb-count">Tray {tray + 1} of {trays}</p>}
      <div className="stage-label"><span>gingerbread</span></div>
    </main>
  );
}

/** Every biscuit together, most iced first, with its numbers. */
function Measured({ session, ranked, vp }: { session: Session; ranked: BiscuitStanding[]; vp: { w: number; h: number } }) {
  const n = ranked.length;
  const cols = n <= 4 ? Math.max(1, n) : n <= 8 ? Math.ceil(n / 2) : Math.ceil(n / 3);
  const rowsN = Math.ceil(n / cols) || 1;
  const size = Math.min((vp.w * 0.88) / cols - 24, ((vp.h * 0.74) / rowsN - vp.h * 0.1) / TALL);
  const best = ranked.find((r) => !r.dq)?.percent;
  return (
    <main className="stage gb-stage measured">
      <div className="gb-line" style={{ "--bs": `${size}px`, gridTemplateColumns: `repeat(${cols}, auto)` } as CSSProperties}>
        {ranked.map((r) => {
          const won = !r.dq && best !== undefined && best > 0 && r.percent === best;
          return (
            <figure key={r.uid} className={["gb-cell", won && "won", r.dq && "dq"].filter(Boolean).join(" ")}>
              <div className="gb-biscuit">
                <Biscuit strokes={icingOf(session, r.uid)} smears={r.dq ? coverOf(session, r.uid).smears : []} />
                {won && <span className={r.bonus ? "five shifted" : "five"}>5</span>}
                {r.bonus > 0 && <span className={won ? "plus-one with-five" : "plus-one"}>+{r.bonus}</span>}
              </div>
              <figcaption>
                <span className="name">{r.name}</span>
                <span className="length">{r.dq ? "DQ · icing on the plate" : `${r.percent}% iced`}</span>
              </figcaption>
            </figure>
          );
        })}
      </div>
      <p className="gb-order">most iced first</p>
      <div className="stage-label"><span>gingerbread</span></div>
    </main>
  );
}
