// Gingerbread in the ABCD party: each guest's icing, drawn the way a finger would (rows of piping across the biscuit),
// and the party state for each moment of the task. Used by shots.tsx.
import { encodePage, type Stroke } from "../../src/drawing/strokes";
import { GINGERBREAD_WORDS } from "../../src/games/gingerbread/data";
import { ICING, icingCover, inside } from "../../src/games/gingerbread/shape";

/** Rows of icing `gap` apart, between `top` and `bottom`, kept on the biscuit; every other row the other way, with a wobble. */
function rows(gap: number, top = 150, bottom = 880, seed = 1): Stroke[] {
  const out: Stroke[] = [];
  let flip = false;
  for (let y = top; y <= bottom; y += gap) {
    let run: number[] = [];
    const runs: number[][] = [];
    for (let x = 200; x <= 800; x += 10) {
      const wy = Math.round(y + Math.sin((x + seed * 37) / 40) * 6);
      if (inside(x, wy, -ICING / 2 - 3)) run.push(x, wy);
      else if (run.length) { runs.push(run); run = []; }
    }
    if (run.length) runs.push(run);
    for (const r of runs) {
      if (r.length < 4) continue;
      const pts: number[] = [];
      for (let i = 0; i < r.length; i += 2) pts.push(r[i]!, r[i + 1]!);
      if (flip) { const back: number[] = []; for (let i = pts.length - 2; i >= 0; i -= 2) back.push(pts[i]!, pts[i + 1]!); out.push({ c: 0, p: back }); }
      else out.push({ c: 0, p: pts });
    }
    flip = !flip;
  }
  return out;
}

const line = (...p: number[]): Stroke => ({ c: 0, p });
/** Greg: the classic look, not much icing. Cuffs on the arms and legs, a smile, a bow tie and three ringed buttons. */
const GREG: Stroke[] = [
  line(318, 470, 300, 530), line(682, 470, 700, 530), line(352, 760, 408, 780), line(648, 760, 592, 780),
  line(455, 320, 475, 335, 500, 340, 525, 335, 545, 320),
  line(470, 385, 530, 405), line(470, 405, 530, 385),
  ...[430, 500, 570].map((y) => line(478, y, 490, y - 18, 510, y - 18, 522, y, 510, y + 18, 490, y + 18, 478, y)),
];
/** Tom: well iced, but a dollop went over the left hand onto the plate. */
const TOM: Stroke[] = [...rows(42, 150, 880, 5), line(250, 520, 215, 545, 200, 575, 230, 590)];

/** Everyone's biscuit, finished: Priya ices it all, Alex and Mei most of it, Sam the top half, Greg decorates, Tom spills. */
export const ICED: Record<string, Stroke[]> = {
  priya: rows(26, 150, 880, 2),
  alex: rows(40, 150, 880, 3),
  mei: rows(52, 150, 880, 4),
  sam: rows(48, 150, 560, 6),
  greg: GREG,
  tom: TOM,
};

/** The second go: Priya ices it all again but a dollop goes over the left hand, and Tom keeps his on the biscuit. */
const SECOND: Record<string, Stroke[]> = { ...ICED, priya: [...ICED.priya!, TOM.at(-1)!], tom: TOM.slice(0, -1) };

const page = (s: Stroke[]) => ({ p1: encodePage(s) });

/** What the host's ▶ Out of the oven puts on Points: each biscuit's icing, and a DQ for icing on the plate. */
export function measuredEntry(ids: string[], iced = ICED) {
  const results: Record<string, number> = {}, dq: Record<string, true> = {};
  for (const id of ids) {
    const m = icingCover(iced[id]!);
    results[id] = m.percent;
    if (m.onPlate) dq[id] = true;
  }
  return { results, dq };
}

/**
 * The party for a Gingerbread shot: the task is t6 (a live task's place, so the party still has eight), the game on.
 * - `gb-before`, `host-gb-start`: the task is on, the clock not started.
 * - `gb-icing`, `host-gb-running`, `tv-gb-clock`: 35 seconds in; Sam halfway, Priya and Alex sent.
 * - `gb-sent`: Sam has sent his.
 * - `host-gb-done`: time's up, every biscuit in, nothing on the TV yet (the shoot taps on from here).
 * - `tv-gb-tray`, `tv-gb-tray2`, `tv-gb-icing`, `host-gb-locked`: out of the oven, Points filled in, Greg's bonus for best biscuit.
 * - `host-gb-again`: a second go, before its clock starts: the first go's numbers and DQ still on Points (the shoot starts the
 *   clock, ends it and taps on). `tv-gb-again`: its numbers up on the TV.
 */
export function gingerbreadShot(shot: string, tasks: Record<string, unknown>, session: Record<string, unknown>, ids: string[]) {
  const now = Date.now();
  const task: Record<string, unknown> = { order: 6, game: "gingerbread", text: GINGERBREAD_WORDS };
  tasks.t6 = task;
  session.game = "gingerbread";
  session.begun = true;
  const games = session.games as Record<string, unknown>;
  if (shot === "gb-before" || shot === "host-gb-start") { games.gingerbread = {}; return; }
  if (shot === "gb-icing" || shot === "gb-sent" || shot === "host-gb-running" || shot === "tv-gb-clock") {
    const sam = ICED.sam!;
    games.gingerbread = {
      startedAt: now - 35_000, endsAt: now + 55_000,
      pages: { priya: page(ICED.priya!), alex: page(ICED.alex!), sam: page(shot === "gb-sent" ? sam : sam.slice(0, Math.ceil(sam.length / 2))), mei: page(ICED.mei!.slice(0, 4)), greg: page(GREG.slice(0, 3)) },
      submitted: { priya: true, alex: true, ...(shot === "gb-sent" ? { sam: true } : {}) },
    };
    return;
  }
  const again = shot.endsWith("-again");
  const iced = again ? SECOND : ICED;
  if (shot === "host-gb-again") {
    games.gingerbread = { pages: Object.fromEntries(ids.map((id) => [id, page(iced[id]!)])) };
    Object.assign(task, measuredEntry(ids), { scores: { priya: 5, alex: 4, mei: 3, sam: 2, greg: 2, tom: 0 }, bonus: { greg: 1 } });
    return;
  }
  games.gingerbread = {
    startedAt: now - 120_000, endsAt: now - 30_000, closed: true,
    pages: Object.fromEntries(ids.map((id) => [id, page(iced[id]!)])),
    submitted: Object.fromEntries(ids.map((id) => [id, true])),
  };
  if (shot === "host-gb-done") return;
  Object.assign(task, measuredEntry(ids, iced), again ? {} : { bonus: { greg: 1 } });
  session.display = { step: "biscuits", revealAt: now - 10_000, out: shot === "tv-gb-tray" ? 0 : 1, ...(shot === "tv-gb-icing" || shot === "tv-gb-again" || shot === "host-gb-locked" ? { numbers: true } : {}) };
  if (shot === "host-gb-locked") (session.scoreboard as Record<string, unknown>).locked = new Date(2026, 11, 19, 23, 40).getTime();
}
