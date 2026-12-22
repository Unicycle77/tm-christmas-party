import { useEffect, useRef, useState } from "react";
import { GuestCard, Status, useGuest } from "../../guest";
import { useKeepAwake } from "../../keepAwake";
import { useServerNow } from "../../serverTime";
import type { Session } from "../../types";
import { clock } from "./clock";
import { GRACE_MS, dataOf, doorIn, photoOf, roundAt, sendPhoto, ticking, usePrompt } from "./data";
import { DOOR_NUMBERS, ROUND_MS, doorKey } from "./doors";
import "./advent.css";

/**
 * The guest's phone. While the doors open: theirs, swung open on its prompt, one gold button to photograph it, and the same
 * countdown as the TV. The photo goes as soon as it's taken, and can be taken again until the next door opens. A round sat out
 * counts down to their next door. Then their part is done, and the judging is on the TV.
 */
export function PlayerView({ code, uid, session }: { code: string; uid: string; session: Session }) {
  const now = useServerNow(ticking(session));
  const { left: todo } = useGuest();
  const locked = typeof session.scoreboard?.locked === "number";
  const { phase, round, rounds, left, held } = roundAt(session, now);
  const door = phase === "opening" ? doorIn(session, uid, round) : undefined;
  const prompt = usePrompt(code, door);
  const camera = useRef<HTMLInputElement>(null);
  // The door the camera was opened for: a photo taken as the bells ring is still for that one.
  const takenFor = useRef<{ door: number; round: number }>();
  const [sending, setSending] = useState<Record<number, number>>({});
  const [problem, setProblem] = useState<{ door: number; says: string }>();
  const uploads = useRef<Record<number, AbortController>>({});
  const turns = dataOf(session).turns?.[uid];

  // The phone has to be awake to show the next door.
  useKeepAwake(phase === "opening" && !!turns);
  useEffect(() => () => { for (const u of Object.values(uploads.current)) u.abort(); }, []);

  async function send(file: File | undefined) {
    const to = takenFor.current;
    if (!file || !to) return;
    const { startedAt = 0, heldAt } = dataOf(session);
    if ((heldAt ?? now) - startedAt > (to.round + 1) * ROUND_MS + GRACE_MS) {
      setProblem({ door: to.door, says: `Door ${to.door} shut before that photo was taken.` });
      return;
    }
    // Another go at the same door replaces one still on its way.
    uploads.current[to.door]?.abort();
    const ctl = new AbortController();
    uploads.current[to.door] = ctl;
    const progress = (f: number | undefined) => setSending(({ [to.door]: _, ...rest }) => f === undefined ? rest : { ...rest, [to.door]: f });
    setProblem(undefined);
    progress(0);
    try {
      await sendPhoto(code, uid, to.door, file, (f) => { if (uploads.current[to.door] === ctl) progress(f); }, ctl.signal);
    } catch {
      if (!ctl.signal.aborted) setProblem({ door: to.door, says: `Door ${to.door}'s photo didn't get there. Check your Wi-Fi and try again.` });
    } finally {
      if (uploads.current[to.door] === ctl) { delete uploads.current[to.door]; progress(undefined); }
    }
  }

  const input = <input ref={camera} type="file" accept="image/*" capture="environment" hidden onChange={(e) => { void send(e.target.files?.[0]); e.target.value = ""; }} />;
  const late = Object.keys(sending).map(Number).filter((d) => d !== door);
  const notes = (
    <>
      {late.map((d) => <p key={d} className="slot-hint">Sending door {d}'s photo… {Math.round(sending[d]! * 100)}%</p>)}
      {problem && <p className="error">{problem.says}</p>}
    </>
  );

  if (locked) return <Status>The party is completed, so no more doors open.</Status>;

  if (phase === "before") {
    return (
      <>
        <Status>It's task time. The doors open soon.</Status>
        <GuestCard label="Advent calendar" title="Six doors, one at a time">
          <p className="slot-hint">When the bells ring, look here: your door will be open. You'll have three minutes to photograph what it says.</p>
        </GuestCard>
      </>
    );
  }

  if (!turns) return <Status big>{phase === "opening" ? "You arrived after the doors opened, so sit back and watch this one." : "The judging is on. Watch the big screen."}</Status>;

  if (phase === "judging") {
    const sent = DOOR_NUMBERS.filter((n) => photoOf(session, uid, n)).length;
    const over = dataOf(session).won && Object.keys(dataOf(session).won!).length === DOOR_NUMBERS.length;
    return (
      <>
        <Status>{over ? "Every door is judged." : "Time's up. Watch the big screen."}</Status>
        <GuestCard label="Advent calendar" title={sent ? `You sent ${sent} of ${DOOR_NUMBERS.length} photos` : "You sent nothing"}>
          <p className="slot-hint">{over ? `The points are on the scoreboard.${todo ? "" : " You can put your phone away."}` : sent ? "They're judged without names, so don't give yours away." : "Look innocent."}</p>
          {notes}
        </GuestCard>
      </>
    );
  }

  const soon = <p className="door-next"><span>{held ? "Paused" : round + 1 < rounds ? "Next door in" : "Time's up in"}</span><b>{clock(left)}</b></p>;

  if (!door) {
    const next = DOOR_NUMBERS.map((n) => turns[doorKey(n)]).filter((r): r is number => r !== undefined && r > round).sort((a, b) => a - b)[0];
    return (
      <>
        <Status>{next === undefined ? "That was your last door." : "You're sitting this one out."}</Status>
        <GuestCard label="Advent calendar" title={next === undefined ? "You've opened all six" : "Have a rest"}>
          <p className="slot-hint">{next === undefined ? "Come back to the big screen when the bells ring." : "Six people play at a time. Don't help."}</p>
          {notes}
          <p className="door-next"><span>{held ? "Paused" : next === undefined ? "Time's up in" : "Your next door in"}</span><b>{clock(left + ((next ?? rounds) - round - 1) * ROUND_MS)}</b></p>
        </GuestCard>
      </>
    );
  }

  const sent = photoOf(session, uid, door);
  const progress = sending[door];
  return (
    <>
      <Status>{sent ? "Photo sent." : "Your door is open."}</Status>
      <GuestCard label={`Advent calendar · door ${door}`} title="Photograph this">
        <div className="open-door" key={door}>
          <span className={`open-door-leaf card-${door % 4}`} aria-hidden="true"><b>{door}</b></span>
          <p className="open-door-task">{prompt ?? "…"}</p>
        </div>
        {sent && <img className="door-sent" src={sent} alt={`Your photo for door ${door}`} />}
        {progress !== undefined ? (
          <>
            <div className="sending"><progress value={progress} max={1} /><span>Sending… {Math.round(progress * 100)}%</span></div>
            <p className="slot-hint">Keep this screen open until it's done.</p>
          </>
        ) : (
          <button className={sent ? undefined : "big"} onClick={() => { takenFor.current = { door, round }; camera.current?.click(); }}>📷 {sent ? "Take another" : "Take the photo"}</button>
        )}
        {notes}
        <p className="caption">You can change it until {round + 1 < rounds ? "the next door opens" : "time's up"}.</p>
        {soon}
      </GuestCard>
      {input}
    </>
  );
}
