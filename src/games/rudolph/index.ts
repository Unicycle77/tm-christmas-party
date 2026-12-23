import type { Game } from "..";
import { lazyPart } from "../lazyPart";
import { closed, holdsScreen, rudolphStatus, seedOf, tapOf } from "./data";

/**
 * Pin the nose on Rudolph (backlog task 9): on the host's word every phone shows nine reindeer for three seconds, Rudolph
 * the one with no nose (somewhere new each round), then goes black, and the guest taps once where his nose goes. Harder:
 * phones upside down in the dark. On the TV every nose is pinned on the one poster, furthest off first, then his own lights up, and the winner gets it on their headshot. Closest wins, in inches. No uploads.
 */
export const rudolph: Game = {
  id: "rudolph",
  name: "Pin the nose on Rudolph",
  medium: "Party game",
  blurb: "Find the reindeer with no nose. In the dark, tap where it goes.",
  heading: () => "Pin the nose on Rudolph",
  firstStep: "noses",
  together: true,
  status: rudolphStatus,
  photoUrls: () => [],
  files: (session, uid) => {
    const spot = closed(session) ? tapOf(session, uid) : undefined;
    return spot ? [{ name: "rudolph", render: () => import("./poster").then((m) => m.posterPng(spot, seedOf(session))) }] : [];
  },
  canShow: closed,
  holdsScreen,
  onScreen: (_, display) => display.step !== "noses" ? undefined : display.out ? "the winner, with Rudolph's nose on" : display.numbers ? "Rudolph, his nose lit" : "everyone's noses on the reindeer",
  Stage: lazyPart(() => import("./Stage").then((m) => m.Stage)),
  Collecting: lazyPart(() => import("./Stage").then((m) => m.Collecting)),
  Player: lazyPart(() => import("./PlayerView").then((m) => m.PlayerView)),
  HostPlayer: lazyPart(() => import("./HostControls").then((m) => m.HostPlayer)),
  HostLobby: lazyPart(() => import("./HostControls").then((m) => m.HostLobby)),
  Round: lazyPart(() => import("./HostControls").then((m) => m.Round)),
};
