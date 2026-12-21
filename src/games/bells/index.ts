import type { Game } from "..";
import { lazyPart } from "../lazyPart";
import { onScreen } from "./onScreen";

/**
 * One guest, 16 handbells on their phone, each ringing a note on the stage: they ring them in the right order to
 * play the first line of the carol the host picked. A wrong note starts the line again; the clock runs from the
 * first ring to the last note, and the fastest wins. The host runs it; nobody submits anything. The bells are
 * made by the main screen (see ring.ts), so there are no sound files to find.
 * Each screen's part loads only on the screen that shows it (see lazyPart).
 */
export const bells: Game = {
  id: "bells",
  name: "Ring the bells",
  blurb: "Sixteen handbells. Ring the carol.",
  heading: () => "Ring the bells",
  firstStep: "bells",
  photoUrls: () => [],
  files: () => [],
  Stage: lazyPart(() => import("./Stage").then((m) => m.Stage)),
  Player: lazyPart(() => import("./PlayerView").then((m) => m.PlayerView)),
  // Never used: this game never shows one player on their own.
  HostPlayer: () => null,
  HostLobby: lazyPart(() => import("./HostControls").then((m) => m.HostLobby)),
  onScreen,
};
