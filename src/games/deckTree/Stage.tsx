import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { Curtain } from "../../Curtain";
import { useServerOffset } from "../../serverTime";
import type { DeckRound, Display, Session } from "../../types";
import { Portrait } from "../secretSanta/Parts";
import { ThingPicture } from "./Art";
import { nameOf, roundOf, useReferee } from "./data";
import { CRASH, FELL_MS, HELD_MS, VERDICT_MS, frameOf, leanAt, peakOf, spotAt, tumble } from "./motion";
import { HOOKS } from "./physics";
import { HURRY_MS, stillIn } from "./play";
import { crash, creak } from "./sound";
import { KINDS } from "./things";
import { Tree } from "./Tree";
import "./deckTree.css";

const reduced = () => typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;

/** The database's time, every frame while `running`. */
function useFrames(running: boolean): number {
  const offset = useServerOffset();
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!running) return;
    let id = 0;
    const tick = () => { setNow(Date.now()); id = requestAnimationFrame(tick); };
    id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
  }, [running]);
  return now + offset;
}

const Label = () => <div className="stage-label"><span>deck the tree</span> · don&rsquo;t tip it over</div>;
/** Big, and smaller for a long name, so it never runs into the tree. */
const Line = ({ text }: { text: string }) => <h1 style={{ "--fit": Math.min(1, 15 / text.length) } as CSSProperties}>{text}</h1>;

/**
 * Main screen: the tree, leaning, and beside it whose turn it is and the thing they've been given, never what it's made of. It jumps to
 * each hook as they try it on their phone; when they let go, the whole tree swings and settles, or it goes over, and only then does
 * the room read what it was, who hung it and who picked it. The main screen (not an extra one) also keeps the turns going, with the host remote.
 */
export function Stage({ code, session, viewOnly }: { code: string; session: Session; display: Display; viewOnly: boolean }) {
  const round = roundOf(session);
  useReferee(code, session, !viewOnly);
  if (!round) return <Curtain code={code} session={session}>{null}</Curtain>;
  if (round.phase === "over") return <Winner session={session} round={round} />;
  return <Turn session={session} round={round} loud={!viewOnly} />;
}

function Turn({ session, round, loud }: { session: Session; round: DeckRound; loud: boolean }) {
  const swinging = round.phase === "swing";
  const [ended, setEnded] = useState(0);
  const now = useFrames(round.hurryAt !== undefined || (swinging && ended !== round.swingAt));
  const ms = swinging ? now - round.swingAt! : 0;
  const tips = swinging && !!round.tips;
  // Everything has stopped rolling: no more frames to draw.
  useEffect(() => { if (swinging && ms > (CRASH + 6) * 1000) setEnded(round.swingAt!); }, [swinging, ms, round.swingAt]);
  // With less motion, it's straight to how it ends up.
  const t = swinging && reduced() ? (ms > 600 ? CRASH + 6 : 0) : Math.max(0, ms / 1000);
  const said = swinging && reduced() ? ms + CRASH * 1000 : ms;
  useSounds(round, t, loud);

  const { from = 0, side = 1 } = round;
  const swing = useMemo(() => ({ from, to: round.lean, tips, side }), [from, round.lean, tips, side]);
  const on = useMemo(() => Object.entries(round.hung ?? {}).map(([hook, kind]) => ({ hook, kind })), [round.hung]);
  const all = round.hook && round.kind ? [...on, { hook: round.hook, kind: round.kind }] : on;
  const paths = useMemo(() => tips ? tumble(all.map((h) => h.hook), swing) : undefined, [tips, round.turn]); // eslint-disable-line react-hooks/exhaustive-deps
  const drop = Math.min(0, -12 + 300 * t * t);
  const at = (hook: string, i: number, last: boolean) => paths && t > 0.3 ? frameOf(paths[i]!, t) : spotAt(hook, t, swing, last ? drop : 0);
  const fallen = tips && t >= CRASH;
  const lean = swinging ? leanAt(t, from, round.lean, tips, side) : round.lean;
  const trying = all.length > on.length ? all.at(-1)! : undefined;
  const v = t - CRASH, shake = fallen && !reduced() ? 1.6 * Math.exp(-6 * v) * Math.sin(v * 70) : 0;

  const hanger = nameOf(session, round.hanger);
  const left = round.hurryAt === undefined ? undefined : Math.max(0, Math.ceil((round.hurryAt + HURRY_MS - now) / 1000));
  const { fell } = round;
  return (
    <main className="stage deck-stage">
      <div className="deck-shake" style={{ transform: shake ? `translateY(${shake}vh)` : undefined }}>
        <Tree lean={lean} fallen={fallen} glow={swinging ? Math.max(0, 1 - t * 5) : 1} since={swinging && !tips ? t : undefined}
          hung={on.map((h, i) => ({ ...h, ...(swinging && { spot: at(h.hook, i, false) }) }))}
          trying={trying && { ...trying, ...(swinging && { spot: at(trying.hook, on.length, true) }) }}
          label={fallen ? "The tree, on the floor" : `The tree, with ${all.length} hung on it`} />
      </div>
      <div className={tips && t > CRASH - 0.7 ? "deck-turn gone" : "deck-turn"}>
        {round.phase === "pick"
          ? <><Line text={`${hanger}'s next`} /><p>{nameOf(session, round.picker)} is choosing.</p></>
          : <><Line text={swinging && !tips && ms > HELD_MS ? "It held." : `${hanger}'s turn`} />{round.kind && <ThingPicture kind={round.kind} />}</>}
        {left !== undefined && !swinging && <b className="deck-hurry" role="timer" aria-label={`${left} seconds left`}>{left}</b>}
      </div>
      {tips && fell && (
        <div className={side < 0 ? "deck-verdict right" : "deck-verdict"}>
          {said > VERDICT_MS[0] && <Line text={`${nameOf(session, fell.by)} tipped it.`} />}
          {said > VERDICT_MS[1] && <div className="deck-proof"><ThingPicture kind={round.kind!} /><p>{fell.words}</p></div>}
          {said > VERDICT_MS[2] && fell.picker && <h2>{nameOf(session, fell.picker)} picked it.{fell.bonus && <b>+1</b>}</h2>}
        </div>
      )}
      <Label />
    </main>
  );
}

/** A creak at the start of the swing and at its first two ends, and the crash. Each once, as this screen sees it happen. */
function useSounds(round: DeckRound, t: number, loud: boolean) {
  const heard = useRef({ turn: round.turn, upTo: round.phase === "swing" ? Infinity : -1 });
  const swinging = round.phase === "swing";
  useEffect(() => {
    if (heard.current.turn !== round.turn) heard.current = { turn: round.turn, upTo: -1 };
    if (!swinging || !loud) return;
    const strain = Math.min(1, Math.abs(peakOf(round.from ?? 0, round.lean) - (round.from ?? 0)) / 20);
    const cues: [number, () => void][] = round.tips
      ? [[0.3, () => creak(0.7)], [1.3, () => creak(1)], [2.2, () => creak(1)], [CRASH, crash]]
      : [[0.3, () => creak(strain)], [1.4, () => creak(strain * 0.7)], [2.6, () => creak(strain * 0.4)]];
    for (const [at, play] of cues) if (t >= at && heard.current.upTo < at) {
      heard.current.upTo = at;
      // A screen that opens halfway through doesn't catch up on what it missed.
      if (t < at + 0.5) play();
    }
  }, [swinging, t, round, loud]);
}

/** The last one standing, beside a tree with something on every hook. */
function Winner({ session, round }: { session: Session; round: DeckRound }) {
  const left = stillIn(round), names = left.map((uid) => nameOf(session, uid));
  const line = names.length === 1 ? `${names[0]} wins.` : names.length < 4 ? `${names.slice(0, -1).join(", ")} and ${names.at(-1)} win.` : `${names.length} of you win.`;
  return (
    <main className="stage deck-stage">
      <Tree lean={0} hung={HOOKS.map((h, i) => ({ hook: h.id, kind: KINDS[(i * 7) % KINDS.length]! }))} label="The tree, standing, with something on every hook" />
      <div className="deck-turn deck-winner">
        {left.length === 1 && <Portrait session={session} uid={left[0]} state="right" />}
        <Line text={line} />
        <p>{left.length === 1 ? "Last one standing." : "Still standing."}</p>
      </div>
      <Label />
    </main>
  );
}

/** Whether the room has seen the whole fall, on the host's phone (and nobody's phone says so sooner). */
export const seenFall = (round: DeckRound, now: number) => !!round.tips && round.swingAt !== undefined && now > round.swingAt + FELL_MS;
/** Whether the tree has hit the floor. */
export const hasCrashed = (round: DeckRound, now: number) => !!round.tips && round.swingAt !== undefined && now > round.swingAt + VERDICT_MS[0];
