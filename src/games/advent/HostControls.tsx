import { useState } from "react";
import { LockedLine, LockState, useTaskLock } from "../../scoreboard/partyLock";
import { useServerNow } from "../../serverTime";
import type { Display, Session } from "../../types";
import { clock } from "./clock";
import { beatOf, behind, carryOn, dataOf, finishNow, guestAt, guestsReady, judgeDoor, judged, lineupOf, nextToJudge, nothingFrom, openDoors, pause, photoOf, pickWinner, promptOf, roundAt, showBeat, sittingOut, ticking, toTree, useOwnDoors, winnerOf } from "./data";
import { DOORS, DOOR_NUMBERS, ROUND_MS, doorKey, roundsFor } from "./doors";
import "./advent.css";

type Guard = (go: () => unknown) => () => void;

/**
 * The host's page. Before: gold "▶ Open the doors", with how long it will take. While they open: the round and its time, who's
 * at which door and whether their photo is in, and Pause. Then the judging, one gold button at a time: open a door, its photos
 * one by one, all together, tap the best, "✓ C wins door 5", and into the tree. No name is on this page until the door is won,
 * since the host judges without knowing. `quiet`: gold is on "Show the task".
 */
export function HostLobby({ code, session, quiet = false }: { code: string; session: Session; display: Display; quiet?: boolean }) {
  const now = useServerNow(ticking(session));
  const lock = useTaskLock();
  const [tapped, setTapped] = useState(false);
  const guard: Guard = (go) => () => { if (lock.locked) setTapped(true); else void go(); };
  const { phase, settling } = roundAt(session, now);
  const beat = beatOf(session);
  return (
    <section className="host-doors">
      {phase === "before" ? <Before code={code} session={session} now={now} quiet={quiet} guard={guard} />
        : phase === "opening" ? <Opening code={code} session={session} now={now} guard={guard} />
        : beat ? <Judge key={beat.door} code={code} session={session} guard={guard} />
        : <Between code={code} session={session} now={now} settling={settling} guard={guard} />}
      {lock.locked && tapped && <LockedLine what="the doors stay as they are" />}
    </section>
  );
}

const minutes = (rounds: number) => (rounds * ROUND_MS) / 60_000;

function Before({ code, session, now, quiet, guard }: { code: string; session: Session; now: number; quiet: boolean; guard: Guard }) {
  const n = guestsReady(session).length;
  const rounds = roundsFor(n);
  return (
    <>
      <button className={quiet ? undefined : "big"} disabled={!n} onClick={guard(() => openDoors(code, session, now - Date.now()))}>{n ? "▶ Open the doors" : "Waiting for contestants"}</button>
      <p className="muted small">
        {rounds} doors, 3 minutes each: {minutes(rounds)} minutes.{n > DOORS && ` With ${n} playing, each sits out ${n - DOORS === 1 ? "one round" : `${n - DOORS} rounds`}.`} The big screen rings each time. Anyone who arrives after you start watches this one<LockState />
      </p>
    </>
  );
}

const nameOf = (session: Session, uid: string) => session.players?.[uid]?.name ?? "";

function Opening({ code, session, now, guard }: { code: string; session: Session; now: number; guard: Guard }) {
  const { round, rounds, left, held } = roundAt(session, now);
  const out = sittingOut(session, round);
  return (
    <>
      <h2 className="contestant">Round {round + 1} of {rounds}<span className="muted">, {held ? "paused at" : ""} {clock(left)}{held ? "" : " left"}</span></h2>
      <button className={held ? "big" : undefined} onClick={guard(() => held ? carryOn(code, session, now) : pause(code, now))}>{held ? "▶ Carry on" : "⏸ Pause"}</button>
      <ul className="ranked-list door-rows">
        {DOOR_NUMBERS.map((n) => {
          const uid = guestAt(session, n, round);
          return (
            <li key={n} className={uid ? undefined : "waiting"}>
              <span className="who"><span><b>{n}</b> {uid ? nameOf(session, uid) : "Nobody"}</span></span>
              <span className="len">{uid && <span className="rank">{photoOf(session, uid, n) ? "✓ in" : "waiting"}</span>}</span>
            </li>
          );
        })}
      </ul>
      {out.length > 0 && <p className="muted small">Sitting out: {out.map((uid) => nameOf(session, uid)).join(", ")}</p>}
      <button className="link" onClick={guard(() => { if (confirm(`Stop after ${round + 1} of ${rounds} rounds and judge what's in? No more doors open.`)) return finishNow(code); })}>Stop here and judge</button>
    </>
  );
}

/** The tree is up: open the next door for judging, or it's all done. */
function Between({ code, session, now, settling, guard }: { code: string; session: Session; now: number; settling: boolean; guard: Guard }) {
  const own = useOwnDoors(code);
  const next = nextToJudge(session);
  const done = DOOR_NUMBERS.filter((n) => judged(session, n));
  // Only wait for the last photos if somebody's is missing.
  const wait = settling && DOOR_NUMBERS.some((n) => { const uid = guestAt(session, n, (dataOf(session).rounds ?? DOORS) - 1); return uid && !photoOf(session, uid, n); });
  const again = () => {
    if (confirm("Start again from the first round? Every photo and winner here goes, and new doors open straight away.")) return openDoors(code, session, now - Date.now());
  };
  return (
    <>
      {next ? <button className="big" disabled={!own || wait} onClick={guard(() => judgeDoor(code, session, next, behind(own, next)))}>{wait ? "Last photos coming in…" : `Open door ${next}`}</button>
        : <p className="muted">★ Every door is judged. The points are below<LockState /></p>}
      {next && <p className="muted small">{done.length ? "" : "Get everyone back to the big screen first. "}You'll see the photos when they do, without names<LockState /></p>}
      {done.length > 0 && (
        <ul className="picker running">
          {done.map((n) => (
            <li key={n}>
              <button onClick={() => void showBeat(code, n, lineupOf(session, n).length + 1)}>
                <span><b>{n}</b> {winnerOf(session, n)?.name ?? "Nobody"}</span><span className="muted small">look again</span>
              </button>
            </li>
          ))}
        </ul>
      )}
      <button className="link" onClick={guard(again)}>Start again…</button>
    </>
  );
}

function Judge({ code, session, guard }: { code: string; session: Session; guard: Guard }) {
  const [picked, setPicked] = useState<string>();
  const beat = beatOf(session)!;
  const { door } = beat;
  const photos = lineupOf(session, door);
  const at = dataOf(session).view!.at;
  const named = judged(session, door);
  const winner = winnerOf(session, door);
  const nothing = nothingFrom(session, door);
  const pick = photos.find((e) => e.uid === picked);
  const go = (to: number) => () => void showBeat(code, door, to);
  const words = <p className="door-behind"><b>Door {door} of {DOORS}</b>{promptOf(session, door)}</p>;
  const back = at > 0 && !named && <button className="link" onClick={go(at - 1)}>← {at === 1 ? "The prompt" : "The one before"}</button>;

  if (!photos.length && !named) {
    return (
      <>
        {words}
        <p className="muted">Nobody sent a photo for this one.</p>
        <button className="big" onClick={guard(() => toTree(code, session, { ...dataOf(session).won, [doorKey(door)]: "" }))}>Leave door {door} empty</button>
      </>
    );
  }
  if (beat.show === "prompt") {
    return <>{words}<button className="big" onClick={go(1)}>Show the first photo</button><p className="muted small">{photos.length} {photos.length === 1 ? "photo" : "photos"}, without names.</p></>;
  }
  if (beat.show === "photo") {
    return (
      <>
        {words}
        <figure className="door-one"><img src={beat.entry.photo} alt={`Photo ${beat.entry.letter}`} /><figcaption>{beat.entry.letter}</figcaption></figure>
        <button className="big" onClick={go(at + 1)}>{beat.nth < beat.of ? "Next photo" : beat.of > 1 ? "All of them together" : "Time to judge"}</button>
        {back}
      </>
    );
  }
  return (
    <>
      {words}
      <ul className="door-photos">
        {photos.map((e) => {
          const on = named ? e.uid === winner?.uid : e.uid === picked;
          return (
            <li key={e.uid}>
              <button className={on ? "on" : undefined} aria-pressed={on} disabled={named} onClick={() => setPicked(e.uid)}>
                <img src={e.photo} alt={`Photo ${e.letter}`} /><span>{named ? e.name : e.letter}</span>
              </button>
            </li>
          );
        })}
      </ul>
      {named ? (
        <>
          <button className="big" onClick={guard(() => toTree(code, session))}>{winner ? `Put ${winner.name}'s in the tree` : "Back to the tree"}</button>
          {nothing.length > 0 && <p className="muted small">Sent nothing: {nothing.join(", ")}</p>}
          <button className="link" onClick={guard(() => pickWinner(code, door, null))}>Pick again</button>
        </>
      ) : (
        <>
          <button className="big" disabled={!pick} onClick={guard(() => pickWinner(code, door, pick!.uid))}>{pick ? `✓ ${pick.letter} wins door ${door}` : "Tap the best one"}</button>
          <p className="muted small">Then the names go up.{nothing.length > 0 && ` ${nothing.length === 1 ? "One guest" : `${nothing.length} guests`} sent nothing.`}</p>
          {back}
        </>
      )}
    </>
  );
}
