import { useRef } from "react";
import type { Palette, Stroke } from "../../drawing/strokes";
import { StrokeMarks } from "../../drawing/StrokesSvg";
import { boxAt, usePen } from "../../drawing/usePen";
import { BISCUIT, CURRANTS, ICING, PLATE, type Smear } from "./shape";

/** The piping bag's one colour, and the icing's soft shadow under it. */
export const PALETTE: Palette = [{ name: "White icing", colour: "#fffdf7" }];
/** Off the plate (the TV), the box round the biscuit with room for a wobble of icing past its edge: x, y, width, height. */
export const CROP = [195, 150, 610, 760] as const;
const SHADOW: Palette = [{ name: "Shadow", colour: "rgba(92, 46, 12, 0.28)" }];

/** The biscuit's bars as one baked shape: a darker edge, then the dough on top. */
function Dough() {
  const bars = (grow: number, colour: string) => BISCUIT.map((b, i) => b.x1 === b.x2 && b.y1 === b.y2
    ? <circle key={i} cx={b.x1} cy={b.y1} r={b.r + grow} fill={colour} />
    : <line key={i} x1={b.x1} y1={b.y1} x2={b.x2} y2={b.y2} stroke={colour} strokeWidth={(b.r + grow) * 2} strokeLinecap="round" />);
  return (
    <g>
      {bars(0, "#8a4f22")}
      {bars(-9, "#c47b3c")}
      {CURRANTS.map(([x, y], i) => <circle key={i} cx={x} cy={y} r={13} fill="#3b2314" />)}
    </g>
  );
}

/**
 * One gingerbread person and its icing, filling whatever square box it's in. `plate`: on a white plate (the phone and the
 * receipt), square; without, it sits on whatever is behind it (the TV's baking tray), cropped close round the biscuit
 * (`CROP`'s shape). `smears`: red rings round icing on the plate.
 */
export function Biscuit({ strokes, draft, plate = false, smears = [] }: { strokes: Stroke[]; draft?: Stroke; plate?: boolean; smears?: Smear[] }) {
  return (
    <svg className="gb-svg" viewBox={plate ? `0 0 ${PLATE} ${PLATE}` : CROP.join(" ")} aria-hidden="true">
      {plate && <>
        <circle cx={500} cy={500} r={492} fill="#fdfcf8" stroke="#d9d2c4" strokeWidth={6} />
        <circle cx={500} cy={500} r={410} fill="none" stroke="#ece6da" strokeWidth={5} />
      </>}
      <Dough />
      <g transform="translate(0 5)"><StrokeMarks strokes={strokes} draft={draft} palette={SHADOW} width={ICING} /></g>
      <StrokeMarks strokes={strokes} draft={draft} palette={PALETTE} width={ICING} />
      {smears.map((s, i) => <circle key={i} className="gb-smear" cx={s.x} cy={s.y} r={s.r} />)}
    </svg>
  );
}

/** The plate taking icing: the finger on it, the line being piped and the icing so far. `live` false: it takes none. */
export function BiscuitPad({ live, strokes, onStroke }: { live: boolean; strokes: Stroke[]; onStroke: (s: Stroke) => void }) {
  const el = useRef<HTMLDivElement>(null);
  const pen = usePen({ live, marker: 0, at: (e) => boxAt(el.current, PLATE, PLATE)(e), onStroke });
  return (
    <div ref={el} className={live ? "gb-pad live" : "gb-pad"} {...pen.handlers}>
      <Biscuit strokes={strokes} draft={pen.draft} plate />
    </div>
  );
}
