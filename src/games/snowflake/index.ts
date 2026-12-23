import type { Game } from "..";
import { lazyPart } from "../lazyPart";
import { closed, cutsOf, holdsScreen, paperFor, snowflakeStatus } from "./data";
import { snowflakeStandings, stageOf } from "./standings";

/**
 * Snowflake (backlog task 2): every guest cuts a folded paper wedge on their phone, against the host's clock, and can send it
 * early. The app works out whether it's still one piece unfolded (see paper.ts). On the TV each wedge unfolds into its
 * six-fold snowflake, one at a time and by letter; then they all hang from threads while the host gives each 1 to 5, and the
 * scores go up with the names, the coolest last. One that fell apart is a DQ. Drawn from the cuts: no uploads.
 */
export const snowflake: Game = {
  id: "snowflake",
  name: "Snowflake",
  medium: "Paper",
  blurb: "Cut a snowflake. The coolest wins, if it stays in one piece.",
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
    const { hanging, revealAt } = stageOf({ ...session, display }, snowflakeStandings(session).length);
    return revealAt !== undefined ? "the snowflakes' scores" : hanging ? "every snowflake, hanging" : "the snowflakes, unfolding";
  },
  Stage: lazyPart(() => import("./Stage").then((m) => m.Stage)),
  Collecting: lazyPart(() => import("./Stage").then((m) => m.Collecting)),
  Player: lazyPart(() => import("./PlayerView").then((m) => m.PlayerView)),
  HostPlayer: lazyPart(() => import("./HostControls").then((m) => m.HostPlayer)),
  HostLobby: lazyPart(() => import("./HostControls").then((m) => m.HostLobby)),
  Round: lazyPart(() => import("./HostControls").then((m) => m.Round)),
};
