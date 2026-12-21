import type { Session } from "../types";
import { ROUNDS } from "./rounds";
import type { DrawRound } from "./drawRound";

/** The rounds in a fixed order, so the hooks below are called the same way on every render. */
const ALL = Object.values(ROUNDS).filter((r): r is DrawRound => !!r);

/** Main screen: closes a drawing round on time whatever is up, the curtain included (see drawRound's `useCloser`). */
export function RoundCloser({ code, session }: { code: string; session: Session }) {
  for (const round of ALL) round.useCloser(code, session, true);
  return null;
}
