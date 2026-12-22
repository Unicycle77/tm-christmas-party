/**
 * The reindeer poster: the one picture the phone, the TV, the zip and the measuring share. 1000 × 1250 units, 10 × 12½ inches,
 * so a distance reads the same whatever size of phone it was tapped on. Taps can land off it, on the wall.
 */
export const W = 1000, H = 1250;
const PER_INCH = 100;

export interface Spot { x: number; y: number }

/** Santa's nine, three to a row: eight with black noses, and Rudolph with none. */
const COLS = 3, ROWS = 3, MARGIN = 45;
/** Each face is drawn 1000 units wide around FACE, its nose at y 850, then shrunk into its place. */
const SCALE = 0.4, FACE = { x: 500, y: 550 }, DRAWN_NOSE = { x: 500, y: 850 };
const COATS = ["#a8642e", "#9a5a2a", "#b87439", "#8e5227", "#ad7040"];

interface Reindeer { x: number; y: number; tilt: number; coat: string; look: number; nose: Spot; rudolph: boolean }

/** The same numbers on every screen for the same `seed`. */
function dice(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), a | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32;
  };
}

/** The herd for a round: which face is Rudolph, and how each one sits, all from the round's `seed`. */
export function herdOf(seed: number): Reindeer[] {
  const roll = dice(seed);
  const rudolph = Math.floor(roll() * COLS * ROWS);
  const w = (W - 2 * MARGIN) / COLS, h = (H - 2 * MARGIN) / ROWS;
  return Array.from({ length: COLS * ROWS }, (_, i) => {
    const x = MARGIN + w * ((i % COLS) + 0.5) + (roll() - 0.5) * 16, y = MARGIN + h * (Math.floor(i / COLS) + 0.5) + (roll() - 0.5) * 16;
    const tilt = (roll() - 0.5) * 22, a = (tilt * Math.PI) / 180;
    const dx = (DRAWN_NOSE.x - FACE.x) * SCALE, dy = (DRAWN_NOSE.y - FACE.y) * SCALE;
    return {
      x, y, tilt, coat: COATS[Math.floor(roll() * COATS.length)]!, look: (roll() - 0.5) * 36, rudolph: i === rudolph,
      nose: { x: x + dx * Math.cos(a) - dy * Math.sin(a), y: y + dx * Math.sin(a) + dy * Math.cos(a) },
    };
  });
}

/** Where Rudolph's nose goes in this round's herd. */
export const noseIn = (seed: number): Spot => herdOf(seed).find((r) => r.rudolph)!.nose;

/** How far a tap is from where his nose goes, in inches on the poster, to a tenth. */
export const inchesOff = (s: Spot, seed: number) => {
  const nose = noseIn(seed);
  return Math.round((Math.hypot(s.x - nose.x, s.y - nose.y) / PER_INCH) * 10) / 10;
};

/** A red nose as SVG text: the ball, a dark rim and its shine, with a glow round it when it's lit. */
export const noseSvg = ({ x, y }: Spot, r: number, lit = false) =>
  (lit ? [3.1, 2.3, 1.6].map((g) => `<circle cx="${x}" cy="${y}" r="${r * g}" fill="#e8412e" opacity="0.16"/>`).join("") : "")
  + `<circle cx="${x}" cy="${y}" r="${r}" fill="${lit ? "#ff4030" : "#d2302a"}" stroke="#6c0c08" stroke-width="${r * 0.12}"/>`
  + `<ellipse cx="${x - r * 0.32}" cy="${y - r * 0.36}" rx="${r * 0.26}" ry="${r * 0.18}" fill="#fff" opacity="0.8"/>`;

/** Rudolph's own nose, and a guest's pinned one. */
export const NOSE_R = 34, PIN_R = 22;

const ANTLER = "M430 330 C400 260 330 250 290 170 M352 252 C300 262 262 240 236 214 M318 214 C330 170 322 140 330 104";
const antler = (colour: string, width: number) =>
  [`<path d="${ANTLER}"/>`, `<path d="${ANTLER}" transform="translate(1000 0) scale(-1 1)"/>`]
    .map((p) => `<g fill="none" stroke="${colour}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round">${p}</g>`).join("");
const both = (shape: string) => shape + `<g transform="translate(1000 0) scale(-1 1)">${shape}</g>`;

/** One face. Everyone but Rudolph has a black nose; his place for one is bare. */
const faceSvg = (r: Reindeer) =>
  `<g transform="translate(${r.x} ${r.y}) rotate(${r.tilt}) scale(${SCALE}) translate(${-FACE.x} ${-FACE.y})">`
  + antler("#5e3a18", 44) + antler("#9a6634", 28)
  + both(`<path d="M352 430 C270 340 176 352 150 392 C172 474 270 512 350 500 Z" fill="#8a4f22" stroke="#4a2810" stroke-width="12"/><path d="M322 440 C268 392 216 390 194 404 C216 446 268 470 320 470 Z" fill="#d9a07a"/>`)
  + `<path d="M500 310 C640 310 704 410 684 540 C672 620 700 700 704 790 C710 930 610 990 500 990 C390 990 290 930 296 790 C300 700 328 620 316 540 C296 410 360 310 500 310 Z" fill="${r.coat}" stroke="#4a2810" stroke-width="14"/>`
  + `<ellipse cx="500" cy="850" rx="172" ry="118" fill="#e0b58a"/>`
  + `<path d="M424 930 Q500 976 576 930" fill="none" stroke="#4a2810" stroke-width="12" stroke-linecap="round"/>`
  + [418, 582].map((x) => `<ellipse cx="${x}" cy="560" rx="46" ry="60" fill="#fffdf7" stroke="#4a2810" stroke-width="9"/><circle cx="${x + r.look}" cy="576" r="26" fill="#1a0f08"/>`).join("")
  + (r.rudolph ? "" : `<circle cx="500" cy="850" r="68" fill="#1a0f08"/><ellipse cx="478" cy="826" rx="18" ry="12" fill="#fff" opacity="0.55"/>`)
  + `</g>`;

/** The poster as SVG text, without the <svg> round it: the round's herd, Rudolph's own nose only when it's `lit`. */
export function posterSvg(seed: number, lit: boolean): string {
  return `<rect x="6" y="6" width="${W - 12}" height="${H - 12}" fill="#efe6d2" stroke="#8a6a1f" stroke-width="12"/>`
    + `<rect x="30" y="30" width="${W - 60}" height="${H - 60}" fill="none" stroke="#580f0d" stroke-width="5"/>`
    + herdOf(seed).map(faceSvg).join("")
    + (lit ? noseSvg(noseIn(seed), NOSE_R, true) : "");
}

/** A guest's nose on the poster as a PNG, for the download-all zip: his real one lit under it. */
export async function posterPng(spot: Spot, seed: number): Promise<Blob> {
  const M = 200;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${-M} ${-M} ${W + 2 * M} ${H + 2 * M}" width="${W + 2 * M}" height="${H + 2 * M}">`
    + `<rect x="${-M}" y="${-M}" width="${W + 2 * M}" height="${H + 2 * M}" fill="#2a0807"/>${posterSvg(seed, true)}${noseSvg(onWall(spot), PIN_R)}</svg>`;
  const url = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml" }));
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const canvas = document.createElement("canvas");
    canvas.width = W + 2 * M;
    canvas.height = H + 2 * M;
    canvas.getContext("2d")!.drawImage(img, 0, 0);
    return await new Promise<Blob>((done, fail) => canvas.toBlob((b) => (b ? done(b) : fail(new Error("No picture"))), "image/png"));
  } finally {
    URL.revokeObjectURL(url);
  }
}

/** Where a nose is drawn: a tap far off the poster stays on the wall beside it, in sight (its inches are the real ones). */
export const onWall = ({ x, y }: Spot): Spot => ({ x: Math.min(W + 150, Math.max(-150, x)), y: Math.min(H, Math.max(0, y)) });
