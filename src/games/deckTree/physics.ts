/**
 * The tree: its shape, its hooks, how it leans and when it goes. One simple sum, no physics library. Everything is in the tree's
 * own units (upright: x 0 is the trunk, y 0 is near the star, the floor is at 812), and leans are in degrees, right is positive.
 */

/** Each tier of branches: its top, its hem, half its width, and how far out its hooks are (the same on both sides). */
export const TIERS = [
  { top: 60, hem: 225, half: 125, hooks: [70] },
  { top: 150, hem: 365, half: 205, hooks: [62, 150] },
  { top: 275, hem: 515, half: 280, hooks: [80, 210] },
  { top: 410, hem: 675, half: 350, hooks: [80, 185, 290] },
] as const;
export const FLOOR = 812;

export interface Hook { id: string; tier: number; x: number; y: number; label: string }
const ROWS = ["top", "second", "third", "bottom"];
/** Sixteen hooks, one thing each. */
export const HOOKS: readonly Hook[] = TIERS.flatMap((t, tier) => t.hooks.flatMap((out, i) => [-out, out].map((x) => ({
  id: `t${tier}${x < 0 ? "l" : "r"}${i}`, tier, x,
  y: t.hem + 4 - 18 * Math.abs(out / t.half - 0.5) * 2,
  label: `${x < 0 ? "Left" : "Right"}, ${ROWS[tier]} row${t.hooks.length > 1 ? `, hook ${i + 1} from the trunk` : ""}`,
}))));
export const hookOf = (id: string | undefined) => HOOKS.find((h) => h.id === id);

/** How far a swing goes past where it ends up, as a share of the way it came (the spring in motion.ts). */
export const OVERSHOOT = 0.58;
/** A swing that goes further than this doesn't come back. */
export const LIMIT = 20;
const FURTHEST = 290;
/** A bare tree's lean for one unit of weight on the furthest hook. The heaviest thing can't tip one: nobody goes out on the first hang. */
const BARE = 1.2;

/** How fast a tree gets less steady with each thing on it, for one meant to last about `hangs` hangs (worked out by playing it a few thousand times). */
const growth = (hangs: number) => 1 + 39 / Math.pow(hangs, 2.3);

/** About how many hangs tree number `tree` (from 1) of `trees` should last: 30 for the whole game, 3 to 8 a tree, the later ones shorter. */
export function hangsFor(tree: number, trees: number) {
  const each = Math.min(8, Math.max(3, 30 / trees));
  return trees < 2 ? each : each * (1.25 - (0.5 * (tree - 1)) / (trees - 1));
}

/** What one thing adds to the tree's load: its weight, by how far out it is, to the right (+) or the left (-). */
export const pull = (weight: number, hook: Hook) => (weight * hook.x) / FURTHEST;

export interface Swing { load: number; lean: number; tips: boolean; side: 1 | -1 }
/** Hangs a thing on a tree with `count` on it already, leaning at `from`: where it swings to, or over. */
export function hang(load: number, from: number, count: number, weight: number, hook: Hook, tree: number, trees: number): Swing {
  const next = load + pull(weight, hook);
  const lean = next * BARE * Math.pow(growth(hangsFor(tree, trees)), count);
  const peak = lean + OVERSHOOT * (lean - from);
  // The last free hook always does it, so a very careful room can't run out of tree.
  const tips = Math.abs(peak) > LIMIT || count + 1 >= HOOKS.length;
  return { load: next, lean, tips, side: Math.sign(peak || hook.x) as 1 | -1 };
}
