import type { ScoreboardTask, Session } from "../../types";
import { snowflakeTask, paperFor, snowflakeStatus } from "./data";

export interface SnowflakeStanding {
  uid: string;
  name: string;
  contestant?: string;
  /** Paper left, square inches (the task's own result wins, so a number the host corrected on Points is the one shown). */
  sqIn: number;
  /** How many pieces it unfolds into (1 is whole). */
  pieces: number;
  /** Disqualified on Points: by the app when it fell apart, or by the host. */
  dq: boolean;
  won: boolean;
}

/**
 * Every snowflake that was sent, with its paper left, whether it's whole, its DQ (from Points once they're entered, else
 * from falling apart) and who won: the least paper among the ones not DQ'd. `order` is the TV's unfold order: the DQ'd
 * first, then most paper to least, so the winner unfolds last.
 */
export function snowflakeStandings(session: Session, task: ScoreboardTask | undefined = snowflakeTask(session)) {
  const entered = !!task && Object.keys(task.results ?? {}).length > 0;
  const rows = Object.entries(session.players ?? {})
    .filter(([uid]) => snowflakeStatus(session, uid) === "submitted")
    .sort(([, a], [, b]) => (a.joinedAt ?? 0) - (b.joinedAt ?? 0))
    .map(([uid, player]): SnowflakeStanding => {
      const c = player.contestant && session.scoreboard?.contestants?.[player.contestant] ? player.contestant : undefined;
      const p = paperFor(session, uid);
      const result = c ? task?.results?.[c] : undefined;
      return {
        uid, name: player.name, contestant: c,
        sqIn: result ?? p.sqIn,
        pieces: p.pieces,
        dq: c && entered ? !!task?.dq?.[c] : p.pieces !== 1,
        won: false,
      };
    });
  const running = rows.filter((r) => !r.dq);
  const least = Math.min(...running.map((r) => r.sqIn));
  for (const r of running) r.won = r.sqIn === least;
  const order = [...rows.filter((r) => r.dq), ...running.sort((a, b) => b.sqIn - a.sqIn)].map((r) => r.uid);
  return { rows, order };
}
