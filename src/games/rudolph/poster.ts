/**
 * Rudolph's poster: the one picture the phone, the TV, the zip and the measuring share. 1000 × 1250 units, 10 × 12½ inches,
 * so a distance reads the same whatever size of phone it was tapped on. Taps can land off it, on the wall.
 */
export const W = 1000, H = 1250;
const PER_INCH = 100;

export interface Spot { x: number; y: number }

// He's drawn square on around (500, 650), then tilted and moved over, so his nose isn't in the middle of the phone.
const TILT = -9, MOVE = { x: -110, y: 10 }, MIDDLE = { x: 500, y: 650 }, DRAWN_NOSE = { x: 500, y: 850 };

/** Where his nose goes: the drawing's nose after the tilt and the move. */
export const NOSE: Spot = (() => {
  const a = (TILT * Math.PI) / 180, dx = DRAWN_NOSE.x - MIDDLE.x, dy = DRAWN_NOSE.y - MIDDLE.y;
  return { x: MIDDLE.x + dx * Math.cos(a) - dy * Math.sin(a) + MOVE.x, y: MIDDLE.y + dx * Math.sin(a) + dy * Math.cos(a) + MOVE.y };
})();

/** How far a tap is from where his nose goes, in inches on the poster, to a tenth. */
export const inchesOff = (s: Spot) => Math.round((Math.hypot(s.x - NOSE.x, s.y - NOSE.y) / PER_INCH) * 10) / 10;

/** A red nose as SVG text: the ball, a dark rim and its shine, with a glow round it when it's lit. */
export const noseSvg = ({ x, y }: Spot, r: number, lit = false) =>
  (lit ? [3.1, 2.3, 1.6].map((g) => `<circle cx="${x}" cy="${y}" r="${r * g}" fill="#e8412e" opacity="0.16"/>`).join("") : "")
  + `<circle cx="${x}" cy="${y}" r="${r}" fill="${lit ? "#ff4030" : "#d2302a"}" stroke="#6c0c08" stroke-width="${r * 0.12}"/>`
  + `<ellipse cx="${x - r * 0.32}" cy="${y - r * 0.36}" rx="${r * 0.26}" ry="${r * 0.18}" fill="#fff" opacity="0.8"/>`;

/** Rudolph's own nose, and a guest's pinned one. */
export const NOSE_R = 78, PIN_R = 30;

const ANTLER = "M430 330 C400 260 330 250 290 170 M352 252 C300 262 262 240 236 214 M318 214 C330 170 322 140 330 104";
const antler = (colour: string, width: number) =>
  [`<path d="${ANTLER}"/>`, `<path d="${ANTLER}" transform="translate(1000 0) scale(-1 1)"/>`]
    .map((p) => `<g fill="none" stroke="${colour}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round">${p}</g>`).join("");
const both = (shape: string) => shape + `<g transform="translate(1000 0) scale(-1 1)">${shape}</g>`;

/** The poster as SVG text, without the <svg> round it. His nose only when `lit`: he's missing it otherwise. */
export function posterSvg(lit: boolean): string {
  return `<rect x="6" y="6" width="${W - 12}" height="${H - 12}" fill="#efe6d2" stroke="#8a6a1f" stroke-width="12"/>`
    + `<rect x="34" y="34" width="${W - 68}" height="${H - 68}" fill="none" stroke="#580f0d" stroke-width="5"/>`
    + `<g transform="translate(${MOVE.x} ${MOVE.y}) rotate(${TILT} ${MIDDLE.x} ${MIDDLE.y})">`
    + antler("#5e3a18", 44) + antler("#9a6634", 28)
    // ears, then the head, the lighter muzzle and the scarf under it
    + both(`<path d="M352 430 C270 340 176 352 150 392 C172 474 270 512 350 500 Z" fill="#8a4f22" stroke="#4a2810" stroke-width="10"/><path d="M322 440 C268 392 216 390 194 404 C216 446 268 470 320 470 Z" fill="#d9a07a"/>`)
    + `<path d="M330 940 C400 1010 600 1010 670 940 L700 1040 C610 1110 390 1110 300 1040 Z" fill="#b51d17" stroke="#6c0c08" stroke-width="10"/>`
    + `<path d="M590 1040 L700 1020 L744 1150 L640 1172 Z" fill="#b51d17" stroke="#6c0c08" stroke-width="10"/>`
    + `<path d="M500 310 C640 310 704 410 684 540 C672 620 700 700 704 790 C710 930 610 990 500 990 C390 990 290 930 296 790 C300 700 328 620 316 540 C296 410 360 310 500 310 Z" fill="#a8642e" stroke="#4a2810" stroke-width="12"/>`
    + `<ellipse cx="500" cy="850" rx="172" ry="118" fill="#e0b58a"/>`
    + `<path d="M430 918 Q500 968 570 918" fill="none" stroke="#4a2810" stroke-width="10" stroke-linecap="round"/>`
    + both(`<ellipse cx="418" cy="560" rx="46" ry="60" fill="#fffdf7" stroke="#4a2810" stroke-width="8"/><circle cx="430" cy="578" r="25" fill="#1a0f08"/><circle cx="438" cy="568" r="8" fill="#fff"/><path d="M366 482 Q410 452 456 474" fill="none" stroke="#4a2810" stroke-width="12" stroke-linecap="round"/>`)
    + `</g>`
    + (lit ? noseSvg(NOSE, NOSE_R, true) : "");
}

/** A guest's nose on the poster as a PNG, for the download-all zip: his real one lit under it. */
export async function posterPng(spot: Spot): Promise<Blob> {
  const M = 200;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${-M} ${-M} ${W + 2 * M} ${H + 2 * M}" width="${W + 2 * M}" height="${H + 2 * M}">`
    + `<rect x="${-M}" y="${-M}" width="${W + 2 * M}" height="${H + 2 * M}" fill="#2a0807"/>${posterSvg(true)}${noseSvg(onWall(spot), PIN_R)}</svg>`;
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
