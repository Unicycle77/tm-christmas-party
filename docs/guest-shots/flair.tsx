// DRAFT (not agreed): the scoreboard flair being designed, on the frame's own 206 by 250. Real art where a game has it.
import { renderToStaticMarkup } from "react-dom/server";
import type { ReactNode } from "react";
import { SnowflakeArt } from "../../src/games/snowflake/Wedge";
import { paperOf } from "../../src/games/snowflake/paper";
import { Biscuit } from "../../src/games/gingerbread/Biscuit";
import { CUTS } from "./snowflakes";
import { ICED } from "./gingerbread";

/** A piece `w` by `h` with its middle at (x, y), turned `r` degrees. */
const At = ({ x, y, w, h, r = 0, z, children, glow }: { x: number; y: number; w: number; h: number; r?: number; z: number; children: ReactNode; glow?: string }) => (
  <div className="flair" style={{ position: "absolute", left: x - w / 2, top: y - h / 2, width: w, height: h, rotate: `${r}deg`, zIndex: z, filter: glow ?? "drop-shadow(2px 4px 2px rgba(0,0,0,.45))" }}>{children}</div>
);
const O = { stroke: "#1a0f08", strokeWidth: 2.4, strokeLinejoin: "round" as const };

const Star = () => (
  <At x={107} y={-9} w={54} h={54} z={0} glow="drop-shadow(0 0 7px #ffe27a) drop-shadow(0 0 2px #ffe27a)">
    <svg viewBox="0 0 24 24" width="100%" height="100%"><path d="M12 1l3.2 7.3 7.8.7-5.9 5.2 1.8 7.8L12 17.9 5.1 22l1.8-7.8L1 9l7.8-.7z" fill="var(--gold-bright)" stroke="var(--gold-edge)" strokeWidth="1.2" strokeLinejoin="round" /></svg>
  </At>
);
const Flake = ({ who }: { who: string }) => <>
  <svg className="flair" style={{ position: "absolute", inset: 0, overflow: "visible", zIndex: 1 }} viewBox="0 0 206 250"><path d="M3 34V96" stroke="#f6efdf" strokeWidth="1.3" /><circle cx="3" cy="34" r="3" fill="#f3d37a" stroke="#8a6a1f" strokeWidth="1" /></svg>
  <At x={3} y={118} w={62} h={62} z={1}><SnowflakeArt cuts={CUTS[who]!} paper={paperOf(CUTS[who]!)} /></At>
</>;
/** Ring the bells' own handbell (Handbells.tsx), `r` degrees round its handle. */
const Bell = ({ r }: { r: number }) => (
  <g transform={`translate(50 20) rotate(${r}) translate(-30 -6)`}>
    <path d="M24 4h12a4 4 0 0 1 4 4v12a4 4 0 0 1-4 4h-12a4 4 0 0 1-4-4v-12a4 4 0 0 1 4-4zM26 9v10h8v-10z" className="handbell-handle" fillRule="evenodd" />
    <rect x="27" y="23" width="6" height="8" className="handbell-handle" />
    <circle cx="30" cy="76" r="5" fill="#8a5f16" stroke="#1a0f08" strokeWidth="1.5" />
    <path d="M30 29C17 29 15 42 14 54C13 63 8 67 5 70L55 70C52 67 47 63 46 54C45 42 43 29 30 29Z" className="handbell-brass" stroke="#1a0f08" strokeWidth="1.5" />
    <path d="M5 70L55 70L56 74Q30 78 4 74Z" className="handbell-lip" />
    <path d="M22 36C19 44 19 54 18 62" className="handbell-shine" />
  </g>
);
const Bells = () => (
  <At x={204} y={150} w={62} h={62} z={1}>
    <svg viewBox="0 0 100 100" width="100%" height="100%" style={{ overflow: "visible" }}>
      <Bell r={27} /><Bell r={-27} />
      <g fill="#c8302a" {...O}>
        <path d="M46 20L34 46L41 44L46 50L52 24Z" /><path d="M54 20L66 46L59 44L54 50L48 24Z" />
        <path d="M50 17C38 2 22 4 22 17C22 30 38 31 50 17Z" /><path d="M50 17C62 2 78 4 78 17C78 30 62 31 50 17Z" />
        <rect x="43" y="10" width="14" height="14" rx="4" fill="#e0584a" />
      </g>
    </svg>
  </At>
);
/** The partridge, on a sprig of its pear tree. */
const Partridge = () => (
  <At x={6} y={204} w={66} h={66} z={1}>
    <svg viewBox="0 0 100 100" width="100%" height="100%" style={{ overflow: "visible" }}>
      <path d="M4 84Q40 76 92 86" fill="none" stroke="#1a0f08" strokeWidth="8" strokeLinecap="round" /><path d="M4 84Q40 76 92 86" fill="none" stroke="#6b4a2c" strokeWidth="4.5" strokeLinecap="round" />
      <path d="M12 82C4 68 -6 70 -8 74C-4 84 4 86 12 82Z" fill="#2f8a4c" {...O} /><path d="M84 85C90 72 100 72 104 76C100 86 92 90 84 85Z" fill="#2f8a4c" {...O} />
      <path d="M26 82V88C18 92 16 106 26 108C37 109 38 95 29 88" fill="#c9cf4a" {...O} />
      <path d="M46 70L44 81M58 70L58 81" stroke="#c8302a" strokeWidth="4" strokeLinecap="round" />
      <path d="M18 54L-2 62L6 70L26 68Z" fill="#8a5230" {...O} />
      <path d="M62 30C80 38 84 56 72 67C60 78 32 78 20 66C10 54 24 40 42 38Z" fill="#a9a39a" {...O} />
      <path d="M44 40C28 40 14 54 20 65C34 70 50 62 52 48Z" fill="#8a5f3a" {...O} />
      <path d="M50 73C50 66 52 60 57 55M59 73C59 66 61 61 66 57M68 69C68 65 70 62 73 60" fill="none" stroke="#7a2f1c" strokeWidth="4" strokeLinecap="round" />
      <circle cx="64" cy="25" r="16" fill="#8f8578" {...O} />
      <path d="M62 17C74 15 80 22 79 29C77 38 66 40 62 35C58 29 58 21 62 17Z" fill="#f6efdf" stroke="#1a0f08" strokeWidth="3.4" />
      <circle cx="69" cy="24" r="3" fill="#1a0f08" /><path d="M78 23L91 28L78 33Z" fill="#d2302a" {...O} />
    </svg>
  </At>
);
/** Iced the classic way (Greg's strokes), whoever won: the winner's own, the most iced, is a plain white shape at this size. */
const Gingerbread = () => <At x={199} y={208} w={54} h={67} r={12} z={1}><Biscuit strokes={ICED.greg!} /></At>;

export const html = (piece: string, who: string) => renderToStaticMarkup(
  piece === "star" ? <Star /> : piece === "flake" ? <Flake who={who} /> : piece === "bells" ? <Bells /> : piece === "partridge" ? <Partridge /> : <Gingerbread />);
