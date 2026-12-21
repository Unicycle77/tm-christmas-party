import type { Game } from "..";
import { lazyPart } from "../lazyPart";
import { DAYS } from "./days";
import { allPhotos, photoOf, sung, twelveDaysStatus } from "./data";
import { onScreen } from "./onScreen";

/**
 * The twelve days (holiday backlog task 1): every guest is dealt a day of Christmas, like a Secret Tasks envelope, and sends
 * one photo of it staged with exactly that many things ("7 swans a-swimming": seven upturned mugs on a bath mat). With fewer
 * than twelve guests the host deals the rest out as second days, or leaves them blank. The reveal is the carol, rung on the
 * handbells by the main screen: each day's photo comes up as its line comes round, so day 1 comes back eleven more times.
 * Then all twelve on one board, and the host puts each day up to count it. Scored by the host, a point off for a wrong count.
 */
export const twelveDays: Game = {
  id: "twelveDays",
  name: "The twelve days",
  medium: "Photo",
  blurb: "You've been dealt a day. Photograph it, with exactly that many things.",
  heading: () => "The twelve days",
  firstStep: "days",
  together: true,
  status: twelveDaysStatus,
  photoUrls: allPhotos,
  files: (session, uid) => DAYS.flatMap((d) => {
    const url = photoOf(session, uid, d.n);
    return url ? [{ name: `day ${d.n} - ${d.gift}`, url }] : [];
  }),
  canShow: sung,
  onScreen,
  Stage: lazyPart(() => import("./Stage").then((m) => m.Stage)),
  Collecting: lazyPart(() => import("./Stage").then((m) => m.Collecting)),
  Player: lazyPart(() => import("./PlayerView").then((m) => m.PlayerView)),
  HostPlayer: lazyPart(() => import("./HostControls").then((m) => m.HostPlayer)),
  HostLobby: lazyPart(() => import("./HostControls").then((m) => m.HostLobby)),
  Round: lazyPart(() => import("./HostControls").then((m) => m.Round)),
};
