import { useState } from "react";
import { FlipClock } from "../../clock/FlipClock";
import { LockedLine, LockState, useTaskLock } from "../../scoreboard/partyLock";
import { useServerNow } from "../../serverTime";
import type { Display, Session } from "../../types";
import { clock } from "../advent/clock";
import { MIN_GUESTS, allTogether, backToStage, dataOf, guessers, guestsReady, guess, hasGuessed, isOpen, isTold, limitFor, nameOf, nextUp, phaseOf, playersIn, pointsFor, presentFor, putUp, rank, rankAgain, santaOf, sentFor, settling, showGuess, showResults, startHunt, stopClock, tellSanta, ticking, timeLeft, toRank, unwrap, upNow, useDraw, type Draw } from "./data";
import "../advent/advent.css";
import "./secretSanta.css";

type Guard = (go: () => unknown) => () => void;
type Part = { code: string; session: Session; guard: Guard };

/**
 * The host's page, one gold button at a time. "Your time starts now" draws the names. After the hunt, each present goes up and
 * its recipient unwraps it and guesses from their own phone (the host can do either for them). Then all the presents together,
 * to tap in order; then each guess and its verdict; then the results. Nothing on this page says who gave what before the TV
 * does, since the host is judging. `quiet`: gold is on "Show the task".
 */
export function HostLobby({ code, session, display, quiet = false }: { code: string; session: Session; display: Display; quiet?: boolean }) {
  const now = useServerNow(ticking(session));
  const draw = useDraw(code);
  const lock = useTaskLock();
  const [tapped, setTapped] = useState(false);
  const guard: Guard = (go) => () => { if (lock.locked) setTapped(true); else void go(); };
  const phase = phaseOf(session, now);
  const part = { code, session, guard };
  return (
    <section className="host-doors host-santa">
      {phase !== "before" && display.step !== "santa" && <button onClick={() => void backToStage(code)}>Put Secret Santa back on the big screen</button>}
      {phase === "before" ? <Before {...part} now={now} quiet={quiet} />
        : phase === "hunting" ? <Hunting {...part} now={now} draw={draw} />
        : phase === "unwrapping" ? <Unwrapping {...part} wait={settling(session, now)} />
        : phase === "judging" ? <Judging {...part} />
        : phase === "guesses" ? <Guesses {...part} draw={draw} />
        : <p className="muted">🎅 Everyone knows who it was. The points are below<LockState /></p>}
      {(phase === "judging" || phase === "results" || (phase === "unwrapping" && !upNow(session))) && (
        <button className="link" onClick={guard(() => {
          if (confirm("Start again? Every present, guess and point here goes, new names are drawn and the clock starts straight away.")) return startHunt(code, session, now - Date.now());
        })}>Start again…</button>
      )}
      {lock.locked && tapped && <LockedLine what="the presents stay as they are" />}
    </section>
  );
}

function Before({ code, session, guard, now, quiet }: Part & { now: number; quiet: boolean }) {
  const enough = guestsReady(session).length >= MIN_GUESTS;
  return (
    <>
      <button className={quiet ? undefined : "big"} disabled={!enough} onClick={guard(() => startHunt(code, session, now - Date.now()))}>{enough ? "Your time starts now" : "Waiting for contestants"}</button>
      <p className="muted small">Draws the names and starts the clock: {clock(limitFor(session))} to find a present and write its tag. Anyone who arrives after that watches this one<LockState /></p>
    </>
  );
}

function Hunting({ code, session, guard, now, draw }: Part & { now: number; draw: Draw | undefined }) {
  const players = playersIn(session);
  const wrapped = players.filter((to) => presentFor(session, to).wrapped).length;
  // Who hasn't wrapped yet, never who for: the host is judging.
  const still = Object.entries(draw ?? {}).filter(([by, to]) => session.players?.[by] && !presentFor(session, to).wrapped).map(([by]) => nameOf(session, by)).sort();
  return (
    <>
      <div className="fc-round"><FlipClock ms={timeLeft(session, now)} width="215px" /></div>
      <p className="muted">{wrapped} of {players.length} wrapped{still.length > 0 && `. Still looking: ${still.join(", ")}`}</p>
      <button className="link" onClick={guard(() => { if (!still.length || confirm(`Stop the clock now? ${still.length === 1 ? `${still[0]} hasn't` : `${still.length} people haven't`} wrapped anything yet.`)) return stopClock(code, now); })}>Stop the clock</button>
    </>
  );
}

function Unwrapping({ code, session, guard, wait }: Part & { wait: boolean }) {
  const up = upNow(session);
  if (up && (!isOpen(session, up) || !hasGuessed(session, up))) {
    const name = nameOf(session, up);
    const open = isOpen(session, up);
    return (
      <>
        <h2 className="contestant">{name}'s present</h2>
        <p className="muted">{open ? `Unwrapped. ${name} is guessing who it was.` : `${name} reads the tag out loud and taps to unwrap it.`}</p>
        <button className="link" onClick={guard(() => open ? guess(code, up, "") : unwrap(code, up))}>{open ? `Skip ${name}'s guess` : `Unwrap it for ${name}`}</button>
      </>
    );
  }
  const next = nextUp(session);
  return (
    <>
      {next ? <button className="big" disabled={wait} onClick={guard(() => putUp(code, next))}>{wait ? "Last photos coming in…" : `${up ? "Next" : "First"} present: ${nameOf(session, next)}'s`}</button>
        : <button className="big" onClick={guard(() => allTogether(code))}>All the presents together</button>}
      <p className="muted small">{up || !next ? "The guesses stay secret until after you've judged" : "Get everyone back to the big screen first"}<LockState /></p>
    </>
  );
}

/** The presents as tiles, best first: a tap gives it the next place, another tap takes it back. */
function Judging({ code, session, guard }: Part) {
  const [picked, setPicked] = useState<string[]>([]);
  const sent = playersIn(session).filter((to) => sentFor(session, to));
  const max = toRank(session);
  const ranking = picked.filter((to) => sent.includes(to));
  const done = ranking.length === max;
  const tap = (to: string) => setPicked(ranking.includes(to) ? ranking.filter((id) => id !== to) : done ? ranking : [...ranking, to]);
  const COUNT = ["", "the best", "the two best", "the three best", "the four best"];
  if (!sent.length) return <><p className="muted">Nobody sent a present.</p><button className="big" onClick={guard(() => rank(code, []))}>On to the guesses</button></>;
  return (
    <>
      <p className="door-behind"><b>Best present first</b>Tap {COUNT[max]}{max > 1 ? ", in order." : "."}</p>
      <ul className="door-photos ss-tiles">
        {sent.map((to) => {
          const on = ranking.includes(to);
          return (
            <li key={to}>
              <button className={on ? "on" : undefined} aria-pressed={on} onClick={() => tap(to)}>
                <img src={presentFor(session, to).photo} alt="" /><span>To {nameOf(session, to)}</span>
                {(on || done) && <b className={on ? "ss-rank" : "ss-rank rest"}>{pointsFor(session, to, ranking)}</b>}
              </button>
            </li>
          );
        })}
      </ul>
      <button className="big" disabled={!done} onClick={guard(() => rank(code, ranking))}>{done ? "✓ That's the order" : `Tap ${ranking.length ? "the next best" : "the best one"}`}</button>
      <p className="muted small">Tap one again to take it back. The points stay off the big screen until the end<LockState /></p>
    </>
  );
}

function Guesses({ code, session, guard, draw }: Part & { draw: Draw | undefined }) {
  const { reveal, guesses } = dataOf(session);
  const all = guessers(session);
  const at = reveal && all.includes(reveal) ? reveal : undefined;
  const told = !!at && isTold(session, at);
  const next = all.find((to) => !isTold(session, to) && to !== at);
  const poss = (to: string) => `${nameOf(session, to)}'s`;
  return (
    <>
      {at && !told ? (
        <>
          <h2 className="contestant">{nameOf(session, at)} guessed {nameOf(session, guesses?.[at])}</h2>
          <button className="big" disabled={!draw} onClick={guard(() => tellSanta(code, at, draw!))}>Was it {nameOf(session, guesses?.[at])}?</button>
        </>
      ) : (
        <>
          {at && <h2 className="contestant">{dataOf(session).santas?.[at] === guesses?.[at] ? `${nameOf(session, at)} got it right` : `It was ${santaOf(draw ?? {}, at) ? nameOf(session, santaOf(draw!, at)) : "someone who's left"}`}</h2>}
          {next ? <button className="big" onClick={guard(() => showGuess(code, next))}>Show {poss(next)} guess</button>
            : <button className="big" disabled={!draw} onClick={guard(() => showResults(code, session, draw!))}>Show the results</button>}
        </>
      )}
      <p className="muted small">A right guess is a bonus point<LockState /></p>
      {!all.some((to) => isTold(session, to)) && <button className="link" onClick={guard(() => rankAgain(code))}>← Change the order</button>}
    </>
  );
}
