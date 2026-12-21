import { ref, update } from "firebase/database";
import { useEffect, useMemo, useRef, useState } from "react";
import { db } from "../../firebase";
import { GuestCard, Status, afterwards, useGuest } from "../../guest";
import type { Session } from "../../types";
import { useSavedStrokes } from "../../drawing/useSaved";
import { closed, cutsOf, dataOf, paperFor, started, useRemaining } from "./data";
import { paperOf } from "./paper";
import { CutPad, WedgeSmall } from "./Wedge";

const path = (code: string) => `sessions/${code}/games/snowflake`;

/** "2:40": the time left, as the status line says it. */
const clockText = (ms: number) => {
  const s = Math.ceil(ms / 1000);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
};

/**
 * The guest's folded paper. No task words on the phone (the host reads them out): the card's label and title, the wedge,
 * "Drag to cut" with ↶ Undo, and the time in the status line. Gold "Send my snowflake" once there's a cut, asking first; at
 * 0:00 whatever's cut goes in on its own. Then the card is the receipt. The phone never says whether it's still in one piece.
 */
export function PlayerView({ code, uid, session }: { code: string; uid: string; session: Session }) {
  const { task, left } = useGuest();
  const remaining = useRemaining(session);
  const label = task?.label ?? "Paper";
  const title = task?.title ?? "Snowflake";
  const live = started(session) && !closed(session) && remaining > 0;
  const over = started(session) && !live;
  const sent = !!dataOf(session).submitted?.[uid];

  if (sent || over) return <Receipt code={code} uid={uid} session={session} sent={sent} label={label} title={title} left={left} />;
  return (
    <>
      <Status>{live ? `It's task time. ${clockText(remaining)} left.` : "Your time starts when the host says."}</Status>
      <GuestCard label={label} title={title}>
        <Scissors code={code} uid={uid} session={session} live={live} />
      </GuestCard>
    </>
  );
}

function Scissors({ code, uid, session, live }: { code: string; uid: string; session: Session; live: boolean }) {
  const { strokes, latest, change, flush } = useSavedStrokes(code, path(code), `pages/${uid}/p1`, cutsOf(session, uid));
  const paper = useMemo(() => paperOf(strokes), [strokes]);
  const [confirming, setConfirming] = useState(false);
  const sendIt = () => flush({ [`submitted/${uid}`]: true, [`unlocked/${uid}`]: null });

  return (
    <>
      <CutPad live={live} cuts={strokes} paper={paper} onCut={(s) => change([...latest.current, s])} />
      {live && (
        <div className="fc-tools sf-tools">
          <span className="muted small">✂ Drag to cut. Bits you cut off fall away.</span>
          <button className="undo" disabled={!strokes.length} onClick={() => change(latest.current.slice(0, -1))}>↶ Undo</button>
        </div>
      )}
      {live && strokes.length > 0 && (confirming ? (
        <div className="fc-confirm">
          <p><b>Send your snowflake?</b> You can't change it after.</p>
          <div className="row">
            <button onClick={() => setConfirming(false)}>Keep cutting</button>
            <button className="big" onClick={sendIt}>Yes, send it</button>
          </div>
        </div>
      ) : <button className="big" onClick={() => setConfirming(true)}>Send my snowflake</button>)}
    </>
  );
}

/** Sent, or the time ran out (which sends whatever is cut): the card stays, the wedge small, and the stamp. */
function Receipt({ code, uid, session, sent, label, title, left }: { code: string; uid: string; session: Session; sent: boolean; label: string; title: string; left: number }) {
  const timesUp = useRef(!sent).current;
  useEffect(() => {
    if (!sent) update(ref(db(), path(code)), { [`submitted/${uid}`]: true }).catch(() => { /* already final: the round is closed */ });
  }, [sent]);
  return (
    <>
      <Status>{afterwards(timesUp ? "Time's up. Snowflake sent." : "Snowflake sent.", left)}</Status>
      <GuestCard label={label} title={title}>
        <WedgeSmall cuts={cutsOf(session, uid)} paper={paperFor(session, uid)} />
        <span className="stamp">✓ Submitted</span>
        <p className="slot-hint">🔒 Your snowflake is locked in. You'll see it unfold on the big screen.</p>
      </GuestCard>
    </>
  );
}
