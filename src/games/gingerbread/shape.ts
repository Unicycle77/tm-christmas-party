import type { Stroke } from "../../drawing/strokes";

/**
 * The plate, the biscuit on it and how much of the biscuit is iced. The plate is a square of 1000 × 1000 units, 10 inches
 * across (100 units to the inch). The gingerbread person is a fixed outline, the same on every phone, made of a round head
 * and rounded bars (body, arms, legs), so the same few numbers draw it (on the phone, the TV and in the download) and
 * measure against it. No DOM: it runs anywhere.
 */

export const PLATE = 1000;
export const UNITS_PER_INCH = 100;

/** The piping bag's line, in plate units: about a third of an inch, much fatter than a marker. */
export const ICING = 34;

/** One rounded bar of the biscuit: from (x1, y1) to (x2, y2), `r` thick on each side. A circle when both ends are the same. */
export interface Bar { x1: number; y1: number; x2: number; y2: number; r: number }

/** The gingerbread person, head to toe about 6½ inches, arms out. */
export const BISCUIT: readonly Bar[] = [
  { x1: 500, y1: 285, x2: 500, y2: 285, r: 112 },
  { x1: 500, y1: 395, x2: 500, y2: 590, r: 124 },
  { x1: 470, y1: 440, x2: 285, y2: 505, r: 62 },
  { x1: 530, y1: 440, x2: 715, y2: 505, r: 62 },
  { x1: 450, y1: 600, x2: 380, y2: 800, r: 68 },
  { x1: 550, y1: 600, x2: 620, y2: 800, r: 68 },
];

/** The biscuit's face and buttons, baked in (currants), drawn on top but not counted as anything. */
export const CURRANTS: readonly [number, number][] = [[462, 262], [538, 262], [500, 430], [500, 500], [500, 570]];

/** Plate units per measuring pixel: the plate is measured as 200 × 200. */
const UNIT = 5;
const N = PLATE / UNIT;
/** How far past the biscuit's edge icing can go before it's on the plate, in plate units: a wobble along the edge is fine. */
const GRACE = 10;
/** Icing on the plate, in pixels, that makes a DQ (about a twentieth of a square inch): less is a smudge. */
const PLATE_DQ = 20;
/** A smear on the plate smaller than this, in pixels, gets no ring on the TV. */
const SPOT = 4;

const PX_SQ_IN = (UNIT / UNITS_PER_INCH) ** 2;

/** Squared distance from (px, py) to a bar's centre line. */
function dist2(b: Bar, px: number, py: number) {
  const dx = b.x2 - b.x1, dy = b.y2 - b.y1;
  const len2 = dx * dx + dy * dy;
  const t = len2 ? Math.max(0, Math.min(1, ((px - b.x1) * dx + (py - b.y1) * dy) / len2)) : 0;
  const x = b.x1 + t * dx - px, y = b.y1 + t * dy - py;
  return x * x + y * y;
}

/** Whether a point (plate units) is on the biscuit, or within `grow` of it (a negative `grow`: that far inside its edge). */
export const inside = (px: number, py: number, grow = 0) => BISCUIT.some((b) => dist2(b, px, py) <= (b.r + grow) ** 2);

/** The biscuit, and the biscuit with its grace, as pixels: worked out once. */
let shapes: { biscuit: Uint8Array; grown: Uint8Array; area: number } | undefined;
function biscuitShapes() {
  if (shapes) return shapes;
  const biscuit = new Uint8Array(N * N), grown = new Uint8Array(N * N);
  let area = 0;
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const px = (x + 0.5) * UNIT, py = (y + 0.5) * UNIT;
    if (inside(px, py)) { biscuit[y * N + x] = 1; area++; }
    if (inside(px, py, GRACE)) grown[y * N + x] = 1;
  }
  return (shapes = { biscuit, grown, area });
}

/** The icing as pixels: each stroke stamped as a round line `ICING` wide. */
function icingOf(strokes: Stroke[]): Uint8Array {
  const data = new Uint8Array(N * N);
  const r = ICING / 2 / UNIT, r2 = r * r;
  const stamp = (cx: number, cy: number) => {
    const xa = Math.max(0, Math.floor(cx - r)), xb = Math.min(N - 1, Math.ceil(cx + r));
    const ya = Math.max(0, Math.floor(cy - r)), yb = Math.min(N - 1, Math.ceil(cy + r));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const dx = x + 0.5 - cx, dy = y + 0.5 - cy;
      if (dx * dx + dy * dy <= r2) data[y * N + x] = 1;
    }
  };
  for (const s of strokes) {
    let px = s.p[0]! / UNIT, py = s.p[1]! / UNIT;
    stamp(px, py);
    for (let i = 2; i < s.p.length; i += 2) {
      const qx = s.p[i]! / UNIT, qy = s.p[i + 1]! / UNIT;
      const steps = Math.ceil(Math.hypot(qx - px, qy - py) / 0.5);
      for (let k = 1; k <= steps; k++) stamp(px + ((qx - px) * k) / steps, py + ((qy - py) * k) / steps);
      px = qx; py = qy;
    }
  }
  return data;
}

/** A smear of icing on the plate, for the TV's red ring: its middle and how far it reaches, in plate units. */
export interface Smear { x: number; y: number; r: number }

export interface Icing {
  /** How much of the biscuit is iced, in whole percent. */
  percent: number;
  /** Icing on the plate, in square inches to two places (0 when there's none past the grace). */
  plateSqIn: number;
  /** Enough icing on the plate to be a DQ. */
  onPlate: boolean;
  /** Each smear on the plate big enough to ring. */
  smears: Smear[];
}

/** Measures a biscuit's icing: the share of the biscuit covered, and anything on the plate. */
export function icingCover(strokes: Stroke[]): Icing {
  if (!strokes.length) return { percent: 0, plateSqIn: 0, onPlate: false, smears: [] };
  const { biscuit, grown, area } = biscuitShapes();
  const ice = icingOf(strokes);
  let iced = 0, plate = 0;
  const off = new Uint8Array(N * N);
  for (let i = 0; i < N * N; i++) {
    if (!ice[i]) continue;
    if (biscuit[i]) iced++;
    if (!grown[i]) { off[i] = 1; plate++; }
  }
  return {
    percent: Math.round((100 * iced) / area),
    plateSqIn: Math.round(plate * PX_SQ_IN * 100) / 100,
    onPlate: plate >= PLATE_DQ,
    smears: plate >= PLATE_DQ ? smearsOf(off) : [],
  };
}

/** The separate smears on the plate (touching corners join), each as a ring that takes it in. */
function smearsOf(off: Uint8Array): Smear[] {
  const seen = new Uint8Array(N * N);
  const queue = new Int32Array(N * N);
  const out: Smear[] = [];
  for (let start = 0; start < N * N; start++) {
    if (!off[start] || seen[start]) continue;
    let head = 0, tail = 0, x0 = N, y0 = N, x1 = 0, y1 = 0;
    seen[start] = 1; queue[tail++] = start;
    while (head < tail) {
      const i = queue[head++]!;
      const x = i % N, y = (i - x) / N;
      x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        const nx = x + dx, ny = y + dy;
        if (nx < 0 || ny < 0 || nx >= N || ny >= N) continue;
        const j = ny * N + nx;
        if (off[j] && !seen[j]) { seen[j] = 1; queue[tail++] = j; }
      }
    }
    if (tail < SPOT) continue;
    const r = (Math.hypot(x1 - x0 + 1, y1 - y0 + 1) / 2) * UNIT;
    out.push({ x: ((x0 + x1 + 1) / 2) * UNIT, y: ((y0 + y1 + 1) / 2) * UNIT, r: Math.max(45, r + 24) });
  }
  return out.sort((a, b) => b.r - a.r).slice(0, 6);
}
