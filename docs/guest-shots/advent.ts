// The advent calendar in the ABCD party, as task 8: who's at which door, the photos, and the moments the shots stop at.
import { ADVENT_WORDS, DOOR_NUMBERS, ROUND_MS, builtIn, dealDoors, doorKey, roundsFor } from "../../src/games/advent/doors";
import type { AdventData } from "../../src/types";

const photo = (name: string) => `/docs/guest-shots/advent/${name}.jpg`;
/** In door order for the first round: Greg's at door 1 and Priya under the star. */
const SEATS = ["greg", "alex", "sam", "tom", "mei", "priya"];
/** Who wins each door. */
const WON = ["greg", "mei", "greg", "alex", "alex", "priya"];
/** Door 5's line-up, A to E. Sam sent nothing. */
const FRIDGE = ["mei", "tom", "alex", "priya", "greg"];

/**
 * - `*-before`: the task is on, no door open yet. `*-open`: two seconds into the first round (`av-sent`: Mei's photo is in).
 * - `*-out`: a seventh guest, Nina, so one sits out each round. The one moment that isn't the six of ABCD.
 * - `av-judging`: the judging is on. `*-prompt`, `*-photo`, `*-judging`, `*-named`: door 5, a moment at a time.
 * - `*-winner`: Alex's photo has gone in the tree. `*-final`, `host-av-locked`: every door is judged, the points in.
 */
export function adventShot(shot: string, tasks: Record<string, unknown>, session: Record<string, unknown>) {
  const now = Date.now();
  const moment = shot.replace(/^.*av-/, "");
  const task: Record<string, unknown> = { order: 8, game: "advent", text: ADVENT_WORDS };
  tasks.t8 = task;
  if (moment === "plan") return;
  session.begun = true;
  session.game = "advent";
  session.display = { step: "advent" };
  const seats = [...SEATS];
  if (moment === "out") {
    seats.push("nina");
    const board = session.scoreboard as { contestants: Record<string, unknown> };
    board.contestants.nina = { name: "Nina", order: 9, uid: "nina" };
    (session.players as Record<string, unknown>).nina = { name: "Nina", joinedAt: 9, contestant: "nina" };
  }
  if (moment === "before") return;

  const advent: AdventData = { startedAt: now - 2000, rounds: roundsFor(seats.length), turns: dealDoors(seats) };
  (session.games as Record<string, unknown>).advent = advent;
  const media: Record<string, Record<string, string>> = {};
  const send = (uid: string, door: number, name: string) => { (media[uid] ??= {})[doorKey(door)] = photo(name); };
  advent.media = media;
  if (moment === "sent") send("mei", 5, "door5-mei");
  if (moment === "open" && shot.startsWith("host-")) { send("tom", 4, "door4"); send("greg", 1, "door1"); }
  if (["open", "sent", "out"].includes(moment)) return;

  advent.startedAt = now - 7 * ROUND_MS;
  advent.finished = true;
  for (const n of DOOR_NUMBERS) if (n !== 5) for (const uid of seats) send(uid, n, `door${n}`);
  for (const uid of FRIDGE) send(uid, 5, `door5-${uid}`);
  const upTo = moment === "final" || moment === "locked" ? 6 : ["named", "winner"].includes(moment) ? 5 : 4;
  const done = DOOR_NUMBERS.filter((n) => n <= upTo);
  advent.lineup = Object.fromEntries(DOOR_NUMBERS.filter((n) => n <= Math.max(5, upTo)).map((n) => [doorKey(n), n === 5 ? FRIDGE : seats]));
  advent.prompts = Object.fromEntries(DOOR_NUMBERS.map((n) => [doorKey(n), builtIn(n)]));
  advent.won = Object.fromEntries(done.map((n) => [doorKey(n), WON[n - 1]!]));
  const at = { prompt: 0, photo: 3, judging: FRIDGE.length + 1, named: FRIDGE.length + 1 }[moment];
  if (at !== undefined) advent.view = { door: 5, at };
  else advent.last = upTo;
  if (upTo === 6) task.given = task.scores = Object.fromEntries(SEATS.map((id) => [id, WON.filter((w) => w === id).length]));
  if (moment === "locked") (session.scoreboard as Record<string, unknown>).locked = new Date(2026, 11, 19, 23, 40).getTime();
}
