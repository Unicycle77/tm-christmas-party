import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { GuestCard, Status, useGuest } from "../../guest";
import { useServerNow, useServerOffset } from "../../serverTime";
import type { CrackerPull, CrackerRound, Session } from "../../types";
import { CrackerBody, CrackerEnd, PaperHat } from "./Art";
import { nameOf, roundOf, sendPull } from "./data";
import { EARLY_REACH, pullAtOf, shutAtOf } from "./pull";
import { phaseOf } from "./Stage";

/**
 * A guest's phone. The two pulling each get their end of the cracker on the card, the left end for the left of the TV:
 * they hold it, and when the TV (and this phone) says Pull!, drag it away, outwards, as fast and as far as they can. Moving
 * it before Pull! loses on the spot. Everyone else watches: no card, just a line saying who's pulling.
 */
export function PlayerView({ code, uid, session }: { code: string; uid: string; session: Session }) {
  const round = roundOf(session);
  const { task } = useGuest();
  if (!round) return <Status>Waiting for the host to hand out the next cracker.</Status>;
  const side = round.a === uid ? "left" : round.b === uid ? "right" : undefined;
  if (!side) return <Status>{nameOf(session, round.a)} and {nameOf(session, round.b)} are pulling a cracker. Watch the big screen.</Status>;
  return <MyEnd key={`${round.startedAt}:${round.armedAt ?? ""}`} code={code} uid={uid} session={session} round={round} side={side} label={task?.label ?? "Christmas cracker"} />;
}

function MyEnd({ code, uid, session, round, side, label }: {
  code: string; uid: string; session: Session; round: CrackerRound; side: "left" | "right"; label: string;
}) {
  const offset = useServerOffset();
  const now = useServerNow(!round.result);
  const phase = phaseOf(round, now);
  const pullAt = pullAtOf(round);
  const other = nameOf(session, side === "left" ? round.b : round.a);
  const mine = round.pulls?.[uid];
  const theirs = round.pulls?.[side === "left" ? round.b : round.a];
  const [error, setError] = useState<string>();
  // How far the end is out, a share of the screen's width, while the finger's on it (then where it was let go).
  const [out, setOut] = useState(0);
  const drag = useRef<{ x: number; at?: number; reach: number; peakAt: number; sent: boolean }>();
  const serverNow = () => Date.now() + offset;

  // The first of the two to move opens the window; until then Pull! just stays up.
  const shutAt = () => pullAt === undefined ? undefined : shutAtOf(pullAt, drag.current?.at, theirs?.at);

  const send = (pull: CrackerPull) => {
    if (drag.current) drag.current.sent = true;
    void sendPull(code, uid, pull).catch(() => setError("That pull didn't go through. Tell the host."));
  };
  const finish = () => {
    const d = drag.current;
    if (!d || d.sent || d.at === undefined || pullAt === undefined) return;
    send({ at: d.at, reach: d.reach, peakAt: d.peakAt });
  };
  // The window shuts with the finger still down: what it reached by then is the pull.
  useEffect(() => {
    const shut = shutAt();
    if (shut === undefined || mine) return;
    const t = window.setTimeout(finish, Math.max(0, shut - serverNow()));
    return () => window.clearTimeout(t);
  });
  // A buzz at Pull! where the phone can (not iPhones).
  useEffect(() => { if (phase === "pulling" && !mine) navigator.vibrate?.(120); }, [phase === "pulling"]); // eslint-disable-line react-hooks/exhaustive-deps

  const down = (e: ReactPointerEvent) => {
    if (mine || round.result) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { x: e.clientX, reach: 0, peakAt: 0, sent: false };
  };
  const move = (e: ReactPointerEvent) => {
    const d = drag.current;
    if (!d || d.sent) return;
    const dx = side === "left" ? d.x - e.clientX : e.clientX - d.x;
    const reach = Math.min(1, Math.max(0, dx / window.innerWidth));
    setOut(reach);
    const t = serverNow();
    if (pullAt === undefined) return; // not said yet: it only wobbles
    if (t < pullAt) {
      if (reach > EARLY_REACH) send({ at: t, reach, peakAt: t, early: true });
      return;
    }
    const shut = shutAt();
    if (shut !== undefined && t > shut) return finish();
    if (reach > 0.02) d.at ??= t;
    if (reach > d.reach) { d.reach = reach; d.peakAt = t; }
  };
  const up = () => {
    finish();
    if (!drag.current?.sent) setOut(0);
    drag.current = undefined;
  };

  const status = mine?.early ? "Too soon! You moved it before the TV said Pull."
    : round.result ? (round.result.winner === uid ? "You got the bigger half! Your hat's on the scoreboard." : round.result.winner ? `${other} got the bigger half.` : "Nobody won it. The host may hand it back.")
    : mine ? "Pulled! Watch the big screen."
    : phase === "pulling" ? "Pull!"
    : phase === "waiting" ? "Wait for it… Pull when the TV says Pull!"
    : `You're pulling a cracker with ${other}. Hold your end.`;
  const hint = side === "left" ? "← Drag your end this way" : "Drag your end this way →";
  return (
    <>
      <Status>{status}</Status>
      <GuestCard label={label} title="Your end of the cracker">
        <div className={`cracker-phone ${side} ${phase}${mine ? " pulled" : ""}`} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}
          role="img" aria-label={`Your end of the cracker. ${hint}, when the TV says Pull!`}>
          <div className="cracker-phone-row" style={{ transform: `translateX(${(side === "left" ? -1 : 1) * Math.round((round.result ? 0 : mine ? Math.max(out, mine.reach) : out) * 30)}vw)` }}>
            {side === "left" ? <><CrackerEnd side="left" /><CrackerBody /></> : <><CrackerBody /><CrackerEnd side="right" /></>}
          </div>
          {phase === "pulling" && !mine && <p className="cracker-phone-call">Pull!</p>}
          {round.result?.winner === uid && <PaperHat hat={round.hat} className="cracker-phone-hat" />}
        </div>
        <p className="slot-hint">
          {round.result ? "That cracker's done. Over to the host." : mine ? "That's your pull." : phase === "pulling" ? hint : `Don't move it till the TV says Pull! Then drag it to the ${side}, fast and far. Too soon and you lose it.`}
        </p>
        {error && <p className="error">{error}</p>}
      </GuestCard>
    </>
  );
}
