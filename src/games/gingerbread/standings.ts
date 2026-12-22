import { bonusOf, workOut } from "../../scoreboard/measured";
import type { ScoreboardTask, Session } from "../../types";
import { biscuitsOf, coverOf, gingerbreadTask } from "./data";

export interface BiscuitStanding {
  uid: string;
  name: string;
  contestant?: string;
  /** How much of the biscuit is iced, in percent: the task's own result wins, so a number the host corrected on Points is the one everyone sees. */
  percent: number;
  /** Icing on the plate, measured. */
  plateSqIn: number;
  /** Measured with icing on the plate (before anyone's said otherwise). */
  onPlate: boolean;
  /** Bare: no icing at all. */
  bare: boolean;
  /** DQ'd on Points (the app puts the plate's DQs there; the host can lift one), or measured with icing on the plate and not on Points yet. */
  dq: boolean;
  /** Its place among the biscuits still in, 1 the most iced; undefined for a DQ. */
  place?: number;
  /** The task's points for it, once they're on Points. */
  points?: number;
  bonus: number;
}

/**
 * Every biscuit, in tray order, with its icing, its DQ and bonus from Points, and its place. `ranked`: the same, most iced
 * first, DQs last.
 */
export function gingerbreadStandings(session: Session, task: ScoreboardTask | undefined = gingerbreadTask(session)) {
  const worked = task ? workOut(task) : undefined;
  const rows = biscuitsOf(session).map((uid): BiscuitStanding => {
    const player = session.players?.[uid];
    const c = player?.contestant && session.scoreboard?.contestants?.[player.contestant] ? player.contestant : undefined;
    const m = coverOf(session, uid);
    return {
      uid, name: player?.name ?? "", contestant: c,
      percent: (c ? task?.results?.[c] : undefined) ?? m.percent,
      plateSqIn: m.plateSqIn,
      onPlate: m.onPlate,
      bare: m.percent === 0 && m.plateSqIn === 0,
      dq: c && (task?.dq?.[c] || task?.results?.[c] !== undefined) ? !!task.dq?.[c] : m.onPlate,
      points: c ? worked?.points[c] : undefined,
      bonus: c && task ? bonusOf(task, c) : 0,
    };
  });
  const inRows = rows.filter((r) => !r.dq);
  for (const r of inRows) r.place = 1 + inRows.filter((o) => o.percent > r.percent).length;
  const ranked = [...inRows.sort((a, b) => b.percent - a.percent), ...rows.filter((r) => r.dq)];
  return { rows, ranked };
}
