import type { FaceLandmarker } from "@mediapipe/tasks-vision";
import wasmLoaderPath from "@mediapipe/tasks-vision/vision_wasm_internal.js?url";
import wasmBinaryPath from "@mediapipe/tasks-vision/vision_wasm_internal.wasm?url";
import faceModel from "../../assets/rudolph/face_landmarker.task?url";
import { centred } from "../../scoreboard/crop";
import { load } from "../../scoreboard/scoreboardImage";
import type { HeadshotCrop } from "../../types";

/*
 * Finds the face in a headshot: its nose, for Rudolph's red one to go on, and its neck, for an Ugly jumper's collar. One still photo at a time, on the big screen's computer: there's
 * no camera, and the photo isn't sent anywhere. 12 MB to load, so only once there's a winner (noses.ts) or a jumper to wear (uglyJumper/necks.ts).
 */

/** The face finder's points (MediaPipe's face mesh): the nose's tip, the two sides of the face, its top and the chin. */
const TIP = 4, LEFT = 234, RIGHT = 454, TOP = 10, CHIN = 152;
/** The red nose's radius, as a share of the face's width. */
const SIZE = 0.14;
/** The longest side of the picture it looks at. */
const LOOK_AT = 800;

export interface FoundNose { x: number; y: number; r: number; ratio: number }
/** Where a collar sits: the bottom of the neck, and the face's width, as shares of the photo (`y` can be just off the bottom of it). */
export interface FoundNeck { x: number; y: number; w: number; ratio: number }
/** From the chin down to the collar, as a share of the face's height: the finder has no points on a neck. */
const NECK = 0.33;

/** The nose of the biggest face in the part of the photo the scoreboard shows, or failing that anywhere in it. Undefined: no face. */
export async function findNose(photo: string, crop: HeadshotCrop | undefined): Promise<FoundNose | undefined> {
  return (await findFace(photo, crop))?.nose;
}

/** The same face, its nose and its neck. */
export async function findFace(photo: string, crop: HeadshotCrop | undefined): Promise<{ nose: FoundNose; neck: FoundNeck } | undefined> {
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

function look(finder: FaceLandmarker, img: HTMLImageElement, part: HeadshotCrop, ratio: number): { nose: FoundNose; neck: FoundNeck } | undefined {
  const w = part.w * img.naturalWidth, h = part.h * img.naturalHeight;
  const k = LOOK_AT / Math.max(w, h);
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(w * k);
  canvas.height = Math.round(h * k);
  canvas.getContext("2d")!.drawImage(img, part.x * img.naturalWidth, part.y * img.naturalHeight, w, h, 0, 0, canvas.width, canvas.height);
  const faces = finder.detect(canvas).faceLandmarks.map((points) => {
    const tip = points[TIP]!, a = points[LEFT]!, b = points[RIGHT]!, top = points[TOP]!, chin = points[CHIN]!;
    // The face's width as a share of the whole photo's.
    const across = (Math.hypot((a.x - b.x) * canvas.width, (a.y - b.y) * canvas.height) / canvas.width) * part.w;
    // Its height, as a share of the photo's height, however the head is tilted.
    const tall = (Math.hypot((top.x - chin.x) * canvas.width, (top.y - chin.y) * canvas.height) / canvas.height) * part.h;
    return {
      nose: { x: part.x + tip.x * part.w, y: part.y + tip.y * part.h, r: across * SIZE, ratio },
      // Straight down from between the chin and the middle of the jaw: a turned or tilted head leaves its neck behind.
      neck: { x: part.x + ((chin.x + (a.x + b.x) / 2) / 2) * part.w, y: part.y + chin.y * part.h + tall * NECK, w: across, ratio },
    };
  });
  return faces.filter(({ nose: n }) => n.x >= 0 && n.x <= 1 && n.y >= 0 && n.y <= 1).sort((a, b) => b.nose.r - a.nose.r)[0];
}
