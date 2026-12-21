import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Framed } from "../../Framed";
import { SafeImg } from "../../SafeImg";
import { useServerOffset } from "../../serverTime";
import { GameBar } from "../../StageBar";
import { TaskCard } from "../../TaskCard";
import { useStageBarVisible } from "../../useStageBarVisible";
import type { Display, Session } from "../../types";
import { ring } from "../bells/ring";
import { DAYS, dayOf, giftLine } from "./days";
import { TWELVE_DAYS_WORDS, dataOf, entriesOf, lookAt, sung, twelveDaysStatus } from "./data";
import { SONG, lineAt, type Line } from "./song";

/** The task's words on the paper card while the photos come in, with the stamp once everyone has sent theirs. */
export function Collecting({ session }: { code: string; session: Session; viewOnly: boolean }) {
  const text = Object.values(session.scoreboard?.tasks ?? {}).find((t) => t.game === "twelveDays")?.text ?? TWELVE_DAYS_WORDS;
  const uids = Object.keys(session.players ?? {});
  const allIn = uids.length > 0 && uids.every((uid) => twelveDaysStatus(session, uid) === "submitted");
  // a paragraph a line; the "-" that splits what's read out from the rules isn't shown
  return <TaskCard lines={["", ...text.split("\n").map((l) => l.trim()).filter((l) => l && l !== "-")]}>{allIn && <span className="stamp all-in">✓ All submitted</span>}</TaskCard>;
}

/** The database's time now, ticking while `on`. */
function useNow(on: boolean) {
  const offset = useRef(0);
  offset.current = useServerOffset();
  const [now, setNow] = useState(() => Date.now() + offset.current);
  useEffect(() => {
    setNow(Date.now() + offset.current);
    if (!on) return;
    const t = window.setInterval(() => setNow(Date.now() + offset.current), 50);
    return () => window.clearInterval(t);
  }, [on]);
  return now;
}

/**
 * The main screen (never an extra one) rings the carol on the handbells, a little ahead of each note, in step with the
 * database's clock, so the TV, the host phone and any extra screen agree which line it's on. Stopping lets the bells that
 * were already rung ring out, as real ones would.
 */
function useCarol(session: Session, enabled: boolean) {
  const offset = useRef(0);
  offset.current = useServerOffset();
  const sing = dataOf(session).sing;
  const at = sing?.at;
  const on = enabled && !!sing && !sing.stopped;
  useEffect(() => {
    if (!on || at === undefined) return;
    let next = 0;
    const tick = () => {
      const s = (Date.now() + offset.current - at) / 1000;
      while (next < SONG.notes.length && SONG.notes[next]!.at < s + 0.5) {
        const n = SONG.notes[next++]!;
        // a note already past (a refresh mid-song) isn't rung late
        if (n.at >= s - 0.05) ring(n.note, Math.max(0, n.at - s));
      }
      if (next >= SONG.notes.length) window.clearInterval(timer);
    };
    const timer = window.setInterval(tick, 150);
    tick();
    return () => window.clearInterval(timer);
  }, [on, at]);
}

/**
 * Main screen. While the song plays: the verse across the top ("On the seventh day of Christmas / my true love sent to me"),
 * and in the middle whatever's being sung: the new day's gift tag while the verse opens, then each day's photo in its gold
 * frame as its line comes round, counting down to the partridge, so day 1 comes back every verse. Down the side the twelve
 * days, lit up to this verse, the line being sung in gold. A day nobody brought is a paper notice ("Nobody brought the
 * geese."). Once the song is over (or stopped): every day on one board. The host can put one day up big, to count it.
 */
export function Stage({ code, session, display, viewOnly }: { code: string; session: Session; display: Display; viewOnly: boolean }) {
  useCarol(session, !viewOnly);
  const sing = dataOf(session).sing;
  const live = !!sing && !sing.stopped;
  const now = useNow(live);
  const s = sing ? (now - sing.at) / 1000 : -1;
  const playing = live && s < SONG.length;
  const controls = viewOnly ? null : <StageControls code={code} display={display} />;

  if (display.day) return <OneDay session={session} day={display.day}>{controls}</OneDay>;
  if (playing) {
    // the lead-in before the first note: the first verse's opening, waiting
    const line = lineAt(Math.max(0, s)) ?? SONG.lines[0]!;
    return <Singing session={session} line={line}>{controls}</Singing>;
  }
  return <Board session={session} done={sung(session)}>{controls}</Board>;
}

function Singing({ session, line, children }: { session: Session; line: Line; children: React.ReactNode }) {
  const verse = dayOf(line.verse);
  return (
    <main className="stage td-stage">
      <h1 className="td-verse">On the <b>{verse.nth}</b> day of Christmas<span>my true love sent to me</span></h1>
      <div className="td-floor">
        {/* keyed by the line, so each one comes up fresh, even the same day a verse later */}
        <div key={`${line.verse}-${line.day}`} className="td-now">
          {line.day === 0 ? <GiftTag session={session} day={line.verse} /> : <Gift session={session} day={line.day} />}
        </div>
        <DayList session={session} verse={line.verse} day={line.day} />
      </div>
      {children}
    </main>
  );
}

/** The verse's new day, still wrapped: a paper gift tag, "Day 7", "from Greg". */
function GiftTag({ session, day }: { session: Session; day: number }) {
  const names = entriesOf(session, day).map((e) => e.name);
  return (
    <div className="td-tag">
      <span className="td-tag-n">{day}</span>
      <span className="td-tag-from">from {names.length ? names.join(" & ") : "nobody"}</span>
    </div>
  );
}

/** "Nobody brought the geese." or "Greg didn't bring the swans." */
const missing = (day: number, name?: string) => name ? `${name} didn't bring ${dayOf(day).things}.` : `Nobody brought ${dayOf(day).things}.`;

/** A day's line: its photos in gold frames (two side by side if two guests share it), and the gift and who brought it. */
function Gift({ session, day }: { session: Session; day: number }) {
  const entries = entriesOf(session, day);
  const sent = entries.filter((e) => e.photo);
  return (
    <>
      {sent.length ? (
        <div className={sent.length > 1 ? "td-photos two" : "td-photos"}>
          {sent.map((e) => <div key={e.uid} className="td-pic"><img src={e.photo} alt={`${e.name}: ${dayOf(day).gift}`} /></div>)}
        </div>
      ) : <p className="td-missing">{missing(day, entries[0]?.name)}</p>}
      <p className="td-caption"><span>{giftLine(day)}</span>{sent.length > 0 && <> · {sent.map((e) => e.name).join(" & ")}</>}</p>
    </>
  );
}

/** Down the side: the twelve days, twelve at the top, lit up to this verse; the line being sung pressed in gold. */
function DayList({ session, verse, day }: { session: Session; verse: number; day: number }) {
  return (
    <ol className="td-days">
      {[...DAYS].reverse().map((d) => {
        const photo = entriesOf(session, d.n).find((e) => e.photo)?.photo;
        const cls = d.n === day ? "now" : d.n > verse ? "later" : undefined;
        return (
          <li key={d.n} className={cls}>
            <span className="td-n">{d.n}</span>
            <span className="td-gift">{d.gift.replace(/^\S+ /, "")}</span>
            {photo && d.n <= verse && <img src={photo} alt="" />}
          </li>
        );
      })}
    </ol>
  );
}

/** After the song: all twelve days on one board, each in its frame with its number and who brought it. */
function Board({ session, done, children }: { session: Session; done: boolean; children: React.ReactNode }) {
  return (
    <main className="stage td-stage td-board-stage">
      <h1 className="td-title">The twelve days of Christmas</h1>
      <ol className={done ? "td-board" : "td-board waiting"}>
        {DAYS.map((d) => {
          const entries = entriesOf(session, d.n);
          const sent = entries.filter((e) => e.photo);
          return (
            <li key={d.n} style={{ "--i": d.n } as CSSProperties}>
              <div className="td-cell">
                {sent.length
                  ? sent.map((e) => <div key={e.uid} className="td-pic"><SafeImg src={e.photo!} alt={`${e.name}: ${d.gift}`} /></div>)
                  : <p className="td-missing small">{missing(d.n, entries[0]?.name)}</p>}
              </div>
              <p className="td-label"><b>{d.n}</b> {sent.length ? sent.map((e) => e.name).join(" & ") : d.gift.replace(/^\S+ /, "")}</p>
            </li>
          );
        })}
      </ol>
      {children}
    </main>
  );
}

/** One day up big, to count with the room ("How many swans was that, Greg?"): its photos framed, and the gift on the label. */
function OneDay({ session, day, children }: { session: Session; day: number; children: React.ReactNode }) {
  const entries = entriesOf(session, day);
  const sent = entries.filter((e) => e.photo);
  return (
    <main className={sent.length > 1 ? "stage both" : "stage"}>
      {sent.length ? sent.map((e) => (
        // keyed by day and guest, so each new day is hung fresh
        <Framed key={`${day}-${e.uid}`}>
          {(setRatio) => (
            <SafeImg src={e.photo!} alt={`${e.name}: ${dayOf(day).gift}`}
              onLoad={(ev) => setRatio(ev.currentTarget.naturalWidth / ev.currentTarget.naturalHeight)} onFail={() => setRatio(4 / 3)} />
          )}
        </Framed>
      )) : <p className="td-missing">{missing(day, entries[0]?.name)}</p>}
      <div className="stage-label"><span>day {day}</span> · {giftLine(day)}{sent.length > 0 && ` · ${sent.map((e) => e.name).join(" & ")}`}</div>
      {children}
    </main>
  );
}

/**
 * Backup controls on the main screen, once a day is up big. Keys:
 *   ← → = the day before / after     Backspace = back to all twelve
 */
function StageControls({ code, display }: { code: string; display: Display }) {
  const visible = useStageBarVisible();
  const day = display.day;
  useEffect(() => {
    if (!day) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      switch (e.key) {
        case "ArrowRight": case "PageDown": if (day < 12) void lookAt(code, day + 1); break;
        case "ArrowLeft": case "PageUp": if (day > 1) void lookAt(code, day - 1); break;
        case "Backspace": void lookAt(code, undefined); break;
        default: return;
      }
      e.preventDefault();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [code, day]);
  const tab = visible ? 0 : -1;
  if (!day) return null;
  return (
    <GameBar>
      <button disabled={day <= 1} onClick={() => void lookAt(code, day - 1)} tabIndex={tab}>Previous</button>
      <button disabled={day >= 12} onClick={() => void lookAt(code, day + 1)} tabIndex={tab}>Next</button>
      <button onClick={() => void lookAt(code, undefined)} tabIndex={tab}>◫ All twelve</button>
    </GameBar>
  );
}
