import type { Game } from "..";
import { lazyPart } from "../lazyPart";
import { closed, gingerbreadStatus, holdsScreen, icingOf } from "./data";

/**
 * Gingerbread (holiday backlog task 5): every guest ices a gingerbread person on a plate on their phone, with one fat
 * piping bag of white icing, against the host's 90-second clock, and can send it early. The app measures how much of the
 * biscuit is iced, and any icing on the plate is a DQ. On the TV the biscuits come out of the oven a tray at a time, then
 * line up most iced first with their numbers. Most icing wins (5, 4, 3, 2, 1). Drawn from strokes: no uploads.
 */
export const gingerbread: Game = {
  id: "gingerbread",
  name: "Gingerbread",
  medium: "Biscuit",
  blurb: "Ice a gingerbread person. Most icing wins. Don't touch the plate.",
  heading: () => "Gingerbread",
  firstStep: "biscuits",
  together: true,
  status: gingerbreadStatus,
  photoUrls: () => [],
  files: (session, uid) => gingerbreadStatus(session, uid) === "submitted"
    ? [{ name: "gingerbread", render: () => import("./render").then((m) => m.renderBiscuit(icingOf(session, uid))) }] : [],
  canShow: closed,
  holdsScreen,
  onScreen: (_, display) => display.step !== "biscuits" ? undefined : display.numbers ? "every biscuit, with its icing measured" : "the biscuits out of the oven",
  Stage: lazyPart(() => import("./Stage").then((m) => m.Stage)),
  Collecting: lazyPart(() => import("./Stage").then((m) => m.Collecting)),
  Player: lazyPart(() => import("./PlayerView").then((m) => m.PlayerView)),
  HostPlayer: lazyPart(() => import("./HostControls").then((m) => m.HostPlayer)),
  HostLobby: lazyPart(() => import("./HostControls").then((m) => m.HostLobby)),
  Round: lazyPart(() => import("./HostControls").then((m) => m.Round)),
};
