import { ref, update } from "firebase/database";
import { type CSSProperties, useEffect, useRef } from "react";
import { db } from "../../firebase";
import { WINDOW, centred } from "../../scoreboard/crop";
import { lockedAt } from "../../scoreboard/data";
import type { ScoreboardContestant, Session, WornNeck } from "../../types";
import { photoKey } from "../rudolph/noses";
import { closed } from "./data";

/*
 * Where each jumper's collar goes. The big screen finds everyone's neck in their headshot (rudolph/findNose.ts) once the knitting
 * is over, so they're ready for the runway. It's kept as a place on the photo, so it stays on their neck if the host moves the
 * crop. Where there's no face to find, the jumper hangs at the bottom of the photo, as a neck-up headshot wants it.
 */

/** The neck for this contestant's headshot, if it's been found in the one they have now. */
export function neckOf(session: Session, id: string): WornNeck | undefined {
  const photo = session.scoreboard?.contestants?.[id]?.photo;
  const neck = session.games?.uglyJumper?.necks?.[id];
  return photo && neck?.of === photoKey(photo) ? neck : undefined;
}

/** Everyone's, by contestant. */
export const necksOf = (session: Session): Record<string, WornNeck> =>
  Object.fromEntries(Object.keys(session.games?.uglyJumper?.necks ?? {}).flatMap((id) => { const n = neckOf(session, id); return n ? [[id, n]] : []; }));

/** The frame, and its window's place in it, in the scoreboard's pixels. */
const FRAME = { w: 206, h: 250 }, EDGE = 33, WINDOW_W = 140;
/** The jumper, as shares of its width: its height, and how far down the front of the collar dips. */
const TALL = 0.861, DIP = 0.087;
/** Shoulders are about three faces wide. Never so small that nobody can read it, nor wide enough to reach next door. */
const SHOULDERS = 3, NARROWEST = 120, WIDEST = 180;
/** How far down the hem may hang (the seals are under it), and how far past the frame's sides a sleeve may go. */
const HEM = 354, PAST = 10;

/** Where a jumper goes on the frame for the photo as the host has cropped it. Undefined: where the style sheet puts it. */
export function wornAt(neck: WornNeck | undefined, contestant: ScoreboardContestant | undefined): CSSProperties | undefined {
  if (!neck || neck.x === undefined || neck.y === undefined || !neck.w || !neck.ratio) return undefined;
  const crop = contestant?.crop ?? centred(neck.ratio);
  const width = Math.min(WIDEST, Math.max(NARROWEST, (neck.w / crop.w) * WINDOW_W * SHOULDERS));
  const x = EDGE + ((neck.x - crop.x) / crop.w) * WINDOW_W, y = EDGE + ((neck.y - crop.y) / crop.h) * (WINDOW_W / WINDOW);
  const left = Math.min(FRAME.w + PAST - width, Math.max(-PAST, x - width / 2));
  const top = Math.min(HEM - width * TALL, Math.max(EDGE, y - width * DIP));
  return { width: `${(width / FRAME.w) * 100}%`, left: `${(left / FRAME.w) * 100}%`, top: `${(top / FRAME.h) * 100}%` };
}

/** The big screen: finds the necks, one photo after another, once each. Extra screens never write, and nothing changes on a completed party. */
export function useNeckFinder(code: string, session: Session, enabled: boolean) {
  const tried = useRef(new Set<string>());
  const queue = useRef(Promise.resolve());
  const board = session.scoreboard;
  const people = enabled && lockedAt(board) === undefined && closed(session) ? Object.entries(board?.contestants ?? {}) : [];
  const wanted = people.filter(([id, c]) => c.photo && !neckOf(session, id));
  const key = wanted.map(([id, c]) => `${id} ${photoKey(c.photo!)}`).join("\n");
  useEffect(() => {
    for (const [id, { photo, crop }] of wanted) {
      const of = photoKey(photo!);
      if (tried.current.has(`${id} ${of}`)) continue;
      tried.current.add(`${id} ${of}`);
      queue.current = queue.current
        .then(() => import("../rudolph/findNose"))
        .then((m) => m.findFace(photo!, crop))
        .catch((e) => { console.warn("Couldn't look for a neck:", e); return undefined; })
        .then((face) => update(ref(db(), `sessions/${code}/games/uglyJumper`), { [`necks/${id}`]: { of, ...face?.neck } }))
        .catch((e) => console.warn("Couldn't save the neck:", e));
    }
  }, [code, key]);
}
