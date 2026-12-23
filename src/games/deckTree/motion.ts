import { FLOOR, HOOKS, OVERSHOOT, TIERS } from "./physics";

/**
 * How the tree moves, worked out from the time since it was let go (in seconds), so every screen shows the same swing. A hang that holds and
 * one that doesn't start the same way: only at the far end of the swing does it stop, think about it, and go.
 */
const SPEED = (Math.PI * 2) / 2.3, DAMP = 0.17, TURN = SPEED * Math.sqrt(1 - DAMP * DAMP);
/** It drops onto the hook first. */
const DROP = 0.22;
/** The far end of the first swing. */
const PEAK = DROP + Math.PI / TURN;
/** How far over it stops before it goes, when its bottom branch reaches the floor, and lying down. */
const EDGE = 22.2, TOUCH = 24.5, REST = 113;
const CREEP = 0.05, RATE = 3.2;
/** When it hits the floor. */
export const CRASH = PEAK + Math.log((REST - EDGE) / CREEP + 1) / RATE;
/** "It held.", and then the next turn. */
export const HELD_MS = 5400;
export const ADVANCE_MS = 6800;
/** After a fall: who did it, what with, who picked it, and then the host can stand it up. */
export const VERDICT_MS = [0.9, 2.3, 4].map((s) => (CRASH + s) * 1000) as [number, number, number];
export const FELL_MS = VERDICT_MS[2] + 600;

function swing(u: number, from: number, to: number) {
  if (u <= 0) return from;
  return to + (from - to) * Math.exp(-DAMP * SPEED * u) * (Math.cos(TURN * u) + ((DAMP * SPEED) / TURN) * Math.sin(TURN * u));
}

/** The furthest a tree that holds may swing: just short of where one that doesn't stops and thinks about it. */
const NEARLY = 21;
/**
 * The far end of a held hang's first swing. Most things only change the lean by a degree or two, and a swing that small looks like a jump,
 * so even a paper star rocks the tree till it looks lost. It never gives the answer away: that's where it settles, which is the true weight.
 */
export function peakOf(from: number, to: number): number {
  const way = Math.sign(to - from) || 1, end = to * way;
  const own = end + OVERSHOOT * (end - from * way);
  // On a tree already far over the other way, it's the swing back that nearly goes: leave that one room too.
  const back = end + (NEARLY + end) / OVERSHOOT;
  return way * Math.max(own, Math.min(NEARLY, back, Math.max(15 + 0.15 * own, end + 8)));
}
/** Still by the time the next turn starts, so the tree doesn't twitch as it does. */
const settle = (t: number) => { const k = Math.max(0, Math.min(1, (ADVANCE_MS / 1000 - 0.2 - t) / 2)); return k * k * (3 - 2 * k); };

/** The lean at `t` seconds after letting go. */
export function leanAt(t: number, from: number, to: number, tips: boolean, side: 1 | -1): number {
  if (!tips) {
    const peak = peakOf(from, to);
    // Out to the far end, then back and forth from there to where it ends up.
    if (t < PEAK) return swing(t - DROP, from, (peak + OVERSHOOT * from) / (1 + OVERSHOOT));
    return to + (swing(t - PEAK, peak, to) - to) * settle(t);
  }
  if (t < PEAK) return swing(t - DROP, from, (EDGE * side + OVERSHOOT * from) / (1 + OVERSHOOT));
  if (t < CRASH) return side * (EDGE + CREEP * (Math.exp(RATE * (t - PEAK)) - 1));
  const v = t - CRASH;
  return side * (REST - 9 * Math.exp(-3.4 * v) * Math.abs(Math.sin(v * 5.2)));
}

export type Point = readonly [number, number];
const rad = (d: number) => (d * Math.PI) / 180;
const turn = ([x, y]: Point, [cx, cy]: Point, a: number): Point => {
  const c = Math.cos(rad(a)), s = Math.sin(rad(a));
  return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
};
/** The pot's edge it pivots on, and the bottom branch it goes over once that's on the floor. */
const pot = (side: number): Point => [62 * side, 806];
const tip = (side: number): Point => turn([TIERS[3].half * side, TIERS[3].hem], pot(side), TOUCH * side);
/** Where a point of the upright tree is, with the tree leaning `a`. */
export function place(p: Point, a: number): Point {
  const side = a < 0 ? -1 : 1;
  return Math.abs(a) <= TOUCH ? turn(p, pot(side), a) : turn(turn(p, pot(side), TOUCH * side), tip(side), a - TOUCH * side);
}
/** The same, as an SVG transform. */
export function treeAt(a: number): string {
  const side = a < 0 ? -1 : 1;
  return Math.abs(a) <= TOUCH ? `rotate(${a} ${pot(side)})` : `rotate(${a - TOUCH * side} ${tip(side)}) rotate(${TOUCH * side} ${pot(side)})`;
}

/** Falling to the left would go off the edge of the screen, so the view follows it, by up to this much. */
const PAN = 660;
export const panAt = (a: number) => (a < -TOUCH ? PAN * Math.min(1, (-a - TOUCH) / (REST - TOUCH)) : 0);

/** The bottom branches dip as a thing drops onto them. */
export const dipAt = (t: number) => (t < 0.2 ? 0 : 5 * Math.exp(-2.2 * (t - 0.2)) * Math.cos((t - 0.2) * 9) * Math.min(1, (t - 0.2) * 12));

/* ---- the things on it ---- */

/** A thing is drawn round its middle: how far that hangs below its hook, and how big it is for the floor. */
export const HANGS = 62;
const SIZE = 50;
export interface Spot { x: number; y: number; r: number }
export interface Fall { from: number; to: number; tips: boolean; side: 1 | -1 }

/** Hanging: straight down, a little behind the tree's swing. */
export function hanging(hook: { x: number; y: number }, lean: number, speed = 0, drop = 0): Spot {
  const [x, y] = place([hook.x, hook.y], lean), r = Math.max(-35, Math.min(35, speed * 0.25));
  // Low branches brush the floor on a big swing: what's on them rests on it.
  return { x: x - Math.sin(rad(r)) * HANGS, y: Math.min(FLOOR - SIZE, y + drop + Math.cos(rad(r)) * HANGS), r };
}
const speedAt = (t: number, f: Fall) => (leanAt(t, f.from, f.to, f.tips, f.side) - leanAt(t - 0.04, f.from, f.to, f.tips, f.side)) / 0.04;
export const spotAt = (hookId: string, t: number, f: Fall, drop = 0) =>
  hanging(HOOKS.find((h) => h.id === hookId)!, leanAt(t, f.from, f.to, f.tips, f.side), speedAt(t, f), drop);

const STEP = 1 / 60, ROLL = 6;
/**
 * Where everything goes in a fall, a frame at a time from letting go: on its hook till it's near the floor or the tree lands, then
 * bouncing and rolling out, mostly back towards where the tree stood.
 */
export function tumble(hookIds: readonly string[], f: Fall): Spot[][] {
  return hookIds.map((id, i) => {
    const path: Spot[] = [], kick = -f.side * (((i * 197 + 61) % 700) - 90);
    let s: Spot = { x: 0, y: 0, r: 0 }, vx = 0, vy = 0, loose = false;
    for (let n = 0; n < (CRASH + ROLL) / STEP; n++) {
      const t = n * STEP;
      if (!loose) {
        s = spotAt(id, Math.min(t, CRASH), f);
        if (t >= CRASH || (Math.abs(leanAt(t, f.from, f.to, true, f.side)) > 45 && s.y >= FLOOR - SIZE)) { loose = true; vx = kick; vy = -420 - ((i * 97) % 260); }
      } else {
        vy += 1900 * STEP;
        let y = s.y + vy * STEP;
        if (y > FLOOR - SIZE) {
          y = FLOOR - SIZE;
          vy = vy > 90 ? -vy * 0.42 : 0;
          if (vy) vx *= 0.8;
        }
        if (y >= FLOOR - SIZE) vx *= 1 - 1.5 * STEP;
        s = { x: s.x + vx * STEP, y, r: s.r + (vx / SIZE) * STEP * 57 };
      }
      path.push(s);
    }
    return path;
  });
}
export const frameOf = (path: Spot[], t: number) => path[Math.max(0, Math.min(path.length - 1, Math.round(t / STEP)))]!;
