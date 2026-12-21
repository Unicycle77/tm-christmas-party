import type { CSSProperties } from "react";
import { hatColour } from "./contents";
import "./cracker.css";

/**
 * The cracker, drawn in three pieces so it can snap: two twisted ends with frilled mouths, and the body between them. The
 * body goes with whoever wins (the bigger half). Each piece is its own SVG, sized by the parent's `--cracker-h`.
 */
const RED = "cracker-red";
const frill = (x: number, dir: 1 | -1) => {
  const pts: string[] = [];
  for (let y = 20, i = 0; y <= 100; y += 5, i++) pts.push(`${x + (i % 2 ? 9 * dir : 0)},${y}`);
  return pts.join(" L");
};

function Defs() {
  return (
    <defs>
      {/* Rounded like a tube: dark at the edges, a highlight just above the middle. */}
      <linearGradient id={RED} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#6c0c08" />
        <stop offset="0.35" stopColor="#d2302a" />
        <stop offset="0.5" stopColor="#b51d17" />
        <stop offset="1" stopColor="#5a0906" />
      </linearGradient>
    </defs>
  );
}

export function CrackerEnd({ side }: { side: "left" | "right" }) {
  const flip = side === "right" ? "translate(150 0) scale(-1 1)" : undefined;
  return (
    <svg className={`cracker-end ${side}`} viewBox="0 0 150 120" aria-hidden>
      <Defs />
      <g transform={flip}>
        <path fill={`url(#${RED})`} stroke="#4a0604" strokeWidth="1.5"
          d={`M${frill(0, 1)} L96,92 C106,92 108,70 114,70 L130,70 C136,70 140,90 150,90 L150,30 C140,30 136,50 130,50 L114,50 C108,50 106,28 96,28 Z`} />
        {/* the gold frill at the mouth, and the paper's creases where it's twisted */}
        <path fill="none" stroke="#d9b24c" strokeWidth="3" d={`M${frill(4, 1)}`} />
        <rect x="70" y="26" width="9" height="68" fill="#d9b24c" opacity="0.9" />
        <path stroke="#4a0604" strokeWidth="1.2" opacity="0.6" d="M116,52 L128,68 M120,51 L132,67 M114,60 L124,69" />
      </g>
    </svg>
  );
}

export function CrackerBody() {
  const stars = [60, 105, 150, 195, 240];
  return (
    <svg className="cracker-body" viewBox="0 0 300 120" aria-hidden>
      <Defs />
      <rect x="0" y="30" width="300" height="60" fill={`url(#${RED})`} stroke="#4a0604" strokeWidth="1.5" />
      <rect x="18" y="30" width="12" height="60" fill="#d9b24c" />
      <rect x="270" y="30" width="12" height="60" fill="#d9b24c" />
      {stars.map((x, i) => <Star key={x} x={x} y={i % 2 ? 66 : 54} r={9} fill="#f3d37a" />)}
    </svg>
  );
}

function Star({ x, y, r, fill }: { x: number; y: number; r: number; fill: string }) {
  const pts = Array.from({ length: 10 }, (_, i) => {
    const a = (Math.PI / 5) * i - Math.PI / 2;
    const d = i % 2 ? r * 0.45 : r;
    return `${(x + d * Math.cos(a)).toFixed(1)},${(y + d * Math.sin(a)).toFixed(1)}`;
  });
  return <polygon points={pts.join(" ")} fill={fill} />;
}

/** A paper crown from a cracker, tissue-thin, in one of the HATS colours. On the TV, and on the winner's scoreboard headshot. */
export function PaperHat({ hat, className, style }: { hat: number | undefined; className?: string; style?: CSSProperties }) {
  const colour = hatColour(hat);
  return (
    <svg className={className ? `paper-hat ${className}` : "paper-hat"} style={style} viewBox="0 0 120 70" aria-hidden>
      <path d="M4,66 L4,24 L22,44 L40,10 L60,40 L80,10 L98,44 L116,24 L116,66 Z" fill={colour} stroke="#0006" strokeWidth="1.5" strokeLinejoin="round" />
      {/* the fold along the band, and the creases tissue paper always has */}
      <rect x="4" y="54" width="112" height="12" fill="#0002" />
      <path d="M30,30 L34,64 M60,44 L58,64 M88,30 L84,64" stroke="#fff4" strokeWidth="2" />
    </svg>
  );
}

/** The bang: a gold burst where the cracker snaps. */
export function Burst({ className }: { className?: string }) {
  const pts = Array.from({ length: 24 }, (_, i) => {
    const a = (Math.PI / 12) * i;
    const d = i % 2 ? 26 : 50;
    return `${(50 + d * Math.cos(a)).toFixed(1)},${(50 + d * Math.sin(a)).toFixed(1)}`;
  });
  return (
    <svg className={className} viewBox="0 0 100 100" aria-hidden>
      <polygon points={pts.join(" ")} fill="#f3d37a" stroke="#b8902f" strokeWidth="2" />
      <circle cx="50" cy="50" r="16" fill="#fff8e0" />
    </svg>
  );
}
