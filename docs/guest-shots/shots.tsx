// Draws the guest phone's screens (and the TV's welcome beside them) from the real components over an in-memory party (see fake-database.ts).
// Usage: npx vite --config docs/guest-shots/vite.config.ts, then node docs/guest-shots/shoot.mjs
import { createRoot } from "react-dom/client";
import "../../src/styles.css";
import { Play } from "../../src/Play";
import { HostPage } from "../../src/HostPage";
import { ConverterPage } from "../../src/conversions/ConverterPage";
import { Screen } from "../../src/Screen";
import type { Session } from "../../src/types";
import { seed } from "./fake-database";
import { DEFAULT_WORDS } from "../../src/games/secretTasks/data";
import { Bulb } from "../../src/light/Bulb";
import { MODES } from "../../src/light/triggers";
import { lightNow } from "../../src/light/data";
import { registerStingPicture } from "../../src/stingPictures";
import { StageGate } from "../../src/StageGate";
import { seedSnowflake } from "./snowflakes";
import { SNOWFLAKE_WORDS } from "../../src/games/snowflake/data";
import { gingerbreadShot } from "./gingerbread";
import { twelveDaysShot } from "./twelve-days";
import { uglyJumperShot } from "./ugly-jumper";
import { rudolphShot } from "./rudolph";
import { SANTA_DRAW, secretSantaShot } from "./secret-santa";
import { adventShot } from "./advent";
import { DECK_DEAL, deckTreeShot } from "./deck-tree";

const CODE = "ABCD";
const q = new URLSearchParams(location.search);
const shot = q.get("shot") ?? "home-waiting";
// The twelve days' song is read off the clock: stop it, so a shot holds the line it was set at.
// Rudolph's look and dark, and the advent calendar's rounds, are too (unless `live=1`, to play a round through).
if (!q.get("live") && /^(td-|host-td-|tv-td-|rn-|host-rn-|tv-rn-|av-|host-av-|tv-av-|ss-|host-ss-|tv-ss-|dt-|host-dt-|tv-dt-)/.test(shot)) { const t = Date.now(); Date.now = () => t; }
const who = shot.startsWith("host-") ? "host" : q.get("who") ?? "sam";
// The check-in shots and the TV's welcome are one moment of one party: everyone but Sam is already in, and he's the last to check in.
const SECRETS: Record<string, string> = { alex: "Get three people to high-five you without explaining why.", greg: "Say the word moist in every sentence for ten minutes.", mei: "Get a guest to hold your drink while you tie your shoe.", priya: "Convince someone you have met before.", sam: "Hum a tune only you know.", tom: "Leave mid-sentence and come back with a snack." };
const arriving = shot.startsWith("checkin") || shot === "tv-welcome" || shot === "host-arrivals" || shot === "host-plan-pixel";

// Alex and Greg are always guests, as a nod to the show.
const people: Record<string, string> = { alex: "Alex", greg: "Greg", mei: "Mei", priya: "Priya", sam: "Sam", tom: "Tom" };
const face = (c: string) => `data:image/svg+xml;utf8,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 125"><rect width="100" height="125" fill="#1a0f08"/><circle cx="50" cy="48" r="22" fill="${c}"/><path d="M8 125 C12 88 32 78 50 78 C68 78 88 88 92 125 Z" fill="${c}"/></svg>`)}`;
// For the pixelate shots, faces that differ (backdrop, hair, skin, top), so each one's mosaic is its own.
const portrait = ([bg, hair, skin, top]: string[]) => `data:image/svg+xml;utf8,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="400" height="500" viewBox="0 0 100 125"><rect width="100" height="125" fill="${bg}"/><ellipse cx="50" cy="44" rx="27" ry="30" fill="${hair}"/><path d="M6 125 C10 92 30 82 50 82 C70 82 90 92 94 125 Z" fill="${top}"/><rect x="42" y="62" width="16" height="22" fill="${skin}"/><ellipse cx="50" cy="52" rx="20" ry="24" fill="${skin}"/><circle cx="42" cy="50" r="2.4" fill="#1a0f08"/><circle cx="58" cy="50" r="2.4" fill="#1a0f08"/><path d="M42 64 Q50 70 58 64" stroke="#5a2a1c" stroke-width="2.4" fill="none"/></svg>`)}`;
const PORTRAITS: Record<string, string> = {
  alex: portrait(["#4a78b0", "#e0b030", "#e8b49a", "#2c3e50"]),
  greg: portrait(["#d8d0c0", "#6a4a2a", "#c89070", "#8a2a1c"]),
  mei: portrait(["#7a2a6a", "#1a1010", "#d9a07a", "#c0603a"]),
  priya: portrait(["#5a6a7a", "#2a1a10", "#a87050", "#3a4a5a"]),
  sam: portrait(["#c8d0d8", "#3a2418", "#d8a890", "#3a4a8a"]),
};
const TOM = portrait(["#3a5a3a", "#b04a20", "#e0b090", "#d8c070"]);
// A wide group shot, Greg on the left: centred in the scoreboard's tall window, he'd be cut in half.
const group = `data:image/svg+xml;utf8,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="800" height="480" viewBox="0 0 200 120"><rect width="200" height="120" fill="#3a2a1c"/>${[[40, "#8a7556"], [100, "#5a4a36"], [160, "#5a4a36"]].map(([x, c]) => `<circle cx="${x}" cy="46" r="17" fill="${c}"/><path d="M${+x - 34} 120 C${+x - 30} 88 ${+x - 15} 72 ${x} 72 C${+x + 15} 72 ${+x + 30} 88 ${+x + 34} 120 Z" fill="${c}"/>`).join("")}</svg>`)}`;
const pic = (e: string, bg: string) => `data:image/svg+xml;utf8,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 90"><rect width="120" height="90" fill="${bg}"/><text x="60" y="58" font-size="40" text-anchor="middle">${e}</text></svg>`)}`;
// Prize photos from earlier parties (docs/guest-shots/prizes), one prize each: Sam's sock puppet is on the big screen.
const prize = (name: string) => `/docs/guest-shots/prizes/${name}.jpg`;
const PRIZE_PHOTOS: Record<string, string[]> = {
  sam: [prize("sock-puppet")],
  priya: [prize("voltron")],
  alex: [prize("jerky-flowers")],
  greg: [prize("goat")],
};
const PRIZE = "The most unusual thing to bring on a first date";
const HEAD = "The most unjustifiably-confident headshot";

// Where the envelopes fall: the same spread as the real pile (secretTasks/data.ts), from a fixed seed so shots repeat.
const env = (n: number) => {
  let a = 20261018;
  const rnd = () => { a = (a * 1664525 + 1013904223) >>> 0; return a / 2 ** 32; };
  return Object.fromEntries(Array.from({ length: n }, (_, i) => [`e${i}`, { x: 6 + rnd() * 78, y: 4 + rnd() * 76, r: Math.round(rnd() * 70 - 35) }]));
};

// Ring the bells' table for Sam's go: Jingle Bells' C, D, E and G among twelve decoys.
const BELLS_BOARD = ["A4", "E4", "C#5", "G4", "F4", "D#4", "C4", "A#3", "B4", "D4", "F#4", "G#4", "A3", "D5", "B3", "F5"];

function build() {
  const ids = Object.keys(people);
  // Mid-arrival for the pixelate shots: Alex, Greg and Priya are in; Mei, Sam and Tom (no headshot yet) aren't.
  const checkedIn = new Set(shot.includes("pixel") ? ["alex", "greg", "priya"] : arriving ? ids.filter((id) => id !== "sam") : ids);
  const contestants = Object.fromEntries(ids.map((id, i) => [id, {
    name: people[id], order: i,
    ...(!(shot === "checkin-headshot" && id === who) && (id !== "tom" || shot.includes("scores") || shot.endsWith("haul")) ? { photo: face("#6b5a44") } : {}),
    ...(checkedIn.has(id) && !arriving ? { uid: id } : {}),
  }]));
  if (shot.includes("pixel")) for (const [id, src] of Object.entries(PORTRAITS)) contestants[id]!.photo = src;
  // The Headshot shots and the prize haul: everyone's own face, but whoever is adding theirs at check-in hasn't one yet.
  if (shot.includes("headshot") || shot.endsWith("haul")) for (const [id, src] of Object.entries({ ...PORTRAITS, tom: TOM })) if (shot !== "checkin-headshot" || id !== who) contestants[id]!.photo = src;
  if (shot.startsWith("host-plan-crop") || shot === "host-crop") contestants.greg!.photo = group;
  // Back on the list after Save: the window the crop page shot left on Greg.
  if (shot === "host-plan-cropped" || shot === "tv-scores-cropped" || shot === "host-arrivals") Object.assign(contestants.greg!, { photo: group, crop: { x: 0.05, y: 0.08, w: 0.27, h: 0.59 } });
  if (arriving) for (const id of checkedIn) contestants[id]!.uid = id;
  const tasks: Record<string, unknown> = {
    t1: { order: 1, game: "headshots", text: HEAD },
    t2: { order: 2, game: "photos", name: "most festive thing", text: "Take a photo of the most festive thing in the room that isn't yours." },
    t3: { order: 3, game: "prize", text: PRIZE },
    t4: { order: 4, game: "secretTasks" },
    t5: { order: 5, name: "Wrap a present one-handed" },
  };
  for (let i = 6; i <= 8; i++) tasks[`t${i}`] = { order: i, name: `Live task ${i}` };
  if (shot.startsWith("checkin") || shot === "host-edit-arrival" || shot === "home-arrival") tasks.t0 = { order: 0, name: "Entrance", type: "Arrival", checkin: true, text: "Make the most obsequious entrance.\n\nYou must enter through the front door and greet the TASKMASTER before anyone else. You may use anything you brought with you, but nothing from inside the house.\n\nYour entrance will be judged as it happens. You only get one.\n\nYour time starts now." };
  // Plan the party shows the lineup to a friend, so its live tasks have real names: the ones played elsewhere tonight.
  if (shot.startsWith("host-plan")) {
    tasks.t6 = { order: 6, name: "Dice tower", type: "Individual", text: "Build the tallest tower out of dice.\n\nYou have exactly 3 minutes. Tallest standing tower wins." };
    tasks.t7 = { order: 7, name: "Five socks", type: "Individual", text: "Put on five socks, a sock at a time, as fast as you can. Fastest wins." };
    tasks.t8 = { order: 8, name: "Hum a theme tune" };
  }
  // A live task with two parts: an Individual one, then a Team one.
  if (shot.includes("parts")) tasks.t6 = {
    order: 6, name: "Dice tower", type: "Individual",
    text: "Build the tallest tower out of dice.\n\nYou have exactly 3 minutes. Tallest standing tower wins.",
    parts: [{ type: "Team", text: "Now join forces.\n\nBuild one tower together from every die you have. You have 2 minutes." }],
  };
  // A live task with one part.
  if (shot.includes("onepart")) tasks.t7 = {
    order: 7, name: "Sock puppet show", type: "Team",
    text: "Make a puppet from one sock and put on a show.\n\nYou have 5 minutes. Best show wins.",
  };
  // The light takes the place of a live task, so the party still has eight.
  if (shot.includes("light")) tasks.t8 = { order: 8, game: "light", results: { sam: 1, priya: 2 }, ...(shot === "host-score-light" ? { scores: { sam: 5, priya: 4 } } : {}) };
  const session: Record<string, unknown> = {
    hostUid: "host", name: "Christmas party",
    players: Object.fromEntries(ids.filter((id) => checkedIn.has(id)).map((id, i) => [id, { name: people[id], joinedAt: i, contestant: id }])),
    scoreboard: { contestants, tasks },
    games: { secretTasks: { pile: env(10) }, prize: { photos: {} }, photos: { media: {} } },
  };
  const g = session.games as Record<string, Record<string, unknown>>;
  const secret: Record<string, unknown> = { assigned: {} };
  const set = (k: string, v: unknown) => { (session as Record<string, unknown>)[k] = v; };
  const task = (name: string) => set("game", name);
  const assigned = secret.assigned as Record<string, string>;
  const picked = () => { assigned[who] = "Hum a tune only you know."; g.secretTasks!.seen = { [who]: true } ; };
  // Gingerbread (docs/guest-shots/gingerbread.ts): Sam is on the guest shots; everyone has their secret task.
  if (/^(gb-|host-gb-|tv-gb-)/.test(shot)) { picked(); Object.assign(assigned, SECRETS); secret.seen = Object.fromEntries(ids.map((id) => [id, true])); gingerbreadShot(shot, tasks, session, ids); }
  // The twelve days (docs/guest-shots/twelve-days.ts): the same, on task 6.
  if (/^(td-|host-td-|tv-td-)/.test(shot)) { picked(); Object.assign(assigned, SECRETS); secret.seen = Object.fromEntries(ids.map((id) => [id, true])); twelveDaysShot(shot, tasks, session, ids); }
  // Ugly jumper (docs/guest-shots/ugly-jumper.ts): the same, on task 6, everyone with their own face, cropped at the neck as a real headshot is.
  if (/^(uj-|host-uj-|tv-uj-)/.test(shot)) {
    picked(); Object.assign(assigned, SECRETS); secret.seen = Object.fromEntries(ids.map((id) => [id, true]));
    for (const [id, src] of Object.entries({ ...PORTRAITS, tom: TOM })) Object.assign(contestants[id]!, { photo: src, crop: { x: 0.22, y: 0.09, w: 0.56, h: 0.589 } });
    uglyJumperShot(shot, tasks, session, ids);
  }
  // Pin the nose on Rudolph (docs/guest-shots/rudolph.ts): the same, on task 6.
  if (/^(rn-|host-rn-|tv-rn-)/.test(shot)) { picked(); Object.assign(assigned, SECRETS); secret.seen = Object.fromEntries(ids.map((id) => [id, true])); rudolphShot(shot, tasks, session); }
  // The advent calendar (docs/guest-shots/advent.ts): the same, on task 8, everyone with their own face.
  if (/^(av-|host-av-|tv-av-)/.test(shot)) {
    picked(); Object.assign(assigned, SECRETS); secret.seen = Object.fromEntries([...ids, who].map((id) => [id, true])); q.set("later", "1");
    for (const [id, src] of Object.entries({ ...PORTRAITS, tom: TOM })) contestants[id]!.photo = src;
    adventShot(shot, tasks, session);
    if (contestants.nina) contestants.nina.photo = portrait(["#8a6a3a", "#3a1a30", "#e8c0a0", "#2a6a5a"]);
  }
  // Secret Santa (docs/guest-shots/secret-santa.ts): the same, on task 8, everyone with their own face, cropped at the neck.
  if (/^(ss-|host-ss-|tv-ss-)/.test(shot)) {
    picked(); Object.assign(assigned, SECRETS); secret.seen = Object.fromEntries(ids.map((id) => [id, true])); q.set("later", "1");
    for (const [id, src] of Object.entries({ ...PORTRAITS, tom: TOM })) Object.assign(contestants[id]!, { photo: src, crop: { x: 0.22, y: 0.09, w: 0.56, h: 0.589 } });
    secretSantaShot(shot, tasks, session);
  }
  // Deck the tree, as task 7.
  if (/^(dt-|host-dt-|tv-dt-)/.test(shot)) {
    picked(); Object.assign(assigned, SECRETS); secret.seen = Object.fromEntries(ids.map((id) => [id, true])); q.set("later", "1");
    for (const [id, src] of Object.entries({ ...PORTRAITS, tom: TOM })) Object.assign(contestants[id]!, { photo: src, crop: { x: 0.22, y: 0.09, w: 0.56, h: 0.589 } });
    deckTreeShot(shot, tasks, session);
  }
  switch (shot) {
    case "home-todo": picked(); delete tasks.t3; break;
    case "home-todo-envelope": delete tasks.t3; break;
    case "home-prize-ask": picked(); break;
    case "home-waiting": picked(); q.set("later", "1"); break;
    case "home-arrival": picked(); q.set("later", "1"); break;
    case "task-photos": picked(); q.set("later", "1"); task("photos"); g.photos!.task = "t2"; break;
    case "task-photos-sent": picked(); q.set("later", "1"); task("photos"); g.photos!.task = "t2"; (g.photos!.media as Record<string, unknown>)[who] = { photo: pic("🧦", "#2a1a10") }; break;
    case "prize-check": picked(); q.set("pick", "1"); break;
    // Run of show mid-party: everyone has their secret task, and the curtain is down between tasks.
    case "host-run": case "host-run-handover":
      picked(); set("display", { step: "curtain" }); set("begun", true);
      break;
    // The curtain at the same moment on the big screen: bare, with the Taskmaster's portrait, and with the join QR up too.
    case "tv-curtain": case "tv-curtain-portrait": case "tv-curtain-qr":
      picked(); set("display", { step: "curtain" }); set("begun", true);
      if (shot !== "tv-curtain") set("portrait", portrait(["#4a3a2a", "#8a8078", "#d8a890", "#1f1a14"]));
      if (shot === "tv-curtain-qr") set("showQr", true);
      break;
    // Secret Tasks: Sam's secret is up on the big screen; on the host's phone, everyone has theirs and Tom hasn't looked yet.
    case "tv-secret": case "tv-secret-sealed":
      picked(); task("secretTasks"); set("display", { step: "envelopes" }); set("begun", true);
      g.secretTasks!.reveal = { order: ["sam", "alex", "greg", "mei", "priya", "tom"], index: 0, ...(shot === "tv-secret" ? { task: "Hum a tune only you know." } : {}), startedAt: 1 };
      break;
    // Secret Tasks as the last task, with the built-in Part 1 and Part 2: the reveal's title card is up (or Part 2 is, on the big screen).
    case "host-secret-title": case "tv-secret-part2": case "host-secret-edit":
      picked(); set("begun", true);
      Object.assign(assigned, SECRETS); secret.seen = Object.fromEntries(Object.keys(people).map((id) => [id, true]));
      Object.assign(tasks.t4 as object, { order: 9, ...DEFAULT_WORDS });
      if (shot !== "host-secret-edit") {
        task("secretTasks");
        set("display", shot === "tv-secret-part2" ? { step: "tasktext", task: "t4", part: 1 } : { step: "envelopes" });
        g.secretTasks!.reveal = { order: ["sam", "alex", "greg", "mei", "priya", "tom"], index: 0, title: true, startedAt: 1 };
      }
      break;
    case "host-secret":
      picked(); task("secretTasks"); set("display", { step: "envelopes" }); set("begun", true);
      Object.assign(assigned, SECRETS); secret.seen = Object.fromEntries(Object.keys(people).filter((id) => id !== "tom").map((id) => [id, true]));
      break;
    // The prize task: Sam's prize, photo 1, is on the big screen; on the host's phone he's presenting and the others have photos in (Mei and Tom not yet).
    case "tv-prize": case "host-prize": case "host-points":
      picked(); task("prize"); set("display", { step: "photo", contestant: "sam", index: 0 }); set("begun", true);
      // No words on the task here, so the host's page is the prizes: who has photos in, and Sam's on the big screen.
      if (shot === "host-prize" || shot === "host-points") delete (tasks.t3 as { text?: string }).text;
      if (shot === "host-points") (tasks.t3 as { scores?: Record<string, number> }).scores = { alex: 3, greg: 4, priya: 5, sam: 5 };
      g.prize = { photos: PRIZE_PHOTOS, presented: { sam: true } };
      break;
    // The prize task's page before it starts, mid-party: Sam, Priya and Greg have sent theirs; Alex, Mei and Tom haven't.
    case "host-prize-before": {
      picked();
      const { sam, priya, greg } = PRIZE_PHOTOS;
      g.prize = { photos: { sam, priya, greg } };
      break;
    }
    // The scoreboard on the big screen as guests arrive, before any points: Mei and Sam, not in yet, are mosaics.
    case "tv-pixel-arriving": picked(); set("display", { step: "scoreboard" }); break;
    // The scoreboard on the big screen, before and after the host updates it with the prize task's points.
    // The end of the night, tied at the top: Alex and Priya on 30 after all eight tasks, and Priya won the tiebreaker.
    // Greg has a bonus point on the dice tower and Tom a DQ on the last task. The scoreboard, then the prize haul;
    // then the download buttons, with everyone's festive photo in.
    // The morning after, on the same night: the haul still up, and the party locked (or, while the haul is up at 11pm, the offer to lock it).
    case "tv-scores-tie": case "tv-haul-tie": case "tv-zip": case "host-zip":
    case "host-lock-offer": case "host-locked": case "host-locked-points": case "host-locked-plan": case "home-locked": case "prize-add-locked": case "join-locked": {
      picked(); set("display", { step: shot === "tv-haul-tie" || shot.includes("lock") ? "haul" : "scoreboard" }); set("begun", true);
      const ids8 = ["priya", "alex", "sam", "greg", "mei", "tom"];
      const row = (...n: number[]) => Object.fromEntries(ids8.map((id, i) => [id, n[i]!]));
      const scores: Record<string, Record<string, number>> = {
        t1: row(5, 4, 3, 2, 3, 1), t2: row(2, 5, 4, 3, 2, 3), t3: row(4, 5, 5, 4, 2, 1), t4: row(5, 2, 3, 3, 4, 1),
        t5: row(2, 3, 4, 5, 1, 3), t6: row(5, 4, 2, 4, 5, 1), t7: row(4, 2, 5, 4, 3, 2), t8: row(3, 5, 3, 2, 4, 0),
      };
      Object.assign(tasks.t6 as object, { name: "Dice tower", bonus: { greg: 1 } });
      Object.assign(tasks.t7 as object, { name: "Five socks" });
      Object.assign(tasks.t8 as object, { name: "Hum a theme tune", dq: { tom: true } });
      for (const [id, s] of Object.entries(scores)) Object.assign(tasks[id] as object, { scores: s });
      Object.assign(session.scoreboard as object, { shown: scores, final: true, tiebreaker: { winner: "priya" } });
      for (const [id, src] of Object.entries({ ...PORTRAITS, tom: TOM })) contestants[id]!.photo = src;
      g.prize = { photos: PRIZE_PHOTOS, presented: { sam: true, alex: true, greg: true, priya: true } };
      if (shot.includes("locked")) Object.assign(session.scoreboard as object, { locked: new Date(2026, 11, 19, 23, 40).getTime() });
      // Sam's prize the morning after: the goat and the jerky flowers, presented last night.
      if (shot === "prize-add-locked" || shot === "home-locked") g.prize.photos = { ...PRIZE_PHOTOS, sam: [prize("goat"), prize("jerky-flowers")] };
      // The Christmas party: everyone checked in from 7pm, which is the date on the scores PDF.
      for (const [i, p] of Object.values(session.players as Record<string, { joinedAt: number }>).entries()) p.joinedAt = new Date(2026, 11, 19, 19, i * 4).getTime();
      if (shot.endsWith("zip")) {
        g.photos!.media = Object.fromEntries(ids8.map((id) => [id, { photo: pic("🎄", "#3a2a1c") }]));
        set("controllerUid", "host-phone");
      }
      break;
    }
    case "tv-scores-before": case "tv-scores": case "tv-scores-cropped": case "tv-haul": case "host-haul": {
      picked(); set("display", { step: shot.endsWith("haul") ? "haul" : "scoreboard" }); set("begun", true);
      const t1 = { alex: 4, greg: 2, mei: 3, priya: 5, sam: 3, tom: 1 }, t2 = { alex: 5, greg: 3, mei: 2, priya: 2, sam: 4, tom: 3 }, t3 = { alex: 5, greg: 4, mei: 2, priya: 4, sam: 5, tom: 1 };
      Object.assign(tasks.t1 as object, { scores: t1 }); Object.assign(tasks.t2 as object, { scores: t2 }); Object.assign(tasks.t3 as object, { scores: t3 });
      (session.scoreboard as { shown?: unknown }).shown = shot === "tv-scores-before" ? { t1, t2 } : { t1, t2, t3 };
      if (shot.endsWith("haul")) { (session.scoreboard as { final?: boolean }).final = true; g.prize = { photos: PRIZE_PHOTOS, presented: { sam: true, alex: true, greg: true, priya: true } }; }
      break;
    }
    // A task with two parts: on the host's phone with nothing up, with the second part up, and with it on the big screen; and its ✎ page.
    case "host-parts-up": case "tv-parts": set("display", { step: "tasktext", task: "t6", part: 1 }); set("begun", true); break;
    case "host-parts": case "host-parts-edit": set("begun", true); break;
    case "tv-rules": set("display", { step: "rules" }); set("begun", true); break;
    // The host put part 2 on every phone while part 1 is still on the big screen: the two are separate.
    case "host-parts-phones": set("display", { step: "tasktext", task: "t6" }); set("phoneText", { task: "t6", part: 1 }); set("begun", true); break;
    case "task-parts-phone": picked(); q.set("later", "1"); set("phoneText", { task: "t6", part: 1 }); set("begun", true); break;
    // A live task with one part: the same two rows, "The task" in place of Part 1.
    case "host-plan": case "host-plan-crop": case "host-plan-cropped": case "host-crop": case "host-plan-add": case "host-plan-ipad": case "host-plan-edit": case "host-plan-pile": case "host-adhoc": set("begun", true); break;
    case "host-plan-pin": set("hostPin", true); break;
    // Ring the bells, as task 6: Sam at the bells, ringing Jingle Bells. On his phone, on Greg's, on the big screen and on the
    // host's page: mid-go (7 of 11 notes, 1 restart), and done (41.7 s, 2nd fastest after Greg). Before a go, the host's setup
    // with Alex and Greg already played; and the morning after, the party locked.
    case "bells-up": case "bells-watch": case "tv-bells": case "tv-bells-done": case "host-bells": case "host-bells-done": case "host-bells-setup": case "host-bells-locked": {
      picked(); set("begun", true);
      tasks.t6 = { order: 6, game: "bells", results: { alex: 52300, greg: 38900 } };
      if (shot.startsWith("bells")) q.set("later", "1");
      const done = shot.endsWith("done");
      if (shot === "host-bells-locked") {
        Object.assign(tasks.t6 as object, { results: { alex: 52300, greg: 38900, mei: 61200, priya: 47800, sam: 41700, tom: 75400 } });
        Object.assign(session.scoreboard as object, { locked: new Date(2026, 11, 19, 23, 40).getTime() });
        g.bells = { played: Object.fromEntries(Object.keys(people).map((id) => [id, true])) };
        break;
      }
      task("bells");
      g.bells = { played: { alex: true, greg: true, ...(shot === "host-bells-setup" ? {} : { sam: true }) } };
      if (shot === "host-bells-setup") break;
      const now = Date.now();
      g.bells.round = done
        ? { player: "sam", carol: "jingle", startedAt: 1, progress: 11, mistakes: 2, firstAt: now - 42100, doneAt: now - 400, last: { key: "r20", i: 1, ok: true, note: "E4" } }
        : { player: "sam", carol: "jingle", startedAt: 1, progress: 7, mistakes: 1, firstAt: now - 23400, last: { key: "r9", i: 1, ok: true, note: "E4" } };
      if (done) Object.assign(tasks.t6 as object, { results: { alex: 52300, greg: 38900, sam: 41700 } });
      set("display", { step: "bells" });
      break;
    }
    // Photos: the most festive thing is on, and three entries are in.
    case "host-app-game":
      picked(); task("photos"); g.photos!.task = "t2"; set("begun", true);
      for (const [id, e] of [["alex", "🎄"], ["greg", "🦌"], ["mei", "⛄"]]) (g.photos!.media as Record<string, unknown>)[id!] = { photo: pic(e!, "#3a2a1c") };
      break;
    // Up next is a live task that opens with a sting: tasks 1 to 5 scored, the main screen's Transitions list published.
    // The gate after a refresh mid-party, the music folder (Party) already allowed: songs and each transition folder counted.
    case "tv-gate": case "tv-gate-light": {
      picked(); set("begun", true); set("controllerUid", "host");
      // The light started from the phone earlier, so the gate says it's running here.
      if (shot === "tv-gate-light") {
        set("lightUid", "owner");
        set("light", { onStage: true, camera: { off: true }, stage: { cameras: [{ id: "c920", label: "Logitech C920" }], cameraId: "c920", hue: { bridge: "192.168.1.50", lamps: [{ id: "1", name: "Living room", color: true }], chosen: { 1: true } } } });
      }
      const dir = { kind: "directory", name: "Party", values: async function* () {}, queryPermission: async () => "granted" };
      if (!("showDirectoryPicker" in window)) (window as unknown as Record<string, unknown>).showDirectoryPicker = () => Promise.resolve(dir);
      const get = IDBObjectStore.prototype.get;
      IDBObjectStore.prototype.get = function (this: IDBObjectStore, key: IDBValidKey) {
        if (key !== "musicFolder") return get.call(this, key);
        const req = { result: dir } as unknown as IDBRequest;
        window.setTimeout(() => (req.onsuccess as (() => void) | null)?.());
        return req;
      } as typeof get;
      session.jukebox = {
        tracks: Array.from({ length: 42 }, (_, i) => `Song ${i + 1}`), transitions: ["Drumroll", "Task fanfare", "Whoosh"],
        transitionPictures: ["Dice tower.jpg", "Christmas title.png", "Sock puppets.jpg"], transitionVideos: [], open: true, state: {},
      };
      break;
    }
    case "host-run-transition": case "host-run-transition-missing": case "tv-sting": case "host-sting": case "host-sting-held": case "host-replay": case "host-edit-transition": case "host-edit-transition-try": {
      picked(); set("begun", true);
      const s = { alex: 3, greg: 4, mei: 2, priya: 5, sam: 3, tom: 1 };
      for (const id of ["t1", "t2", "t3", "t4", "t5"]) Object.assign(tasks[id] as object, { scores: s });
      tasks.t6 = { order: 6, name: "Dice tower", description: "Tallest wins. Dice are in the blue tin.", transition: "Task fanfare", transitionImage: "Dice tower.jpg" };
      registerStingPicture("Dice tower.jpg", "/docs/guest-shots/stings/dice-tower.jpg");
      // The host tapped Start: the scores came down and the sting's picture is up.
      if (shot === "tv-sting") set("sting", { task: "t6" });
      // The sting's file was renamed since the task was planned: the picture is there, the music isn't.
      if (shot === "host-run-transition-missing") Object.assign(tasks.t6 as object, { transition: "Fanfare (old)" });
      // On the host's phone, two seconds into the sting: Dice tower's page, the scores down.
      if (shot === "host-sting") { set("sting", { task: "t6", at: Date.now() - 2000 }); set("display", { step: "curtain" }); Object.assign(tasks.t6 as object, { song: "Eye of the Tiger" }); }
      // Long after Start: nothing on, the transition strip waiting on the task's page above its song.
      if (shot === "host-edit-transition-try") set("sting", { task: "t6", at: Date.now() - 2000, draft: { music: "Task fanfare", picture: "Dice tower.jpg" } });
      if (shot === "host-sting-held") { set("sting", { task: "t6", at: Date.now() - 20000, held: true }); set("display", { step: "curtain" }); Object.assign(tasks.t6 as object, { song: "Eye of the Tiger", transition: null, transitionImage: null, transitionVideo: "Snowy intro.mp4" }); }
      if (shot === "host-replay") { set("display", { step: "curtain" }); Object.assign(tasks.t6 as object, { song: "Eye of the Tiger" }); }
      session.jukebox = { tracks: ["Think music", "Eye of the Tiger"], durations: [32, 245], transitions: ["Drumroll", "Task fanfare", "Whoosh"], transitionDurations: [5, 8, 2], transitionPictures: ["Dice tower.jpg", "Christmas title.png", "Sock puppets.jpg"], transitionVideos: ["Drumroll cam.mp4", "Snowy intro.mp4"], transitionVideoDurations: [12, 9], tracksAt: new Date(2026, 9, 21).getTime(), open: true, state: {} };
      break;
    }
    case "host-reset": picked(); set("begun", true); Object.assign(tasks.t1 as object, { scores: { alex: 4, greg: 2, mei: 3, priya: 5, sam: 3, tom: 1 } }); break;
    case "host-onepart": set("begun", true); break;
    // 📏 started from a thing: the Eiffel Tower in Jimothys
    case "host-convert": set("begun", true); break;
    case "tv-convert": set("conversion", { lead: "The Eiffel Tower is", main: "about 2,165 Jimothys", how: "the Ballard raccoon, at the shoulder" }); set("begun", true); break;
    case "host-onepart-up": set("display", { step: "tasktext", task: "t7" }); set("begun", true); break;
    // The ⏱ clock: set from a task's time limit (Dice tower, part 1 on the big screen), with a song that ends on 0:00, counting, on the task page
    // with its strip; and as a stopwatch (Five socks, Alex timed, Greg going); and on the big screen.
    // The limit shots: part 1's words give no time, so the host set 4 minutes on it in ✎ (open, then closed); ⏱ offers it.
    case "host-cd-limit-edit": case "host-cd-limit-summary": case "host-cd-limit-set":
    // From the task page: Hum a theme tune timed one player at a time (Alex has had his minute, Greg is next, then Greg's on the big
    // screen), Five socks (no time in its words) with its quiet way into ⏱, and ⏱ itself at 0:00.
    case "host-cd-turns": case "tv-cd-turn": case "host-cd-untimed": case "host-cd-done":
    case "host-cd-set": case "host-cd-song": case "host-cd-running": case "host-cd-task": case "host-cd-stuck": case "host-sw-running": case "tv-cd": case "tv-sw": {
      picked(); set("begun", true);
      Object.assign(assigned, SECRETS); secret.seen = Object.fromEntries(Object.keys(people).map((id) => [id, true]));
      const now = Date.now();
      tasks.t6 = {
        order: 6, name: "Dice tower", type: "Individual",
        text: "Build the tallest tower out of dice.\n\nYou have exactly 3 minutes. Tallest standing tower wins.",
        parts: [{ type: "Team", text: "Now join forces.\n\nBuild one tower together from every die you have. You have 2 minutes." }],
      };
      if (shot.startsWith("host-cd-limit")) Object.assign(tasks.t6 as object, { text: "Build the tallest tower out of dice.\n\nYour time starts now. Tallest standing tower wins.", limit: 240_000 });
      tasks.t7 = { order: 7, name: "Five socks", type: "Individual", text: "Put on five socks, a sock at a time, as fast as you can. Fastest wins.", scoring: "lowest", results: { alex: 41.3 } };
      tasks.t8 = { order: 8, name: "Hum a theme tune", type: "Individual", text: "One at a time, hum the theme tune of a TV show for the others to guess.\n\nYou each have 1 minute. Most guessed wins." };
      session.jukebox = {
        tracks: ["Think music", "Eye of the Tiger", "Final countdown"], durations: [32, 245, 190], open: true, state: {},
      };
      const stopwatch = shot.includes("-sw");
      if (stopwatch) set("display", { step: "list" });
      else set("display", { step: "tasktext", task: "t6", part: 0 });
      if (shot === "host-cd-set") set("clock", { set: 180_000, ms: 180_000, task: "t6" });
      if (shot === "host-cd-limit-set") set("clock", { set: 240_000, ms: 240_000, task: "t6" });
      if (shot === "host-cd-song") set("clock", { set: 180_000, ms: 180_000, task: "t6", song: "Think music" });
      if (shot === "host-cd-running" || shot === "host-cd-task") set("clock", { set: 180_000, ms: 180_000, task: "t6", begun: true, at: now + 167_000 });
      // The clock left up over the task's words (the first party's stuck clock), for the stage chips.
      if (shot === "host-cd-stuck") set("clock", { set: 180_000, ms: 180_000, task: "t6", begun: true, at: now + 167_000, shown: true });
      if (shot === "tv-cd") set("clock", { set: 180_000, ms: 180_000, task: "t6", begun: true, at: now + 167_000, shown: true });
      if (shot === "host-cd-done") set("clock", { set: 180_000, ms: 180_000, task: "t6", begun: true, at: now - 4_000, shown: true });
      if (shot === "host-cd-turns") set("clock", { set: 60_000, ms: 60_000, task: "t8", begun: true, at: now - 4_000, shown: true, who: "alex", turns: { task: "t8", part: 1, took: { alex: true } } });
      if (shot === "tv-cd-turn") set("clock", { set: 60_000, ms: 60_000, task: "t8", begun: true, at: now + 47_000, shown: true, who: "greg", turns: { task: "t8", part: 1, took: { alex: true, greg: true } } });
      if (shot === "host-cd-turns" || shot === "tv-cd-turn") set("display", { step: "tasktext", task: "t8" });
      if (shot === "host-cd-untimed") set("display", { step: "curtain" });
      if (stopwatch) set("clock", { mode: "up", ms: 0, task: "t7", begun: true, at: now - 17_300, going: { greg: true }, shown: true });
      break;
    }
    // Photos: the most festive thing. Mei's photo on the big screen, everyone's at once, and the host's page with all six in.
    case "tv-photos": case "tv-photos-grid": case "host-photos": {
      picked(); task("photos"); g.photos!.task = "t2"; set("begun", true);
      const costumes: [string, string, string][] = [["alex", "🎄", "#1a2a1a"], ["greg", "🦌", "#3a2410"], ["mei", "⛄", "#1a2a3a"], ["priya", "🎅", "#2a1a1a"], ["sam", "🧦", "#2a1a10"], ["tom", "🎁", "#1a2430"]];
      for (const [id, e, bg] of costumes) (g.photos!.media as Record<string, unknown>)[id] = { photo: pic(e, bg) };
      if (shot === "tv-photos") set("display", { step: "photo", uid: "mei" });
      if (shot === "tv-photos-grid") set("display", { step: "grid" });
      if (shot === "host-photos") set("display", { step: "photo", uid: "mei" });
      break;
    }
    // Headshot: Sam's on the big screen, everyone's at once, and the host's page with Sam up.
    case "tv-headshot": case "tv-headshot-grid": case "host-headshot":
      picked(); task("headshots"); set("begun", true);
      set("display", shot === "tv-headshot-grid" ? { step: "grid" } : { step: "photo", contestant: "sam" });
      g.headshots = { shown: { alex: true, greg: true, mei: true, priya: true, sam: true } };
      break;
    // The light: the bulb lit on the light computer, and the host's 💡 page with Sam and Priya already got it.
    case "tv-light": case "tv-light-all": case "host-light": case "host-light-change": case "host-light-wrong": case "host-score-light":
      picked(); set("begun", true);
      set("lightUid", "light-pc");
      set("light", { armed: true, trigger: "stop-smiling", litAt: 1, got: { sam: 1, priya: 2 }, camera: { people: 6, each: { "stop-smiling": 2 } },
        // Alex guessed wrong earlier; the shot taps Mei's wrong guess in.
        ...(shot === "host-light-wrong" ? { wrong: { alex: true } } : shot === "host-score-light" ? { wrong: { alex: true, mei: true } } : {}) });
      break;
    // The light run by the big screen, set up from the host's 💡 page: not started, the camera and lamp checklist, then ready.
    case "host-light-start": case "host-light-camera": case "host-light-lamp": case "host-light-ready": case "host-light-flash": case "host-light-trouble": case "host-light-trouble-fix": case "host-light-left-over":
      picked(); set("begun", true);
      if (shot === "host-light-start") break;
      // A /light page ran the light earlier and was closed without Stop: its slot is left, with no camera status.
      if (shot === "host-light-left-over") { set("lightUid", "old-pc"); set("light", { trigger: "stop-smiling" }); break; }
      const trouble = shot.startsWith("host-light-trouble");
      set("lightUid", "owner");
      set("light", {
        onStage: true, trigger: "stop-smiling", ...((shot === "host-light-flash" || trouble) && { armed: true }),
        ...((shot === "host-light-camera" || shot === "host-light-lamp" || shot === "host-light-trouble-fix") && { setup: true }),
        // Mid-game, the lamp dropped: Sam and Priya already got it, as on the light's other shots.
        ...(trouble && { got: { sam: 1, priya: 2 } }),
        camera: shot === "host-light-ready" ? { off: true } : shot === "host-light-flash" || trouble ? { people: 6, each: { "stop-smiling": 1 } } : { people: 1, each: { "stop-smiling": 0 } },
        stage: {
          cameras: [{ id: "c920", label: "Logitech C920" }, { id: "facetime", label: "FaceTime HD Camera" }], cameraId: "c920",
          ...(shot === "host-light-camera" && { heads: [{ x: 0.44, y: 0.22, w: 0.11, h: 0.24, read: true }] }),
          hue: { bridge: "192.168.1.50", lamps: [{ id: "1", name: "Living room", color: true }, { id: "2", name: "Hallway", color: false }, { id: "3", name: "Kitchen strip", color: true }], chosen: { 1: true }, ...(trouble && { error: "Couldn't reach the bridge." }) },
        },
      });
      break;
    // Snowflake as task 6: see snowflakes.ts.
    case "sf-cutting": case "sf-sent": case "tv-sf-unfold": case "tv-sf-apart": case "tv-sf-hang": case "tv-sf-scores": case "tv-sf-live": case "host-sf-clock": case "host-sf-first": case "host-sf-unfold": case "host-sf-judge": case "host-sf-judged": case "host-sf-scores": case "host-sf-locked":
      picked(); seedSnowflake(shot, session, tasks, SNOWFLAKE_WORDS); break;
    // Christmas cracker, task 7: Mei beat Priya earlier (Mei wears the gold hat); now Alex (left end) and Greg (right end) pull.
    // Handed over, Pull! said and waiting, PULL!, and Greg's bigger half; Alex too soon; the phones of Alex, Greg and Sam
    // watching; the host's pick, the pull on, and Greg's win; the scoreboard with the hats on; the locked party's page.
    case "tv-cracker-hold": case "tv-cracker-wait": case "tv-cracker-pull": case "tv-cracker-won": case "tv-cracker-early":
    case "cracker-hold": case "cracker-wait": case "cracker-pull": case "cracker-won":
    case "host-cracker-pick": case "host-cracker-hold": case "host-cracker-slow": case "host-cracker-won": case "host-cracker-locked": case "tv-cracker-scores": {
      picked(); set("begun", true);
      tasks.t7 = { order: 7, game: "cracker", results: { mei: 1, priya: 0 }, scores: { mei: 5, priya: 4 } };
      const now = Date.now();
      const cracker: Record<string, unknown> = { won: { mei: 1 }, pulled: { mei: 1, priya: 1 }, hats: { mei: 2 } };
      g.cracker = cracker;
      if (shot !== "tv-cracker-scores") task("cracker");
      const round: Record<string, unknown> = { a: "alex", b: "greg", startedAt: now - 20_000, hat: 0, joke: 2, prize: 0 };
      const said = (msBeforePull: number) => Object.assign(round, { armedAt: now + msBeforePull - 3000, delay: 3000 });
      if (shot.endsWith("-wait")) said(60_000);
      if (shot.endsWith("-pull")) said(0);
      if (shot.endsWith("-slow")) said(-8000); // Pull! said 8 seconds ago, and neither has
      const won = shot.endsWith("-won") || shot === "tv-cracker-scores";
      if (won || shot.endsWith("-early")) {
        said(-4000);
        const pullAt = now - 4000;
        round.pulls = shot.endsWith("-early")
          ? { alex: { at: pullAt - 300, reach: 0.09, peakAt: pullAt - 300, early: true } }
          : { alex: { at: pullAt + 310, reach: 0.71, peakAt: pullAt + 640 }, greg: { at: pullAt + 220, reach: 0.96, peakAt: pullAt + 480 } };
        round.result = { winner: "greg", why: shot.endsWith("-early") ? "early" : "stronger" };
        Object.assign(cracker, { won: { mei: 1, greg: 1 }, pulled: { mei: 1, priya: 1, alex: 1, greg: 1 }, hats: { mei: 2, greg: 0 } });
        Object.assign(tasks.t7 as object, { results: { mei: 1, priya: 0, alex: 0, greg: 1 }, scores: { mei: 5, greg: 5, priya: 3, alex: 3 } });
      }
      if (shot !== "host-cracker-pick" && shot !== "host-cracker-locked" && shot !== "tv-cracker-scores") cracker.round = round;
      set("display", shot === "tv-cracker-scores" ? { step: "scoreboard" } : cracker.round ? { step: "cracker" } : { step: "list" });
      if (shot === "tv-cracker-scores") {
        const t1 = { alex: 4, greg: 2, mei: 3, priya: 5, sam: 3, tom: 1 };
        Object.assign(tasks.t1 as object, { scores: t1 });
        (session.scoreboard as { shown?: unknown }).shown = { t1, t7: (tasks.t7 as { scores: unknown }).scores };
      }
      if (shot === "host-cracker-locked") Object.assign(session.scoreboard as object, { locked: new Date(2026, 11, 19, 23, 40).getTime() });
      break;
    }
    case "checkin-rules": case "checkin-pile": case "checkin-house-rules": break;
    case "checkin-arrival": picked(); break;
    case "checkin-confirm": case "checkin-headshot": case "checkin-list": break;
  }
  return { session, secret };
}

const { session, secret } = build();
if (shot.startsWith("host-")) { (session as Record<string, unknown>).controllerUid = "host"; (session as Record<string, unknown>).hostUid = "owner"; }
// A party with no pin whose remote is on the host's iPad ("host"): the iPhone ("iphone") asks for it, and the iPad's card shows the same 472.
if (shot === "start-host-ask" || shot === "start-host-asked") { (session as Record<string, unknown>).controllerUid = "host"; (session as Record<string, unknown>).hostUid = "owner"; }
if (shot === "start-host-asked" || shot === "host-run-handover") (session as Record<string, unknown>).handovers = { iphone: { pair: "472", from: "host", status: "asked" } };
// On these host pages everyone has their secret task, and has looked, so the ✉ has no dot.
if (shot.startsWith("host-parts") || shot.startsWith("host-onepart") || shot.startsWith("host-plan") || shot === "host-crop" || shot === "host-app-game" || shot === "host-adhoc" || shot === "host-reset" || shot === "host-prize" || shot === "host-prize-before" || shot === "host-points" || shot === "host-run" || shot === "host-haul" || shot === "host-zip" || shot.startsWith("host-lock") || ["host-photos", "host-headshot"].includes(shot) || shot.startsWith("host-light")) { Object.assign(secret.assigned as object, SECRETS); secret.seen = Object.fromEntries(Object.keys(people).map((id) => [id, true])); }
// Loading the pile before the night: nobody has an envelope yet, and the pile holds the six that get picked plus four more.
if (shot === "host-plan-pile") {
  secret.assigned = {}; secret.seen = {};
  const more = ["Wear your jacket inside out and wait for someone to notice.", "Compliment the host's shoes three times.", "Get everyone to clink glasses with you.", "Start a slow clap and see who joins in."];
  secret.pool = Object.fromEntries([...Object.values(SECRETS), ...more].map((t, i) => [`s${i}`, t]));
}
(window as unknown as { __uid: string }).__uid = who;
const joined = shot !== "checkin-list" && shot !== "join-code" && shot !== "join-locked";
localStorage.clear();
if (q.get("later")) localStorage.setItem(`ba.prizeLater.${CODE}`, "1");
if (joined) localStorage.setItem("ba.playCode", CODE);
// Sam has had the arrival task at the door, so it shows only behind the quiet link.
if (shot === "home-arrival") localStorage.setItem(`ba.arrival.${CODE}`, "1");
if (joined && shot.startsWith("checkin")) {
  localStorage.setItem("ba.checkin", JSON.stringify({ code: CODE, confirmed: true, rules: shot === "checkin-house-rules", headshot: shot === "checkin-headshot", envelope: true, arrival: true }));
  (session.players as Record<string, unknown>)[who] = { name: people[who], joinedAt: 9, contestant: who };
  (session.scoreboard as { contestants: Record<string, { uid?: string }> }).contestants[who]!.uid = who;
}
if (shot === "checkin-list" || shot === "checkin-confirm") localStorage.setItem("ba.playCode", shot === "checkin-list" ? "" : "");
if (shot.startsWith("host-")) { localStorage.setItem("ba.remoteCode", CODE); localStorage.setItem("ba.hostTab", JSON.stringify(shot === "host-run" || shot === "host-run-handover" || shot === "host-run-transition" || shot === "host-run-transition-missing" || shot === "host-haul" || shot === "host-arrivals" || shot === "host-reset" || shot === "host-lock-offer" || shot === "host-locked" ? { view: "show" } : shot === "host-locked-points" ? { view: "task", task: "t6" } : shot === "host-locked-plan" ? { view: "plan" } : shot === "host-app-game" ? { view: "task", task: "t2" } : shot === "host-sting" || shot === "host-sting-held" || shot === "host-replay" ? { view: "task", task: "t6" } : shot === "host-edit-transition" || shot === "host-edit-transition-try" ? { view: "edit", task: "t6" } : shot === "host-adhoc" ? { view: "task", task: "adhoc" } : shot === "host-secret" ? { view: "tasks" } : shot === "host-secret-title" ? { view: "task", task: "t4" } : shot === "host-secret-edit" ? { view: "edit", task: "t4" } : shot === "host-parts-edit" ? { view: "edit", task: "t6" } : shot.startsWith("host-parts") ? { view: "task", task: "t6" } : shot.startsWith("host-onepart") ? { view: "task", task: "t7" } : shot === "host-edit-arrival" ? { view: "edit", task: "t0" } : shot === "host-plan-edit" ? { view: "edit", task: "t8" } : shot.startsWith("host-plan") ? { view: "plan" } : shot === "host-crop" ? { view: "crop", contestant: "greg" } : shot === "host-prize" || shot === "host-points" || shot === "host-prize-before" ? { view: "task", task: "t3" } : shot === "host-photos" ? { view: "task", task: "t2" } : shot === "host-headshot" ? { view: "task", task: "t1" } : shot === "host-light-flash" ? { view: "show" } : shot === "host-score-light" ? { view: "task", task: "t8" } : shot.startsWith("host-light") ? { view: "light" } : { view: "task", task: "t5" })); }
// Snowflake's host shots open on its task page, everyone with their secret task.
if (shot.startsWith("host-sf-")) { localStorage.setItem("ba.hostTab", JSON.stringify({ view: "task", task: "t6" })); Object.assign(secret.assigned as object, SECRETS); secret.seen = Object.fromEntries(Object.keys(people).map((id) => [id, true])); }
// Ring the bells' shots open on its task page, task 6.
if (shot.startsWith("host-bells")) localStorage.setItem("ba.hostTab", JSON.stringify({ view: "task", task: "t6" }));
// Gingerbread's host shots open on its task page.
if (shot.startsWith("host-gb-")) localStorage.setItem("ba.hostTab", JSON.stringify({ view: "task", task: "t6" }));
// Christmas cracker's shots open on its task page, task 7.
if (shot.startsWith("host-cracker")) localStorage.setItem("ba.hostTab", JSON.stringify({ view: "task", task: "t7" }));
// Ugly jumper's and The twelve days' host shots too.
if (shot.startsWith("host-uj-")) localStorage.setItem("ba.hostTab", JSON.stringify({ view: "task", task: "t6" }));
if (shot.startsWith("host-td-")) localStorage.setItem("ba.hostTab", JSON.stringify({ view: "task", task: "t6" }));
// Rudolph's host shots as well.
if (shot.startsWith("host-rn-")) localStorage.setItem("ba.hostTab", JSON.stringify({ view: "task", task: "t6" }));
// The advent calendar's too, on task 8, but for its prompts on Plan the party.
if (shot.startsWith("host-ss-")) localStorage.setItem("ba.hostTab", JSON.stringify({ view: "task", task: "t8" }));
// Deck the tree's on task 7.
if (shot.startsWith("host-dt-")) localStorage.setItem("ba.hostTab", JSON.stringify({ view: "task", task: "t7" }));
if (shot.startsWith("host-av-")) localStorage.setItem("ba.hostTab", JSON.stringify(shot === "host-av-plan" ? { view: "plan" } : { view: "task", task: "t8" }));
// The ⏱ clock's shots open on ⏱ (the task page for one), with the task they came from behind it.
if (/^host-(cd|sw)-/.test(shot)) {
  localStorage.setItem("ba.hostTab", JSON.stringify(shot === "host-cd-task" || shot === "host-cd-stuck" ? { view: "task", task: "t6" } : shot === "host-cd-turns" ? { view: "task", task: "t8" } : shot === "host-cd-untimed" ? { view: "task", task: "t7" } : shot === "host-cd-limit-edit" || shot === "host-cd-limit-summary" ? { view: "edit", task: "t6" } : { view: "clock" }));
  localStorage.setItem("ba.hostBack", JSON.stringify({ view: "task", task: shot.startsWith("host-sw") ? "t7" : "t6" }));
}
// 📏 on its own at /convert, in US units; the host remote's start page, with the party in its recent list.
if (shot === "alone-convert") localStorage.setItem("ba.convertSystem", "imperial");
if (shot.startsWith("start-host")) localStorage.setItem("ba.recentRemote", JSON.stringify([{ code: CODE, at: Date.now() - 2 * 86400000, name: "Christmas party" }]));
// The iPad at home after the host's iPhone took the remote, in the car, with the pin.
if (shot === "start-host-taken") localStorage.setItem("ba.remoteTakenOver", JSON.stringify({ code: CODE, name: "Christmas party" }));
seed({ ...(shot === "host-plan-pin" ? { pins: { [CODE]: "4821" } } : {}), sessions: { [CODE]: session }, secretTasks: { [CODE]: secret }, bellsSecrets: { [CODE]: { board: BELLS_BOARD } }, deckDeals: { [CODE]: DECK_DEAL }, ...(/ss-/.test(shot) && !shot.endsWith("before") ? { santaDraws: { [CODE]: SANTA_DRAW } } : {}) });
if (shot === "checkin-list" || shot === "checkin-confirm" || shot === "join-locked") history.replaceState(null, "", `?code=${CODE}&shot=${shot}`);

const root = createRoot(document.getElementById("root")!);
// For the reveal: checks a guest in on the big screen, so the shot can catch their face sharpening.
(window as unknown as { checkIn: (id: string) => void }).checkIn = (id) => {
  ((session.scoreboard as { contestants: Record<string, { uid?: string }> }).contestants[id]!).uid = id;
  (session.players as Record<string, unknown>)[id] = { name: people[id], joinedAt: 9, contestant: id };
  root.render(<Screen code={CODE} session={structuredClone(session) as unknown as Session} viewOnly />);
};
// "All at once": every trigger's bulb in its own colour, two of them just gone on.
const allBulbs = MODES.find((m) => m.id === "all")!.bulbs;
// The 💡 pulse: a flash a moment after the page is up (one already there when it opens is old).
if (shot === "host-light-flash") window.setTimeout(() => void lightNow(CODE), 1200);
root.render(shot === "tv-light" ? <main className="stage light-stage"><div className="light-show"><Bulb lit /></div></main> :
  shot === "tv-light-all" ? <main className="stage light-stage"><div className="light-show"><div className="light-bulbs" style={{ gridTemplateColumns: "repeat(3, auto)" }}>
    {allBulbs.map((b) => <Bulb key={b.trigger.id} lit={b.trigger.id === "stop-smiling" || b.trigger.id === "arm-up"} colour={b.colour} />)}</div></div></main> : shot.startsWith("tv-gate") ? <StageGate code={CODE} session={session as unknown as Session} onRaised={() => {}} onEnd={() => {}} /> : shot.startsWith("tv-") ? <Screen code={CODE} session={session as unknown as Session} viewOnly={!q.get("bar") && shot !== "tv-zip"} footer={shot === "tv-zip" && <button className="link">End session</button>} /> : shot.startsWith("host-") || shot.startsWith("start-host") ? <HostPage /> :
  shot === "alone-convert" ? <ConverterPage /> : <Play />);
