import type { CSSProperties } from "react";
import { FlipClock } from "../../clock/FlipClock";
import { useServerNow } from "../../serverTime";
import { TaskCard } from "../../TaskCard";
import type { Display, Session } from "../../types";
import { beatOf, closed, isMost, looksOf, nameOf, running, scoreTimes, useRemaining, wordsOf, type Look } from "./data";
import { neckOf } from "./necks";
import { Dressed, Jumper } from "./Jumper";

/** While they knit: the show's clock. Before and after it, the task's words, with the stamp once every jumper is in. */
export function Collecting({ session }: { code: string; session: Session; viewOnly: boolean }) {
  const remaining = useRemaining(session);
  if (running(session)) return <FlipClock ms={remaining} width="93vh" className="tv" />;
  return <TaskCard lines={["", wordsOf(session)]}>{closed(session) && <span className="stamp all-in">✓ All submitted</span>}</TaskCard>;
}

/** The wearer has scored it. How much stays theirs until the scores go up. */
const hated = (l: Look) => l.hate && <div className="uj-sealed"><b className="stamp">✓ Hated</b></div>;

/**
 * The runway. Each jumper walks down it alone, from the back towards the room, with its designer's name; then the host puts
 * it on someone: their headshot in the gold frame, and the jumper drops onto it. "✓ Hated" is stamped under them once their
 * phone has scored it, never how much. Then everybody together in their jumpers, and last the scores (see Everyone).
 */
export function Stage({ session, display }: { code: string; session: Session; display: Display; viewOnly: boolean }) {
  const looks = looksOf(session);
  const { at, worn, everyone, scoresAt } = beatOf(display, looks.length);
  const look = looks[at];
  if (!look) return <main className="stage uj-stage"><Runway /></main>;
  if (everyone) return <Everyone session={session} looks={looks} scoresAt={scoresAt} />;
  const by = nameOf(session, look.by);
  return (
    <main className="stage uj-stage">
      <Runway />
      {worn ? (
        <figure key={`${look.wearer}-on`} className="uj-model" style={{ "--uj": "min(41vh, 60vw)" } as CSSProperties}>
          <Dressed contestant={session.scoreboard?.contestants?.[look.wearer]} knitted={look.knit} neck={neckOf(session, look.wearer)} />
          <figcaption><span className="name">{nameOf(session, look.wearer)}</span>{hated(look)}</figcaption>
        </figure>
      ) : (
        <figure key={look.wearer} className="uj-walk">
          <Jumper knitted={look.knit} />
          <figcaption><span className="name">Knitted by {by}</span></figcaption>
        </figure>
      )}
      <div className="stage-label"><span>ugly jumper</span> · {at + 1} of {looks.length}</div>
    </main>
  );
}

/** The catwalk running away up the screen. */
function Runway() {
  return <div className="uj-runway" aria-hidden="true" />;
}

/**
 * Everybody in their jumpers, each under its knitter's name, since the points are theirs and the face says who's wearing it.
 * On "Show the scores" the numbers land beside the names, least hated first, then after a pause the most hated in gold, its
 * jumper and its knitter's name glowing. A jumper nobody scored gets no number.
 */
function Everyone({ session, looks, scoresAt }: { session: Session; looks: Look[]; scoresAt?: number }) {
  const now = useServerNow(scoresAt !== undefined);
  const { at } = scoreTimes(looks);
  const n = looks.length;
  const cols = n <= 4 ? n : n <= 12 ? Math.ceil(n / 2) : Math.ceil(n / 3);
  const rows = Math.ceil(n / cols);
  // As wide as fits: a frame and the hem below it are 1.69 times as tall as wide, and each needs room for two paper labels.
  const size = `min(${84 / cols - 3}vw, ${(84 / rows - 11) / 1.69}vh)`;
  return (
    <main className="stage uj-stage">
      <div className="uj-everyone" style={{ "--uj": size, "--cols": cols, gridTemplateColumns: `repeat(${cols}, auto)` } as CSSProperties}>
        {looks.map((l, i) => {
          const landed = scoresAt !== undefined && at[l.wearer] !== undefined && now >= scoresAt + at[l.wearer]!;
          return (
            <figure key={l.wearer} className={landed && isMost(looks, l) ? "uj-model most" : "uj-model"} style={{ "--i": i } as CSSProperties}>
              <Dressed contestant={session.scoreboard?.contestants?.[l.wearer]} knitted={l.knit} neck={neckOf(session, l.wearer)} />
              <figcaption>
                <div className="uj-tag">
                  <span className="name">{nameOf(session, l.by)}'s</span>
                  {landed && <b className="uj-points">{l.hate}</b>}
                </div>
                <span className="by">worn by {nameOf(session, l.wearer)}</span>
              </figcaption>
            </figure>
          );
        })}
      </div>
      <div className="stage-label"><span>ugly jumper</span> · most hated wins</div>
    </main>
  );
}
