import { useEffect, useRef, useState } from "react";
import { GuestCard, Status, useGuest } from "../../guest";
import { useKeepAwake } from "../../keepAwake";
import { SafeImg } from "../../SafeImg";
import { useServerNow } from "../../serverTime";
import type { Session } from "../../types";
import { clock } from "../advent/clock";
import { GiftTag, Headshot, Portrait } from "./Parts";
import { Present } from "./Present";
import { MAX_MESSAGE, contestantOf, dataOf, guess, hasGuessed, isOpen, limitFor, nameOf, phaseOf, playersIn, presentFor, saveMessage, sendPhoto, sentFor, ticking, timeLeft, unwrap, upNow, useMyDraw, wrap } from "./data";

/**
 * The guest's phone. The hunt: who they've drawn, one gold button to photograph a present, then its gift tag to write and
 * "Wrap it", for good. When the time's up a photo not yet wrapped goes as it is. Then, when it's their turn, their own present:
 * the tag to read out loud, "Unwrap it", and everyone's faces to guess from.
 */
export function PlayerView({ code, uid, session }: { code: string; uid: string; session: Session }) {
  const now = useServerNow(ticking(session));
  const { task, left: todo } = useGuest();
  const label = task?.label ?? "Secret Santa";
  const phase = phaseOf(session, now);
  const playing = playersIn(session).includes(uid);
  const up = upNow(session);

  if (typeof session.scoreboard?.locked === "number") return <Status>The party is completed, so the presents stay as they are.</Status>;

  if (phase === "before") {
    return (
      <>
        <Status>It's task time. The names are drawn soon.</Status>
        <GuestCard label={label} title="You're about to be a Secret Santa">
          <p className="slot-hint">When the clock starts, your phone says who for. You'll have {clock(limitFor(session))} to find them a present in this house.</p>
        </GuestCard>
      </>
    );
  }
  if (!playing) return <Status big>{phase === "results" ? "The names are out." : "You arrived after the names were drawn, so sit back and watch this one."}</Status>;
  if (phase === "hunting" || (phase === "unwrapping" && !up)) return <Hunt code={code} uid={uid} session={session} now={now} label={label} />;
  if (phase === "unwrapping" && up === uid && !hasGuessed(session, uid)) {
    return isOpen(session, uid) ? <Suspects code={code} uid={uid} session={session} label={label} /> : <Mine code={code} uid={uid} session={session} label={label} />;
  }

  const locked = hasGuessed(session, uid) && !!dataOf(session).guesses?.[uid];
  const secret = locked ? "Your guess is locked in. You'll find out at the end." : "Look innocent.";
  return (
    <>
      <Status>{phase === "results" ? `The names are out.${todo ? "" : " You can put your phone away."}` : phase === "unwrapping" ? `${up === uid ? "That was yours" : `${nameOf(session, up)} has a present`}. Watch the big screen.` : "Watch the big screen."}</Status>
      {phase !== "results" && <GuestCard label={label} title={phase === "unwrapping" ? "The presents are being unwrapped" : phase === "judging" ? "The presents are being judged" : "Who was whose Santa"}><p className="slot-hint">{secret}</p></GuestCard>}
    </>
  );
}

type Part = { code: string; uid: string; session: Session; label: string };

function Hunt({ code, uid, session, now, label }: Part & { now: number }) {
  const to = useMyDraw(code, uid);
  const left = timeLeft(session, now);
  const present = to ? presentFor(session, to) : {};
  const camera = useRef<HTMLInputElement>(null);
  const upload = useRef<AbortController>();
  const [progress, setProgress] = useState<number>();
  const [problem, setProblem] = useState<string>();
  const [message, setMessage] = useState<string>();
  const text = message ?? present.message ?? "";
  const { photo, wrapped } = present;
  const busy = progress !== undefined;

  useKeepAwake(!wrapped);
  useEffect(() => () => upload.current?.abort(), []);
  // The tag is kept as it's written, so nothing is lost if the time runs out or the phone goes to sleep.
  useEffect(() => {
    if (!to || message === undefined || wrapped) return;
    const t = window.setTimeout(() => void saveMessage(code, to, message).catch(() => {}), 500);
    return () => window.clearTimeout(t);
  }, [code, to, message, wrapped]);
  // Time's up: whatever there is gets wrapped.
  const out = left === 0 && !!to && !!photo && !wrapped && !busy;
  useEffect(() => { if (out) void wrap(code, to, text, now).catch(() => {}); }, [out]);

  async function send(file: File | undefined) {
    if (!file || !to) return;
    upload.current?.abort();
    const ctl = new AbortController();
    upload.current = ctl;
    setProblem(undefined);
    setProgress(0);
    try {
      await sendPhoto(code, uid, to, file, (f) => { if (upload.current === ctl) setProgress(f); }, ctl.signal);
    } catch {
      if (!ctl.signal.aborted) setProblem(left ? "That photo didn't get there. Check your Wi-Fi and try again." : "The time ran out before that photo got there.");
    } finally {
      if (upload.current === ctl) { upload.current = undefined; setProgress(undefined); }
    }
  }

  if (!to) return <Status>It's task time. {clock(left)} left.</Status>;
  const name = nameOf(session, to);
  if (!session.players?.[to]) return <Status big>The person you drew has left the party, so you're off the hook.</Status>;
  if (wrapped) {
    return (
      <>
        <Status>{left ? `Your present is wrapped. ${clock(left)} left.` : "Time's up. Go back to the big screen."}</Status>
        <GuestCard label={label} title={`${name}'s present is under the tree`}>
          <p className="slot-hint">Look innocent. {name} gets to guess who it was.</p>
        </GuestCard>
      </>
    );
  }
  const input = <input ref={camera} type="file" accept="image/*" capture="environment" hidden onChange={(e) => { void send(e.target.files?.[0]); e.target.value = ""; }} />;
  const sending = busy && (
    <>
      <div className="sending"><progress value={progress} max={1} /><span>Sending… {Math.round(progress * 100)}%</span></div>
      <p className="slot-hint">Keep this screen open until it's done.</p>
    </>
  );
  if (!left && !photo) {
    return (
      <>
        <Status>Time's up. Go back to the big screen.</Status>
        <GuestCard label={label} title={busy ? `${name}'s present is on its way` : `You found nothing for ${name}`}>
          {sending || <p className="slot-hint">Look innocent. {name} gets to guess who it was.</p>}
          {problem && <p className="error">{problem}</p>}
        </GuestCard>
      </>
    );
  }
  return (
    <>
      <Status>It's task time. {clock(left)} left.</Status>
      {photo ? (
        <GuestCard label={label} title={`Write ${name}'s gift tag`}>
          <div className="ss-shot"><SafeImg src={photo} alt={`Your present for ${name}`} /><button disabled={busy} onClick={() => camera.current?.click()}>📷 Take another</button></div>
          {sending}
          {problem && <p className="error">{problem}</p>}
          <GiftTag hand to={name} write={
            <textarea className="ss-msg" rows={text.length > 45 ? 4 : 2} maxLength={MAX_MESSAGE} value={text} aria-label="Your message" placeholder="Your message"
              onChange={(e) => setMessage(e.target.value.replace(/\n/g, " "))} />
          } />
          <p className="slot-hint ss-count"><span>{name} reads this out loud.</span><span>{text.length} of {MAX_MESSAGE}</span></p>
          <button className="big" disabled={busy} onClick={() => void wrap(code, to, text, now).catch(() => setProblem("That didn't get there. Check your Wi-Fi and try again."))}>🎁 Wrap it</button>
        </GuestCard>
      ) : (
        <GuestCard label={label} title={`You're ${name}'s Secret Santa`}>
          <div className="ss-drawn"><Portrait session={session} uid={to} /></div>
          <p className="ss-ask">Find the best present in this house for {name}.</p>
          <p className="slot-hint ss-hush">Tell no one. {name} gets to guess who it was.</p>
          {sending || <button className="big" onClick={() => camera.current?.click()}>📷 Take the photo</button>}
          {problem && <p className="error">{problem}</p>}
        </GuestCard>
      )}
      {input}
    </>
  );
}

function Mine({ code, uid, session, label }: Part) {
  const { message } = presentFor(session, uid);
  const open = () => void unwrap(code, uid).catch(() => {});
  return (
    <>
      <Status>{message ? "Your present is up. Read the tag out loud." : "Your present is up."}</Status>
      <GuestCard label={label} title="A present for you">
        <button className="ss-phone" aria-label="Unwrap your present" onClick={open}><Present paper={playersIn(session).indexOf(uid)} /></button>
        <GiftTag hand to={nameOf(session, uid)} message={message} />
        <button className="big" onClick={open}>Unwrap it</button>
      </GuestCard>
    </>
  );
}

function Suspects({ code, uid, session, label }: Part) {
  const [who, setWho] = useState<string>();
  const others = playersIn(session).filter((id) => id !== uid).sort((a, b) => (contestantOf(session, a)?.order ?? 999) - (contestantOf(session, b)?.order ?? 999) || nameOf(session, a).localeCompare(nameOf(session, b)));
  return (
    <>
      <Status>{sentFor(session, uid) ? "Somebody here gave you that." : "Somebody here gave you nothing."}</Status>
      <GuestCard label={label} title="Who was your Secret Santa?">
        <div className="choices marks ss-faces" role="group" aria-label="Who was your Secret Santa?">
          {others.map((id) => (
            <button key={id} aria-pressed={id === who} onClick={() => setWho(id)}>
              <span className="ss-face"><Headshot session={session} uid={id} className="" /></span>{nameOf(session, id)}
            </button>
          ))}
        </div>
        {who ? <button className="big" onClick={() => void guess(code, uid, who).catch(() => {})}>It was {nameOf(session, who)}</button>
          : <p className="slot-hint">Tap who you think it was. You only get one guess.</p>}
      </GuestCard>
    </>
  );
}
