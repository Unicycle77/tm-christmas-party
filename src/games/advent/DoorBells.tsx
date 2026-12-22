import { useEffect, useRef } from "react";
import { useServerOffset } from "../../serverTime";
import type { Session } from "../../types";
import { ring } from "../bells/ring";
import { dataOf, roundAt, ticking } from "./data";

/**
 * Main screen: two handbells as the doors open, every round, whatever is up (the curtain too), since a phone in a pocket
 * can't say so itself. Four, coming down, when the time is up. A refresh in the middle of a round doesn't ring it again.
 */
export function DoorBells({ session }: { session: Session }) {
  const offset = useRef(0);
  offset.current = useServerOffset();
  const latest = useRef(session);
  latest.current = session;
  const on = session.game === "advent" && ticking(session);
  const rung = useRef<number>();
  useEffect(() => {
    if (!on) { rung.current = undefined; return; }
    const tick = () => {
      const now = Date.now() + offset.current;
      const { startedAt = 0 } = dataOf(latest.current);
      const r = roundAt(latest.current, now);
      if (now < startedAt || r.held || rung.current === r.round) return;
      const first = rung.current === undefined;
      rung.current = r.round;
      // The page has only just opened: a round well under way (or long over) has had its bells.
      if (first && now - startedAt > 3000) return;
      const notes = r.phase === "judging" ? ["C6", "A5", "F5", "C5"] : ["C5", "F5"];
      notes.forEach((n, i) => ring(n, i * 0.35));
    };
    tick();
    const t = window.setInterval(tick, 200);
    return () => window.clearInterval(t);
  }, [on]);
  return null;
}
