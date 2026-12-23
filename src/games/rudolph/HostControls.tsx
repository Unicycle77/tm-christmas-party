import { useRef, useState, type MouseEvent } from "react";
import { FlipClock } from "../../clock/FlipClock";
import { WINDOW, centred, cropFill } from "../../scoreboard/crop";
import { list } from "../../scoreboard/tasks";
import { enterPoints, type TaskEntry } from "../../scoreboard/data";
import { ordinal } from "../../scoreboard/measured";
import { LockState, LockedLine, useTaskLock } from "../../scoreboard/partyLock";
import { useServerNow, useServerOffset } from "../../serverTime";
import { setDisplay } from "../../session";
import { Toggle } from "../../Toggle";
import type { Session } from "../../types";
import { PIN_EVERY_MS, PIN_MS, closed, endNow, running, sentCount, setTurned, startRound, started, turnedOf, useMoment } from "./data";
import { nameIn, noseOf, photoKey, placed, saveNose, wearNoses, winnersOf } from "./noses";
import { RedNose } from "./Rudolph";
import { rudolphStandings } from "./standings";

/** No one-at-a-time look: every nose goes on the one poster. */
export function HostPlayer() { return null; }
export function HostLobby() { return null; }

/**
 * Host: puts each nose's distance on the task's Points, with a DQ for anyone who never tapped, and starts pinning them on
 * the TV. Only guests with neither yet: what the host changed there stays. On a completed party nothing is entered.
 */
function pinThem(code: string, session: Session, offset: number, locked: boolean) {
  const board = session.scoreboard;
  const [id, task] = Object.entries(board?.tasks ?? {}).find(([, t]) => t.game === "rudolph") ?? [];
  if (id && task && !locked) {
    const { noses, missed } = rudolphStandings(session, task);
    const patch: TaskEntry = { results: {}, dq: {} };
    for (const r of noses) if (r.contestant && task.results?.[r.contestant] === undefined) patch.results![r.contestant] = r.off!;
    for (const r of missed) if (r.contestant && task.results?.[r.contestant] === undefined && task.given?.[r.contestant] === undefined) patch.dq![r.contestant] = true;
    if (Object.keys(patch.results!).length || Object.keys(patch.dq!).length) void enterPoints(code, board, session.display?.step === "scoreboard", id, patch);
  }
  return setDisplay(code, { step: "noses", revealAt: Date.now() + offset });
}

/**
 * The round, where the gold "next thing" sits on the task page. Before: the clock, the harder round's switch and "Your time
 * starts now". During: who has tapped, and "End now". After: "▶ Pin the noses", then "Light his nose" once they're all on,
 * pressed in while it's lit, then "Give Priya the red nose". Under it every nose, closest first, with its inches, place and points.
 */
export function Round({ code, session }: { code: string; session: Session }) {
  const offset = useServerOffset();
  const { moment, left } = useMoment(session);
  const lock = useTaskLock();
  const [tapped, setTapped] = useState(false);
  const display = session.display ?? { step: "list" as const };
  const up = display.step === "noses" && display.revealAt !== undefined;
  const now = useServerNow(up && !display.numbers);
  const guarded = (go: () => void) => () => { if (lock.locked) setTapped(true); else go(); };

  if (!closed(session)) {
    const live = running(session);
    const players = Object.keys(session.players ?? {}).length;
    return (
      <div className="fc-round">
        <FlipClock ms={left} width="215px" />
        {live ? (
          <>
            <p className="muted small">{moment === "ready" ? "Eyes on their phones…" : moment === "look" ? "The reindeer are showing…" : `Dark. ${sentCount(session)} of ${players} tapped.`}</p>
            <div className="row fc-round-links"><button className="link" onClick={guarded(() => void endNow(code, offset))}>End now</button></div>
          </>
        ) : (
          <>
            <div className="toggles"><Toggle label="Harder: phones upside down in the dark" on={turnedOf(session)}
              onChange={(on) => guarded(() => void setTurned(code, on))()} /></div>
            <button className="big" disabled={started(session)} onClick={guarded(() => void startRound(code, session, offset))}>Your time starts now</button>
          </>
        )}
        {lock.locked && tapped && <LockedLine what="the noses stay where they are" />}
      </div>
    );
  }

  const { noses, missed } = rudolphStandings(session);
  const pinned = !up || now - display.revealAt! >= (noses.length - 1) * PIN_EVERY_MS + PIN_MS;
  const lit = up && !!display.numbers;
  const given = lit && !!display.out;
  // The closest (or everyone who tied) with a place on the scoreboard, and which of them have no spot for the nose yet.
  const winners = winnersOf(session);
  const missing = winners.filter((id) => !placed(noseOf(session, id)));
  const worn = winners.length > 0 && winners.every((id) => session.games?.rudolph?.worn?.[id]);
  const give = () => {
    if (given) { const { out: _, ...d } = display; return void setDisplay(code, d); }
    // A completed party shows who wore it that night; nobody new gets one.
    if (lock.locked && !worn) return setTapped(true);
    void Promise.all([!worn && wearNoses(code, session, winners), setDisplay(code, { ...display, out: 1 })]);
  };
  return (
    <div className="gb-round">
      {!up ? <button className="big" onClick={() => void pinThem(code, session, offset, lock.locked)}>▶ Pin the noses</button>
        : !lit || !winners.length
          ? <button className={lit ? "big pressed" : "big"} aria-pressed={lit} disabled={!pinned && !lit}
              onClick={() => { const { numbers: _, ...d } = display; void setDisplay(code, lit ? d : { ...display, numbers: true }); }}>🔴 Light his nose</button>
          : <button className={given ? "big pressed" : "big"} aria-pressed={given} disabled={missing.length > 0 && !given && !lock.locked}
              onClick={give}>🔴 Give {list(winners.map((id) => nameIn(session, id)))} the red nose</button>}
      {lit && lock.locked && tapped && <LockedLine what="nobody new gets the red nose" />}
      {lit && !lock.locked && winners.map((id) => <PlaceNose key={id} code={code} session={session} id={id} />)}
      {!noses.length && <p className="muted small">Nobody tapped.</p>}
      {up && (
        <>
          <p className="muted small">Closest first · 5, 4, 3, 2, 1 on Points<LockState /></p>
          <ul className="ranked-list">
            {[...noses].reverse().map((r) => (
              <li key={r.uid}>
                <span className="who">{r.name}</span>
                <span className="len">
                  <b>{r.off} in off</b>
                  <span className={r.won ? "rank win" : "rank"}>{r.dq ? "DQ" : `${ordinal(r.place!)}${r.points !== undefined ? ` · ${r.points}` : ""}`}</span>
                </span>
              </li>
            ))}
            {missed.map((r) => (
              <li key={r.uid}>
                <span className="who">{r.name}<span className="sub warn">Never tapped</span></span>
                <span className="len"><span className="rank">{r.dq ? "DQ" : ""}</span></span>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}

/**
 * Where the winner's red nose goes. The big screen finds their nose in the headshot by itself, so this is only a quiet "Move the
 * nose"; when it found no face, or hasn't said yet, the headshot is here for the host to tap. A tap moves it straight away.
 */
function PlaceNose({ code, session, id }: { code: string; session: Session; id: string }) {
  const [open, setOpen] = useState(false);
  const photo = useRef<HTMLImageElement>(null);
  const contestant = session.scoreboard?.contestants?.[id];
  const nose = noseOf(session, id);
  const name = nameIn(session, id);
  if (!contestant?.photo) return null;
  if (placed(nose) && !open) return <button className="link" onClick={() => setOpen(true)}>Move {name}'s nose</button>;
  const tap = (e: MouseEvent) => {
    const img = photo.current;
    if (!img?.naturalWidth) return;
    const box = e.currentTarget.getBoundingClientRect();
    const ratio = img.naturalWidth / img.naturalHeight;
    const crop = contestant.crop ?? centred(ratio);
    void saveNose(code, id, {
      of: photoKey(contestant.photo!), ratio,
      x: crop.x + ((e.clientX - box.left) / box.width) * crop.w,
      y: crop.y + ((e.clientY - box.top) / box.height) * crop.h,
      // The size it was, or a tenth of the frame's width: about right for a face that fills it.
      r: nose?.r ?? crop.w * 0.1,
    });
  };
  return (
    <div className="rn-place">
      <p className="muted small">{placed(nose) ? `Tap ${name}'s nose.` : nose ? `Couldn't find ${name}'s nose. Tap it.` : `Finding ${name}'s nose. Or tap it yourself.`}</p>
      <div className="rn-place-photo" style={{ ...cropFill(contestant.photo, contestant.crop), aspectRatio: WINDOW }} role="button" aria-label={`${name}'s headshot: tap their nose`} onClick={tap}>
        <RedNose nose={nose} contestant={contestant} className="rn-placed" />
        <img ref={photo} src={contestant.photo} alt="" hidden />
      </div>
      {placed(nose) && open && <button className="link" onClick={() => setOpen(false)}>Done</button>}
    </div>
  );
}
