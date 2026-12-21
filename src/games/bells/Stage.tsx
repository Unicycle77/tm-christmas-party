import { onChildAdded, ref } from "firebase/database";
import { useEffect, useRef } from "react";
import { Curtain } from "../../Curtain";
import { db } from "../../firebase";
import { useServerNow, useServerOffset } from "../../serverTime";
import { setDisplay } from "../../session";
import { GameBar } from "../../StageBar";
import { useStageBarVisible } from "../../useStageBarVisible";
import type { BellsPress, BellsRound, Display, Session } from "../../types";
import { carolOf, notesOf, sungOf, type Carol } from "./carols";
import { elapsedOf, formatTime, recordPress, restartRound, roundOf, useBellsSecret } from "./data";
import { Handbells } from "./Handbells";
import { playLine, ring } from "./ring";

/**
 * Main screen: the carol's line across the top, its words turning gold as their notes are rung; the bell table,
 * the rung bell swinging; and the clock. The main screen (not an extra one) is also the referee: it rings each
 * bell and checks it. Once the line is done it rings it through once more, in time.
 */
export function Stage({ code, session, viewOnly }: { code: string; session: Session; display: Display; viewOnly: boolean }) {
  const round = roundOf(session);
  useReferee(code, round, !viewOnly);
  useEcho(round, viewOnly);
  const controls = !viewOnly && <StageControls code={code} round={round} />;
  const carol = carolOf(round?.carol);
  // the curtain while the host sets up: the room looks at the host
  if (!round || !carol) return <Curtain code={code} session={session}>{controls}</Curtain>;

  const progress = round.progress ?? 0;
  const done = !!round.doneAt;
  const mistakes = round.mistakes ?? 0;
  return (
    <main className="stage bells-stage">
      <Lyric carol={carol} progress={progress} />
      <div className="bells-floor">
        <Handbells last={round.last} />
        <div className="bells-side">
          <p className="bells-player">{session.players?.[round.player]?.name ?? "?"}</p>
          <Clock round={round} />
          <p className="bells-count">{progress} of {carol.line.length} notes</p>
          <p className="bells-count">{mistakes === 1 ? "1 restart" : `${mistakes} restarts`}</p>
          {done && <span className="stamp">✓ Done</span>}
        </div>
      </div>
      {/* keyed by the ring, so each wrong note gets its own announcement */}
      {round.last && !round.last.ok && !done && <div key={round.last.key} className="start-again">Start again!</div>}
      {controls}
    </main>
  );
}

/** The carol's name, and its line as word tiles: paper until their first note is rung, then gold. */
export function Lyric({ carol, progress }: { carol: Carol; progress: number }) {
  return (
    <div className="bells-lyric">
      <h1 className="bells-carol">{carol.name}</h1>
      <ol className="bells-words">
        {sungOf(carol).map(({ text, at }, k) => <li key={k} className={at < progress ? "sung" : undefined}>{text}</li>)}
      </ol>
    </div>
  );
}

/** The time so far, ticking until the last note is rung. */
function Clock({ round }: { round: BellsRound }) {
  const now = useServerNow(!!round.firstAt && !round.doneAt);
  return <p className="bells-clock">{formatTime(elapsedOf(round, now))}</p>;
}

/**
 * The main screen's referee: rings each bell of the go and checks it against the line. A wrong note starts the
 * line again (and counts, if it's the line's first note, as the first note of the new go). It works it all out
 * again from the first ring after a refresh, without ringing old bells.
 */
function useReferee(code: string, round: BellsRound | undefined, enabled: boolean) {
  const board = useBellsSecret(code, enabled && !!round)?.board;
  const offset = useRef(0);
  offset.current = useServerOffset();
  const boardKey = board?.join(" ");
  const carol = carolOf(round?.carol);

  useEffect(() => {
    if (!enabled || !board || !carol) return;
    const line = notesOf(carol);
    let progress = 0;
    let mistakes = 0;
    let firstAt: number | undefined;
    let doneAt: number | undefined;
    return onChildAdded(ref(db(), `sessions/${code}/games/bells/round/presses`), (s) => {
      const p = s.val() as BellsPress;
      const note = board[p.i];
      if (doneAt !== undefined || note === undefined) return;
      firstAt ??= p.at;
      const ok = note === line[progress];
      if (ok) progress++;
      else { mistakes++; progress = note === line[0] ? 1 : 0; }
      if (progress === line.length) doneAt = p.at;
      // Only rings from the last couple of seconds: not the whole go again after a refresh.
      const fresh = p.at > Date.now() + offset.current - 2000;
      if (fresh) {
        ring(note);
        // the line, in time, once the last bell has rung out a little
        if (doneAt !== undefined) playLine(carol.id, 1.4);
      }
      void recordPress(code, { progress, mistakes, firstAt, doneAt: doneAt ?? null, last: { key: s.key!, i: p.i, ok, note } }).catch(() => {});
    });
  }, [code, enabled, boardKey, round?.startedAt]); // eslint-disable-line react-hooks/exhaustive-deps
}

/** Extra screens: ring each bell the main screen rang. Not the ring that was already there when the screen opened. */
function useEcho(round: BellsRound | undefined, enabled: boolean) {
  const last = round?.last;
  const heard = useRef(last?.key);
  useEffect(() => {
    if (!enabled || !last || last.key === heard.current) return;
    heard.current = last.key;
    ring(last.note);
  }, [enabled, last?.key]); // eslint-disable-line react-hooks/exhaustive-deps
}

/**
 * Backup controls for the main screen (the host phone does the same). Keys:
 *   R = restart the go     Esc or Backspace = back to players
 */
function StageControls({ code, round }: { code: string; round: BellsRound | undefined }) {
  const visible = useStageBarVisible();
  const restart = () => { if (round) void restartRound(code, round); };
  const back = () => void setDisplay(code, { step: "list" });

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      switch (e.key) {
        case "r": case "R": restart(); break;
        case "Escape": case "Backspace": back(); break;
        default: return;
      }
      e.preventDefault();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const tab = visible ? 0 : -1;
  return (
    <GameBar>
      {round && <button onClick={restart} tabIndex={tab}>↺ Restart</button>}
      <button onClick={back} tabIndex={tab}>← Players</button>
    </GameBar>
  );
}
