import { useEffect } from "react";
import { useClockEndsWhenAllIn } from "../clock/data";
import { useServerOffset } from "../serverTime";
import type { Session } from "../types";
import { ROUNDS } from "./rounds";
import type { DrawRound } from "./drawRound";
import { everyoneIn, phaseOf, stopClock } from "./secretSanta/data";

/** The rounds in a fixed order, so the hooks below are called the same way on every render. */
const ALL = Object.values(ROUNDS).filter((r): r is DrawRound => !!r);

/** Secret Santa's hunt: the clock stops as the last present is wrapped. */
function useHuntCloser(code: string, session: Session) {
  const offset = useServerOffset();
  const allIn = session.game === "secretSanta" && everyoneIn(session);
  useEffect(() => {
    const now = Date.now() + offset;
    if (allIn && phaseOf(session, now) === "hunting") void stopClock(code, now);
  }, [allIn, code, offset]); // eslint-disable-line react-hooks/exhaustive-deps
}

/**
 * Main screen: ends a timed task when its time is up, or as soon as everyone playing has sent theirs, whatever is up, the
 * curtain included (see drawRound's `useCloser`).
 */
export function RoundCloser({ code, session }: { code: string; session: Session }) {
  for (const round of ALL) round.useCloser(code, session, true);
  useHuntCloser(code, session);
  useClockEndsWhenAllIn(code, session);
  return null;
}
