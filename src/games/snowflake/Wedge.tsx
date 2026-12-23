import { useId, useMemo, useRef, useState, type CSSProperties } from "react";
import type { Palette, Stroke } from "../../drawing/strokes";
import { StrokeMarks } from "../../drawing/StrokesSvg";
import { boxAt, usePen } from "../../drawing/usePen";
import { APEX, FOLD_ENDS, KERF, WEDGE, WEDGE_PATH, groupsOf, type Paper } from "./paper";

/** The paper's colour: white printer paper, a touch warm so it sits with the show's paper. */
export const PAPER_WHITE = "#fbf8f0";
const BLACK: Palette = [{ name: "Cut", colour: "#000" }];

const cleanId = (id: string) => id.replace(/[^a-zA-Z0-9_-]/g, "");

/** Pixels of a wedge bitmap as a picture, `colour` where `on`, grown two pixels so it tucks under the cut beside it
 * and past the hair of paper the TV adds beyond each fold. */
function pictureOf(on: Uint8Array, size: number, colour: [number, number, number]): string | undefined {
  if (typeof document === "undefined" || !on.some((v) => v)) return undefined;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) return undefined;
  const img = ctx.createImageData(size, size);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    let hit = false;
    for (let dy = -2; dy <= 2 && !hit; dy++) for (let dx = -2; dx <= 2 && !hit; dx++) {
      const nx = x + dx, ny = y + dy;
      hit = nx >= 0 && ny >= 0 && nx < size && ny < size && !!on[ny * size + nx];
    }
    if (hit) img.data.set([...colour, 255], (y * size + x) * 4);
  }
  ctx.putImageData(img, 0, 0);
  return canvas.toDataURL();
}

/** What fell away, as a picture for the mask (black hides). Once per paper. */
const fallenPictures = new WeakMap<Paper, string | undefined>();
function fallenPicture(paper: Paper) {
  if (!fallenPictures.has(paper)) fallenPictures.set(paper, pictureOf(paper.fallen, paper.size, [0, 0, 0]));
  return fallenPictures.get(paper);
}

/**
 * The cut wedge in wedge units (0 to 1000 each way), for inside an `<svg>` or a `<g>`: the paper, with every cut a slit and
 * every piece that fell away gone. `id` names its mask, so each one on a page needs its own.
 */
export function WedgePaper({ id, cuts, paper }: { id: string; cuts: Stroke[]; paper: Paper }) {
  const fallen = fallenPicture(paper);
  return (
    <>
      <mask id={`${id}-m`} maskUnits="userSpaceOnUse" x="0" y="0" width={WEDGE} height={WEDGE}>
        {/* A hair past the folds, so the six wedges meet without a seam on the TV. */}
        <path d={WEDGE_PATH} fill="#fff" stroke="#fff" strokeWidth="4" />
        {fallen && <image href={fallen} x="0" y="0" width={WEDGE} height={WEDGE} preserveAspectRatio="none" />}
        <StrokeMarks strokes={cuts} palette={BLACK} width={KERF} />
      </mask>
      <path className="sf-paper" d={WEDGE_PATH} fill={PAPER_WHITE} stroke={PAPER_WHITE} strokeWidth="4" mask={`url(#${id}-m)`} />
    </>
  );
}

/** The two folds, dashed, so the guest can see where the paper is joined to the rest of the sheet. */
function Folds() {
  return (
    <g className="sf-folds">
      <line x1={APEX.x} y1={APEX.y} x2={FOLD_ENDS.left.x} y2={FOLD_ENDS.left.y} />
      <line x1={APEX.x} y1={APEX.y} x2={FOLD_ENDS.right.x} y2={FOLD_ENDS.right.y} />
    </g>
  );
}

/** The bits a cut just cut off, dropping off the phone (once each; Undo brings them back without a show). */
function useDropping(paper: Paper) {
  const before = useRef<Paper>(paper);
  const [drops, setDrops] = useState<{ key: number; src: string }[]>([]);
  if (before.current !== paper) {
    const prev = before.current;
    before.current = paper;
    const fresh = new Uint8Array(paper.fallen.length);
    let any = false;
    for (let i = 0; i < fresh.length; i++) if (paper.fallen[i] && prev.kept[i]) { fresh[i] = 1; any = true; }
    const src = any ? pictureOf(fresh, paper.size, [251, 248, 240]) : undefined;
    if (src) setDrops((d) => [...d.slice(-2), { key: Date.now(), src }]);
  }
  return drops;
}

/**
 * The guest's folded wedge, taking cuts: the finger is the scissors. The sheet's outline stays faint where paper was, the
 * folds dashed. A cut that closes off a bit drops it off the bottom of the card.
 */
export function CutPad({ live, cuts, paper, onCut }: { live: boolean; cuts: Stroke[]; paper: Paper; onCut: (s: Stroke) => void }) {
  const el = useRef<HTMLDivElement>(null);
  const id = cleanId(useId());
  const pen = usePen({ live, marker: 0, at: (e) => boxAt(el.current, WEDGE, WEDGE)(e), onStroke: onCut });
  const drops = useDropping(paper);
  return (
    <div ref={el} className={live ? "sf-pad live" : "sf-pad"} {...pen.handlers}>
      <svg className="sf-svg" viewBox={`0 0 ${WEDGE} ${WEDGE}`} aria-label="Your folded paper">
        <path className="sf-ghost" d={WEDGE_PATH} />
        <WedgePaper id={id} cuts={cuts} paper={paper} />
        <Folds />
        {drops.map((d) => <image key={d.key} className="sf-drop" href={d.src} x="0" y="0" width={WEDGE} height={WEDGE} preserveAspectRatio="none" />)}
        {pen.draft && <polyline className="sf-cutting" points={pen.draft.p.join(" ")} />}
      </svg>
    </div>
  );
}

/** The wedge on its own, small, not taking cuts: the receipt. */
export function WedgeSmall({ cuts, paper }: { cuts: Stroke[]; paper: Paper }) {
  const id = cleanId(useId());
  return (
    <svg className="sf-svg small" viewBox={`0 0 ${WEDGE} ${WEDGE}`} aria-label="Your folded paper">
      <path className="sf-ghost" d={WEDGE_PATH} />
      <WedgePaper id={id} cuts={cuts} paper={paper} />
      <Folds />
    </svg>
  );
}

/** Where each of the six wedges sits, unfolded: turned k × 60° round the point, every other one flipped, as folded paper opens. */
export const openAt = (k: number) => `rotate(${k * 60}deg) scaleX(${k % 2 ? -1 : 1})`;

/**
 * A snowflake: the wedge six times round its point. `open` false: all six lie on the first (the folded wedge); true: they fan
 * out. `only`: just these of the six (one piece of a snowflake that fell apart). `apart`: the pieces drift away from each other along the middle of each piece (a snowflake that fell apart). The SVG is
 * the snowflake's square, the point in the middle.
 */
export function SnowflakeArt({ cuts, paper, open = true, apart = false, only, style, className }: {
  cuts: Stroke[]; paper: Paper; open?: boolean; apart?: boolean; only?: number[]; style?: CSSProperties; className?: string;
}) {
  const id = cleanId(useId());
  const groups = useMemo(() => groupsOf(paper.holds), [paper]);
  // Each piece drifts out along its middle: the average of its wedges' directions (straight up is wedge 0).
  const drift = (k: number) => {
    const members = groups.map((g, i) => (g === groups[k] ? i : -1)).filter((i) => i >= 0);
    const x = members.reduce((s, i) => s + Math.sin((i * Math.PI) / 3), 0) / members.length;
    const y = members.reduce((s, i) => s - Math.cos((i * Math.PI) / 3), 0) / members.length;
    const len = Math.hypot(x, y) || 1;
    return `translate(${(x / len) * 100}px, ${(y / len) * 100}px) `;
  };
  return (
    <svg className={["sf-flake", className].filter(Boolean).join(" ")} style={style} viewBox={`${-WEDGE} ${-WEDGE} ${WEDGE * 2} ${WEDGE * 2}`} aria-hidden="true">
      <defs>
        <g id={`${id}-w`} transform={`translate(${-APEX.x} ${-APEX.y})`}>
          <WedgePaper id={id} cuts={cuts} paper={paper} />
        </g>
      </defs>
      {(only ?? [0, 1, 2, 3, 4, 5]).map((k) => (
        <g key={k} className="sf-copy" style={{ transform: `${apart && open ? drift(k) : ""}${open ? openAt(k) : openAt(0)}` }}>
          <use href={`#${id}-w`} />
        </g>
      ))}
    </svg>
  );
}

/** A snowflake as a picture for the party's zip: 1200 × 1200, on the curtain's dark red, as the TV hung it. */
export async function snowflakePng(cuts: Stroke[], paper: Paper): Promise<Blob> {
  const S = 1200;
  const wedge = document.createElement("canvas");
  wedge.width = wedge.height = WEDGE;
  const w = wedge.getContext("2d")!;
  w.fillStyle = PAPER_WHITE;
  w.fill(new Path2D(WEDGE_PATH));
  w.globalCompositeOperation = "destination-out";
  const fallen = fallenPicture(paper);
  if (fallen) {
    const img = new Image();
    img.src = fallen;
    await img.decode();
    w.drawImage(img, 0, 0, WEDGE, WEDGE);
  }
  w.lineCap = w.lineJoin = "round";
  w.lineWidth = KERF;
  for (const s of cuts) {
    w.beginPath();
    w.moveTo(s.p[0]!, s.p[1]!);
    for (let i = 2; i < s.p.length; i += 2) w.lineTo(s.p[i]!, s.p[i + 1]!);
    if (s.p.length === 2) w.arc(s.p[0]!, s.p[1]!, KERF / 2, 0, Math.PI * 2);
    w.stroke();
  }
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#2a0807";
  ctx.fillRect(0, 0, S, S);
  const scale = (S * 0.48) / WEDGE;
  for (let k = 0; k < 6; k++) {
    ctx.save();
    ctx.translate(S / 2, S / 2);
    ctx.rotate((k * Math.PI) / 3);
    ctx.scale(k % 2 ? -scale : scale, scale);
    ctx.drawImage(wedge, -APEX.x, -APEX.y);
    ctx.restore();
  }
  return new Promise((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("No picture"))), "image/png"));
}
