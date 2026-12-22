import { useEffect, useRef, useState, type PointerEvent } from "react";
import { createPortal } from "react-dom";
import { GuestCard, Status, afterwards, useGuest } from "../../guest";
import type { Session } from "../../types";
import { dataOf, pinNose, seedOf, tapOf, turnedOf, useMoment, type Moment } from "./data";
import { H, W, type Spot } from "./poster";
import { RudolphPoster } from "./Rudolph";

/** How long the guest's own nose glows in the dark after the tap. */
const GLOW_MS = 1400;

/**
 * The guest's phone. Before the clock: the card, and what's about to happen. Once it starts the whole screen is the task,
 * over whatever was open: "Eyes on your phone", the nine reindeer for three seconds, then black, and one tap. Their
 * nose glows where they put it, then the card is the receipt. The phone never says how close it was.
 */
export function PlayerView({ code, uid, session }: { code: string; uid: string; session: Session }) {
  const { task, left } = useGuest();
  const { moment, left: ms } = useMoment(session);
  const turned = turnedOf(session);
  const [mine, setMine] = useState<Spot>();
  const [glowing, setGlowing] = useState(false);
  const label = task?.label ?? "Party game";
  const title = task?.title ?? "Pin the nose on Rudolph";
  const sent = !!dataOf(session).submitted?.[uid];

  useEffect(() => {
    if (!glowing) return;
    const timer = window.setTimeout(() => setGlowing(false), GLOW_MS);
    return () => window.clearTimeout(timer);
  }, [glowing]);

  const pin = (spot: Spot) => {
    setMine(spot);
    setGlowing(true);
    pinNose(code, uid, spot).catch(() => { /* the time ran out first: the receipt says so */ });
  };

  if (glowing || (!sent && (moment === "ready" || moment === "look" || moment === "dark"))) {
    return createPortal(<Lights seed={seedOf(session)} moment={glowing ? "dark" : moment} ms={ms} turned={turned} nose={glowing ? mine : undefined} onTap={pin} />, document.body);
  }
  if (moment === "before") {
    return (
      <>
        <Status>Your time starts when the host says.</Status>
        <GuestCard label={label} title={title}>
          <p>Nine reindeer show for 3 seconds. Rudolph is the one with no nose. Then your screen goes dark: tap once, where his nose goes.</p>
          {turned && <p><b>Harder:</b> when it goes dark, turn your phone upside down, then tap.</p>}
          <p className="slot-hint">Hands off the screen until it's dark.</p>
        </GuestCard>
      </>
    );
  }
  const spot = tapOf(session, uid);
  return (
    <>
      <Status>{afterwards(spot ? "Nose pinned." : "Time's up. You never tapped.", left)}</Status>
      <GuestCard label={label} title={title}>
        <div className="rn-receipt"><RudolphPoster dark nose={spot} /></div>
        {spot && <span className="stamp">✓ Submitted</span>}
        <p className="slot-hint">{spot ? "🔒 That's your nose, in the dark. You'll see where it landed on the big screen." : "No nose from you this time. Watch the big screen."}</p>
      </GuestCard>
    </>
  );
}

/** The whole screen: get ready, the reindeer, then the dark, where the first touch is the tap. Off the poster counts too. */
function Lights({ seed, moment, ms, turned, nose, onTap }: { seed: number; moment: Moment; ms: number; turned: boolean; nose?: Spot; onTap: (s: Spot) => void }) {
  const poster = useRef<HTMLDivElement>(null);
  const tapped = useRef(false);
  const tap = (e: PointerEvent) => {
    if (moment !== "dark" || tapped.current || nose) return;
    const box = poster.current!.getBoundingClientRect();
    tapped.current = true;
    onTap({ x: ((e.clientX - box.left) / box.width) * W, y: ((e.clientY - box.top) / box.height) * H });
  };
  const dark = moment === "dark";
  return (
    <div className={["rn-lights", dark && "dark", turned && dark && "turned"].filter(Boolean).join(" ")} onPointerDown={tap}>
      {moment === "ready" && (
        <div className="rn-ready">
          <h1>Eyes on your phone</h1>
          <p>{turned ? "Find the reindeer with no nose. When it goes dark, turn your phone upside down, then tap where it goes." : "Find the reindeer with no nose. When it goes dark, tap where it goes."}</p>
        </div>
      )}
      <div ref={poster} className="rn-spot">
        {moment === "look" && <RudolphPoster seed={seed} />}
        {nose && <RudolphPoster dark nose={nose} />}
      </div>
      {dark && !nose && <p className="rn-dark-line">{turned ? "Upside down? Tap where his nose goes." : "Tap where his nose goes."} {Math.ceil(ms / 1000)}</p>}
    </div>
  );
}
