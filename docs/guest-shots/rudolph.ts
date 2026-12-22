// Pin the nose on Rudolph in the ABCD party, as task 6: where each guest tapped, and the moments the shots stop at.
import { RUDOLPH_WORDS, READY_MS, LOOK_MS, DEFAULT_MS } from "../../src/games/rudolph/data";
import { NOSE, inchesOff } from "../../src/games/rudolph/poster";

const from = (dx: number, dy: number) => ({ x: Math.round(NOSE.x + dx), y: Math.round(NOSE.y + dy) });
/** Priya is closest; Greg got his eye; Mei drifted to the middle of the phone. Tom never tapped. */
export const TAPS = { alex: from(-95, 60), greg: from(-40, -330), mei: from(150, -110), priya: from(28, 34), sam: from(210, 150) };

const ALL = READY_MS + LOOK_MS + DEFAULT_MS;
const pages = (ids: string[]) => Object.fromEntries(ids.map((id) => { const t = TAPS[id as keyof typeof TAPS]; return [id, { p1: `0:${t.x},${t.y}` }]; }));
const yes = (ids: string[]) => Object.fromEntries(ids.map((id) => [id, true]));

/**
 * - `rn-before`, `host-rn-start`: the task is on, the clock not started. `rn-before-turned`, `host-rn-turned`: the harder round.
 * - `rn-ready`, `rn-look`, `rn-dark`, `tv-rn-eyes`, `tv-rn-clock`, `host-rn-dark`: the round, a moment at a time; Alex and Greg have tapped by the dark.
 * - `rn-sent`: Sam has tapped. `host-rn-done`: the time's up, gold "▶ Pin the noses".
 * - `tv-rn-noses`, `host-rn-noses`, `tv-rn-lit`, `host-rn-lit`, `host-rn-locked`: the noses on, then his own lit; Points filled in.
 */
export function rudolphShot(shot: string, tasks: Record<string, unknown>, session: Record<string, unknown>) {
  const now = Date.now();
  const task: Record<string, unknown> = { order: 6, game: "rudolph", text: RUDOLPH_WORDS };
  tasks.t6 = task;
  session.game = "rudolph";
  session.begun = true;
  const games = session.games as Record<string, unknown>;
  const turned = shot.includes("turned") ? { turned: true } : {};
  const at = (since: number, tapped: string[]) => ({ startedAt: now - since, endsAt: now - since + ALL, pages: pages(tapped), submitted: yes(tapped), ...turned });
  if (/before|start|host-rn-turned/.test(shot)) { games.rudolph = turned; return; }
  if (/ready|eyes/.test(shot)) { games.rudolph = at(1000, []); return; }
  if (shot === "rn-look") { games.rudolph = at(4500, []); return; }
  if (/dark|clock/.test(shot)) { games.rudolph = at(9000, ["alex", "greg"]); return; }
  if (shot === "rn-sent") { games.rudolph = at(11_000, ["alex", "greg", "sam"]); return; }
  games.rudolph = { ...at(ALL + 5000, Object.keys(TAPS)), closed: true };
  if (shot === "host-rn-done") return;
  Object.assign(task, { results: Object.fromEntries(Object.entries(TAPS).map(([id, t]) => [id, inchesOff(t)])), dq: { tom: true }, scores: { priya: 5, alex: 4, mei: 3, sam: 2, greg: 1, tom: 0 } });
  session.display = { step: "noses", revealAt: now - 20_000, ...(/lit|locked/.test(shot) && { numbers: true }) };
  if (shot === "host-rn-locked") (session.scoreboard as Record<string, unknown>).locked = new Date(2026, 11, 19, 23, 40).getTime();
}
