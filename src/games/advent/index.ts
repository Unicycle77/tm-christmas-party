import type { Game } from "..";
import { lazyPart } from "../lazyPart";
import { allPhotos, photoOf } from "./data";
import { DOOR_NUMBERS } from "./doors";
import { onScreen } from "./onScreen";

/**
 * Advent calendar (holiday backlog task 8): a Christmas tree of six doors with something to photograph behind each. Every
 * three minutes the main screen's bells ring and every guest is at a different door, so nobody crowds the fridge; by the end
 * everyone has opened all six, in a different order (with more than six guests, some sit each round out). Then the judging,
 * live: a door at a time, its photos lettered, not named, until the host picks the best, which goes in the tree. A point a door.
 */
export const advent: Game = {
  id: "advent",
  name: "Advent calendar",
  medium: "Photo",
  blurb: "Six doors, three minutes each. Photograph what's behind yours.",
  heading: () => "Advent calendar",
  firstStep: "advent",
  photoUrls: allPhotos,
  files: (session, uid) => DOOR_NUMBERS.flatMap((n) => {
    const url = photoOf(session, uid, n);
    return url ? [{ name: `advent door ${n}`, url }] : [];
  }),
  onScreen,
  Stage: lazyPart(() => import("./Stage").then((m) => m.Stage)),
  Player: lazyPart(() => import("./PlayerView").then((m) => m.PlayerView)),
  // Never used: a door's photos are judged together, never one guest on their own.
  HostPlayer: () => null,
  HostLobby: lazyPart(() => import("./HostControls").then((m) => m.HostLobby)),
};
