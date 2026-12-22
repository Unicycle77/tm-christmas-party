import { Framed } from "../../Framed";
import { SafeImg } from "../../SafeImg";
import { useServerNow } from "../../serverTime";
import type { Display, Session } from "../../types";
import { Tally } from "../secretTasks/Tally";
import { allJudged, beatOf, dataOf, guestAt, judged, lineupOf, nothingFrom, promptOf, roundAt, sittingOut, standingsOf, ticking, winnerOf, type Beat } from "./data";
import { DOOR_NUMBERS } from "./doors";
import { Tree } from "./Tree";
import { clock } from "./clock";

/**
 * Main screen. While the doors open: the tree with everyone's face in the door they're at (never the prompt), "Look at your
 * phone." and the time to the next one. Then the judging: a door's prompt, its photos one at a time and all together,
 * lettered until the host picks and named after; and between doors the tree again, filling with the winners.
 */
export function Stage({ session }: { code: string; session: Session; display: Display; viewOnly: boolean }) {
  const now = useServerNow(ticking(session));
  const beat = beatOf(session);
  if (beat) return <Judging session={session} beat={beat} />;
  const round = roundAt(session, now);
  if (round.phase === "opening") return <Opening session={session} now={now} />;
  return <Winners session={session} started={round.phase === "judging"} />;
}

const nameOf = (session: Session, uid: string) => session.players?.[uid]?.name ?? "";

function Opening({ session, now }: { session: Session; now: number }) {
  const { round, rounds, left, held } = roundAt(session, now);
  const out = sittingOut(session, round).map((uid) => nameOf(session, uid));
  return (
    <main className="stage tree-stage">
      <Tree inside={(n) => {
        const uid = guestAt(session, n, round);
        const c = uid && session.players?.[uid]?.contestant;
        return uid ? { name: nameOf(session, uid), photo: c ? session.scoreboard?.contestants?.[c]?.photo : undefined } : undefined;
      }} />
      <section className="tree-side">
        <h1>Your door is open</h1>
        <p>Look at your phone.</p>
        <h2>{held ? "Paused" : round + 1 < rounds ? "Next door in" : "Last door. Time's up in"}</h2>
        <p className="tree-clock">{clock(left)}</p>
        {out.length > 0 && <p className="tree-out">Sitting out: {out.join(", ")}</p>}
      </section>
    </main>
  );
}

function Winners({ session, started }: { session: Session; started: boolean }) {
  const standings = standingsOf(session);
  const done = DOOR_NUMBERS.filter((n) => judged(session, n));
  // the door that has just been judged: the last one the host had open
  const last = dataOf(session).last;
  const fresh = last && judged(session, last) ? last : undefined;
  const lit = allJudged(session);
  const winner = fresh && winnerOf(session, fresh);
  const title = !started ? "Advent calendar" : !fresh ? "Time's up" : winner ? `${winner.name} wins door ${fresh}` : `Nobody wins door ${fresh}`;
  return (
    <main className="stage tree-stage">
      <Tree lit={lit} inside={(n) => {
        if (!judged(session, n)) return undefined;
        const w = winnerOf(session, n);
        return w ? { name: w.name, photo: w.photo, fresh: n === fresh } : { name: "Nobody", empty: true };
      }} />
      <section className="tree-side">
        <h1>{title}</h1>
        {!started && <p>Six doors. Three minutes each.</p>}
        {started && !done.length && <p>Come back. The TASKMASTER is ready to judge.</p>}
        {standings.length > 0 && (
          <>
            <h2>{lit ? "Doors won, final count" : "Doors won"}</h2>
            <ul>{standings.map((s) => <li key={s.uid} className={lit && s.n === standings[0]!.n ? "most" : undefined}><span>{s.name}</span><Tally n={s.n} /></li>)}</ul>
          </>
        )}
      </section>
    </main>
  );
}

/** A door's prompt across the top: its number on door card, and the words on paper. */
const Prompt = ({ session, door, big = false }: { session: Session; door: number; big?: boolean }) => (
  <p className={big ? "door-prompt big" : "door-prompt"}><b className={`card-${door % 4}`}>{door}</b><span>{promptOf(session, door)}</span></p>
);

function Judging({ session, beat }: { session: Session; beat: Beat }) {
  const { door } = beat;
  if (beat.show === "photo") {
    return (
      <main className="stage">
        <Framed key={beat.entry.photo}>
          {(setRatio) => (
            <SafeImg src={beat.entry.photo} alt={`Photo ${beat.entry.letter}`}
              onLoad={(e) => setRatio(e.currentTarget.naturalWidth / e.currentTarget.naturalHeight)} onFail={() => setRatio(4 / 3)} />
          )}
        </Framed>
        <div className="stage-label"><span>{beat.entry.letter}</span> · {promptOf(session, door)}</div>
      </main>
    );
  }
  if (beat.show === "prompt") return <main className="stage"><Prompt session={session} door={door} big /></main>;
  const named = judged(session, door);
  const winner = winnerOf(session, door);
  const cells = [
    ...lineupOf(session, door).map((e) => ({ key: e.uid, photo: e.photo as string | undefined, label: named ? e.name : e.letter, won: e.uid === winner?.uid })),
    // Who sent nothing would be a clue, so they only turn up with the names.
    ...(named ? nothingFrom(session, door).map((name) => ({ key: name, photo: undefined, label: name, won: false })) : []),
  ];
  const cols = cells.length <= 3 ? Math.max(1, cells.length) : cells.length === 4 ? 2 : cells.length <= 6 ? 3 : cells.length <= 12 ? 4 : 5;
  const rows = Math.ceil(cells.length / cols);
  return (
    <main className="stage judging-stage">
      <Prompt session={session} door={door} />
      <ul className="judging" style={{ "--cols": cols, "--rows": rows } as React.CSSProperties}>
        {cells.map((c) => (
          <li key={c.key} className={c.won ? "won" : undefined}>
            <div>{c.photo ? <SafeImg src={c.photo} alt={c.label} /> : <span>Nothing.</span>}</div>
            <p>{c.label}</p>
          </li>
        ))}
      </ul>
    </main>
  );
}
