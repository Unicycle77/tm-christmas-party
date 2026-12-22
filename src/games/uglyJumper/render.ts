import type { Stroke } from "../../drawing/strokes";
import { VIEW, knit, yarnOf } from "./knit";

const SIZE = 1000;

/** A guest's jumper as a PNG, 1000 pixels wide on the card's paper, for the download-all zip. */
export async function renderJumper(strokes: Stroke[]): Promise<Blob> {
  const { wools, net } = yarnOf(knit(strokes));
  const [x, y, w, h] = VIEW;
  const pad = 14;
  const box = [x - pad, y - pad, w + pad * 2, h + pad * 2] as const;
  const height = Math.round((SIZE * box[3]) / box[2]);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box.join(" ")}" width="${SIZE}" height="${height}">`
    + `<rect x="${box[0]}" y="${box[1]}" width="${box[2]}" height="${box[3]}" fill="#f3ece0"/>`
    + `<path d="${net}" fill="none" stroke="#8a7a63" stroke-width="0.8" opacity="0.55"/>`
    + wools.map((s) => `<g fill="${s.colour}"><path d="${s.left}"/><path d="${s.right}"/><path d="${s.right}" fill="#000" opacity="0.16"/></g>`).join("")
    + `</svg>`;
  const url = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml" }));
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const canvas = document.createElement("canvas");
    canvas.width = SIZE;
    canvas.height = height;
    canvas.getContext("2d")!.drawImage(img, 0, 0, SIZE, height);
    return await new Promise<Blob>((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("no picture"))), "image/png"));
  } finally {
    URL.revokeObjectURL(url);
  }
}
