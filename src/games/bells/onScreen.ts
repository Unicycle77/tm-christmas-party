import type { Display, Session } from "../../types";
import { roundOf } from "./data";

/** What the host line says is on the big screen: the bells while a go is set up, the curtain before. */
export const onScreen = (session: Session, display: Display) =>
  display.step === "bells" ? (roundOf(session) ? "the bells" : "the curtain") : undefined;
