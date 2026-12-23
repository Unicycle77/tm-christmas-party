import type { Kind } from "./games/deckTree/things";

/** Every game a session can play. The players are shared; each game keeps its own submissions. */
export const GAME_IDS = ["photos", "secretTasks", "headshots", "prize", "snowflake", "bells", "gingerbread", "cracker", "twelveDays", "uglyJumper", "rudolph", "advent", "secretSanta", "deckTree"] as const;
export type GameId = (typeof GAME_IDS)[number];
/** What can be on the task list as an app game: a game, or the light (which runs all evening, so it's never started). */
export type TaskGame = GameId | "light";

/**
 * What the main screen is showing. Only host / first-player may write this.
 * "list" = the lobby. "curtain" = the curtain between contestants (with the portrait, if any). The other steps belong to the active game; a step without a uid shows everyone
 * ("grid" = everyone's photo; "envelopes" = Secret Tasks; "snowflakes" = Snowflake's unfold, one at a time, then all hanging, then their scores; "bells" = Ring the bells; "biscuits" = Gingerbread's trays out of the oven;
 * "days" = The twelve days' song and its board; "noses" = Pin the nose on Rudolph).
 * "scoreboard" belongs to no game: the party's scoreboard, which can go up whatever game is on. Nor does "tasktext":
 * a task's text on the paper task card (`task` says which).
 */
export type Step = "list" | "curtain" | "scoreboard" | "haul" | "tasktext" | "rules" | "photo" | "grid" | "envelopes" | "snowflakes" | "bells" | "biscuits"
  /** Christmas cracker: the two guests pulling, on the big screen. */
  | "cracker"
  /** The twelve days: the song and its board. */
  | "days"
  /** Ugly jumper: the runway, a jumper at a time, then everyone in theirs. */
  | "runway"
  /** Pin the nose on Rudolph: everyone's noses on the one poster. */
  | "noses"
  /** Advent calendar: the tree of doors, and each door's photos as they're judged. */
  | "advent"
  /** Secret Santa: the hunt, the presents, the guesses and the results. */
  | "santa"
  /** Deck the tree: the tree, a turn at a time, then the winner. */
  | "tree";

export interface Display {
  uid?: string;
  /** The Headshot task: the scoreboard contestant whose headshot is up (they may not have checked in). */
  contestant?: string;
  /** The prize task: which of that contestant's prize photos is up (0 is the first). */
  index?: number;
  /** The task text step: whose text is up, a task's id or "tiebreaker". */
  task?: string;
  /** The task text step: which part of a multi-part task is up (0 is the first, and what's up when absent). */
  part?: number;
  /** "snowflakes": when the latest step (an unfold, "Hang them all", "Show the scores") started; "biscuits": when the first tray came out; "noses": when the first nose was pinned. Database time. */
  revealAt?: number;
  /** "snowflakes": how many have unfolded, one more than there are snowflakes once they all hang, two more once their scores go up; "biscuits": how many trays after the first are out; "runway": the beat, two for each jumper (walking, then worn), then everyone. */
  out?: number;
  /** "biscuits": the icing is measured on screen, every biscuit together, most iced first; "noses": Rudolph's own nose is lit, with everyone's inches. */
  numbers?: boolean;
  /** "days": one day's photos on their own, big, after the song (1 to 12), so the host can count them with the room. */
  day?: number;
  step: Step;
}

export interface Player {
  name: string;
  joinedAt: number;
  /** The scoreboard contestant they checked in as, if the party had a guest list. */
  contestant?: string;
  /** The host said this guest isn't playing: no "add them?" card, and they stay listed behind Plan the party. */
  notPlaying?: boolean;
}

/** Download URL of a player's one Photos submission. */
export interface PhotosMedia { photo?: string }

/**
 * Photos' game data is the set on now. A party can have several photo tasks on its scoreboard, each with
 * its own photos: `task` is the scoreboard task the set on now belongs to, and `sets` keeps the others
 * (by task id) until their task is started again.
 */
export interface PhotosData extends GameData<PhotosMedia> {
  task?: string;
  sets?: Record<string, GameData<PhotosMedia>>;
}

/**
 * A drawing task: every guest draws on their phone against a clock the host starts, on one or more pages (in tm-party-games,
 * Flipchart was a portrait on 16 pages; Median duck was one A4 page, "p1"). None is on the picker yet; see docs/backlog.md.
 * The strokes are the drawing: the big screen and the party download draw it from them.
 */
export interface DrawingData {
  /** When the host started the clock, and when it runs out (database time, in ms). Moved on by "+5 minutes". */
  startedAt?: number;
  endsAt?: number;
  /** The time is up, or the host ended it: every portrait is final, sent or not. */
  closed?: true;
  /** Each guest's pages, by uid: "p1", "p2"… (page order) to the page's strokes (see src/drawing/strokes.ts). */
  pages?: Record<string, Record<string, string>>;
  /** Guests whose drawing is in (sent, or in at time). */
  submitted?: Record<string, true>;
  /** Players the host has let draw again, while the clock runs. */
  unlocked?: Record<string, boolean>;
  /** Contestants the host has put on the big screen, for the running order's "Next". */
  shown?: Record<string, boolean>;
  /** When the host paused the clock (database time); absent while it runs. */
  heldAt?: number;
}

/** Where one sealed envelope lies on the pile players pick from: % across and down, and a tilt in degrees. */
export interface PileSpot { x: number; y: number; r: number }

/**
 * Secret Tasks' reveal: the players in a random order, one at a time ("What was Sam's secret?"), each
 * with a sealed envelope on the main screen that the host unseals. Only what has been revealed is here.
 */
export interface SecretReveal {
  /** Player uids in the order they come up (some may have left since). */
  order: string[];
  /** Where in `order` to look next: the player on screen is the first one from here who is still in the party. */
  index: number;
  /** The unsealed envelope's task, put here by the host phone when it opens; absent while sealed. */
  task?: string;
  /** Every task unsealed so far, by player, for the finish screen's pile of opened envelopes and cards. */
  shown?: Record<string, string>;
  /** The opening title card ("Can everyone keep a secret?") is up; nobody's envelope yet. */
  title?: true;
  /** How the host scored each unsealed turn, by the task's owner (see `pointsOf`). */
  scores?: Record<string, SecretTurn>;
  startedAt: number;
}

/** One turn of the reveal as the host scored it: whether the owner did their task, and who guessed it. */
export interface SecretTurn { done?: boolean; guessed?: Record<string, true> }

/**
 * Secret Tasks live outside the session, at secretTasks/{code}, so no guest can read another's:
 * `pool` is the host's list of tasks (host and host phone only); `assigned` is the task each player was
 * dealt, by uid (readable by the host, the host phone and that player). A dealt task never changes, except
 * when the host corrects its wording (see `editTask`).
 */
export interface SecretTasks {
  pool?: Record<string, string>;
  assigned?: Record<string, string>;
  /** Players who have opened their envelope at least once (written by the player's phone). */
  seen?: Record<string, true>;
}

/** One ring of a handbell, by the player's phone: which bell (0–15, row by row) and when (server time). */
export interface BellsPress { i: number; at: number }

/**
 * A go at Ring the bells: one player rings 16 handbells to play a carol's first line, in order. Which note is on
 * which bell is secret (see `BellsSecret`): the player only sends rings, and the main screen, which can read the
 * secret, plays each one and checks it. A wrong note starts the line again.
 */
export interface BellsRound {
  player: string;
  /** The carol's id (see games/bells/carols.ts). */
  carol: string;
  /** When the go was set up (tells goes and restarts apart). */
  startedAt: number;
  presses?: Record<string, BellsPress>;
  /** Written by the main screen as it checks each ring: notes right so far, wrong notes, and the first and last ring's time. */
  progress?: number;
  mistakes?: number;
  firstAt?: number;
  doneAt?: number;
  /** The latest ring, for the bell that swings on the stage and the host's copy: right or wrong, and the note it played (for extra screens). */
  last?: { key: string; i: number; ok: boolean; note: string };
}

/**
 * The twelve days: every guest is dealt a day of Christmas ("day7" is seven swans a-swimming) and sends one photo of it,
 * staged with that many things. Keys are "day1" to "day12" (numbered keys would make the database store a list).
 */
export interface TwelveDaysData {
  /** Who has which day, by guest: one each, and a second for some when the host deals out the days nobody got. */
  dealt?: Record<string, Record<string, true>>;
  /** Each guest's photo of each of their days (a download URL), by guest then day. */
  media?: Record<string, Record<string, string>>;
  /**
   * The song on the big screen: `at` is when its first note rings (database time), so every screen is at the same line.
   * Skipping ahead moves `at` back. `stopped`: the host stopped it before the end. Once sung, the guests' photos are final.
   */
  sing?: { at: number; stopped?: true };
}

/**
 * Advent calendar: six doors, "door1" to "door6" (numbered keys would make the database store a list), a prompt behind each.
 * Every three minutes from `startedAt` a new round begins, on every screen by itself: which one it is, and who's at which door,
 * is worked out from the time (see games/advent/data.ts). The host's own prompts are outside the session, at adventDoors/{code}.
 */
export interface AdventData {
  /** When the first doors opened (database time). Moved on when a pause ends. */
  startedAt?: number;
  /** When the host paused it; absent while it runs. */
  heldAt?: number;
  /** The host stopped it early, or has begun the judging: no more photos. */
  finished?: true;
  /** Six, or one for each guest if there are more. */
  rounds?: number;
  /** Which round each guest opens each door in, from 0, by guest then door. A guest who isn't here came too late to play. */
  turns?: Record<string, Record<string, number>>;
  /** Each guest's photo for each door (a download URL), by guest then door. */
  media?: Record<string, Record<string, string>>;
  /** The judging: what each door asked for, put here as it's opened, */
  prompts?: Record<string, string>;
  /** who sent a photo for it, in the shuffled order of their letters (A is the first), */
  lineup?: Record<string, string[]>;
  /** and who won it ("": nobody sent one). */
  won?: Record<string, string>;
  /** The door up now, and how far in: 0 its prompt, then each photo, then all of them. Absent: the tree. */
  view?: { door: number; at: number };
  /** The door judged last, for the tree's "Alex wins door 5". */
  last?: number;
}

/** Secret Santa: a present, kept under whoever it's for. Who gave it is only in the draw (see `SantaData`). */
export interface SantaPresent {
  photo?: string;
  /** What the gift tag says, 80 characters at most. */
  message?: string;
  /** When it was wrapped (database time): from then on it's final, and it's under the tree on the big screen. */
  wrapped?: number;
}

/**
 * Secret Santa: everyone draws a name as the clock starts and finds that guest a present. The draw itself is outside the session,
 * at santaDraws/{code} (each phone can read only its own line), so nothing here says who gave what until the host's reveal puts it in `santas`.
 */
export interface SantaData {
  startedAt?: number;
  /** When the time is up (database time). The host can bring it forward. */
  endsAt?: number;
  /** Everyone whose name was drawn, in the order their presents are opened. */
  order?: string[];
  /** By whoever it's for. */
  presents?: Record<string, SantaPresent>;
  /** Whose present is on the big screen (or was, last). */
  up?: string;
  opened?: Record<string, true>;
  /** Who each guest thinks their Santa is ("": the host skipped it). Not on the big screen until its reveal. */
  guesses?: Record<string, string>;
  /** All the presents are up together, to be judged. */
  judging?: true;
  /** The best presents, by whoever they're for, best first: four at most. */
  ranking?: string[];
  /** Whose guess is up, */
  reveal?: string;
  /** and who gave each present, once the room has been told. */
  santas?: Record<string, string>;
  results?: true;
  /** The scoreboard contestant who gave the best present: they wear the Santa hat for the rest of the night. */
  hat?: string;
}

/** Kept outside the session (at bellsSecrets/{code}) so only the host and the main screen can read it: each bell's note. */
export interface BellsSecret { board: string[] }

/**
 * The light, which runs all evening alongside the games: a computer at /light watches the room and
 * turns the light (and a real Hue lamp) on 2 seconds after anyone does the secret trigger (e.g. stops
 * smiling). Players have to work out why.
 */
export interface LightState {
  /** Whether the light is on: the camera watches and turns it on. Off when absent (the host switches it on later). */
  armed?: boolean;
  /** The secret trigger's id (see light/triggers.ts); "stop-smiling" when absent. */
  trigger?: string;
  /**
   * A mode with a bulb per trigger (see MODES in light/triggers.ts): "smiles" (green when a smile starts,
   * red when it stops) or "all" (every trigger, each in its own colour). Absent: "One secret", just
   * `trigger`, with the red bulb.
   */
  mode?: "smiles" | "all";
  /** When the light last went on; the light page lights up (for a second) when it changes. */
  litAt?: number;
  /** A mode with several bulbs: when each trigger's bulb last went on, by trigger id. */
  lit?: Record<string, number>;
  /** What the light computer's camera sees (people in view; per trigger, how many are "in", e.g. smiling), for the host phone. */
  camera?: { starting?: boolean; off?: boolean; people?: number; each?: Record<string, number>; error?: string };
  /**
   * Who has worked out the secret, by scoreboard contestant: a number that puts them in the order they got
   * it (the smallest got it first). Only the order counts, so taking someone off leaves a gap, not a renumbering.
   */
  got?: Record<string, number>;
  /** Who has used their one guess on a wrong answer, by scoreboard contestant: 0 points, locked in. */
  wrong?: Record<string, true>;
  /**
   * The host started the light on the main screen (from the phone): the main screen's browser runs the
   * camera and the Hue lamp out of sight, instead of a computer at /light. Cleared when it stops.
   */
  onStage?: boolean;
  /** The host phone has the setup checklist open: the main screen sends where it finds heads, and runs the camera even while it's off. */
  setup?: boolean;
  /** What the main screen running the light has (its cameras and Hue lamps), for the host phone's setup checklist. */
  stage?: StageLightInfo;
  /** The host phone asking the main screen to change its camera or Hue lamp (they're kept in that browser); it clears this once done. */
  ask?: StageLightAsk;
}

/** A head the main screen's camera finds, as a share (0 to 1) of the picture, and whether its face is read. */
export interface StageHead { x: number; y: number; w: number; h: number; read: boolean }

export interface StageLightInfo {
  /** The cameras that browser can use, and the one it's using. */
  cameras?: { id: string; label: string }[];
  cameraId?: string;
  /** Whether the detection runs on the processor (picked, or because the graphics card didn't start). */
  cpu?: boolean;
  /** Where the camera finds heads, only while the phone's checklist is open. Never the picture. */
  heads?: StageHead[];
  /** The Hue Bridge it's paired with, its lamps, which of them flash, and how the last ask went. The bridge's key stays in that browser. */
  hue?: { bridge?: string; lamps?: { id: string; name: string; color: boolean }[]; chosen?: Record<string, boolean>; found?: string[]; busy?: string; error?: string };
}

export interface StageLightAsk {
  /** A new number for each ask, so the same ask twice runs twice. */
  id: number;
  kind: "camera" | "processor" | "find" | "connect" | "lamp" | "test";
  /** The camera's id, "cpu" or "gpu", the bridge's address, or a lamp's id. */
  value?: string;
}

/**
 * A guest on a new phone (or browser) asking to take over their player, entries and all. Only the
 * host can allow it, so nobody can take someone else's spot. Allowed requests stay, so the old phone
 * can say where its player went.
 */
/**
 * A phone asking the host remote to hand the remote over, on a party with no host pin. Both phones show `pair`,
 * so the host can tell which phone is asking. `from` is the remote it asked (the phone that had it then).
 */
export interface HandoverRequest {
  pair: string;
  from: string;
  /** asked; declined by the host; handed to this phone; or "elsewhere", handed to another phone that asked. */
  status: "asked" | "declined" | "handed" | "elsewhere";
}

export interface MoveRequest {
  /** The player being moved. */
  from: string;
  status: "asked" | "allowed" | "declined";
}

/**
 * One guest's pull of a Christmas cracker, measured on their own phone. Times are database time (the phone's clock put
 * right by its offset), so two phones are compared on one clock.
 */
export interface CrackerPull {
  /** When their end first moved outwards. */
  at: number;
  /** The furthest it got outwards, as a share of the phone's width (0 to 1), by the end of the pull's window (which the first pull opens). */
  reach: number;
  /** When it got there. */
  peakAt: number;
  /** It moved before Pull!: they lose on the spot. */
  early?: true;
}

/**
 * Christmas cracker: two guests, one cracker, one pull. `a` holds the left end and `b` the right (player uids). What's
 * inside is picked when the host hands it over, so every screen spills the same hat, joke and prize.
 */
export interface CrackerRound {
  a: string;
  b: string;
  startedAt: number;
  /** Indexes into the cracker's contents (see games/cracker/contents.ts). */
  hat: number;
  joke: number;
  prize: number;
  /** The host said "Pull!" (database time), and how many ms after that the TV and phones say it: a surprise, 2 to 5 seconds. */
  armedAt?: number;
  delay?: number;
  /** Each end's pull, by uid, written by that guest's phone. */
  pulls?: Record<string, CrackerPull>;
  /**
   * How it ended, once decided: the winner (none if nobody won) and why. "stronger": the faster, longer pull; "early": the
   * other one pulled before Pull!; "alone": only the winner pulled; "both-early" has no winner. It waits for a pull, so it never ends with nobody pulling.
   */
  result?: { winner?: string; why: "stronger" | "early" | "alone" | "both-early" };
}

/** Deck the tree, at deckDeals/{code}/{turn}, outside the session: one of the three things to pick from, and what it's made of. Only the host, the main screen and (its words) whoever is hanging it can read it. */
export interface DeckThing { kind: Kind; words: string; weight: number }

/**
 * Deck the tree: a whole game, a turn at a time (see games/deckTree/play.ts, which works out every step). The host remote and the
 * main screen write it, whichever gets there first; the guest whose turn it is writes only `pick`, or `hook` and `go`.
 */
export interface DeckRound {
  startedAt: number;
  /** Everyone playing, in playing order (player uids). */
  order: string[];
  /** Who's out, first out first. */
  out?: string[];
  /** Taken out by the host, or left the party: out, and not picking either. */
  gone?: Record<string, true>;
  /** Who has had their one bonus point, for picking what tipped a tree. */
  bonus?: Record<string, true>;
  /** The tree they're on, from 1, and the turn, from 1 and never starting over. */
  tree: number;
  turn: number;
  /** How many times somebody who's out has picked, for taking turns at it. */
  picks: number;
  /** Someone is picking; the hanger has it; it's been let go (`tips`: and the tree's going over, till the host stands it up); or the game's over. */
  phase: "pick" | "hang" | "swing" | "over";
  hanger: string;
  /** Who picks this turn's thing. None: it's dealt. */
  picker?: string;
  /** The three pictures to pick from, and which was picked. */
  offer: Kind[];
  pick?: number;
  kind?: Kind;
  /** The hook it's being tried on, and then let go on. */
  hook?: string;
  go?: true;
  /** "Hurry up": ten seconds from here. */
  hurryAt?: number;
  /** What's on this tree, by hook. */
  hung?: Record<string, Kind>;
  /** How the weights add up, right (+) against left (-), and the lean that gives, in degrees. */
  load: number;
  lean: number;
  /** The swing: when it was let go, the lean before it, and whether (and which way) it goes over. */
  swingAt?: number;
  from?: number;
  side?: 1 | -1;
  tips?: boolean;
  /** Who tipped it, what with, and who picked that. Written as it's let go: no screen says so until the tree has landed. */
  fell?: { by: string; words: string; picker?: string; bonus?: true };
}

/**
 * Christmas cracker's night. Counts and hats are by scoreboard contestant, so they stay with a guest who moves phones.
 * `won` is the task's result (most crackers wins).
 */
export interface CrackerData {
  round?: CrackerRound;
  won?: Record<string, number>;
  pulled?: Record<string, number>;
  /** The paper hat each winner wears on the scoreboard for the rest of the night: a colour, by index (their latest cracker's). */
  hats?: Record<string, number>;
}

/** One of Ugly jumper's jumpers and who knitted it, kept under its wearer. */
export interface JumperLook {
  /** Who knitted it: a scoreboard contestant, or a player's uid for a guest who isn't on the scoreboard. The wearer's key is the same. */
  by: string;
  /** The jumper, a character a stitch (see src/games/uglyJumper/knit.ts), so it stays on whatever happens to the designer. */
  knit: string;
  /** Its place on the runway. */
  order: number;
  /** The host has put it on them: it's on their scoreboard headshot for the rest of the night. */
  on?: true;
  /** How much the wearer hates it, 1 to 5, from their phone. */
  hate?: number;
  /** The host remote has made that the designer's points. */
  counted?: true;
}

/** One game's submissions within a session. */
export interface GameData<M> {
  media?: Record<string, M>;
  /** Players the host has let resubmit. Everyone else is locked once their submission is in. */
  unlocked?: Record<string, boolean>;
  /** Contestants the host has put on the main screen in this game, for the running order's "Next". */
  shown?: Record<string, boolean>;
}

export interface Jukebox {
  /** Song titles, published by the main screen (the files stay on that PC). */
  tracks?: string[];
  /** Song lengths in seconds, same order as `tracks` (0 = unknown). */
  durations?: number[];
  /**
   * When the main screen last read its music folder. `tracks` stays after the PC goes off, so the host can
   * still pick tasks' songs from it; this says how old that list is.
   */
  tracksAt?: number;
  /** Sting titles from the music folder's Transition music subfolder (the jukebox leaves it out), published with `tracks`. */
  transitions?: string[];
  /** Sting lengths in seconds, same order as `transitions` (0 = unknown). */
  transitionDurations?: number[];
  /** Picture file names from the music folder's Transition pictures subfolder, published with `tracks`. */
  transitionPictures?: string[];
  /** Video file names from the music folder's Transition videos subfolder, published with `tracks`. */
  transitionVideos?: string[];
  /** Their lengths in seconds, same order (0 = unknown). */
  transitionVideoDurations?: number[];
  /** The main screen has its music folder open right now, so songs can play. Gone when it disconnects. */
  open?: boolean;
  /**
   * Where the song is, written by the main screen whenever its audio plays, pauses or seeks: `pos` seconds in
   * at `at` (the main screen's clock), moving on while `running`. The host remote counts what's left from it.
   */
  clock?: { pos: number; at: number; running: boolean };
  /** Playback state, written by the host remote (and by the main screen when a song ends). */
  state?: { current?: number; playing?: boolean; volume?: number; repeat?: boolean };
}

/** A share of the headshot in the scoreboard window's shape: its left and top edges, width and height, each from 0 to 1 of the photo's. */
export interface HeadshotCrop { x: number; y: number; w: number; h: number }

/** A contestant on the party's scoreboard. The host adds them before the party, and guests check in by picking theirs. */
export interface ScoreboardContestant {
  name: string;
  /** Their headshot (a download URL or data URL). Absent: the scoreboard's blank frame. */
  photo?: string;
  /** What part of the headshot the scoreboard and the host's lists show; the stored photo is never changed. Cleared with a new photo. */
  crop?: HeadshotCrop;
  /** Where they come in the host's list (the order they were added). */
  order: number;
  /** The guest (player uid) who checked in as them, by tapping their name or typing it in. */
  uid?: string;
}

/** One more part of a task's words after the first: its own type (so its own heading) and the text the host reads out. */
export interface TaskPart {
  type?: string;
  text: string;
  /** The part's time limit in ms, set in its ✎: the ⏱ clock offers it instead of any time its words give. */
  limit?: number;
}

/** A task on the party's scoreboard: a live task the host names, or an app game. Never tied to a game's own data. */
export interface ScoreboardTask {
  order: number;
  /** A live task's name. */
  name?: string;
  /** An app game in the list, which can be started from its row (except the light, which runs all evening). */
  game?: TaskGame;
  /** The host's note about the task. Only ever shown on the host remote. */
  description?: string;
  /** The jukebox song the host picked for the task, by title (not by place, so new songs don't shift it). */
  song?: string;
  /** A short sting from the music folder's Transition music subfolder, by title: it plays on the big screen the moment the host starts the task. */
  transition?: string;
  /** A picture from the music folder's Transition pictures subfolder, by file name (never uploaded): it fills the big screen while the sting plays. Only with a `transition`. */
  transitionImage?: string;
  /** A video from the music folder's Transition videos subfolder, by file name: it plays full screen, with its own sound, on its own (no music or picture with it). */
  transitionVideo?: string;
  /** The arrival task: guests get its words as the last step of check-in. One task per party at most. */
  checkin?: true;
  /** The task's type, heading its text: "Individual", "Team" or the host's own word ("Arrival"). TASK is added when shown. */
  type?: string;
  /** The words the host reads out, a paragraph a line. Shown on the host remote, and on the big screen only when the host puts it up. */
  text?: string;
  /** Parts 2, 3… of the words, each with its own type. `type` and `text` above are part 1. Only live tasks and the tiebreaker have them; only the host remote ever says "part". */
  parts?: TaskPart[];
  /** Part 1's time limit in ms (see `TaskPart.limit`). */
  limit?: number;
  /**
   * Points by contestant id: what counts, worked out from `given`, `results` and `dq` by `workOut`, plus any `bonus`, and
   * saved with them. A contestant with none gets nothing for this task.
   */
  scores?: Record<string, number>;
  /** A live task scored from a count or measurement: the highest or the lowest wins. Absent: scored by hand. */
  scoring?: "highest" | "lowest";
  /** The count or measurement per contestant (a time in ms, a length…). */
  results?: Record<string, number>;
  /** Points the host tapped: every point on a by-hand task, an override on a measured one. */
  given?: Record<string, number>;
  /** Bonus points on top of a contestant's points for this task: 1 or 2 (`true`, from before there could be 2, is 1). A DQ keeps them. */
  bonus?: Record<string, true | number>;
  /** Disqualified contestants: 0 points, whatever they were given or measured (a bonus still counts). */
  dq?: Record<string, true>;
  /** A dB-meter task: a reading over this many dB is a DQ as soon as it's typed (exactly this many is safe). */
  dqOver?: number;
  /** The DQs `dqOver` made, so the points page can say why ("over 60"), and a reading back under it lifts them. */
  overDq?: Record<string, true>;
  /** The host turned off DQs moving everyone else up, for this task. */
  dqStays?: true;
  /** What the task is measured in, like "dice": the 📏 converter offers it for this task. */
  unit?: TaskUnit;
}

/** A unit a task measures in, like "dice" at 16 mm. `kind` is what it measures, and so which useless units it's compared with. */
export interface TaskUnit {
  name: string;
  /** How big one is, in `unit`. */
  amount: number;
  /** One of the converter's common units (mm, cm, m, in, ft, g, kg, oz, lb, sec, min, hr, ml, L, tsp, tbsp, fl oz, cup, pt, qt, gal), or dB. */
  unit: string;
  /** "loudness" is the 🔊 dB meter: always "dB", at 1 dB. */
  kind: "height" | "length" | "weight" | "time" | "volume" | "loudness";
}

/**
 * The ⏱ clock, the party's one utility clock (a countdown, or a stopwatch counting up). Times are in ms, and the
 * moments (`at`) in database time, so every screen counts the same.
 */
export interface ClockState {
  /** "up": a stopwatch. Absent: a countdown. */
  mode?: "up";
  /** A countdown's set time, which Reset goes back to. */
  set?: number;
  /** The face while it isn't running: the time set (before the start), or the time left or so far (held). */
  ms: number;
  /** Running: a countdown's end, or the moment a stopwatch's count started (now minus this is the time so far). */
  at?: number;
  /** It has been started, so ⏸ and Reset apply, even while held. */
  begun?: true;
  /** A stopwatch stopped itself, with every contestant who was going timed. `at` stays, so undoing a time carries on as if it never stopped. */
  stopped?: true;
  /** The clock is on the big screen, covering whatever's there until the host takes it down or puts something else up. */
  shown?: true;
  /** The task the host came from when setting it: where a stopwatch's times go (a lowest-wins live task). */
  task?: string;
  /** A song (a title in the jukebox) that ends on 0:00: it starts when the time left is its length, or with the clock if it's longer. */
  song?: string;
  /** That song has been started on this run (and is held with the clock). */
  songOn?: true;
  /** A stopwatch: the contestants going. Absent: everyone who has no time yet. */
  going?: Record<string, true>;
  /** A stopwatch with no task to hold them: each contestant's time. */
  times?: Record<string, number>;
  /** A task's part the host is timing one player at a time: who's had a turn, and who the host picked to go next (else the first with none). */
  turns?: { task: string; part: number; took?: Record<string, true>; next?: string };
  /** Whose turn the clock is counting, named on the big screen. */
  who?: string;
}

/** A useless conversion on the big screen: the three lines the host reads out. */
export interface ShownConversion {
  lead: string;
  main: string;
  how: string;
}

/**
 * The party's scoreboard: contestants, the task list and its points, kept apart from the games.
 * `shown` is every task's points as they stood when the host last updated the big screen, so the big
 * screen keeps showing those totals until the next update, and the host can see what has changed since.
 */
export interface Scoreboard {
  contestants?: Record<string, ScoreboardContestant>;
  tasks?: Record<string, ScoreboardTask>;
  shown?: Record<string, Record<string, number>>;
  /** The host has declared the winner: the night is decided on the tasks scored so far, unscored ones and all. */
  final?: boolean;
  /**
   * The host locked the party once the night was over (when, ms): scores, entries and guests stay as they are; guests
   * can still add prize photos. `false` once unlocked again from Run of show (so it can say so), absent if never locked.
   */
  locked?: number | false;
  /**
   * The tiebreaker task, played only when the last update leaves a tie at the top, by just the tied
   * contestants. It has one winner and no points, so nobody's total changes.
   */
  /**
   * The big screen's scoreboard shows a 3 by 4 mosaic of the headshot of anyone not checked in yet. On unless the
   * host turns it off in Plan the party (false); the photos themselves are never changed.
   */
  pixelate?: false;
  tiebreaker?: { name?: string; description?: string; song?: string; type?: string; text?: string; limit?: number; parts?: TaskPart[]; winner?: string };
}

/** The Taskmaster rules: a rule a line, the last paragraph and the sign-off. */
export interface PartyRules { text?: string; last?: string; signOff?: string }

export interface Session {
  /**
   * The main screen. A party created on the host remote (days ahead, with no big screen) starts with the
   * remote as its host too; the big screen takes over when it opens the party on the night.
   */
  hostUid: string;
  /** What the host called the party (e.g. "Christmas party"), when it was created on the host remote. */
  name?: string;
  /** The host's phone (claimed via /host). Only it (and the main screen) can drive the display. */
  controllerUid?: string;
  /**
   * Set while the party has a host pin. The pin itself is at `pins/<code>`, readable only by a browser that has
   * entered it (or holds the host slots); a new phone or big screen needs it to take control.
   */
  hostPin?: boolean;
  players?: Record<string, Player>;
  /** The game players see and the main screen shows. Absent = the game selection screen (where every session starts). */
  game?: GameId;
  games?: {
    photos?: PhotosData;
    /** The Headshot task: contestants whose headshot has been on the big screen, for "Next". */
    headshots?: { shown?: Record<string, boolean> };
    /**
     * The prize task, keyed by scoreboard contestant (the winner and their headshot come from the
     * scoreboard): each prize's photos in the guest's order, the first standing for it in the haul.
     */
    prize?: { photos?: Record<string, string[]>; presented?: Record<string, boolean> };
    /**
     * Secret Tasks keeps the tasks outside the session (see `SecretTasks`); here are only the envelopes
     * still to pick (`pile`, by task id, with nothing about what's inside), the players' picks (envelope
     * id → uid; the main screen turns each into a dealt task) and the reveal.
     */
    secretTasks?: { pile?: Record<string, PileSpot>; picks?: Record<string, string>; reveal?: SecretReveal };
    /** Snowflake: one wedge each, "p1", its strokes the cuts (see src/games/snowflake/paper.ts). */
    snowflake?: DrawingData;
    /** Ring the bells: the go on now (the board is secret, at bellsSecrets/{code}) and who has had a go. */
    bells?: { round?: BellsRound; played?: Record<string, boolean> };
    /** Gingerbread: one biscuit each, its icing as page "p1". */
    gingerbread?: DrawingData;
    /** Christmas cracker: the pull on now, and who has won and worn what all night (see `CrackerData`). */
    cracker?: CrackerData;
    twelveDays?: TwelveDaysData;
    advent?: AdventData;
    secretSanta?: SantaData;
    /** Deck the tree: the game on now (what everything is made of is secret, at deckDeals/{code}). */
    deckTree?: { round?: DeckRound };
    /** Ugly jumper: one jumper each, its stitches as page "p1", and who wears whose, by the wearer, once the runway starts. */
    uglyJumper?: DrawingData & { looks?: Record<string, JumperLook> };
    /** Pin the nose on Rudolph: each guest's one tap as page "p1" (a one-point stroke on the poster); `turned` is the harder round, phones upside down in the dark; `herd` is the round's seed for which of the nine reindeer is Rudolph and how they sit (see src/games/rudolph/poster.ts). */
    rudolph?: DrawingData & { turned?: true; herd?: number };
  };
  display?: Display;
  /** Set once the host has started a first game: from then on, "no game" means between games, not the welcome. */
  begun?: boolean;
  /** This party's portrait of the Taskmaster (a download URL), shown framed on the big screen between games. */
  portrait?: string;
  /** The host remote's "Show QR" is open: the big screen puts the join QR above its corner code too. */
  showQr?: boolean;
  /** A live task's words (a task's id, or "tiebreaker", and which part) the host put on every guest's phone, until the host takes them down. Apart from the big screen's `display`. */
  phoneText?: { task: string; part?: number };
  /** A useless conversion the host put on the big screen. It covers whatever was there until the host takes it down or puts something else up. */
  conversion?: ShownConversion;
  /**
   * The task whose transition is on after the host started it: its music plays, its picture or video covers the big screen.
   * `at` is when the main screen started it. Music (with or without a picture) and a video end it themselves; a picture on
   * its own stays until the host puts something else up. The host's strip ends it at once. `draft` is a "Try it" in ✎: what's picked there, not yet saved, plays instead of the task's own.
   */
  sting?: { task: string; at?: number; held?: boolean; draft?: { music?: string; picture?: string; video?: string } };
  /** The ⏱ clock the host set, and maybe has on the big screen. */
  clock?: ClockState;
  /** How the 📏 converter explains a result: metric (the default) or imperial, in feet and inches. */
  units?: "metric" | "imperial";
  /** The party's Taskmaster rules, only where the host changed the standard words (`src/rules.ts`); an empty string is none. */
  rules?: PartyRules;
  jukebox?: Jukebox;
  scoreboard?: Scoreboard;
  /** The computer running the light (claimed via /light). It, the host phone and the main screen can drive the light. */
  lightUid?: string;
  /** Guests asking to move to a new phone, by the new phone's uid (see MoveRequest). */
  moves?: Record<string, MoveRequest>;
  /** Phones asking for the host remote, by the asking phone's uid (see HandoverRequest). */
  handovers?: Record<string, HandoverRequest>;
  light?: LightState;
}
