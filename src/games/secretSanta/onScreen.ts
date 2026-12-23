import type { Display, Session } from "../../types";
import { dataOf, isOpen, isTold, nameOf, phaseOf, upNow } from "./data";

/** What the host's line says is on the big screen. */
export function onScreen(session: Session, display: Display): string | undefined {
  if (display.step !== "santa") return undefined;
  const phase = phaseOf(session, Date.now());
  const up = upNow(session), { reveal } = dataOf(session);
  if (phase === "results") return "the results";
  if (phase === "guesses" && reveal) return `${nameOf(session, reveal)}'s guess${isTold(session, reveal) ? ", and who it was" : ""}`;
  if (phase === "guesses" || phase === "judging") return "all the presents";
  if (up) return `${nameOf(session, up)}'s present${isOpen(session, up) ? ", unwrapped" : ""}`;
  return "the tree";
}
