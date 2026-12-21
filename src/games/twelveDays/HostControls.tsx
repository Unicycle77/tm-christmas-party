import { useState } from "react";
import { LockedLine, LockState, useTaskLock } from "../../scoreboard/partyLock";
import { useServerNow, useServerOffset } from "../../serverTime";
import type { Session } from "../../types";
import { DAYS, dayOf, giftLine } from "./days";
import { dealDays, dealTheRest, daysOf, entriesOf, lookAt, sing, songAt, stopSong, sung, undealtOf } from "./data";
import { SONG, lineAt } from "./song";

/** No one-at-a-time look: the song is the reveal. */
export function HostPlayer() { return null; }
export function HostLobby() { return null; }

/** "1:05" */
const mmss = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

/**
 * The round, where the gold "next thing" sits on the task page. Before the song: "Deal the days" (gold until every guest
 * has one), the twelve days with who has each and whether their photo is in, "Deal the other 6 as second days" for a small
 * party, then gold "▶ Sing it". During the song: where it is, "Skip to the twelfth day" and "Stop". After: every day to put
 * up big and count ("count 7"), and the points by hand on Points below.
 */
export function Round({ code, session }: { code: string; session: Session }) {
  const offset = useServerOffset();
  const lock = useTaskLock();
  const [tapped, setTapped] = useState(false);
  const players = Object.keys(session.players ?? {});
  const undealt = undealtOf(session);
  const needDeal = players.some((uid) => !daysOf(session, uid).length);
  const guard = (go: () => unknown) => () => { if (lock.locked) setTapped(true); else void go(); };

  if (!sung(session)) {
    const missing = DAYS.flatMap((d) => entriesOf(session, d.n).filter((e) => !e.photo).map((e) => `${e.name} (${d.n})`));
    const start = () => {
      if (missing.length && !confirm(`Sing it now? ${missing.length === 1 ? "One photo isn't" : `${missing.length} photos aren't`} in yet: ${missing.join(", ")}. The TV will say they didn't bring them.`)) return;
      void sing(code, offset);
    };
    return (
      <div className="td-round">
        {needDeal
          ? <button className="big" disabled={!players.length} onClick={guard(() => dealDays(code, session))}>{players.length ? "Deal the days" : "Waiting for contestants"}</button>
          : <button className="big" onClick={start}>▶ Sing it</button>}
        {lock.locked && tapped && <LockedLine what="the days stay as they were dealt" to="deal them" />}
        <DayRows session={session} />
        {!needDeal && undealt.length > 0 && (
          <>
            <button onClick={guard(() => dealTheRest(code, session))}>Deal the other {undealt.length} as second days</button>
            <p className="muted small">Or leave {undealt.length === 1 ? "it" : "them"} blank: the TV says “Nobody brought {dayOf(undealt[0]!).things}.”</p>
          </>
        )}
      </div>
    );
  }
  return <Reveal code={code} session={session} offset={offset} />;
}

/** The twelve days before the song: who has each, and whether it's in. */
function DayRows({ session }: { session: Session }) {
  return (
    <ul className="ranked-list td-rows">
      {DAYS.map((d) => {
        const entries = entriesOf(session, d.n);
        return (
          <li key={d.n} className={entries.length ? undefined : "waiting"}>
            <span className="who"><span><b>{d.n}</b> {giftLine(d.n)}</span>
              <span className="sub">{entries.length ? entries.map((e) => e.name).join(" & ") : "Nobody yet"}</span></span>
            <span className="len">{entries.length > 0 && (entries.every((e) => e.photo)
              ? <span className="rank">✓ in</span> : <span className="rank">waiting</span>)}</span>
          </li>
        );
      })}
    </ul>
  );
}

function Reveal({ code, session, offset }: { code: string; session: Session; offset: number }) {
  const now = useServerNow(true);
  const { playing, s } = songAt(session, now);
  const display = session.display ?? { step: "list" as const };
  const line = playing ? lineAt(Math.max(0, s)) : undefined;
  const up = display.step === "days" ? display.day : undefined;
  return (
    <div className="td-round">
      {playing ? (
        <>
          <p className="box-wait">♪ {s < 0 ? "Starting…" : `The ${dayOf(line?.verse ?? 1).nth} day of Christmas · ${mmss(Math.max(0, SONG.length - s))} left`}</p>
          <div className="steps two">
            <button disabled={(line?.verse ?? 1) >= 12} onClick={() => void sing(code, offset, 12)}>⏭ Skip to the twelfth day</button>
            <button onClick={() => void stopSong(code)}>⏹ Stop the song</button>
          </div>
        </>
      ) : (
        <button className={up ? "big" : undefined} disabled={!up && display.step === "days"} onClick={() => void lookAt(code, undefined)}>◫ All twelve on the big screen</button>
      )}
      <p className="muted small">Tap a day to put it up big and count it. Points by hand on Points: a point off for a wrong count<LockState /></p>
      <ul className="picker running">
        {DAYS.map((d) => {
          const entries = entriesOf(session, d.n);
          const names = entries.map((e) => e.name).join(" & ");
          const sent = entries.filter((e) => e.photo).length;
          return (
            <li key={d.n} className={d.n === up ? "up" : undefined}>
              <button disabled={playing} aria-pressed={d.n === up} onClick={() => void lookAt(code, d.n)}>
                <span><b>{d.n}</b> {giftLine(d.n)}</span>
                <span className="muted small">{d.n === up ? "on the big screen" : !entries.length ? "nobody" : sent ? `${names} · count ${d.n}` : `${names} · no photo`}</span>
              </button>
            </li>
          );
        })}
      </ul>
      {!playing && <button className="link" onClick={() => void sing(code, offset)}>▶ Sing it again</button>}
    </div>
  );
}
