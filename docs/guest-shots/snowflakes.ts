// Snowflake's cuts for the ABCD party: each guest's folded wedge, as the strokes their phone saved (see
// src/games/snowflake/paper.ts for the wedge: point at (500, 1000), 1000 to the rim, folds 30° either side of straight up).
import { encodePage, type Stroke } from "../../src/drawing/strokes";

const at = (r: number, deg: number): [number, number] => {
  const t = (deg * Math.PI) / 180;
  return [Math.round(500 + r * Math.sin(t)), Math.round(1000 - r * Math.cos(t))];
};
const cut = (...pts: [number, number][]): Stroke => ({ c: 0, p: pts.flat() });
/** A closed loop round a point of the wedge: a hole. `n` sides (a circle with many). */
const hole = (r: number, deg: number, size: number, n = 24, turn = 0) => {
  const [cx, cy] = at(r, deg);
  return cut(...Array.from({ length: n + 1 }, (_, i): [number, number] => {
    const a = turn + (i / n) * Math.PI * 2;
    return [Math.round(cx + size * Math.sin(a)), Math.round(cy - size * Math.cos(a))];
  }));
};
/** A V cut in from the rim: from beyond it, to a point inside, and back out. */
const rimV = (deg: number, width: number, depth: number) => cut(at(1060, deg - width), at(1000 - depth, deg), at(1060, deg + width));
/** A V cut in from a fold (side -1 left, 1 right), `r` along it. */
const foldV = (side: -1 | 1, r: number, width: number, depth: number) => cut(at(r - width, side * 36), at(r, side * (30 - depth)), at(r + width, side * 36));
/** The point cut off straight across, `r` up: a hole in the middle. */
const tip = (r: number) => cut(at(r / Math.cos(Math.PI / 5), -36), at(r / Math.cos(Math.PI / 5), 36));

export const CUTS: Record<string, Stroke[]> = {
  // Alex went hard: a big middle out, notches on both folds and the rim, and holes. Least paper, still whole.
  alex: [tip(260), foldV(-1, 480, 90, 16), foldV(1, 640, 80, 14), foldV(1, 380, 60, 12), rimV(0, 9, 260), rimV(-21, 6, 170), rimV(20, 6, 150), hole(700, -8, 70, 6), hole(560, 10, 48), hole(820, 12, 40, 4)],
  // Greg cut all the way down one fold: on the phone it looks fine; unfolded, it falls into three. DQ.
  greg: [cut(at(-10, 27.5), at(1080, 27.5)), tip(180), foldV(-1, 600, 80, 14), rimV(-4, 8, 220), hole(720, 0, 60, 3)],
  mei: [tip(200), foldV(-1, 520, 70, 12), foldV(1, 520, 70, 12), rimV(0, 7, 200), hole(780, -12, 50), hole(780, 12, 50), hole(620, 0, 40, 6)],
  priya: [tip(150), foldV(-1, 700, 60, 10), foldV(1, 420, 50, 10), rimV(-15, 6, 140), rimV(15, 6, 140), hole(560, 0, 70, 6, Math.PI / 6)],
  // Sam was careful: a few small snips.
  sam: [tip(120), foldV(1, 600, 50, 8), rimV(0, 6, 140), hole(700, -10, 45)],
  tom: [tip(170), foldV(-1, 650, 60, 10), foldV(1, 650, 60, 10), rimV(-12, 7, 180), rimV(12, 7, 180), hole(480, 0, 55)],
};

export const PAGES: Record<string, { p1: string }> = Object.fromEntries(Object.entries(CUTS).map(([id, s]) => [id, { p1: encodePage(s) }]));

/**
 * The ABCD party with Snowflake on as task 6, at the moment `shot` names: "sf-cutting" (Sam's phone, 1:52 left, a few cuts
 * in), "sf-sent" (his receipt), "tv-sf-unfold" (Priya's open on the TV, third of six), "tv-sf-apart" (Greg's, first,
 * fallen into three), "tv-sf-hang" (everyone's hanging), "host-sf-clock" (the clock running), "host-sf-unfold" (the task
 * page during Priya's unfold), "host-sf-locked" (the task page the morning after, the party locked).
 */
export function seedSnowflake(shot: string, session: Record<string, unknown>, tasks: Record<string, unknown>, words: string) {
  const now = Date.now();
  const g = session.games as Record<string, unknown>;
  const ids = Object.keys(CUTS);
  const cutting = shot === "sf-cutting" || shot === "host-sf-clock";
  const results = Object.fromEntries(ids.map((id) => [id, { alex: 34.5, greg: 41.6, mei: 42.1, priya: 44.1, sam: 47.1, tom: 42.5 }[id]!]));
  const scored = !cutting && shot !== "sf-sent";
  tasks.t6 = {
    order: 6, game: "snowflake", text: words,
    ...(scored ? { results, dq: { greg: true }, scores: { alex: 5, mei: 4, tom: 3, priya: 2, sam: 1, greg: 0 } } : {}),
  };
  session.game = "snowflake";
  session.begun = true;
  g.snowflake = cutting
    ? { startedAt: now - 68_000, endsAt: now + 112_000, pages: { sam: PAGES.sam, alex: PAGES.alex, mei: PAGES.mei }, submitted: { alex: true } }
    : { startedAt: now - 300_000, endsAt: now - 120_000, closed: true, pages: PAGES, submitted: Object.fromEntries(ids.map((id) => [id, true])) };
  // During the clock, Sam has only his first few snips in.
  if (shot === "sf-cutting") (g.snowflake as { pages: Record<string, { p1: string }> }).pages.sam = { p1: encodePage(CUTS.sam!.slice(0, 3)) };
  if (shot === "tv-sf-apart") session.display = { step: "snowflakes", revealAt: 1, out: 1 };
  if (shot === "tv-sf-unfold" || shot === "host-sf-unfold") session.display = { step: "snowflakes", revealAt: 1, out: 3 };
  if (shot === "tv-sf-hang" || shot === "host-sf-locked") session.display = { step: "snowflakes", revealAt: 1, out: 7 };
  if (shot === "host-sf-locked") (session.scoreboard as Record<string, unknown>).locked = now - 9 * 3600_000;
}
