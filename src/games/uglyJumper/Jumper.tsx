import { useMemo, useRef, type CSSProperties, type ReactNode } from "react";
import blank from "../../assets/scoreboard/blank.jpg";
import frame from "../../assets/frame.png";
import type { Stroke } from "../../drawing/strokes";
import { boxAt, usePen } from "../../drawing/usePen";
import { cropFill } from "../../scoreboard/crop";
import type { ScoreboardContestant, WornNeck } from "../../types";
import { HEIGHT, VIEW, WIDTH, knit, stitchesUnder, yarnOf } from "./knit";
import { wornAt } from "./necks";
import "./uglyJumper.css";

/** One knitted jumper, filling its box's width. Stitches nobody knitted are a loose net you can see through. */
export function Jumper({ knitted, className, style }: { knitted: string; className?: string; style?: CSSProperties }) {
  const { wools, net } = useMemo(() => yarnOf(knitted), [knitted]);
  return (
    <svg className={className ? `uj-svg ${className}` : "uj-svg"} viewBox={VIEW.join(" ")} style={style} aria-hidden="true">
      <path className="uj-net" d={net} />
      {wools.map((w) => (
        <g key={w.colour} fill={w.colour}>
          <path d={w.left} />
          <path d={w.right} />
          <path className="uj-shade" d={w.right} />
        </g>
      ))}
    </svg>
  );
}

/** The jumper on the needles: the finger on it, the stitches under the line being drawn, and the ones so far. */
export function KnitPad({ live, wool, strokes, onStitches }: { live: boolean; wool: number; strokes: Stroke[]; onStitches: (s: Stroke) => void }) {
  const el = useRef<HTMLDivElement>(null);
  const pen = usePen({
    live, marker: wool,
    at: (e) => boxAt(el.current, WIDTH, HEIGHT)(e),
    onStroke: (line) => { const s = stitchesUnder(line); if (s) onStitches(s); },
  });
  const draft = pen.draft && stitchesUnder(pen.draft);
  return (
    <div className="uj-knitting">
      <Jumper knitted={knit(draft ? [...strokes, draft] : strokes)} />
      {/* Exactly the grid, inside the drawing's margin, so a finger lands on the stitch under it. */}
      <div ref={el} className={live ? "uj-pad live" : "uj-pad"} style={{
        left: `${(-VIEW[0] / VIEW[2]) * 100}%`, top: `${(-VIEW[1] / VIEW[3]) * 100}%`, width: `${(WIDTH / VIEW[2]) * 100}%`, height: `${(HEIGHT / VIEW[3]) * 100}%`,
      }} {...pen.handlers} />
    </div>
  );
}

/** A guest's headshot in the scoreboard's gold frame, wearing a jumper from the neck down, as on the scoreboard. */
export function Dressed({ contestant, knitted, neck, children }: { contestant?: ScoreboardContestant; knitted: string; neck?: WornNeck; children?: ReactNode }) {
  return (
    <div className="uj-dressed">
      <div className="uj-face" style={cropFill(contestant?.photo ?? blank, contestant?.photo ? contestant.crop : undefined)} />
      <img src={frame} alt="" />
      <Jumper knitted={knitted} className="uj-worn" style={wornAt(neck, contestant)} />
      {children}
    </div>
  );
}
