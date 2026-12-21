// The twelve days in the ABCD party: who was dealt which day, their photos (drawn stand-ins in ./twelve-days, made by
// twelve-days/draw.py), and the party state for each moment of the task. Used by shots.tsx.
import { TWELVE_DAYS_WORDS } from "../../src/games/twelveDays/data";
import { SONG } from "../../src/games/twelveDays/song";

/** Each guest's first day, then the second the host dealt from the six nobody had (six guests, twelve days). */
const FIRST: Record<string, number> = { priya: 1, greg: 7, mei: 3, sam: 4, alex: 5, tom: 6 };
const SECOND: Record<string, number> = { priya: 8, greg: 2, mei: 9, sam: 11, alex: 12, tom: 10 };
/** Tom never sent his lords (day 10): "Tom didn't bring the lords." Greg's swans are six mugs, which the host counts. */
const MISSING = new Set(["tom:10"]);
const photo = (day: number) => `/docs/guest-shots/twelve-days/day${day}.jpg`;

const days = (ids: string[], second: boolean) => Object.fromEntries(ids.map((id) => [id, {
  [`day${FIRST[id]}`]: true, ...(second ? { [`day${SECOND[id]}`]: true } : {}),
}]));
const media = (ids: string[], second: boolean, skip: (id: string, day: number) => boolean = () => false) => Object.fromEntries(ids.map((id) => [id,
  Object.fromEntries([FIRST[id]!, ...(second ? [SECOND[id]!] : [])].filter((d) => !MISSING.has(`${id}:${d}`) && !skip(id, d)).map((d) => [`day${d}`, photo(d)]))]));

/** Where a line of the song starts, in ms, plus a moment into it. */
const into = (verse: number, day: number) => (SONG.lines.find((l) => l.verse === verse && l.day === day)!.start + 0.3) * 1000;

/**
 * The party for a The twelve days shot: the task is t6 (a live task's place, so the party still has eight), the game on.
 * - `td-wait`, `host-td-deal`: the task is on, nothing dealt yet.
 * - `td-one`, `host-td-dealt`, `host-td-locked`: a day each; Priya, Alex and Greg have sent theirs; six days nobody has.
 * - `td-two`, `tv-td-collect`: the other six dealt as second days; Sam has sent his first, not his pipers.
 * - `td-sent`, `host-td-ready`: every photo in but Tom's lords.
 * - `td-final`, `tv-td-tag`, `tv-td-line`, `tv-td-five`, `host-td-singing`: the song is on (the clock is frozen in shots.tsx).
 * - `tv-td-board`, `tv-td-day7`, `host-td-count`: the song is over; the host has Greg's swans up to count.
 */
export function twelveDaysShot(shot: string, tasks: Record<string, unknown>, session: Record<string, unknown>, ids: string[]) {
  const now = Date.now();
  tasks.t6 = { order: 6, game: "twelveDays", text: TWELVE_DAYS_WORDS };
  session.game = "twelveDays";
  session.begun = true;
  const games = session.games as Record<string, unknown>;
  if (shot === "td-wait" || shot === "host-td-deal") { games.twelveDays = {}; return; }
  if (shot === "td-one" || shot === "host-td-dealt" || shot === "host-td-locked") {
    games.twelveDays = { dealt: days(ids, false), media: media(["priya", "alex", "greg"], false) };
    if (shot === "host-td-locked") (session.scoreboard as Record<string, unknown>).locked = new Date(2026, 11, 19, 23, 40).getTime();
    return;
  }
  if (shot === "td-two" || shot === "tv-td-collect") {
    games.twelveDays = { dealt: days(ids, true), media: media(ids, true, (id, d) => (id === "sam" && d === 11) || id === "mei" || (id === "tom")) };
    return;
  }
  const all = { dealt: days(ids, true), media: media(ids, true) };
  if (shot === "td-sent" || shot === "host-td-ready") { games.twelveDays = all; return; }
  const at = shot === "tv-td-tag" ? now - into(7, 0) - 500 : shot === "tv-td-five" ? now - into(12, 5) : shot === "tv-td-board" || shot === "tv-td-day7" || shot === "host-td-count" ? now - SONG.length * 1000 - 60_000 : now - into(7, 7);
  games.twelveDays = { ...all, sing: { at } };
  session.display = { step: "days", ...(shot === "tv-td-day7" || shot === "host-td-count" ? { day: 7 } : {}) };
}
