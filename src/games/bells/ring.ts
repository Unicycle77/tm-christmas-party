import { carolOf, midiOf, type Note } from "./carols";

/*
 * The bells are made here, not played from files: each ring is a handbell drawn by Web Audio, so the main screen
 * needs no sound folder. A handbell's tone is its note, a strong twelfth (three times the note) and a few faint
 * partials above that don't sit on the harmonic series, each dying away at its own rate, with a soft knock as
 * the clapper strikes. Bells ring on over each other, as real ones do.
 */
let context: AudioContext | undefined;
let out: AudioNode | undefined;
const audio = () => {
  context ??= new AudioContext();
  if (!out) {
    // A limiter, so a flurry of rings never clips.
    const limit = context.createDynamicsCompressor();
    limit.threshold.value = -10;
    limit.ratio.value = 12;
    limit.connect(context.destination);
    out = limit;
  }
  return context;
};

/** [ratio to the note, loudness, seconds to die away] */
const PARTIALS: [number, number, number][] = [[1, 1, 2.6], [2.01, 0.16, 1.2], [3, 0.42, 1.5], [4.17, 0.1, 0.7], [5.43, 0.07, 0.45], [6.8, 0.04, 0.3]];

const hz = (note: Note) => 440 * 2 ** ((midiOf(note) - 69) / 12);

/** Rings one bell now, or `delay` seconds from now. */
export function ring(note: Note, delay = 0) {
  const ctx = audio();
  if (ctx.state === "suspended") void ctx.resume();
  const t = ctx.currentTime + 0.01 + delay;
  const f = hz(note);
  // Higher bells are smaller: quieter and shorter.
  const size = Math.min(1.3, Math.max(0.6, 2 ** ((60 - midiOf(note)) / 24)));
  for (const [ratio, level, decay] of PARTIALS) {
    if (f * ratio > 16000) continue;
    const osc = ctx.createOscillator();
    osc.frequency.value = f * ratio;
    const gain = ctx.createGain();
    const peak = 0.22 * level;
    gain.gain.setValueAtTime(0, t);
    gain.gain.linearRampToValueAtTime(peak, t + 0.004);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + decay * size);
    osc.connect(gain).connect(out!);
    osc.start(t);
    osc.stop(t + decay * size + 0.05);
  }
  // The clapper's knock: a few milliseconds of noise, high-passed.
  const knock = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.02), ctx.sampleRate);
  const data = knock.getChannelData(0);
  for (let k = 0; k < data.length; k++) data[k] = (Math.random() * 2 - 1) * (1 - k / data.length) ** 3;
  const src = ctx.createBufferSource();
  src.buffer = knock;
  const filter = ctx.createBiquadFilter();
  filter.type = "highpass";
  filter.frequency.value = Math.min(8000, f * 4);
  const g = ctx.createGain();
  g.gain.value = 0.08;
  src.connect(filter).connect(g).connect(out!);
  src.start(t);
}

/** The whole line in time, as a handbell choir would ring it: the stage's flourish once the player has got there. */
export function playLine(carolId: string, after = 0) {
  const carol = carolOf(carolId);
  if (!carol) return;
  let at = after;
  for (const n of carol.line) {
    ring(n.note, at);
    at += n.beats * carol.beat;
  }
}

