import { useEffect, useRef, useState } from "react";
import { enterPoints } from "../../scoreboard/data";
import { ordinal, workOut } from "../../scoreboard/measured";
import { LockedLine, useTaskLock } from "../../scoreboard/partyLock";
import { activeTaskId } from "../../scoreboard/tasks";
import { useServerNow } from "../../serverTime";
import { setDisplay } from "../../session";
import { store } from "../../store";
import { Toggle } from "../../Toggle";
import type { BellsRound, Display, Session } from "../../types";
import { CAROLS, carolOf, labelOf, notesOf } from "./carols";
import { elapsedOf, formatTime, newRound, press, restartRound, roundOf, startRound, useBellsSecret } from "./data";
import { Handbells } from "./Handbells";

/** The host's phone, above the player list: set up a go, then follow it. */
export function HostLobby({ code, session, display }: { code: string; session: Session; display: Display }) {
  const round = roundOf(session);
  return round
    ? <RoundControls code={code} session={session} display={display} round={round} />
    : <Setup code={code} session={session} />;
}

const shuffle = <T,>(xs: T[]) => xs.map((x) => [Math.random(), x] as const).sort(([a], [b]) => a - b).map(([, x]) => x);

/** The carol the host picked last, kept in this browser so the next go (or a reload) starts from it. */
const CAROL_KEY = "bells-carol";

function Setup({ code, session }: { code: string; session: Session }) {
  const players = Object.entries(session.players ?? {}).sort(([, x], [, y]) => (x.joinedAt ?? 0) - (y.joinedAt ?? 0));
  const played = session.games?.bells?.played ?? {};
  const [player, setPlayer] = useState<string>();
  const [carolId, setCarolId] = useState(() => carolOf(store.get(CAROL_KEY) ?? "")?.id ?? CAROLS[0]!.id);
  useEffect(() => { store.set(CAROL_KEY, carolId); }, [carolId]);
  const carol = carolOf(carolId)!;
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();
  const lock = useTaskLock();
  const [lockTapped, setLockTapped] = useState(false);
  const ready = !!player && !!session.players?.[player];

  function pickRandom() {
    const ids = players.map(([uid]) => uid);
    setPlayer([...shuffle(ids.filter((uid) => !played[uid])), ...shuffle(ids.filter((uid) => played[uid]))][0]);
  }

  async function start() {
    if (!ready || !player) return;
    if (lock.locked) { setLockTapped(true); return; }
    setBusy(true);
    setError(undefined);
    try { await startRound(code, player, carol); }
    catch { setError("Couldn't start the go. Try again."); setBusy(false); }
  }

  return (
    <div className="bells-setup">
      <div className="remote-head">
        <h3>1. Who rings?</h3>
        <button className="link" disabled={players.length === 0} onClick={pickRandom}><span className="link-icon">🎲</span>Pick at random</button>
      </div>
      {players.length === 0 && <p className="muted small">Waiting for contestants to join…</p>}
      <div className="choices two">
        {players.map(([uid, p]) => (
          <button key={uid} className={uid === player ? "active" : ""} aria-pressed={uid === player} onClick={() => setPlayer(uid)}>
            {p.name}{played[uid] && <span className="played">played</span>}
          </button>
        ))}
      </div>

      <h3>2. Which carol?</h3>
      <div className="choices two">
        {CAROLS.map((c) => (
          <button key={c.id} className={c.id === carolId ? "active" : ""} aria-pressed={c.id === carolId} onClick={() => setCarolId(c.id)}>{c.name}</button>
        ))}
      </div>
      <p className="muted small">
        {carol.line.length} notes on {new Set(notesOf(carol)).size} bells: {notesOf(carol).map(labelOf).join(" ")}. The other bells are decoys, and every go gets a fresh table.
        Give everyone the same carol, so the times compare.
      </p>

      <button className="big" disabled={!ready || busy} onClick={() => void start()}>{busy ? "Starting…" : "Start Ring the bells"}</button>
      {lock.locked && lockTapped && <LockedLine what="the bells stay as they ended" to="give someone a go" />}
      {error && <p className="error">{error}</p>}
    </div>
  );
}

/** A go in play: how it's going, the table with its notes (the host may see them; the player can't), restart, and on to the next. */
function RoundControls({ code, session, display, round }: { code: string; session: Session; display: Display; round: BellsRound }) {
  const name = session.players?.[round.player]?.name ?? "?";
  const carol = carolOf(round.carol);
  const board = useBellsSecret(code, true)?.board;
  const done = !!round.doneAt;
  const now = useServerNow(!!round.firstAt && !done);
  const time = formatTime(elapsedOf(round, now));
  const mistakes = round.mistakes ?? 0;
  const restarts = mistakes === 1 ? "1 restart" : `${mistakes} restarts`;
  const midway = !!round.firstAt && !done;
  const total = carol?.line.length ?? 0;
  // Off by default: the host's copy of the table is a picture, unless they switch on ringing it (to test, or to demonstrate).
  const [ringing, setRinging] = useState(false);
  const [pressError, setPressError] = useState<string>();
  const saved = useSavedGo(code, session, round);
  const end = () => {
    if (midway && !confirm(`End ${name}'s go? They haven't finished.${saved ? " They'll get a DQ." : ""}`)) return;
    if (midway) saved?.disqualify();
    void newRound(code);
  };

  return (
    <div className="bells-setup bells-round">
      <h3>{name} at the bells</h3>
      <p className="muted small">{carol?.name}: {carol && notesOf(carol).map(labelOf).join(" ")}</p>
      <p className="box-wait">
        {done ? `✓ Done in ${time}, with ${restarts}.`
          : round.firstAt ? <>⏱ <span className="bells-time">{time}</span> · {round.progress ?? 0} of {total} notes · {restarts}</>
          : `Waiting for ${name}'s first ring…`}
      </p>
      {done && saved?.line && <p className="muted small">{saved.line}</p>}
      {display.step !== "bells" && (
        <button onClick={() => void setDisplay(code, { step: "bells" })}>Show it on the big screen</button>
      )}
      <div className="toggles">
        <Toggle label="Let me ring the bells" on={ringing} onChange={setRinging} />
      </div>
      {/* the host's copy of the table, notes and all: a picture to follow along on, or real bells while the switch is on */}
      {board && (ringing
        ? <Handbells notes={board} last={round.last} onPress={(i) => { setPressError(undefined); void press(code, i).catch((e: Error) => setPressError(`That ring didn't go through (${e.message}).`)); }} disabled={done} />
        : <Handbells notes={board} last={round.last} />)}
      {pressError && <p className="error">{pressError}</p>}
      <div className="steps two">
        <button onClick={() => { if (!midway || confirm(`Restart ${name}'s go? The clock goes back to zero.`)) void restartRound(code, round); }}>↺ Restart</button>
        <button onClick={end}>Next go</button>
      </div>
    </div>
  );
}

/**
 * A finished go, saved as the player's time on the task (the latest go counts) when the task is on the run of
 * show and the player is on the scoreboard. `line` says where it puts them; `disqualify` saves a go ended before
 * the end as a DQ. Played ad hoc, nothing is saved.
 */
function useSavedGo(code: string, session: Session, round: BellsRound) {
  const board = session.scoreboard;
  const id = activeTaskId(session);
  const task = id ? board?.tasks?.[id] : undefined;
  const contestant = session.players?.[round.player]?.contestant;
  const onBoard = !!task && !!contestant && !!board?.contestants?.[contestant];
  // Their time from an earlier go, as it stood when this go was set up.
  const earlier = useRef<{ startedAt: number; ms?: number }>();
  if (onBoard && earlier.current?.startedAt !== round.startedAt) earlier.current = { startedAt: round.startedAt, ms: task.results?.[contestant] };
  const ms = round.doneAt && round.firstAt ? Math.floor((round.doneAt - round.firstAt) / 100) * 100 : undefined;
  const onScreen = session.display?.step === "scoreboard";

  // Saved once per go, so a time the host fixes on the points page afterwards isn't put back.
  const savedGo = useRef<number>();
  useEffect(() => {
    if (!onBoard || ms === undefined || savedGo.current === round.startedAt) return;
    savedGo.current = round.startedAt;
    if (task.results?.[contestant] === ms && !task.dq?.[contestant]) return;
    void enterPoints(code, board, onScreen, id!, { results: { [contestant]: ms }, dq: { [contestant]: null } });
  }, [onBoard, ms, task, contestant, code, board, onScreen, id, round.startedAt]);

  if (!onBoard) return undefined;
  const disqualify = () => void enterPoints(code, board, onScreen, id!, { dq: { [contestant]: true } });
  if (ms === undefined || task.results?.[contestant] !== ms) return { disqualify };
  const was = earlier.current?.ms;
  const replacing = was !== undefined && was !== ms ? `, replacing ${formatTime(was)}` : "";
  const worked = workOut(task);
  const place = worked.place[contestant];
  const out = Object.keys(task.results ?? {}).filter((c) => !task.dq?.[c]).length;
  return { line: `Saved for the scoreboard${replacing}${place ? `: ${ordinal(place)} fastest of ${out} so far.` : "."}`, disqualify };
}
