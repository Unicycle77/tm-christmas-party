import type { GameId, Session } from "../types";
import type { Stroke } from "../drawing/strokes";
import type { Paper } from "../games/snowflake/paper";
import { cutsOf, paperFor } from "../games/snowflake/data";
import { bonusOf } from "./measured";

/*
 * What a game's winner wears on their scoreboard portrait for the rest of the night. Nothing's stored: it's worked out from the
 * points the big screen is showing, so it goes on as the scores go up, follows a change to them, and Reset scores takes it off.
 * (The paper crown, the Santa hat, the jumpers and the red nose are given out by their own games.) Every piece has its own spot
 * on the frame, so one person can wear the lot: see the style guide's "Flair".
 */

/** The games whose winner wears something, in the order the pieces are laid on the frame. */
export const FLAIR_GAMES = ["deckTree", "advent", "snowflake", "bells", "twelveDays", "gingerbread"] as const satisfies readonly GameId[];
export type FlairGame = (typeof FLAIR_GAMES)[number];

/** What one contestant wears. Snowflake's is their own: the cuts they made (none left to draw, and they go without). */
export interface Flair { games: FlairGame[]; snowflake?: { cuts: Stroke[]; paper: Paper } }

/** Who won a game, on the points the big screen shows: the most for the task itself (a bonus doesn't count), everyone who ties. */
export function shownWinners(session: Session, game: GameId): string[] {
  const board = session.scoreboard;
  const won = new Set<string>();
  for (const [id, task] of Object.entries(board?.tasks ?? {})) {
    if (task.game !== game) continue;
    const points = Object.entries(board?.shown?.[id] ?? {}).map(([c, n]) => [c, n - bonusOf(task, c)] as const);
    const most = Math.max(0, ...points.map(([, n]) => n));
    if (most > 0) for (const [c, n] of points) if (n === most && board?.contestants?.[c]) won.add(c);
  }
  return [...won];
}

/** Everyone's flair, by contestant. */
export function flairWorn(session: Session): Record<string, Flair> {
  const worn: Record<string, Flair> = {};
  for (const game of FLAIR_GAMES) for (const c of shownWinners(session, game)) {
    const mine = (worn[c] ??= { games: [] });
    if (game === "snowflake") {
      const uid = playerOf(session, c);
      const cuts = uid ? cutsOf(session, uid) : [];
      if (!uid || !cuts.length) continue;
      mine.snowflake = { cuts, paper: paperFor(session, uid) };
    }
    mine.games.push(game);
  }
  return worn;
}

/** The phone a contestant is playing on. */
const playerOf = (session: Session, contestant: string) =>
  session.scoreboard?.contestants?.[contestant]?.uid ?? Object.keys(session.players ?? {}).find((uid) => session.players![uid]!.contestant === contestant);
