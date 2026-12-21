import type { Display, Session } from "../../types";
import { dayOf } from "./days";
import { songAt } from "./data";

/** What the host's line says is on the big screen. */
export function onScreen(session: Session, display: Display): string | undefined {
  if (display.step !== "days") return undefined;
  if (display.day) return `day ${display.day}, ${dayOf(display.day).gift}`;
  return songAt(session, Date.now()).playing ? "the song" : "all twelve days";
}
