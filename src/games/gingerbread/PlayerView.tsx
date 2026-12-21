import { ref, update } from "firebase/database";
import { useEffect, useRef, useState } from "react";
import { db } from "../../firebase";
import { GuestCard, Status, afterwards, useGuest } from "../../guest";
import type { Session } from "../../types";
import { useSavedStrokes } from "../../drawing/useSaved";
import { Biscuit, BiscuitPad } from "./Biscuit";
import { closed, icingOf, started, useRemaining } from "./data";

const path = (code: string) => `sessions/${code}/games/gingerbread`;

/** "1:20": the time left, as the status line says it. */
const clockText = (ms: number) => {
  const s = Math.ceil(ms / 1000);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
};

/**
 * The guest's biscuit. No task words on the phone (the host reads them out): the card's label and title, the gingerbread
 * person on a white plate, the piping bag's one line of white icing with Undo, and the time in the status line. Gold "Send
 * my biscuit" once there's icing on it, asking first; at 0:00 whatever's iced goes in on its own. Then the card is the receipt.
 */
export function PlayerView({ code, uid, session }: { code: string; uid: string; session: Session }) {
  const { task, left } = useGuest();
  const remaining = useRemaining(session);
  const label = task?.label ?? "Biscuit";
  const title = task?.title ?? "Gingerbread";
  const live = started(session) && !closed(session) && remaining > 0;
  const over = started(session) && !live;
  const sent = !!session.games?.gingerbread?.submitted?.[uid];

  if (sent || over) return <Receipt code={code} uid={uid} session={session} sent={sent} label={label} title={title} left={left} />;
  return (
    <>
      <Status>{live ? `It's task time. ${clockText(remaining)} left.` : "Your time starts when the host says."}</Status>
      <GuestCard label={label} title={title}>
        <Icing code={code} uid={uid} session={session} live={live} />
      </GuestCard>
    </>
  );
}

function Icing({ code, uid, session, live }: { code: string; uid: string; session: Session; live: boolean }) {
  const { strokes, latest, change, flush } = useSavedStrokes(code, path(code), `pages/${uid}/p1`, icingOf(session, uid));
  const [confirming, setConfirming] = useState(false);
  const sendIt = () => flush({ [`submitted/${uid}`]: true, [`unlocked/${uid}`]: null });

  return (
    <>
      <div className="gb-plate"><BiscuitPad live={live} strokes={strokes} onStroke={(s) => change([...latest.current, s])} /></div>
      {live && (
        <div className="fc-tools gb-tools">
          <span className="gb-bag">White icing</span>
          <button className="undo" disabled={!strokes.length} onClick={() => change(latest.current.slice(0, -1))}>↶ Undo</button>
        </div>
      )}
      {live && strokes.length > 0 && (confirming ? (
        <div className="fc-confirm">
          <p><b>Send your biscuit?</b> You can't change it after.</p>
          <div className="row">
            <button onClick={() => setConfirming(false)}>Keep icing</button>
            <button className="big" onClick={sendIt}>Yes, send it</button>
          </div>
        </div>
      ) : <button className="big" onClick={() => setConfirming(true)}>Send my biscuit</button>)}
    </>
  );
}

/** Sent, or the time ran out (which sends whatever is iced): the card stays, the biscuit small, and the stamp. */
function Receipt({ code, uid, session, sent, label, title, left }: { code: string; uid: string; session: Session; sent: boolean; label: string; title: string; left: number }) {
  const timesUp = useRef(!sent).current;
  useEffect(() => {
    if (!sent) update(ref(db(), path(code)), { [`submitted/${uid}`]: true }).catch(() => { /* already final: the round is closed */ });
  }, [sent]);
  return (
    <>
      <Status>{afterwards(timesUp ? "Time's up. Biscuit sent." : "Biscuit sent.", left)}</Status>
      <GuestCard label={label} title={title}>
        <div className="gb-plate small"><Biscuit strokes={icingOf(session, uid)} plate /></div>
        <span className="stamp">✓ Submitted</span>
        <p className="slot-hint">🔒 Your biscuit is in the oven. You'll see it on the big screen.</p>
      </GuestCard>
    </>
  );
}
