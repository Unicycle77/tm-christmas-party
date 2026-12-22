import type { CSSProperties } from "react";
import { FlipClock } from "../../clock/FlipClock";
import { TaskCard } from "../../TaskCard";
import type { Display, Session } from "../../types";
import { beatOf, closed, looksOf, nameOf, running, useRemaining, wordsOf, type Look } from "./data";
import { Dressed, Jumper } from "./Jumper";

/** While they knit: the show's clock. Before and after it, the task's words, with the stamp once every jumper is in. */
export function Collecting({ session }: { code: string; session: Session; viewOnly: boolean }) {
  const remaining = useRemaining(session);
  if (running(session)) return <FlipClock ms={remaining} width="93vh" className="tv" />;
  return <TaskCard lines={["", wordsOf(session)]}>{closed(session) && <span className="stamp all-in">✓ All submitted</span>}</TaskCard>;
}

const hated = (l: Look) => l.hate && <span className="hate">Hated {l.hate} out of 5</span>;

/**
 * The runway. Each jumper walks down it alone, from the back towards the room, with its designer's name; then the host puts
 * it on someone: their headshot in the gold frame, and the jumper drops onto it. How much they hate it comes up under them
 * once their phone says. Last, everybody together in their jumpers, the most hated ringed in gold.
 */
export function Stage({ session, display }: { code: string; session: Session; display: Display; viewOnly: boolean }) {
  const looks = looksOf(session);
  const { at, worn, everyone } = beatOf(display, looks.length);
  const look = looks[at];
  if (!look) return <main className="stage uj-stage"><Runway /></main>;
  if (everyone) return <Everyone session={session} looks={looks} />;
  const by = nameOf(session, look.by);
  return (
    <main className="stage uj-stage">
      <Runway />
      {worn ? (
        <figure key={`${look.wearer}-on`} className="uj-model" style={{ "--uj": "min(50vh, 60vw)" } as CSSProperties}>
          <Dressed contestant={session.scoreboard?.contestants?.[look.wearer]} knitted={look.knit} />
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

function Everyone({ session, looks }: { session: Session; looks: Look[] }) {
  const n = looks.length;
  const cols = n <= 4 ? n : n <= 12 ? Math.ceil(n / 2) : Math.ceil(n / 3);
  const rows = Math.ceil(n / cols);
  const most = Math.max(...looks.map((l) => l.hate ?? 0));
  // As wide as fits: a frame and the hem below it are 1.42 times as tall as wide, and each needs room for two paper labels.
  const size = `min(${84 / cols - 3}vw, ${(84 / rows - 11) / 1.42}vh)`;
  return (
    <main className="stage uj-stage">
      <div className="uj-everyone" style={{ "--uj": size, gridTemplateColumns: `repeat(${cols}, auto)` } as CSSProperties}>
        {looks.map((l, i) => (
          <figure key={l.wearer} className={most > 0 && l.hate === most ? "uj-model most" : "uj-model"} style={{ "--i": i } as CSSProperties}>
            <Dressed contestant={session.scoreboard?.contestants?.[l.wearer]} knitted={l.knit} />
            <figcaption>
              <span className="name">{nameOf(session, l.wearer)}</span>
              <span className="by">by {nameOf(session, l.by)}{l.hate && <> · <b>hated {l.hate}</b></>}</span>
            </figcaption>
          </figure>
        ))}
      </div>
      <div className="stage-label"><span>ugly jumper</span> · most hated wins</div>
    </main>
  );
}
