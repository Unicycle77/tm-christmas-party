import type { FaceLandmarker } from "@mediapipe/tasks-vision";
import wasmLoaderPath from "@mediapipe/tasks-vision/vision_wasm_internal.js?url";
import wasmBinaryPath from "@mediapipe/tasks-vision/vision_wasm_internal.wasm?url";
import faceModel from "../../assets/rudolph/face_landmarker.task?url";
import { centred } from "../../scoreboard/crop";
import { load } from "../../scoreboard/scoreboardImage";
import type { HeadshotCrop } from "../../types";

/*
 * Finds the nose in a headshot, for Rudolph's red one to go on. One still photo at a time, on the big screen's computer: there's
 * no camera, and the photo isn't sent anywhere. 12 MB to load, so only once there's a winner (noses.ts).
 */

/** The face finder's points (MediaPipe's face mesh): the nose's tip, and the two sides of the face. */
const TIP = 4, LEFT = 234, RIGHT = 454;
/** The red nose's radius, as a share of the face's width. */
const SIZE = 0.14;
/** The longest side of the picture it looks at. */
const LOOK_AT = 800;

export interface FoundNose { x: number; y: number; r: number; ratio: number }

/** The nose of the biggest face in the part of the photo the scoreboard shows, or failing that anywhere in it. Undefined: no face. */
export async function findNose(photo: string, crop: HeadshotCrop | undefined): Promise<FoundNose | undefined> {
  const [img, finder] = await Promise.all([load(photo), start()]);
  try {
    const ratio = img.naturalWidth / img.naturalHeight;
    // Small faces are missed, so the crop first: the face fills more of it.
    return look(finder, img, crop ?? centred(ratio), ratio) ?? look(finder, img, { x: 0, y: 0, w: 1, h: 1 }, ratio);
  } finally {
    finder.close();
  }
}

async function start() {
  const { FaceLandmarker } = await import("@mediapipe/tasks-vision");
  // On the processor: it's one photo, and some graphics cards run it but find nobody.
  return FaceLandmarker.createFromOptions({ wasmLoaderPath, wasmBinaryPath }, {
    baseOptions: { modelAssetPath: faceModel, delegate: "CPU" }, runningMode: "IMAGE", numFaces: 5,
  });
}

function look(finder: FaceLandmarker, img: HTMLImageElement, part: HeadshotCrop, ratio: number): FoundNose | undefined {
  const w = part.w * img.naturalWidth, h = part.h * img.naturalHeight;
  const k = LOOK_AT / Math.max(w, h);
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(w * k);
  canvas.height = Math.round(h * k);
  canvas.getContext("2d")!.drawImage(img, part.x * img.naturalWidth, part.y * img.naturalHeight, w, h, 0, 0, canvas.width, canvas.height);
  const faces = finder.detect(canvas).faceLandmarks.map((points) => {
    const tip = points[TIP]!, a = points[LEFT]!, b = points[RIGHT]!;
    // The face's width as a share of the whole photo's.
    const across = (Math.hypot((a.x - b.x) * canvas.width, (a.y - b.y) * canvas.height) / canvas.width) * part.w;
    return { x: part.x + tip.x * part.w, y: part.y + tip.y * part.h, r: across * SIZE, ratio };
  });
  return faces.filter((f) => f.x >= 0 && f.x <= 1 && f.y >= 0 && f.y <= 1).sort((a, b) => b.r - a.r)[0];
}
