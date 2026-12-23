import { useServerNow } from "../../serverTime";
import type { Display, Session } from "../../types";
import { FlipClock } from "../../clock/FlipClock";
import { SafeImg } from "../../SafeImg";
import { GiftTag, Portrait, SantaHat } from "./Parts";
import { PAPERS, Present } from "./Present";
import { XmasTree } from "./XmasTree";
import { phaseOf, dataOf, guessedRight, isOpen, isTold, limitFor, nameOf, playersIn, presentFor, resultsOf, sentFor, ticking, timeLeft, upNow, wrappedFor } from "./data";

/**
 * Main screen. The hunt: the tree, a wrapped present landing under it for each one sent (never whose), and the clock. Then the
 * presents one at a time, wrapped with their tags and then open; all of them together to be judged; each guess, and whether it
 * was right; and the results. No giver is named before their reveal.
 */
export function Stage({ session }: { code: string; session: Session; display: Display; viewOnly: boolean }) {
  const now = useServerNow(ticking(session));
  const phase = phaseOf(session, now);
  const up = upNow(session), { reveal } = dataOf(session);
  if (phase === "results") return <Results session={session} />;
  if (phase === "guesses" && reveal) return <Guess key={reveal} session={session} to={reveal} />;
  if (phase === "guesses" || phase === "judging") return <Everything session={session} />;
  if (up) return isOpen(session, up) ? <Unwrapped session={session} to={up} /> : <Wrapped session={session} to={up} />;
  return <Hunt session={session} now={now} started={phase !== "before"} />;
}

const Label = ({ children }: { children: React.ReactNode }) => <div className="stage-label"><span>secret santa</span> · {children}</div>;
/** "2 of 6": which present this is. */
const Place = ({ session, to }: { session: Session; to: string }) => <Label>{playersIn(session).indexOf(to) + 1} of {playersIn(session).length}</Label>;
/** The paper goes by the order they're opened in. */
const paperOf = (session: Session, to: string) => playersIn(session).indexOf(to);

/** Where the presents land under the tree: left and width in %, how far up in vh. The first ones in front, then a row behind. */
const SPOTS: readonly (readonly [number, number, number])[] = [
  [2, 33, 0], [68, 27, 0], [36, 30, 0], [22, 24, 9], [56, 24, 10], [-9, 24, 10], [83, 24, 9], [40, 21, 17], [8, 21, 18], [70, 21, 18], [-16, 22, 0], [95, 22, 0],
];

function Hunt({ session, now, started }: { session: Session; now: number; started: boolean }) {
  const landed = wrappedFor(session).length;
  const left = started ? timeLeft(session, now) : limitFor(session);
  return (
    <main className="stage ss-hunt">
      <div className="ss-under">
        <XmasTree />
        {/* Unnamed, and their papers are not the ones they're opened in: nothing here says whose is whose. */}
        {Array.from({ length: Math.min(landed, SPOTS.length) }, (_, i) => {
          const [x, w, up] = SPOTS[i]!;
          return <div key={i} className="ss-gift" style={{ left: `${x}%`, width: `${w}%`, bottom: `${up}vh`, zIndex: 30 - up }}><Present paper={(i * 5 + 3) % PAPERS.length} /></div>;
        })}
      </div>
      <div className="ss-clock">
        <FlipClock ms={left} width="66vh" className="tv" />
        {started && <p>{left ? `${landed} of ${playersIn(session).length} wrapped` : "Come back. It's time to unwrap."}</p>}
      </div>
      <Label>find the best present in this house</Label>
    </main>
  );
}

function Wrapped({ session, to }: { session: Session; to: string }) {
  return (
    <main className="stage ss-wrapped" key={to}>
      <div className="ss-present">
        <Present paper={paperOf(session, to)} />
        <GiftTag to={nameOf(session, to)} message={presentFor(session, to).message} />
      </div>
      <Place session={session} to={to} />
    </main>
  );
}

function Unwrapped({ session, to }: { session: Session; to: string }) {
  const { photo, message } = presentFor(session, to);
  const paper = paperOf(session, to);
  return (
    <main className="stage ss-open">
      <div className="ss-lid"><Present paper={paper} part="lid" view="10 0 380 150" /></div>
      <div className="ss-photo">
        {photo ? <div className="td-pic"><SafeImg src={photo} alt={`${nameOf(session, to)}'s present`} /></div> : <p className="ss-nothing">There's nothing in it.</p>}
      </div>
      <div className="ss-body"><Present paper={paper} part="body" view="28 139 344 208" /></div>
      <GiftTag to={nameOf(session, to)} message={message} />
      <Place session={session} to={to} />
    </main>
  );
}

/** Columns for `n` things on a wide screen, and the height a row can have. */
function wall(n: number) {
  const cols = n <= 3 ? Math.max(1, n) : n === 4 ? 2 : n <= 6 ? 3 : n <= 8 ? 4 : n <= 10 ? 5 : n <= 12 ? 4 : 5;
  const rows = Math.ceil(n / cols);
  return { "--cols": cols, "--row": `${Math.min(39, (80 - (rows - 1) * 3) / rows)}vh` } as React.CSSProperties;
}

/** Every present that was sent, whole, with its tag's words and no giver: this is what's judged. */
function Everything({ session }: { session: Session }) {
  const sent = playersIn(session).filter((to) => sentFor(session, to));
  // Past ten the pictures need the room, and the tags have all been read out.
  const tags = sent.length <= 10;
  return (
    <main className="stage ss-judging">
      <div className="ss-wall" style={wall(sent.length)}>
        {sent.map((to) => {
          const { photo, message = "" } = tags ? presentFor(session, to) : { photo: presentFor(session, to).photo };
          return (
            <figure key={to} className={message.length > 45 ? "long" : undefined}>
              <div className="td-pic"><SafeImg src={photo!} alt={`${nameOf(session, to)}'s present`} /></div>
              <figcaption><b>To {nameOf(session, to)}</b>{message && <span>{message}</span>}</figcaption>
            </figure>
          );
        })}
      </div>
      <Label>best present wins</Label>
    </main>
  );
}

function Guess({ session, to }: { session: Session; to: string }) {
  const { guesses, santas } = dataOf(session);
  const who = guesses?.[to], santa = santas?.[to];
  const told = isTold(session, to), right = guessedRight(session, to);
  const { photo } = presentFor(session, to);
  return (
    <main className="stage ss-verdict">
      <figure className="ss-was">
        <div className="td-pic">{photo ? <SafeImg src={photo} alt={`${nameOf(session, to)}'s present`} /> : <span className="ss-none">Nothing.</span>}</div>
        <figcaption>To {nameOf(session, to)}</figcaption>
      </figure>
      <figure>
        <Portrait session={session} uid={who} state={told ? (right ? "right" : "wrong") : undefined} />
        <figcaption>{nameOf(session, to)} guessed {nameOf(session, who)}</figcaption>
      </figure>
      {told && !right && (
        <figure className="ss-truth">
          <Portrait session={session} uid={santa} />
          <figcaption>{santa && session.players?.[santa] ? `It was ${nameOf(session, santa)}` : "They've gone home"}</figcaption>
        </figure>
      )}
      <Place session={session} to={to} />
    </main>
  );
}

/** Everyone at once, best first. The points land from the lowest up; then the best Santa's frame glows and the hat drops on. */
function Results({ session }: { session: Session }) {
  const rows = resultsOf(session);
  return (
    <main className="stage ss-judging ss-results">
      <div className="ss-wall" style={{ ...wall(rows.length), "--n": rows.length } as React.CSSProperties}>
        {rows.map((r, i) => (
          <figure key={r.by} className={r.best ? "best" : undefined} style={{ "--turn": rows.length - 1 - i } as React.CSSProperties}>
            <div className="ss-pair">
              <Portrait session={session} uid={r.by}>{r.best && <SantaHat className="ss-hat" />}</Portrait>
              <div className="td-pic ss-gave">{r.photo ? <SafeImg src={r.photo} alt={`${nameOf(session, r.by)}'s present`} /> : <span className="ss-none">Nothing.</span>}</div>
              <span className="ss-points">{r.points}{r.bonus && <i>+1</i>}</span>
            </div>
            <figcaption>
              <b>{nameOf(session, r.by)}</b>
              <span>to {nameOf(session, r.to)}</span>
              {r.best && <span className="ss-title">Best Secret Santa</span>}
            </figcaption>
          </figure>
        ))}
      </div>
      <Label>+1 for guessing your Santa</Label>
    </main>
  );
}
