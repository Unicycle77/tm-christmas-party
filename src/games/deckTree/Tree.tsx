import { useId, useRef, type MouseEvent, type ReactNode } from "react";
import { Thing } from "./Art";
import { HANGS, dipAt, hanging, panAt, treeAt, type Spot } from "./motion";
import { FLOOR, HOOKS, TIERS, hookOf, type Hook } from "./physics";
import type { Kind } from "./things";
import "./deckTree.css";

export interface Hung { hook: string; kind: Kind; spot?: Spot }

/**
 * The tree in its pot, leaning `lean` degrees, with a gold hook wherever nothing hangs yet. `hung` is what's on it (each hangs straight
 * down, however far the tree leans, unless it's given a `spot` of its own mid-swing). `trying`: the thing a guest is trying on a hook,
 * glowing, not let go of yet. `onHook`: a guest's phone, where a tap anywhere picks the nearest free hook.
 */
export function Tree({ lean, hung, trying, glow = 1, since, fallen = false, onHook, className, label }: {
  lean: number; hung: Hung[]; trying?: Hung; glow?: number;
  /** Seconds since the last thing was let go, for the branch it dips. */
  since?: number;
  /** On the floor: every hook shows again. */
  fallen?: boolean;
  onHook?: (hook: Hook) => void; className?: string; label: string;
}) {
  const id = useId(), tree = useRef<SVGGElement>(null);
  const used = new Set(fallen ? [] : [...hung, ...(trying ? [trying] : [])].map((h) => h.hook));
  const free = HOOKS.filter((h) => !used.has(h.id) || h.id === trying?.hook);
  const dipped = since === undefined || !trying ? undefined : hookOf(trying.hook);
  const dip = (tier: number) => dipped?.tier === tier ? `rotate(${dipAt(since!) * Math.sign(dipped.x)} 0 ${TIERS[tier]!.top})` : undefined;
  const tap = (e: MouseEvent) => {
    const at = tree.current?.getScreenCTM()?.inverse();
    if (!at || !onHook) return;
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(at);
    // A thing hangs below its hook, and either is a fair tap.
    const far = (h: Hook) => Math.min(Math.hypot(h.x - p.x, h.y - p.y), Math.hypot(h.x - p.x, h.y + HANGS - p.y) + 25);
    const near = free.reduce((a, b) => (far(b) < far(a) ? b : a));
    if (far(near) < 130) onHook(near);
  };
  const thing = ({ hook, kind, spot }: Hung): ReactNode => {
    const s = spot ?? hanging(hookOf(hook)!, lean);
    return <g key={hook} transform={`translate(${s.x} ${s.y}) rotate(${s.r}) scale(1.25) translate(0 ${-HANGS / 1.25})`}><Thing kind={kind} /></g>;
  };
  const spot = trying && (trying.spot ?? hanging(hookOf(trying.hook)!, lean, 0, -12));
  return (
    <svg className={["deck-tree", className].filter(Boolean).join(" ")} viewBox="-430 -20 860 850" role={onHook ? "group" : "img"} aria-label={label} onClick={onHook && tap}>
      <defs><radialGradient id={id}><stop offset="0" stopColor="#ffe9a0" stopOpacity=".95" /><stop offset=".55" stopColor="#f3d37a" stopOpacity=".45" /><stop offset="1" stopColor="#f3d37a" stopOpacity="0" /></radialGradient></defs>
      <g transform={`translate(${panAt(lean)} 0)`}>
        <ellipse cx="0" cy={FLOOR} rx="190" ry="14" fill="#000" opacity={Math.abs(lean) < 40 ? 0.5 : 0} />
        {fallen && <ellipse cx={Math.sign(lean) * 700} cy={FLOOR + 2} rx="480" ry="14" fill="#000" opacity=".5" />}
        <g ref={tree} transform={treeAt(lean)}>
          <rect x="-30" y="640" width="60" height="135" fill="#5e3a18" stroke="#2e1b0b" strokeWidth="3" />
          <path d="M-78 752H78L62 806Q0 822 -62 806Z" fill="#8a2a1c" stroke="#d8b04a" strokeWidth="4" strokeLinejoin="round" />
          {TIERS.map(({ top, hem, half }, k) => (
            <g key={top} transform={dip(k)}>
              <path d={`M0 ${top}L${half} ${hem}Q${half / 2} ${hem + 30} 0 ${hem + 12}Q${-half / 2} ${hem + 30} ${-half} ${hem}Z`} fill="#1f6b3a" stroke="#0f3a20" strokeWidth="4" strokeLinejoin="round" />
              <path d={`M0 ${top}L${half} ${hem}Q${half / 2} ${hem + 30} 0 ${hem + 12}Z`} fill="#000" opacity=".18" />
            </g>
          )).reverse()}
          <path d="M0 -8l17 38 41 5-31 28 9 41-36-21-36 21 9-41-31-28 41-5z" fill="#f3d37a" stroke="#8a6a1f" strokeWidth="3" strokeLinejoin="round" />
          {HOOKS.filter((h) => !used.has(h.id)).map((h) => (
            <g key={h.id} transform={dip(h.tier)}><path className="deck-hook" transform={`translate(${h.x} ${h.y})`} d="M0 -13V4A9 9 0 1 0 18 4" /></g>
          ))}
          {/* For a keyboard or a screen reader: a finger just taps near one. */}
          {onHook && free.map((h) => (
            <circle key={h.id} className="deck-tap" cx={h.x} cy={h.y} r="34" role="button" tabIndex={0} aria-label={h.label} aria-pressed={h.id === trying?.hook}
              onClick={(e) => { e.stopPropagation(); onHook(h); }}
              onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onHook(h); } }} />
          ))}
        </g>
        <g pointerEvents="none">
          {hung.map(thing)}
          {spot && glow > 0 && <circle cx={spot.x} cy={spot.y - 10} r="118" fill={`url(#${id})`} opacity={glow} />}
          {trying && thing({ ...trying, spot })}
        </g>
      </g>
    </svg>
  );
}
