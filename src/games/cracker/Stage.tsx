import { useEffect, useRef } from "react";
import { Curtain } from "../../Curtain";
import { useServerNow } from "../../serverTime";
import { GameBar } from "../../StageBar";
import type { CrackerRound, Display, Session } from "../../types";
import { useStageBarVisible } from "../../useStageBarVisible";
import { Burst, CrackerBody, CrackerEnd, PaperHat } from "./Art";
import { JOKES, PRIZES } from "./contents";
import { nameOf, pullAgain, putAway, roundOf, sayPull, settle } from "./data";
import { pullAtOf } from "./pull";
import { bang } from "./sound";

/** Where a round stands, on any screen: handed over, waiting for Pull!, pulling, or decided. */
export type Phase = "holding" | "waiting" | "pulling" | "done";
export const phaseOf = (round: CrackerRound, now: number): Phase => {
  const pullAt = pullAtOf(round);
  if (round.result) return "done";
  if (pullAt === undefined) return "holding";
  return now < pullAt ? "waiting" : "pulling";
};

/** What the TV says about a decided cracker: the headline, and a line on how. */
export function verdict(session: Session, round: CrackerRound): { head: string; how?: string } {
  const r = round.result!;
  const winner = nameOf(session, r.winner);
  const loser = nameOf(session, r.winner === round.a ? round.b : round.a);
  switch (r.why) {
    case "both-early": return { head: "Both too soon!", how: "Nobody wins it. Pull it again." };
    case "early": return { head: `${winner} got the bigger half!`, how: `Too soon, ${loser}.` };
    case "alone": return { head: `${winner} got the bigger half!`, how: `${loser} never pulled.` };
    default: return { head: `${winner} got the bigger half!` };
  }
}

/**
 * Main screen: the two guests either end of one cracker. "Hands on your ends", then "Wait for it…" once the host has said
 * Pull!, then PULL! at the surprise moment, on every screen at once, until one of them pulls. When it's decided it snaps with a bang, the body
 * going with the winner, and their half spills a paper hat, a joke and a tiny prize. The main screen (not an extra one)
 * is also a referee: it decides the cracker if the host remote hasn't (see `settle`).
 */
export function Stage({ code, session, viewOnly }: { code: string; session: Session; display: Display; viewOnly: boolean }) {
  const round = roundOf(session);
  const now = useServerNow(!!round && !round.result);
  useReferee(code, session, now, !viewOnly);
  useBang(round, !viewOnly);
  const controls = !viewOnly && <StageControls code={code} round={round} />;
  // The curtain while the host picks the next two: the room looks at the host.
  if (!round) return <Curtain code={code} session={session}>{controls}</Curtain>;

  const phase = phaseOf(round, now);
  const result = round.result;
  const side = result?.winner ? (result.winner === round.a ? "left" : "right") : undefined;
  const call = phase === "holding" ? "Hands on your ends" : phase === "waiting" ? "Wait for it…" : phase === "pulling" ? "Pull!" : verdict(session, round).head;
  const how = phase === "done" ? verdict(session, round).how : undefined;
  const [q, a] = JOKES[round.joke % JOKES.length]!;
  return (
    <main className={`stage cracker-stage ${phase}${side ? ` won-${side}` : ""}`}>
      <div className="cracker-top">
        <h1 key={phase} className="cracker-call">{call}</h1>
        {how && <p className="cracker-how">{how}</p>}
      </div>
      <div className="cracker-table">
        <div className="cracker-piece left">
          <CrackerEnd side="left" />
          {side !== "right" && <CrackerBody />}
          {side === "left" && <PaperHat hat={round.hat} className="cracker-hat" />}
        </div>
        <div className="cracker-piece right">
          {side === "right" && <CrackerBody />}
          <CrackerEnd side="right" />
          {side === "right" && <PaperHat hat={round.hat} className="cracker-hat" />}
        </div>
        {side && <Burst className="cracker-bang" />}
      </div>
      <div className="cracker-names">
        <p className={`stage-label cracker-name${side === "left" ? " won" : ""}`}><span>{nameOf(session, round.a)}</span></p>
        <p className={`stage-label cracker-name${side === "right" ? " won" : ""}`}><span>{nameOf(session, round.b)}</span></p>
      </div>
      {side && (
        <div className={`cracker-spill ${side}`}>
          <div className="cracker-joke"><p>{q}</p><p className="answer">{a}</p></div>
          <p className="cracker-prize">Inside: {PRIZES[round.prize % PRIZES.length]}</p>
        </div>
      )}
      {controls}
    </main>
  );
}

/** Decides the cracker as soon as it can be told, a few times a second while it's being pulled. */
export function useReferee(code: string, session: Session, now: number, enabled: boolean) {
  const round = roundOf(session);
  const busy = useRef(false);
  const live = enabled && !!round && round.armedAt !== undefined && !round.result;
  useEffect(() => {
    if (!live || busy.current) return;
    busy.current = true;
    void settle(code, session, now).catch(() => {}).finally(() => { busy.current = false; });
  }, [live, code, session, now]);
}

/** The bang, once, when this screen sees a cracker won (not when it opens on one already won). */
function useBang(round: CrackerRound | undefined, enabled: boolean) {
  const won = round?.result?.winner ? `${round.startedAt}:${round.armedAt}` : undefined;
  const heard = useRef(won);
  useEffect(() => {
    if (won === heard.current) return;
    heard.current = won;
    if (won && enabled) bang();
  }, [won, enabled]);
}

/**
 * Backup controls for the main screen (the host phone does the same). Keys:
 *   P = Pull! (or pull it again)     N = next two (not between Pull! and the snap: only the host phone, which asks
 *                                        first, can take a cracker back mid-pull)
 */
function StageControls({ code, round }: { code: string; round: CrackerRound | undefined }) {
  const visible = useStageBarVisible();
  const canPull = !!round && (round.armedAt === undefined || (!!round.result && !round.result.winner));
  const pull = () => { if (round && canPull) void (round.result ? pullAgain(code).then(() => sayPull(code)) : sayPull(code)); };
  const canNext = !!round && (round.armedAt === undefined || !!round.result);
  const next = () => { if (canNext) void putAway(code); };
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === "p" || e.key === "P") pull();
      else if (e.key === "n" || e.key === "N") next();
      else return;
      e.preventDefault();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });
  if (!round) return null;
  const tab = visible ? 0 : -1;
  return (
    <GameBar>
      <button onClick={pull} disabled={!canPull} tabIndex={tab}>Pull!</button>
      <button onClick={next} disabled={!canNext} tabIndex={tab}>Next two →</button>
    </GameBar>
  );
}
