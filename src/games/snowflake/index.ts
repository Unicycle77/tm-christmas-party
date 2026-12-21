import type { Game } from "..";
import { lazyPart } from "../lazyPart";
import { closed, cutsOf, holdsScreen, paperFor, snowflakeStatus } from "./data";

/**
 * Snowflake (backlog task 2): every guest cuts a folded paper wedge on their phone, against the host's clock, and can send it
 * early. The app works out the paper left and whether it's still one piece unfolded (see paper.ts). On the TV each wedge
 * unfolds into its six-fold snowflake, one guest at a time, the winner last; then they all hang together, falling slowly.
 * Least paper wins; one that fell apart is a DQ. Drawn from the cuts: no uploads.
 */
export const snowflake: Game = {
  id: "snowflake",
  name: "Snowflake",
  medium: "Paper",
  blurb: "Cut a snowflake. Least paper left wins, if it stays in one piece.",
  heading: () => "Snowflake",
  firstStep: "snowflakes",
  together: true,
  status: snowflakeStatus,
  photoUrls: () => [],
  // The snowflake as the TV hung it, drawn for the zip.
  files: (session, uid) => snowflakeStatus(session, uid) !== "submitted" ? [] : [{
    name: "snowflake",
    render: () => import("./Wedge").then((m) => m.snowflakePng(cutsOf(session, uid), paperFor(session, uid))),
  }],
  canShow: closed,
  holdsScreen,
  onScreen: (session, display) => {
    if (display.step !== "snowflakes") return undefined;
    const n = Object.keys(session.games?.snowflake?.submitted ?? {}).length;
    return (display.out ?? 0) > n ? "every snowflake, falling" : "the snowflakes, unfolding";
  },
  Stage: lazyPart(() => import("./Stage").then((m) => m.Stage)),
  Collecting: lazyPart(() => import("./Stage").then((m) => m.Collecting)),
  Player: lazyPart(() => import("./PlayerView").then((m) => m.PlayerView)),
  HostPlayer: lazyPart(() => import("./HostControls").then((m) => m.HostPlayer)),
  HostLobby: lazyPart(() => import("./HostControls").then((m) => m.HostLobby)),
  Round: lazyPart(() => import("./HostControls").then((m) => m.Round)),
};
