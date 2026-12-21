import type { Stroke } from "../../drawing/strokes";
import { BISCUIT, CURRANTS, ICING, PLATE } from "./shape";

/** The iced biscuit on its plate as SVG text, the same picture `Biscuit` draws, for the download. */
function svgOf(strokes: Stroke[]): string {
  const bars = (grow: number, colour: string) => BISCUIT.map((b) => b.x1 === b.x2 && b.y1 === b.y2
    ? `<circle cx="${b.x1}" cy="${b.y1}" r="${b.r + grow}" fill="${colour}"/>`
    : `<line x1="${b.x1}" y1="${b.y1}" x2="${b.x2}" y2="${b.y2}" stroke="${colour}" stroke-width="${(b.r + grow) * 2}" stroke-linecap="round"/>`).join("");
  const icing = (colour: string) => `<g fill="none" stroke="${colour}" stroke-width="${ICING}" stroke-linecap="round" stroke-linejoin="round">${strokes.map((s) => s.p.length === 2
    ? `<circle cx="${s.p[0]}" cy="${s.p[1]}" r="${ICING / 2}" fill="${colour}" stroke="none"/>`
    : `<polyline points="${s.p.join(" ")}"/>`).join("")}</g>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${PLATE} ${PLATE}" width="${PLATE}" height="${PLATE}">`
    + `<rect width="${PLATE}" height="${PLATE}" fill="#f3ece0"/>`
    + `<circle cx="500" cy="500" r="492" fill="#fdfcf8" stroke="#d9d2c4" stroke-width="6"/>`
    + `<circle cx="500" cy="500" r="410" fill="none" stroke="#ece6da" stroke-width="5"/>`
    + bars(0, "#8a4f22") + bars(-9, "#c47b3c")
    + CURRANTS.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="13" fill="#3b2314"/>`).join("")
    + `<g transform="translate(0 5)">${icing("rgba(92,46,12,0.28)")}</g>` + icing("#fffdf7")
    + `</svg>`;
}

/** A guest's iced biscuit as a PNG, 1000 pixels square, for the download-all zip. */
export async function renderBiscuit(strokes: Stroke[]): Promise<Blob> {
  const url = URL.createObjectURL(new Blob([svgOf(strokes)], { type: "image/svg+xml" }));
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = PLATE;
    canvas.getContext("2d")!.drawImage(img, 0, 0);
    return await new Promise<Blob>((done, fail) => canvas.toBlob((b) => (b ? done(b) : fail(new Error("No picture"))), "image/png"));
  } finally {
    URL.revokeObjectURL(url);
  }
}
