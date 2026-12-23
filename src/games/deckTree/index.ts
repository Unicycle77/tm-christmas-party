import type { Game } from "..";
import { lazyPart } from "../lazyPart";

/**
 * Deck the tree (holiday backlog task 12): each guest in turn hangs something on a tree that leans with every one. The player before them (or
 * whoever's out) picks it from three pictures; only the one hanging it is told what it's made of. Tip the tree and you're out, but you pick for
 * those still in. Last one standing wins. The turns pass from phone to phone; the host remote and the main screen keep them going.
 */
export const deckTree: Game = {
  id: "deckTree",
  name: "Deck the tree",
  blurb: "Hang something on the tree. Don't be the one who tips it over.",
  heading: () => "Deck the tree",
  firstStep: "tree",
  photoUrls: () => [],
  files: () => [],
  onScreen: (session, display) => {
    const round = session.games?.deckTree?.round;
    if (display.step !== "tree" || !round) return undefined;
    return round.phase === "over" ? "the winner" : `the tree, ${session.players?.[round.hanger]?.name ?? "someone"}'s turn`;
  },
  Stage: lazyPart(() => import("./Stage").then((m) => m.Stage)),
  Player: lazyPart(() => import("./PlayerView").then((m) => m.PlayerView)),
  // Never used: this game never shows one player on their own.
  HostPlayer: () => null,
  HostLobby: lazyPart(() => import("./HostControls").then((m) => m.HostLobby)),
};
