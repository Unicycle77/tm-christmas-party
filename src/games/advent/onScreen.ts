import type { Display, Session } from "../../types";
import { beatOf, roundAt } from "./data";

/** What the host's line says is on the big screen. */
export function onScreen(session: Session, display: Display): string | undefined {
  if (display.step !== "advent") return undefined;
  const beat = beatOf(session);
  if (!beat) return roundAt(session, Date.now()).phase === "opening" ? "who's at which door" : "the tree";
  if (beat.show === "photo") return `door ${beat.door}, photo ${beat.entry.letter}`;
  return beat.show === "prompt" ? `door ${beat.door}, its prompt` : `door ${beat.door}, all the photos`;
}
