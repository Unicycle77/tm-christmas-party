import type { Palette, Stroke } from "../../drawing/strokes";

/**
 * The knitting: a jumper laid flat on a grid of stitches, worked out from a guest's strokes. No React here, so the phone,
 * the TV, the scoreboard and the download all knit the same jumper.
 */

/** The grid, in stitches, and one stitch's size in drawing units. */
export const COLS = 26;
export const ROWS = 22;
export const STITCH = 10;
export const WIDTH = COLS * STITCH;
export const HEIGHT = ROWS * STITCH;

/** The wool basket: five colours that shouldn't be worn together. */
export const WOOLS: Palette = [
  { name: "Red wool", colour: "#c0281f" },
  { name: "Green wool", colour: "#2f8a3c" },
  { name: "Mustard wool", colour: "#d9a021" },
  { name: "Pink wool", colour: "#ee86b0" },
  { name: "Cream wool", colour: "#f6eedb" },
];

/** A stitch nobody has knitted. */
const BARE = ".";

/** Whether a stitch is on the jumper: the body with its neck cut out, and two sleeves hanging away from it. */
export function onJumper(col: number, row: number): boolean {
  if (row < 0 || row >= ROWS || col < 0 || col >= COLS) return false;
  const c = Math.min(col, COLS - 1 - col); // both halves are the same
  if (row === 0) return c >= 8 && c < 10;
  if (row === 1) return c >= 6 && c < 11;
  if (c >= 6) return true;
  const outer = Math.max(0, 6 - Math.ceil((row - 1) * 0.6));
  return row <= 14 && c >= outer && c < outer + 5;
}

/** Every stitch of the jumper, as [column, row]. */
export const STITCHES: readonly (readonly [number, number])[] =
  Array.from({ length: COLS * ROWS }, (_, i) => [i % COLS, Math.floor(i / COLS)] as const).filter(([c, r]) => onJumper(c, r));

/** A finger's line (in drawing units) as the stitches it crosses, each once in a row. Undefined if it missed the jumper. */
export function stitchesUnder(line: Stroke): Stroke | undefined {
  const p: number[] = [];
  const add = (x: number, y: number) => {
    const c = Math.min(COLS - 1, Math.floor(x / STITCH)), r = Math.min(ROWS - 1, Math.floor(y / STITCH));
    if (onJumper(c, r) && !(p.at(-2) === c && p.at(-1) === r)) p.push(c, r);
  };
  add(line.p[0]!, line.p[1]!);
  for (let i = 2; i < line.p.length; i += 2) {
    const [x0, y0, x1, y1] = line.p.slice(i - 2, i + 2) as [number, number, number, number];
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / (STITCH / 3)));
    for (let s = 1; s <= steps; s++) add(x0 + ((x1 - x0) * s) / steps, y0 + ((y1 - y0) * s) / steps);
  }
  return p.length ? { c: line.c, p } : undefined;
}

/** The jumper as text, a character a stitch, row by row: its wool's number, or "." where nothing is knitted. Later stitches cover earlier ones. */
export function knit(strokes: Stroke[]): string {
  const cells = Array<string>(COLS * ROWS).fill(BARE);
  for (const s of strokes) for (let i = 0; i < s.p.length; i += 2) {
    if (onJumper(s.p[i]!, s.p[i + 1]!)) cells[s.p[i + 1]! * COLS + s.p[i]!] = String(s.c);
  }
  return cells.join("");
}

/** How many stitches a jumper has. */
export const stitchCount = (knitted: string) => knitted.replaceAll(BARE, "").length;

export interface Yarn { colour: string; left: string; right: string }

/**
 * A jumper as SVG paths: each wool's stitches, a V each in two halves (the right one is shaded), and the loose net where
 * nothing was knitted.
 */
export function yarnOf(knitted: string): { wools: Yarn[]; net: string } {
  const wools = WOOLS.map((w) => ({ colour: w.colour, left: "", right: "" }));
  let net = "";
  for (const [c, r] of STITCHES) {
    const x = c * STITCH, y = r * STITCH;
    const wool = wools[Number(knitted[r * COLS + c] ?? NaN)];
    if (wool) {
      // Each half leans into the middle and runs a little under the stitch below, so the rows interlock.
      wool.left += `M${x} ${y}l5 4v9l-5 -4z`;
      wool.right += `M${x + 10} ${y}l-5 4v9l5 -4z`;
    } else net += `M${x} ${y}l10 10M${x + 10} ${y}l-10 10`;
  }
  return { wools: wools.filter((w) => w.left), net };
}

/** The drawing's box, with room for the last row's points and the outline. */
export const VIEW = [-3, -3, WIDTH + 6, HEIGHT + 9] as const;
