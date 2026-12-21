import type { CrackerPull, CrackerRound } from "../../types";

/**
 * The rules of the pull, the same on every screen. After the host says Pull!, the TV and both phones say it `delay` ms later.
 * A pull counts for `WINDOW` after that; moving more than `EARLY_REACH` of the phone's width before it loses on the spot.
 * A phone that hasn't sent its pull `GRACE` after the window shut didn't pull.
 */
export const WINDOW = 1500;
export const GRACE = 1500;
export const EARLY_REACH = 0.06;
/** The host's surprise: Pull! comes 2 to 5 seconds after the tap. */
export const randomDelay = () => 2000 + Math.round(Math.random() * 3000);

/** When Pull! is said (database time), once the host has said it. */
export const pullAtOf = (round: CrackerRound): number | undefined =>
  round.armedAt !== undefined && round.delay !== undefined ? round.armedAt + round.delay : undefined;

/**
 * How hard a pull was: how far the end went (a share of the phone's width) over how long it took to get there from
 * Pull!, so a quick start, a fast swipe and a long one all help. 0 for no pull.
 */
export function strength(pull: CrackerPull | undefined, pullAt: number): number {
  if (!pull || pull.early || pull.reach <= 0) return 0;
  return pull.reach / Math.max(0.1, (pull.peakAt - pullAt) / 1000);
}

/** Who got the bigger half, once it can be told: when both have pulled, someone pulled early, or the window and grace are over. */
export function judge(round: CrackerRound, now: number): CrackerRound["result"] | undefined {
  const pullAt = pullAtOf(round);
  if (pullAt === undefined) return undefined;
  const { a, b } = round;
  const pa = round.pulls?.[a], pb = round.pulls?.[b];
  if (pa?.early && pb?.early) return { why: "both-early" };
  if (pa?.early) return { winner: b, why: "early" };
  if (pb?.early) return { winner: a, why: "early" };
  if (!(pa && pb) && now < pullAt + WINDOW + GRACE) return undefined;
  const sa = strength(pa, pullAt), sb = strength(pb, pullAt);
  if (!sa && !sb) return { why: "nobody" };
  if (!sa || !sb) return { winner: sa ? a : b, why: "alone" };
  // A dead heat goes to whoever moved first.
  const winner = sa > sb ? a : sb > sa ? b : pa!.at <= pb!.at ? a : b;
  return { winner, why: "stronger" };
}

/** "0.38 s" */
export const seconds = (ms: number) => `${(Math.max(0, ms) / 1000).toFixed(2)} s`;
