import type { CSSProperties } from "react";

/** The scoreboard's frame, and how far in the wire runs: down the middle of its gold moulding. */
const W = 206, H = 250, IN = 16;
const ACROSS = W - 2 * IN, DOWN = H - 2 * IN, ROUND = 2 * (ACROSS + DOWN);
const BULBS = 28, GAP = ROUND / BULBS;
/** Each colour, and its lit middle. Props, not UI: never for text or controls. */
const COLOURS = [["#e8392f", "#ff8a7a"], ["#f3c53a", "#ffe9a0"], ["#2f9a50", "#8fe0a4"], ["#2f6fc4", "#9cc8ff"]] as const;

/** A point `d` along the moulding, clockwise from the top left, and which way is out. */
function edge(d: number) {
  d = ((d % ROUND) + ROUND) % ROUND;
  if (d < ACROSS) return [IN + d, IN, 0, -1] as const;
  if ((d -= ACROSS) < DOWN) return [W - IN, IN + d, 1, 0] as const;
  if ((d -= DOWN) < ACROSS) return [W - IN - d, H - IN, 0, 1] as const;
  return [IN, H - IN - (d - ACROSS), -1, 0] as const;
}
/** The same with the corners rounded off, and the wire weaving in and out: a bend for every bulb. */
function wireAt(d: number) {
  const near = [-8, -4, 0, 4, 8].map((o) => edge(d + o));
  const mean = (k: 0 | 1 | 2 | 3) => near.reduce((sum, p) => sum + p[k], 0) / near.length;
  const len = Math.hypot(mean(2), mean(3)) || 1, nx = mean(2) / len, ny = mean(3) / len;
  const weave = 5 * Math.cos((Math.PI * (d - GAP / 2)) / GAP);
  return { x: mean(0) + nx * weave, y: mean(1) + ny * weave, nx, ny };
}
const WIRE = `M${Array.from({ length: Math.floor(ROUND / 3) + 1 }, (_, i) => { const p = wireAt(i * 3); return `${p.x.toFixed(1)} ${p.y.toFixed(1)}`; }).join("L")}Z`;
const LIGHTS = Array.from({ length: BULBS }, (_, i) => {
  const p = wireAt((i + 0.5) * GAP), out = i % 2 ? -1 : 1;
  return { ...p, gx: p.x + p.nx * out * 7, gy: p.y + p.ny * out * 7, turn: (Math.atan2(p.ny * out, p.nx * out) * 180) / Math.PI - 90 + ((i % 3) - 1) * 12 };
});

/** Deck the tree's flair: fairy lights wound round the gold frame, turn about pointing out and in. A few at a time dim and come back. */
export function FairyLights({ className }: { className?: string }) {
  return (
    <svg className={className ? `fairy-lights ${className}` : "fairy-lights"} viewBox={`0 0 ${W} ${H}`} aria-hidden="true">
      <defs>{COLOURS.map(([c, lit], k) => (
        <radialGradient key={c} id={`fairy-${k}`}><stop offset="0" stopColor={lit} stopOpacity=".95" /><stop offset=".45" stopColor={c} stopOpacity=".5" /><stop offset="1" stopColor={c} stopOpacity="0" /></radialGradient>
      ))}</defs>
      <path d={WIRE} fill="none" stroke="#0008" strokeWidth="3" transform="translate(-1 2)" />
      <path d={WIRE} fill="none" stroke="#14492a" strokeWidth="2.4" />
      {/* a stride of 11 through 28, so the next to dim is never next door */}
      {LIGHTS.map((l, i) => <circle key={i} className="fairy-glow" style={{ "--i": (i * 11) % BULBS } as CSSProperties} cx={l.gx} cy={l.gy} r="15" fill={`url(#fairy-${i % 4})`} />)}
      {LIGHTS.map((l, i) => {
        const [colour, lit] = COLOURS[i % 4]!;
        return (
          <g key={i} transform={`translate(${l.x.toFixed(1)} ${l.y.toFixed(1)}) rotate(${l.turn.toFixed(1)})`}>
            <rect x="-2.6" y="-1.5" width="5.2" height="4.5" rx="1" fill="#0f3a20" />
            <path d="M-3 2.6C-6.4 7 -3.6 12 0 14.6C3.6 12 6.4 7 3 2.6Z" fill={colour} stroke="#1a0f08" strokeWidth=".9" />
            <ellipse cx="-1.5" cy="6.6" rx="1.3" ry="2.4" fill={lit} />
          </g>
        );
      })}
    </svg>
  );
}
