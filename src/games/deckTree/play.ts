import type { DeckRound, DeckThing } from "../../types";
import { HOOKS, hang, hookOf } from "./physics";
import { ADVANCE_MS } from "./motion";
import { KINDS, THINGS } from "./things";

/**
 * Whose turn it is and what happens next, with nothing about databases or screens, so it can be played through on its own.
 * Every step takes the round and gives back the next one (or undefined: nothing to do yet).
 */

/** Everything there is to hang, three to a turn, dealt before the game (outside the session: see data.ts). */
export type Deal = Record<string, DeckThing[]>;
export const turnKey = (turn: number) => `t${turn}`;

/** How long "Hurry up" gives. */
export const HURRY_MS = 10_000;

const shuffle = <T,>(xs: readonly T[]) => xs.map((x) => [Math.random(), x] as const).sort(([a], [b]) => a - b).map(([, x]) => x);
export const shuffled = shuffle;

/** Three different pictures a turn, each of any of its materials, so the same picture is brass one turn and chocolate the next. */
export function dealFor(players: number): Deal {
  // Every hook on every tree, and a turn to spare for each player who might be taken out.
  const turns = Math.max(1, players - 1) * HOOKS.length + players;
  return Object.fromEntries(Array.from({ length: turns }, (_, i) => [turnKey(i + 1), shuffle(KINDS).slice(0, 3).map((kind) => {
    const m = THINGS[kind][Math.floor(Math.random() * THINGS[kind].length)]!;
    return { kind, words: m.words, weight: m.weight };
  })]));
}

/* ---- who's who ---- */

/** Still hanging, in playing order. */
export const stillIn = (r: DeckRound) => r.order.filter((uid) => !r.out?.includes(uid));
/** Out, and picking for the others (not the ones who left). */
export const pickersOf = (r: DeckRound) => (r.out ?? []).filter((uid) => !r.gone?.[uid]);
/** The next one in after `uid`, in playing order. */
export function after(r: DeckRound, uid: string | undefined): string | undefined {
  const all = r.order, at = uid ? all.indexOf(uid) : -1, on = stillIn(r);
  return Array.from({ length: all.length }, (_, i) => all[(at + 1 + i + all.length) % all.length]!).find((id) => on.includes(id));
}
/** How many trees it takes: one a player, less the winner. */
export const treesOf = (r: DeckRound) => Math.max(r.tree, r.tree + stillIn(r).length - (r.tips ? 1 : 2));
/** 1 for the last one standing (or everyone still in, if the host ended it early), then by how long each lasted. */
export const placeOf = (r: DeckRound, uid: string) => {
  const i = r.out?.indexOf(uid) ?? -1;
  return i < 0 ? 1 : r.order.length - i;
};

/* ---- the turns ---- */

/** The next player's turn, on this tree. Whoever's out picks for them, in rotation; until then, the player before them does. */
function newTurn(r: DeckRound, deal: Deal, last: string | undefined): DeckRound {
  const hanger = after(r, last)!;
  const { pick: _p, hook: _h, go: _g, hurryAt: _u, kind: _k, picker: _r, swingAt: _s, from: _f, tips: _t, side: _d, fell: _l, ...kept } = r;
  const turn = r.turn + 1, pool = pickersOf(r);
  const before = last && last !== hanger && stillIn(r).includes(last) ? last : undefined;
  const picker = pool.length ? pool[r.picks % pool.length] : before;
  const next: DeckRound = { ...kept, turn, hanger, offer: deal[turnKey(turn)]!.map((t) => t.kind), phase: "pick", picks: r.picks + (pool.length ? 1 : 0) };
  // The very first thing is dealt: nobody has gone before.
  return picker ? { ...next, picker } : { ...next, phase: "hang", pick: 0, kind: next.offer[0]! };
}

export const newRound = (order: string[], deal: Deal, now: number): DeckRound =>
  newTurn({ startedAt: now, order, tree: 1, turn: 0, picks: 0, phase: "pick", hanger: order[0]!, offer: [], load: 0, lean: 0 }, deal, undefined);

const over = (r: DeckRound): DeckRound => ({ ...r, phase: "over" });

/** Takes somebody out: they've left, or their phone has. No tree falls. Already out, they stop picking. */
export function takeOut(r: DeckRound, deal: Deal, uid: string): DeckRound | undefined {
  if (r.phase === "over" || !r.order.includes(uid) || r.gone?.[uid]) return undefined;
  const next: DeckRound = { ...r, gone: { ...r.gone, [uid]: true }, out: r.out?.includes(uid) ? r.out : [...(r.out ?? []), uid] };
  // A swing plays out first: what follows it is worked out as it ends.
  if (r.phase === "swing") return next;
  if (stillIn(next).length < 2) return over(next);
  if (r.hanger === uid) return newTurn(next, deal, uid);
  return r.phase === "pick" && r.picker === uid ? { ...next, phase: "hang", pick: 0, kind: r.offer[0]!, picker: undefined } : next;
}

/** The host stands the tree up again, one player fewer; or, with one left, that's the game. */
export function standUp(r: DeckRound, deal: Deal): DeckRound | undefined {
  if (r.phase !== "swing" || !r.tips) return undefined;
  if (stillIn(r).length < 2) return over(r);
  return newTurn({ ...r, tree: r.tree + 1, hung: undefined, load: 0, lean: 0 }, deal, r.hanger);
}

/** The host calls it early: everyone still in shares first place. */
export const endHere = (r: DeckRound): DeckRound | undefined => r.phase === "over" ? undefined : over(r);

/** What's due now, if anything. `here`: whether somebody is still in the party. */
export function step(r: DeckRound, deal: Deal, here: (uid: string) => boolean, now: number): DeckRound | undefined {
  if (r.phase === "over") return undefined;
  const left = r.order.find((uid) => !here(uid) && !r.gone?.[uid]);
  if (left) return takeOut(r, deal, left);
  const late = r.hurryAt !== undefined && now >= r.hurryAt + HURRY_MS;
  if (r.phase === "pick") {
    const pick = r.pick ?? (late ? r.turn % 3 : undefined);
    return pick === undefined ? undefined : { ...r, phase: "hang", pick, kind: r.offer[pick]!, hurryAt: undefined };
  }
  if (r.phase === "hang") {
    if (!r.go && !late) return undefined;
    const free = HOOKS.filter((h) => !r.hung?.[h.id]);
    const hook = free.find((h) => h.id === r.hook) ?? (late ? free[(r.turn * 7) % free.length] : undefined);
    const thing = deal[turnKey(r.turn)]?.[r.pick ?? 0];
    if (!hook || !thing) return undefined;
    const swing = hang(r.load, r.lean, Object.keys(r.hung ?? {}).length, thing.weight, hook, r.tree, treesOf(r));
    const next: DeckRound = { ...r, phase: "swing", hook: hook.id, hurryAt: undefined, swingAt: now, from: r.lean, load: swing.load, lean: swing.lean, side: swing.side, tips: swing.tips };
    if (!swing.tips) return next;
    // One bonus point each, at most, for the whole game (see docs/redesign-decisions.md for the sums).
    const bonus = !!r.picker && !r.bonus?.[r.picker];
    return {
      ...next, out: [...(r.out ?? []), r.hanger],
      fell: { by: r.hanger, words: thing.words, picker: r.picker, bonus: bonus || undefined },
      bonus: bonus ? { ...r.bonus, [r.picker!]: true } : r.bonus,
    };
  }
  if (r.tips || now < r.swingAt! + ADVANCE_MS) return undefined;
  const hung = { ...r.hung, [r.hook!]: r.kind! };
  const done: DeckRound = { ...r, hung };
  return stillIn(done).length < 2 ? over(done) : newTurn(done, deal, r.hanger);
}

export { hookOf };
