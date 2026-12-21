import type { Stroke } from "../../drawing/strokes";

/**
 * Snowflake's paper, worked out from the cuts alone (no DOM: the TV, the host phone and a test all get the same answer).
 *
 * The sheet is an 8-inch circle folded into sixths: a 60° wedge, point at the bottom, 4 inches from point to rim. In
 * wedge units the wedge fills a 1000 × 1000 box: the point at (500, 1000), the rim's top at (500, 0), the two folds running
 * up to (0, 134) and (1000, 134). A cut is a stroke (the finger is the scissors): a thin slit, `KERF` wide.
 *
 * Folded, the cuts split the wedge into pieces. The guest is holding the biggest; every other piece falls away. Unfolded,
 * the six wedges join along the folds (each fold is paper, not a cut), so the snowflake is in one piece only if the kept
 * piece reaches both folds (the point counts as both: it's on both). Reaching only one fold, it falls apart into 3 pieces; neither, 6.
 */

export const WEDGE = 1000;
/** Wedge units to the inch: 4 inches from the point to the rim. */
export const UNITS_PER_INCH = WEDGE / 4;
/** The point of the wedge, the centre of the snowflake. */
export const APEX = { x: 500, y: 1000 } as const;
/** Half the wedge's angle: the folds are 30° either side of straight up. */
const HALF = Math.PI / 6;
/** Where each fold meets the rim. */
export const FOLD_ENDS = {
  left: { x: APEX.x - WEDGE * Math.sin(HALF), y: APEX.y - WEDGE * Math.cos(HALF) },
  right: { x: APEX.x + WEDGE * Math.sin(HALF), y: APEX.y - WEDGE * Math.cos(HALF) },
};
/** The wedge's outline as an SVG path: one fold up, along the rim, back down the other. */
export const WEDGE_PATH = `M ${APEX.x} ${APEX.y} L ${FOLD_ENDS.left.x} ${FOLD_ENDS.left.y} A ${WEDGE} ${WEDGE} 0 0 1 ${FOLD_ENDS.right.x} ${FOLD_ENDS.right.y} Z`;

/** The scissors' cut, in wedge units across: a slit, not an eraser. */
export const KERF = 12;
/** Wedge units per bitmap pixel: 250 × 250. */
const UNIT = 4;
const N = WEDGE / UNIT;
/** How near a fold (in pixels) the kept piece must come, and along how many pixels, to hold on to the next wedge. */
const NEAR = 1.2;
const HOLD = 3;
/** Pieces smaller than this many pixels are crumbs: they fall away with the rest but aren't counted as pieces. */
const CRUMB = 6;

export interface Paper {
  /** The pixels of paper the guest is holding (1), on a 250 × 250 bitmap of the wedge's box. */
  kept: Uint8Array;
  /** The pixels of paper that fell away. */
  fallen: Uint8Array;
  /** Bitmap size, `N` × `N`. */
  size: number;
  /** The whole snowflake's paper, six wedges of the kept piece, in square inches to 0.1. */
  sqIn: number;
  /** Which folds the kept piece holds on to. */
  holds: { left: boolean; right: boolean };
  /** How many pieces it unfolds into: 1 when it holds both folds, 3 with one, 6 with neither; 0 with nothing left. */
  pieces: number;
}

/** A blank wedge's paper, for a guest who cut nothing: the whole sheet. */
export const WHOLE_SQ_IN = Math.round(Math.PI * 4 * 4 * 10) / 10;

const inWedge = (x: number, y: number) => {
  const dx = x - APEX.x, dy = APEX.y - y;
  return dy >= 0 && dx * dx + dy * dy <= WEDGE * WEDGE && Math.abs(Math.atan2(dx, dy)) <= HALF;
};

/** How far a point is from each fold's line, in wedge units. */
const fromFold = (x: number, y: number, side: -1 | 1) => {
  const dx = x - APEX.x, dy = APEX.y - y;
  // The fold runs at `side` × 30° from straight up; the distance is the cross product with its direction.
  return Math.abs(dx * Math.cos(HALF) - side * dy * Math.sin(HALF));
};

/** The wedge, cut. */
export function paperOf(cuts: Stroke[]): Paper {
  const paper = new Uint8Array(N * N);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) if (inWedge((i + 0.5) * UNIT, (j + 0.5) * UNIT)) paper[j * N + i] = 1;

  // Each cut stamped as a round blade along its path.
  const r = KERF / 2 / UNIT, r2 = r * r;
  const stamp = (cx: number, cy: number) => {
    const xa = Math.max(0, Math.floor(cx - r)), xb = Math.min(N - 1, Math.ceil(cx + r));
    const ya = Math.max(0, Math.floor(cy - r)), yb = Math.min(N - 1, Math.ceil(cy + r));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const dx = x + 0.5 - cx, dy = y + 0.5 - cy;
      if (dx * dx + dy * dy <= r2) paper[y * N + x] = 0;
    }
  };
  for (const s of cuts) {
    let px = s.p[0]! / UNIT, py = s.p[1]! / UNIT;
    stamp(px, py);
    for (let k = 2; k < s.p.length; k += 2) {
      const qx = s.p[k]! / UNIT, qy = s.p[k + 1]! / UNIT;
      const steps = Math.ceil(Math.hypot(qx - px, qy - py) / 0.4);
      for (let t = 1; t <= steps; t++) stamp(px + ((qx - px) * t) / steps, py + ((qy - py) * t) / steps);
      px = qx; py = qy;
    }
  }

  // The pieces, side by side only (a cut's diagonal step keeps two pieces apart, as scissors would).
  const label = new Int32Array(N * N).fill(-1);
  const sizes: number[] = [];
  const queue = new Int32Array(N * N);
  for (let start = 0; start < N * N; start++) {
    if (!paper[start] || label[start]! >= 0) continue;
    const id = sizes.length;
    let head = 0, tail = 0;
    label[start] = id; queue[tail++] = start;
    while (head < tail) {
      const i = queue[head++]!;
      const x = i % N;
      for (const j of [x > 0 ? i - 1 : -1, x < N - 1 ? i + 1 : -1, i >= N ? i - N : -1, i < N * (N - 1) ? i + N : -1]) {
        if (j >= 0 && paper[j] && label[j]! < 0) { label[j] = id; queue[tail++] = j; }
      }
    }
    sizes.push(tail);
  }
  const keep = sizes.reduce((best, n, id) => (best < 0 || n > sizes[best]! ? id : best), -1);
  const kept = new Uint8Array(N * N), fallen = new Uint8Array(N * N);
  let count = 0, left = 0, right = 0;
  for (let i = 0; i < N * N; i++) {
    if (!paper[i]) continue;
    if (label[i] !== keep) { fallen[i] = 1; continue; }
    kept[i] = 1;
    count++;
    const x = ((i % N) + 0.5) * UNIT, y = (Math.floor(i / N) + 0.5) * UNIT;
    if (fromFold(x, y, -1) <= NEAR * UNIT) left++;
    if (fromFold(x, y, 1) <= NEAR * UNIT) right++;
  }
  const holds = { left: left >= HOLD, right: right >= HOLD };
  const px = UNIT / UNITS_PER_INCH;
  const pieces = count < CRUMB ? 0 : holds.left && holds.right ? 1 : holds.left || holds.right ? 3 : 6;
  return { kept, fallen, size: N, sqIn: Math.round(count * px * px * 6 * 10) / 10, holds, pieces };
}

/**
 * Unfolded, which of the six wedges hang together: a group number per wedge, 0 to 5 going round. Wedge k is turned by
 * k × 60°, every other one flipped (as folded paper is); the fold between wedge k and k + 1 is the original's right fold
 * when k is even and its left fold when k is odd.
 */
export function groupsOf(holds: Paper["holds"]): number[] {
  const group = [0, 1, 2, 3, 4, 5];
  const find = (k: number): number => (group[k] === k ? k : (group[k] = find(group[k]!)));
  for (let k = 0; k < 6; k++) {
    const joined = k % 2 === 0 ? holds.right : holds.left;
    if (joined) group[find(k)] = find((k + 1) % 6);
  }
  return group.map((_, k) => find(k));
}
