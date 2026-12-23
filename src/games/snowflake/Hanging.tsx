import type { CSSProperties, ReactNode } from "react";
import type { Stroke } from "../../drawing/strokes";
import { APEX, WEDGE, groupsOf, type Paper } from "./paper";
import { SnowflakeArt } from "./Wedge";

const STEP = 4;
/** How far a fallen-apart piece sits out from the middle, in wedge units (Wedge.tsx's drift). */
const DRIFT = 100;

/** Is there paper at (x, y) of the unfolded snowflake (the middle is 0, 0), on one of `wedges`? */
function paperAt(paper: Paper, wedges: number[], x: number, y: number) {
  const k = ((Math.round(Math.atan2(x, -y) / (Math.PI / 3)) % 6) + 6) % 6;
  if (!wedges.includes(k)) return false;
  const a = (Math.atan2(x, -y) - (k * Math.PI) / 3) * (k % 2 ? -1 : 1), r = Math.hypot(x, y);
  const px = Math.floor(((APEX.x + r * Math.sin(a)) / WEDGE) * paper.size), py = Math.floor(((APEX.y - r * Math.cos(a)) / WEDGE) * paper.size);
  return px >= 0 && py >= 0 && px < paper.size && py < paper.size && !!paper.kept[py * paper.size + px];
}

/** Where a piece is tied: straight above its middle, at its topmost paper, in from the edge a little. */
function tieOf(paper: Paper, wedges: number[]) {
  const n = wedges.length;
  const mx = wedges.reduce((s, k) => s + Math.sin((k * Math.PI) / 3), 0) / n, my = wedges.reduce((s, k) => s - Math.cos((k * Math.PI) / 3), 0) / n;
  const len = Math.hypot(mx, my);
  const out = len > 0.01 ? { x: (mx / len) * DRIFT, y: (my / len) * DRIFT } : { x: 0, y: 0 };
  const x = Math.round(mx * 620);
  for (let y = -WEDGE; y < WEDGE; y += STEP) {
    if (paperAt(paper, wedges, x, y) && paperAt(paper, wedges, x, y + 40)) return { x: x + out.x, y: y + 22 + out.y };
  }
  return { x: x + out.x, y: out.y };
}

/**
 * A snowflake hanging from a thread that runs up off the top of the screen, turning a little one way and back round the
 * thread. One that fell apart hangs in its pieces, each on its own thread and turning by itself.
 */
export function Hanging({ cuts, paper, i }: { cuts: Stroke[]; paper: Paper; i: number }): ReactNode {
  const groups = groupsOf(paper.holds);
  const pieces = [...new Set(groups)].map((g) => groups.flatMap((x, k) => (x === g ? [k] : [])));
  const pct = (v: number) => `${((v + WEDGE) / (WEDGE * 2)) * 100}%`;
  // The lowest first, so its thread runs behind the pieces above it.
  const tied = pieces.map((wedges) => ({ wedges, tie: tieOf(paper, wedges) })).sort((a, b) => b.tie.y - a.tie.y);
  return tied.map(({ wedges, tie }, p) => {
    const turn = { "--turn": `${8 + ((i * 5 + p * 3) % 4)}s`, "--from": `${-((i * 2.7 + p * 1.9) % 8)}s` };
    return (
      <div key={p} className="sf-piece" style={{ "--x": pct(tie.x), "--y": pct(tie.y), ...turn } as CSSProperties}>
        <span className="sf-thread" />
        <div className="sf-turn">
          <SnowflakeArt cuts={cuts} paper={paper} apart={pieces.length > 1} only={wedges} />
          <span className="sf-knot" />
        </div>
      </div>
    );
  });
}
