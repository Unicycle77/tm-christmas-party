import { ref, update } from "firebase/database";
import { useEffect, useRef, useState } from "react";
import { db } from "../../firebase";
import { Pens } from "../../drawing/Pens";
import { useSavedStrokes } from "../../drawing/useSaved";
import { GuestCard, Status, afterwards, useGuest } from "../../guest";
import { lockedAt } from "../../scoreboard/data";
import type { Session } from "../../types";
import { closed, dataOf, lookId, looksOf, nameOf, sendHate, started, stitchesOf, useRemaining, type Look } from "./data";
import { WOOLS, knit } from "./knit";
import { Jumper, KnitPad } from "./Jumper";

const path = (code: string) => `sessions/${code}/games/uglyJumper`;

/** "2:40": the time left, as the status line says it. */
const clockText = (ms: number) => {
  const s = Math.ceil(ms / 1000);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
};

/**
 * The guest's knitting. No task words on the phone (the host reads them out): the card's label and title, the jumper on
 * its net, the five wools with ↶ Undo, and the time in the status line. Gold "Send my jumper" once there's a stitch, asking
 * first; at 0:00 whatever's knitted goes in on its own. Then the card is the receipt, until the TV puts someone's jumper on
 * this guest: then it's that jumper, and how much they hate it.
 */
export function PlayerView({ code, uid, session }: { code: string; uid: string; session: Session }) {
  const { task, left } = useGuest();
  const remaining = useRemaining(session);
  const label = task?.label ?? "Knitting";
  const title = task?.title ?? "Ugly jumper";
  const live = started(session) && !closed(session) && remaining > 0;
  const over = started(session) && !live;
  const sent = !!dataOf(session).submitted?.[uid];
  const wearing = looksOf(session).find((l) => l.on && l.wearer === lookId(session, uid));

  if (wearing) return <Wearing key={wearing.wearer} code={code} session={session} look={wearing} label={label} left={left} />;
  if (sent || over) return <Receipt code={code} uid={uid} session={session} sent={sent} label={label} title={title} left={left} />;
  return (
    <>
      <Status>{live ? `It's task time. ${clockText(remaining)} left.` : "Your time starts when the host says."}</Status>
      <GuestCard label={label} title={title}>
        <Knitting code={code} uid={uid} session={session} live={live} />
      </GuestCard>
    </>
  );
}

function Knitting({ code, uid, session, live }: { code: string; uid: string; session: Session; live: boolean }) {
  const { strokes, latest, change, flush } = useSavedStrokes(code, path(code), `pages/${uid}/p1`, stitchesOf(session, uid));
  const [wool, setWool] = useState(0);
  const [confirming, setConfirming] = useState(false);
  const sendIt = () => flush({ [`submitted/${uid}`]: true, [`unlocked/${uid}`]: null });

  return (
    <>
      <KnitPad live={live} wool={wool} strokes={strokes} onStitches={(s) => change([...latest.current, s])} />
      {live && <div className="uj-wools"><Pens palette={WOOLS} marker={wool} onMarker={setWool} canUndo={strokes.length > 0} onUndo={() => change(latest.current.slice(0, -1))} /></div>}
      {live && !strokes.length && <p className="slot-hint">Tap or drag to knit.</p>}
      {live && strokes.length > 0 && (confirming ? (
        <div className="fc-confirm">
          <p><b>Send your jumper?</b> You can't change it after.</p>
          <div className="row">
            <button onClick={() => setConfirming(false)}>Keep knitting</button>
            <button className="big" onClick={sendIt}>Yes, send it</button>
          </div>
        </div>
      ) : <button className="big" onClick={() => setConfirming(true)}>Send my jumper</button>)}
    </>
  );
}

/** Sent, or the time ran out (which sends whatever is knitted): the card stays, the jumper small, and the stamp. */
function Receipt({ code, uid, session, sent, label, title, left }: { code: string; uid: string; session: Session; sent: boolean; label: string; title: string; left: number }) {
  const timesUp = useRef(!sent).current;
  useEffect(() => {
    if (!sent) update(ref(db(), path(code)), { [`submitted/${uid}`]: true }).catch(() => { /* already final: the round is closed */ });
  }, [sent]);
  return (
    <>
      <Status>{afterwards(timesUp ? "Time's up. Jumper sent." : "Jumper sent.", left)}</Status>
      <GuestCard label={label} title={title}>
        <div className="uj-small"><Jumper knitted={knit(stitchesOf(session, uid))} /></div>
        <span className="stamp">✓ Submitted</span>
        <p className="slot-hint">🔒 Your jumper is on its way to the runway. Watch the big screen.</p>
      </GuestCard>
    </>
  );
}

const HATES = [1, 2, 3, 4, 5];

/** The jumper this guest is in for the rest of the night, and how much they hate it: 1 to 5, then gold to send it, once. */
function Wearing({ code, session, look, label, left }: { code: string; session: Session; look: Look; label: string; left: number }) {
  const [hate, setHate] = useState<number>();
  const [failed, setFailed] = useState(false);
  const own = look.by === look.wearer;
  const by = nameOf(session, look.by);
  const over = lockedAt(session.scoreboard) !== undefined;
  const send = () => { setFailed(false); sendHate(code, look.wearer, hate!).catch(() => setFailed(true)); };
  return (
    <>
      <Status>{look.hate ? afterwards(`You hate it ${look.hate} out of 5.`, left) : over ? "The party is over. You can take it off now." : `You're wearing ${own ? "your own" : `${by}'s`} jumper.`}</Status>
      <GuestCard label={label} title="Your jumper for tonight">
        <div className="uj-small"><Jumper knitted={look.knit} /></div>
        <p className="caption">Knitted by {own ? "you" : by}. It's on your headshot for the rest of the night.</p>
        {look.hate ? <span className="stamp">✓ Hated</span> : !over && (
          <>
            <p id="uj-hate"><b>How much do you hate it?</b></p>
            <div className="choices marks uj-hates" role="group" aria-labelledby="uj-hate">
              {HATES.map((n) => <button key={n} aria-pressed={hate === n} onClick={() => setHate(n)}>{n}</button>)}
            </div>
            <div className="uj-ends"><span>I'd wear it again</span><span>Burn it</span></div>
            {failed && <p className="error">That didn't send. Check your Wi-Fi and try again.</p>}
            {hate && <button className="big" onClick={send}>Hate it {hate} out of 5</button>}
          </>
        )}
      </GuestCard>
    </>
  );
}
