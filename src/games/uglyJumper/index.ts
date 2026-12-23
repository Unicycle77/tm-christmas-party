import type { Game } from "..";
import { lazyPart } from "../lazyPart";
import { beatOf, closed, holdsScreen, looksOf, nameOf, stitchesOf, uglyJumperStatus } from "./data";

/**
 * Ugly jumper (holiday backlog task 6): every guest knits a jumper on their phone, a stitch at a time in five clashing
 * wools, against the host's clock. On the TV each one comes down a runway, then goes onto the headshot of the next guest on
 * the list, who wears it on the scoreboard for the rest of the night and says on their phone how much they hate it (1 to
 * 5): the designer's points. Drawn from stitches: no uploads.
 */
export const uglyJumper: Game = {
  id: "uglyJumper",
  name: "Ugly jumper",
  medium: "Knitting",
  blurb: "Knit the worst jumper you can. Someone else has to wear it.",
  heading: () => "Ugly jumper",
  firstStep: "runway",
  together: true,
  status: uglyJumperStatus,
  // The headshots the jumpers go on.
  photoUrls: (session) => Object.values(session.scoreboard?.contestants ?? {}).flatMap((c) => c.photo ?? []),
  files: (session, uid) => uglyJumperStatus(session, uid) === "submitted"
    ? [{ name: "ugly jumper", render: () => import("./render").then((m) => m.renderJumper(stitchesOf(session, uid))) }] : [],
  canShow: closed,
  holdsScreen,
  onScreen: (session, display) => {
    if (display.step !== "runway") return undefined;
    const looks = looksOf(session);
    const { at, worn, everyone, scoresAt } = beatOf(display, looks.length);
    const look = looks[at];
    if (scoresAt !== undefined) return "the jumpers' scores";
    if (!look || everyone) return "everyone in their jumpers";
    return worn ? `${nameOf(session, look.wearer)} in ${nameOf(session, look.by)}'s jumper` : `${nameOf(session, look.by)}'s jumper on the runway`;
  },
  Stage: lazyPart(() => import("./Stage").then((m) => m.Stage)),
  Collecting: lazyPart(() => import("./Stage").then((m) => m.Collecting)),
  Player: lazyPart(() => import("./PlayerView").then((m) => m.PlayerView)),
  HostPlayer: lazyPart(() => import("./HostControls").then((m) => m.HostPlayer)),
  HostLobby: lazyPart(() => import("./HostControls").then((m) => m.HostLobby)),
  Round: lazyPart(() => import("./HostControls").then((m) => m.Round)),
};
