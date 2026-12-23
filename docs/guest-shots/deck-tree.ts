// Deck the tree in the ABCD party, as task 7: Mei's go with a brass bell, then Tom's with an iron candy cane that Mei picked, which tips it.
import type { DeckRound, DeckThing } from "../../src/types";
import { DECK_WORDS } from "../../src/games/deckTree/words";
import { CRASH } from "../../src/games/deckTree/motion";

const ORDER = ["alex", "greg", "sam", "priya", "mei", "tom"];
const thing = (kind: DeckThing["kind"], words: string, weight: number): DeckThing => ({ kind, words, weight });
/** What's on offer on the turns the shots stop at. */
export const DECK_DEAL: Record<string, DeckThing[]> = {
  t5: [thing("bell", "A brass bell", 9), thing("star", "A paper star", 1), thing("snowman", "A cotton wool snowman", 1)],
  t6: [thing("robin", "A pottery robin", 4), thing("cane", "A candy cane, solid iron", 9), thing("ball", "A glass bauble", 2)],
  t7: [thing("star", "A marble star", 9), thing("stocking", "An empty stocking", 1), thing("soldier", "A lead soldier", 8)],
};
const FOUR = { t2l1: "soldier", t1r0: "star", t2r0: "lantern", t3r0: "satsuma" } as const;

/**
 * - `*-before`: the task is on, no tree yet. `*-hang`: Mei has a brass bell, on a hook (`dt-given`: not on one yet; `*-hurry`: with the host's ten seconds).
 * - `*-swing`: she's let go. `*-held`: it held. `*-pick`: and now she picks for Tom.
 * - `*-going`: Tom's candy cane is taking the tree over. `*-fell`: it's down, and everyone knows why. `*-left`: the same, to the left.
 * - `*-out`: the second tree, and Tom picks for Alex. `*-won`, `host-dt-locked`: it's over, and Alex won.
 */
export function deckTreeShot(name: string, tasks: Record<string, unknown>, session: Record<string, unknown>) {
  const now = Date.now(), moment = name.replace(/^.*dt-/, "");
  const task: Record<string, unknown> = { order: 7, game: "deckTree", text: DECK_WORDS };
  tasks.t7 = task;
  session.begun = true;
  session.game = "deckTree";
  session.display = { step: "tree" };
  if (moment === "before") return;
  const r: DeckRound = { startedAt: now - 120_000, order: ORDER, tree: 1, turn: 5, picks: 0, phase: "hang", hanger: "mei", picker: "priya", offer: ["bell", "star", "snowman"], pick: 0, kind: "bell", hung: { ...FOUR }, load: -4, lean: -6 };
  (session.games as Record<string, unknown>).deckTree = { round: r };
  if (moment === "given") return;
  r.hook = "t3r1";
  if (moment === "hang") return;
  if (moment === "hurry") { r.hurryAt = now - 3000; return; }
  if (moment === "swing" || moment === "held") { Object.assign(r, { phase: "swing", from: -6, lean: 8, swingAt: now - (moment === "held" ? 6000 : 1300), side: 1, tips: false }); return; }
  const tom: Partial<DeckRound> = { turn: 6, hanger: "tom", picker: "mei", offer: ["robin", "cane", "ball"], hung: { ...FOUR, t3r1: "bell" }, lean: 8 };
  if (moment === "pick") { Object.assign(r, tom, { phase: "pick" }); delete r.pick; delete r.kind; delete r.hook; return; }
  if (moment === "going" || moment === "fell" || moment === "left") {
    const left = moment === "left";
    Object.assign(r, tom, { phase: "swing", pick: 1, kind: "cane", hook: left ? "t2l0" : "t2r1", from: left ? -8 : 8, lean: left ? -17 : 17, side: left ? -1 : 1, tips: true,
      swingAt: now - (moment === "going" ? CRASH - 0.35 : CRASH + 5.5) * 1000, out: ["tom"], bonus: { mei: true }, fell: { by: "tom", words: "A candy cane, solid iron", picker: "mei", bonus: true } });
    return;
  }
  if (moment === "out") {
    Object.assign(r, { tree: 2, turn: 7, picks: 1, hanger: "alex", picker: "tom", offer: ["star", "stocking", "soldier"], phase: "pick", hung: undefined, lean: 0, load: 0, out: ["tom"], bonus: { mei: true } });
    delete r.pick; delete r.kind; delete r.hook;
    return;
  }
  Object.assign(r, { tree: 5, turn: 31, phase: "over", hanger: "greg", hung: undefined, out: ["tom", "sam", "mei", "priya", "greg"], bonus: { mei: true, tom: true, sam: true } });
  task.given = { alex: 5, greg: 4, priya: 3, mei: 2, sam: 1, tom: 1 };
  task.bonus = { mei: 1, tom: 1, sam: 1 };
  task.scores = { alex: 5, greg: 4, priya: 3, mei: 3, sam: 2, tom: 2 };
  if (moment === "locked") (session.scoreboard as Record<string, unknown>).locked = new Date(2026, 11, 19, 23, 40).getTime();
}
