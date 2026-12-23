import type { Game } from "..";
import { lazyPart } from "../lazyPart";
import { allPhotos, dataOf } from "./data";
import { onScreen } from "./onScreen";

/**
 * Secret Santa (holiday backlog task 13, pitched as Re-gift): as the clock starts every phone draws another guest's name. Find
 * them the best present in this house, photograph it and write its tag. On the TV the presents are unwrapped one by one: the
 * recipient reads the tag out loud, unwraps it from their phone and guesses who it's from. The host puts the presents in order
 * (5, 4, 3, 2, then 1), and only then are the guesses shown, right or wrong. A right one is a bonus point, and the best Secret
 * Santa wears the hat on the scoreboard for the rest of the night.
 */
export const secretSanta: Game = {
  id: "secretSanta",
  name: "Secret Santa",
  medium: "Present",
  blurb: "Find someone the best present in this house. They guess it was you.",
  heading: () => "Secret Santa",
  firstStep: "santa",
  photoUrls: allPhotos,
  // In the folder of whoever it was for: who gave it is a secret until the end.
  files: (session, uid) => {
    const url = dataOf(session).presents?.[uid]?.photo;
    return url ? [{ name: "secret santa present", url }] : [];
  },
  onScreen,
  Stage: lazyPart(() => import("./Stage").then((m) => m.Stage)),
  Player: lazyPart(() => import("./PlayerView").then((m) => m.PlayerView)),
  // Never used: the presents go up in the order they were shuffled into, from the lobby's one gold button.
  HostPlayer: () => null,
  HostLobby: lazyPart(() => import("./HostControls").then((m) => m.HostLobby)),
};
