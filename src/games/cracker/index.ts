import type { Game } from "..";
import { lazyPart } from "../lazyPart";

/**
 * Christmas cracker: two guests, one cracker. The host picks two and says Pull!; a surprise moment later the TV and both
 * phones say it, and each drags their end away. The faster, longer pull gets the bigger half (pulling before Pull! loses
 * it), and the winner's half spills a paper hat (worn on the scoreboard all night), a joke and a tiny prize. Most crackers
 * wins. The host runs it; nobody submits anything. Each screen's part loads only on the screen that shows it (see lazyPart).
 */
export const cracker: Game = {
  id: "cracker",
  name: "Christmas cracker",
  blurb: "Two guests, one cracker. Pull.",
  heading: () => "Christmas cracker",
  firstStep: "cracker",
  photoUrls: () => [],
  files: () => [],
  onScreen: (session, display) => {
    const round = session.games?.cracker?.round;
    if (display.step !== "cracker" || !round) return undefined;
    const name = (uid: string) => session.players?.[uid]?.name ?? "someone";
    return `the cracker, ${name(round.a)} and ${name(round.b)}`;
  },
  Stage: lazyPart(() => import("./Stage").then((m) => m.Stage)),
  Player: lazyPart(() => import("./PlayerView").then((m) => m.PlayerView)),
  // Never used: this game never shows one player on their own.
  HostPlayer: () => null,
  HostLobby: lazyPart(() => import("./HostControls").then((m) => m.HostLobby)),
};
