import type { Session } from "../types";
import type { DrawRound } from "./drawRound";
import { gingerbreadRound } from "./gingerbread/data";
import type { DrawGame } from "./drawGames";

/** Every drawing task's round (see drawRound), one line each. */
export const ROUNDS: Partial<Record<DrawGame, DrawRound>> = {
  gingerbread: gingerbreadRound,
};

/** The drawing round whose clock is the one in the party: its game is on and its time runs. */
export function roundOwningClock(session: Session): DrawRound | undefined {
  const r = session.game ? ROUNDS[session.game] : undefined;
  return r && r.running(session) && r.dataOf(session).endsAt !== undefined ? r : undefined;
}
