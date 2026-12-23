import type { ReactNode } from "react";
import type { ScoreboardTask, Session } from "../../types";
import { closed, cutsOf, paperFor } from "./data";
import { byLetter, snowflakeStandings, stageOf } from "./standings";
import { SnowflakeArt } from "./Wedge";

export interface FlakeRow { label: string; art: ReactNode; note?: string }

/**
 * Snowflake's rows on Points once the clock is done: each contestant's snowflake beside their 1 to 5, in the TV's order.
 * Folded until the TV has unfolded it, and called by its letter until the names go up (see byLetter).
 */
export function flakeRows(session: Session, task: ScoreboardTask, locked: boolean, now: number): { lettered: boolean; rows: Map<string, FlakeRow> } {
  const rows = new Map<string, FlakeRow>();
  if (!closed(session)) return { lettered: false, rows };
  const standings = snowflakeStandings(session, task);
  const lettered = byLetter(session, standings, locked, now);
  const { up, unfolded } = stageOf(session, standings.length);
  standings.forEach((r, i) => {
    if (!r.contestant) return;
    const open = !lettered || (up ? i < unfolded : r.points !== undefined);
    const paper = paperFor(session, r.uid);
    rows.set(r.contestant, {
      label: lettered ? r.letter : r.name,
      art: <SnowflakeArt cuts={cutsOf(session, r.uid)} paper={paper} open={open} apart={open && paper.pieces > 1} />,
      note: open && paper.pieces > 1 ? "Fell apart" : open && !paper.pieces ? "Cut it all away" : undefined,
    });
  });
  return { lettered, rows };
}
