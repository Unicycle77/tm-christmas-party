import { workOut } from "../../scoreboard/measured";
import type { ScoreboardTask, Session } from "../../types";
import { rudolphTask, seedOf, tapOf } from "./data";
import { inchesOff, type Spot } from "./poster";

export interface NoseStanding {
  uid: string;
  name: string;
  contestant?: string;
  /** Where they tapped; undefined if they never did. */
  spot?: Spot;
  /** Inches from where his nose goes (the task's own result wins, so a number the host corrected on Points is the one shown). */
  off?: number;
  /** DQ'd on Points: by the app for never tapping, or by the host. */
  dq: boolean;
  /** Its place among the noses still in, 1 the closest. */
  place?: number;
  /** The task's points for it, once they're on Points. */
  points?: number;
  won: boolean;
}

/** Everyone in the party: `noses` in the order the TV pins them (furthest off first, the closest last), and who never tapped. */
export function rudolphStandings(session: Session, task: ScoreboardTask | undefined = rudolphTask(session)) {
  const worked = task ? workOut(task) : undefined;
  const rows = Object.entries(session.players ?? {})
    .filter(([uid, p]) => !p.notPlaying || tapOf(session, uid))
    .sort(([, a], [, b]) => (a.joinedAt ?? 0) - (b.joinedAt ?? 0))
    .map(([uid, player]): NoseStanding => {
      const c = player.contestant && session.scoreboard?.contestants?.[player.contestant] ? player.contestant : undefined;
      const spot = tapOf(session, uid);
      return {
        uid, name: player.name, contestant: c, spot,
        off: spot && ((c ? task?.results?.[c] : undefined) ?? inchesOff(spot, seedOf(session))),
        dq: c ? !!task?.dq?.[c] : false,
        points: c ? worked?.points[c] : undefined,
        won: false,
      };
    });
  const noses = rows.filter((r) => r.spot).sort((a, b) => b.off! - a.off!);
  const inIt = noses.filter((r) => !r.dq);
  for (const r of inIt) {
    r.place = 1 + inIt.filter((o) => o.off! < r.off!).length;
    r.won = r.place === 1;
  }
  return { noses, missed: rows.filter((r) => !r.spot) };
}
