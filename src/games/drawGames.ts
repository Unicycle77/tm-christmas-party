import type { DrawingData, GameId, Session } from "../types";

/**
 * The drawing tasks: guests draw on their phones against one clock the host starts, and whatever's drawn goes in at time.
 * A drawing task adds its id here, its round to `ROUNDS` in rounds.ts, and `<id>?: DrawingData` to the session's `games`.
 */
export const DRAW_GAMES: readonly GameId[] = ["snowflake", "gingerbread", "uglyJumper", "rudolph"];
export type DrawGame = GameId;

/** Each guest's part of a drawing round, kept by uid. */
export const GUEST_PARTS = ["pages", "submitted", "unlocked", "shown"] as const;

/** A drawing task's data in the session: every drawing task keeps a `DrawingData` under its id. */
export const drawingOf = (session: Session, game: DrawGame): DrawingData =>
  ((session.games ?? {}) as Partial<Record<GameId, DrawingData>>)[game] ?? {};
