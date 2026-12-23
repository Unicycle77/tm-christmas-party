import type { CSSProperties } from "react";
import { FlipClock } from "../../clock/FlipClock";
import { list } from "../../scoreboard/tasks";
import { TaskCard } from "../../TaskCard";
import type { Display, Session } from "../../types";
import { nameIn, nosesWorn } from "./noses";
import { PIN_EVERY_MS, PIN_MS, RUDOLPH_WORDS, closed, rudolphTask, seedOf, turnedOf, useMoment } from "./data";
import { H, NOSE_R, W, noseIn, onWall } from "./poster";
import { PinnedNose, RedNose, RudolphPoster } from "./Rudolph";
import { FramedHeadshot } from "../secretSanta/Parts";
import { rudolphStandings, type NoseStanding } from "./standings";

/**
 * While they play: "Eyes on your phones" until the lights go out (never the reindeer: a second look would be cheating), then the
 * show's clock. Before and after, the task's words, with the stamp once the time's up.
 */
export function Collecting({ session }: { code: string; session: Session; viewOnly: boolean }) {
  const { moment, left } = useMoment(session);
  if (moment === "ready" || moment === "look") {
    return (
      <div className="rn-eyes">
        <h1>Eyes on your phones</h1>
        <p>{turnedOf(session) ? "Find the reindeer with no nose. In the dark, phone upside down, tap where it goes." : "Find the reindeer with no nose. In the dark, tap where it goes."}</p>
      </div>
    );
  }
  if (moment === "dark") return <FlipClock ms={left} width="93vh" className="tv" />;
  return <TaskCard lines={["", rudolphTask(session)?.text ?? RUDOLPH_WORDS]}>{closed(session) && <span className="stamp all-in">✓ All submitted</span>}</TaskCard>;
}

/** The wall the poster hangs on, in the poster's units: room each side for the name tags. */
const WALL = { x: -700, y: -50, w: 2400, h: H + 100 };
const pct = (n: number, of: number) => `${(n / of) * 100}%`;
/** The tags' inner edges, where their strings start. */
const LEFT = -230, RIGHT = W + 230;

/** A tag each, half down either side by where the noses are, top to bottom in the noses' order, so the strings hardly cross. */
function tagged(noses: NoseStanding[]) {
  const spots = noses.map((r, i) => ({ r, i, at: onWall(r.spot!) }));
  const across = [...spots].sort((a, b) => a.at.x - b.at.x);
  const half = Math.ceil(across.length / 2);
  const down = (side: typeof spots, left: boolean) => [...side].sort((a, b) => a.at.y - b.at.y)
    .map((s, k, all) => ({ ...s, left, tagY: (H * (k + 1)) / (all.length + 1) }));
  return [...down(across.slice(0, half), true), ...down(across.slice(half), false)];
}

/**
 * The reveal: the herd on its poster, Rudolph's nose missing, and every guest's nose flying in, the furthest off first, each on
 * a string to its paper name tag. "Light his nose" then lights the real one: the tags say how many inches off, and the
 * closest gets the gold 5. Anyone who never tapped is named underneath.
 * "Give Priya the red nose" then swaps the poster for the winner.
 */
export function Stage({ session, display }: { code: string; session: Session; display: Display; viewOnly: boolean }) {
  const { noses, missed } = rudolphStandings(session);
  if (display.out) return <Winners session={session} />;
  const lit = !!display.numbers;
  const tags = tagged(noses);
  // Already lit (a screen opened late): they're all on at once.
  const delay = (i: number): CSSProperties => ({ animationDelay: `${lit ? 0 : i * PIN_EVERY_MS}ms`, animationDuration: `${PIN_MS}ms` });
  return (
    <main className={lit ? "stage rn-stage lit" : "stage rn-stage"}>
      <div className={tags.length > 12 ? "rn-wall crowded" : "rn-wall"}>
        <div className="rn-hung" style={{ left: pct(-WALL.x, WALL.w), top: pct(-WALL.y, WALL.h), width: pct(W, WALL.w) }}><RudolphPoster seed={seedOf(session)} /></div>
        <svg className="rn-pins" viewBox={`${WALL.x} ${WALL.y} ${WALL.w} ${WALL.h}`} aria-hidden="true">
          {lit && <g className="rn-real"><PinnedNose spot={noseIn(seedOf(session))} r={NOSE_R} lit /></g>}
          {tags.map(({ r, i, at, left, tagY }) => (
            <g key={r.uid} className="rn-string" style={delay(i)}><line x1={left ? LEFT : RIGHT} y1={tagY} x2={at.x} y2={at.y} /></g>
          ))}
          {tags.map(({ r, i, at }) => <g key={r.uid} className={r.won && lit ? "rn-nose won" : "rn-nose"} style={delay(i)}><PinnedNose spot={at} /></g>)}
        </svg>
        {tags.map(({ r, i, left, tagY }) => (
          <div key={r.uid} className={["rn-tag", left ? "left" : "right", lit && r.won && "won"].filter(Boolean).join(" ")}
            style={{ top: pct(tagY - WALL.y, WALL.h), ...(left ? { right: pct(WALL.x + WALL.w - LEFT, WALL.w) } : { left: pct(RIGHT - WALL.x, WALL.w) }), ...delay(i) }}>
            <span className="name">{r.name}</span>
            {lit && <span className="length">{r.dq ? "DQ" : `${r.off} in off`}</span>}
            {lit && r.won && <span className="five">5</span>}
          </div>
        ))}
      </div>
      {missed.length > 0 && <p className="rn-missed">{list(missed.map((r) => r.name))} never tapped.</p>}
      <div className="stage-label"><span>rudolph</span> · closest nose wins</div>
    </main>
  );
}

/** The winner's headshot, big and glowing, and Rudolph's nose dropping onto theirs. Everyone who tied, side by side. */
function Winners({ session }: { session: Session }) {
  const worn = Object.entries(nosesWorn(session));
  return (
    <main className="stage rn-winners" style={{ "--n": Math.max(1, worn.length) } as CSSProperties}>
      {worn.map(([id, nose]) => {
        const contestant = session.scoreboard?.contestants?.[id];
        return (
          <figure key={id}>
            <FramedHeadshot contestant={contestant} state="right"><RedNose nose={nose} contestant={contestant} className="rn-worn" /></FramedHeadshot>
            <figcaption>{nameIn(session, id)}, the red-nosed</figcaption>
          </figure>
        );
      })}
      <div className="stage-label"><span>rudolph</span> · closest nose wins</div>
    </main>
  );
}
