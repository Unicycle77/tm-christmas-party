import { ref, update } from "firebase/database";
import { useEffect, useRef } from "react";
import { db } from "../../firebase";
import { lockedAt } from "../../scoreboard/data";
import { WINDOW, centred } from "../../scoreboard/crop";
import type { ScoreboardContestant, Session, WornNose } from "../../types";
import { closed } from "./data";
import { rudolphStandings } from "./standings";

/*
 * The winner's red nose. The big screen finds their nose in their headshot (findNose.ts) as soon as the round is over, so it's
 * ready before the host gets to "Give Priya the red nose"; that tap puts it on, for the TV and then the scoreboard, for the rest of
 * the night. Where it can't find one, the host taps the headshot on the remote.
 */

const path = (code: string) => `sessions/${code}/games/rudolph`;

/** Which photo a nose was found in: the end of its address, so a new headshot is looked at again. */
export const photoKey = (photo: string) => photo.slice(-60);

/** With no headshot on file the frame has a picture of a camera, and the nose goes on its lens. */
const ON_BLANK: WornNose = { of: "", x: 0.527, y: 0.527, r: 0.1, ratio: 243 / 300 };

/** The nose for this contestant's headshot, if it's been found (or put there by the host) in the one they have now. */
export function noseOf(session: Session, id: string): WornNose | undefined {
  const photo = session.scoreboard?.contestants?.[id]?.photo;
  if (!photo) return ON_BLANK;
  const nose = session.games?.rudolph?.noses?.[id];
  return nose?.of === photoKey(photo) ? nose : undefined;
}

/** Whether there's somewhere to put it. */
export const placed = (nose: WornNose | undefined) => nose?.x !== undefined;

/** Where the nose is in the scoreboard's window (140 by 184) with the photo cropped as the host has it; undefined if there's none. */
export function noseInWindow(nose: WornNose | undefined, contestant: ScoreboardContestant | undefined) {
  if (!nose || nose.x === undefined || nose.y === undefined || !nose.r || !nose.ratio) return undefined;
  const crop = (contestant?.photo && contestant.crop) || centred(nose.ratio);
  return { x: ((nose.x - crop.x) / crop.w) * 140, y: ((nose.y - crop.y) / crop.h) * (140 / WINDOW), r: (nose.r / crop.w) * 140 };
}

/** The closest (all of them, if it's a tie), as contestants; empty until the round is over. Anyone not on the scoreboard has no portrait. */
export const winnersOf = (session: Session) =>
  closed(session) ? rudolphStandings(session).noses.flatMap((r) => (r.won && r.contestant ? [r.contestant] : [])) : [];

/** Who wears a red nose tonight, by contestant. */
export function nosesWorn(session: Session): Record<string, WornNose> {
  const worn = Object.keys(session.games?.rudolph?.worn ?? {});
  return Object.fromEntries(worn.flatMap((id) => { const nose = noseOf(session, id); return nose && placed(nose) ? [[id, nose]] : []; }));
}

/** Host: puts the nose on these contestants (and off anyone else, if the host has changed who won). */
export const wearNoses = (code: string, session: Session, ids: string[]) =>
  update(ref(db(), path(code)), Object.fromEntries([
    ...Object.keys(session.games?.rudolph?.worn ?? {}).map((id) => [`worn/${id}`, null]),
    ...ids.map((id) => [`worn/${id}`, true]),
  ]));

/** Where a contestant's nose is, as found or as the host tapped it. */
export const saveNose = (code: string, id: string, nose: WornNose) => update(ref(db(), path(code)), { [`noses/${id}`]: nose });

/** The big screen: finds the winners' noses, once a photo. Extra screens never write, and nothing changes on a completed party. */
export function useNoseFinder(code: string, session: Session, enabled: boolean) {
  const tried = useRef(new Set<string>());
  const board = session.scoreboard;
  const wanted = enabled && lockedAt(board) === undefined ? winnersOf(session).filter((id) => !noseOf(session, id)) : [];
  const key = wanted.map((id) => `${id} ${photoKey(board!.contestants![id]!.photo!)}`).join("\n");
  useEffect(() => {
    for (const id of wanted) {
      const { photo, crop } = board!.contestants![id]!;
      const of = photoKey(photo!);
      if (tried.current.has(`${id} ${of}`)) continue;
      tried.current.add(`${id} ${of}`);
      void import("./findNose")
        .then((m) => m.findNose(photo!, crop))
        // The photo or the face finder wouldn't load: the same to the host as no face, so they can tap it on.
        .catch((e) => { console.warn("Couldn't look for a nose:", e); return undefined; })
        .then((nose) => saveNose(code, id, { of, ...nose }))
        .catch((e) => console.warn("Couldn't save the nose:", e));
    }
  }, [code, key]);
}

/** A contestant's name. */
export const nameIn = (session: Session, id: string) => session.scoreboard?.contestants?.[id]?.name ?? "";
