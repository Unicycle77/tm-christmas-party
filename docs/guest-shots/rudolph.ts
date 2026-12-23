// Pin the nose on Rudolph in the ABCD party, as task 6: where each guest tapped, and the moments the shots stop at.
import { RUDOLPH_WORDS, READY_MS, LOOK_MS, DEFAULT_MS } from "../../src/games/rudolph/data";
import { inchesOff, noseIn } from "../../src/games/rudolph/poster";

/** The shots' herd: Rudolph on the right of the middle row. */
const HERD = 16;
const NOSE = noseIn(HERD);
const from = (dx: number, dy: number) => ({ x: Math.round(NOSE.x + dx), y: Math.round(NOSE.y + dy) });
/** Priya is closest; Greg went for the reindeer above, Sam the one beside; Mei drifted. Tom never tapped. */
export const TAPS = { alex: from(-62, 48), greg: from(-40, -390), mei: from(-150, -120), priya: from(22, 20), sam: from(-318, 24) };

const ALL = READY_MS + LOOK_MS + DEFAULT_MS;
const pages = (ids: string[]) => Object.fromEntries(ids.map((id) => { const t = TAPS[id as keyof typeof TAPS]; return [id, { p1: `0:${t.x},${t.y}` }]; }));
const yes = (ids: string[]) => Object.fromEntries(ids.map((id) => [id, true]));

/**
 * - `rn-before`, `host-rn-start`: the task is on, the clock not started. `rn-before-turned`, `host-rn-turned`: the harder round.
 * - `rn-ready`, `rn-look`, `rn-dark`, `tv-rn-eyes`, `tv-rn-clock`, `host-rn-dark`: the round, a moment at a time; Alex and Greg have tapped by the dark.
 * - `rn-sent`: Sam has tapped. `host-rn-done`: the time's up, gold "▶ Pin the noses".
 * - `tv-rn-noses`, `host-rn-noses`, `tv-rn-lit`, `host-rn-lit`, `host-rn-locked`: the noses on, then his own lit; Points filled in.
 * - `tv-rn-winner`, `host-rn-winner`: Priya given his nose. `host-rn-place`: the TV found no face, so the host taps it on.
 * - `tv-rn-scores`: the scoreboard after, the nose still on.
 */
export function rudolphShot(shot: string, tasks: Record<string, unknown>, session: Record<string, unknown>) {
  const now = Date.now();
  const task: Record<string, unknown> = { order: 6, game: "rudolph", text: RUDOLPH_WORDS };
  tasks.t6 = task;
  session.game = "rudolph";
  session.begun = true;
  const games = session.games as Record<string, unknown>;
  const turned = shot.includes("turned") ? { turned: true } : {};
  const at = (since: number, tapped: string[]) => ({ startedAt: now - since, endsAt: now - since + ALL, pages: pages(tapped), submitted: yes(tapped), herd: HERD, ...turned });
  if (/before|start|host-rn-turned/.test(shot)) { games.rudolph = turned; return; }
  if (/ready|eyes/.test(shot)) { games.rudolph = at(1000, []); return; }
  if (shot === "rn-look") { games.rudolph = at(4500, []); return; }
  if (/dark|clock/.test(shot)) { games.rudolph = at(9000, ["alex", "greg"]); return; }
  if (shot === "rn-sent") { games.rudolph = at(11_000, ["alex", "greg", "sam"]); return; }
  games.rudolph = { ...at(ALL + 5000, Object.keys(TAPS)), closed: true };
  if (shot === "host-rn-done") return;
  Object.assign(task, { results: Object.fromEntries(Object.entries(TAPS).map(([id, t]) => [id, inchesOff(t, HERD)])), dq: { tom: true }, scores: { priya: 5, alex: 4, mei: 3, sam: 2, greg: 1, tom: 0 } });
  session.display = { step: "noses", revealAt: now - 20_000, ...(/lit|locked|winner|place/.test(shot) && { numbers: true }), ...(/winner|locked/.test(shot) && { out: 1 }) };
  const board = session.scoreboard as { contestants: Record<string, { photo: string }>; shown?: unknown };
  const of = board.contestants.priya!.photo.slice(-60);
  // What the TV's face finder (findNose.ts) reads off Priya's drawn headshot.
  Object.assign(games.rudolph as object, { noses: { priya: shot === "host-rn-place" ? { of } : { of, x: 0.5, y: 0.459, r: 0.057, ratio: 0.8 } } });
  if (/winner|locked|scores/.test(shot)) Object.assign(games.rudolph as object, { worn: { priya: true } });
  if (shot === "tv-rn-scores") {
    tasks.t1 = { ...(tasks.t1 as object), given: { alex: 4, greg: 2, mei: 3, priya: 5, sam: 1, tom: 2 }, scores: { alex: 4, greg: 2, mei: 3, priya: 5, sam: 1, tom: 2 } };
    board.shown = Object.fromEntries(["t1", "t6"].map((t) => [t, (tasks[t] as { scores: unknown }).scores]));
    session.display = { step: "scoreboard" };
  }
  if (shot === "host-rn-locked") (session.scoreboard as Record<string, unknown>).locked = new Date(2026, 11, 19, 23, 40).getTime();
}
