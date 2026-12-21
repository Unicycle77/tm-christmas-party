/**
 * The cracker's bang, made on the main screen with Web Audio: a crack of noise that dies in a fifth of a second, over a
 * low thump. Nothing to put in the music folder.
 */
let ctx: AudioContext | undefined;

export function bang() {
  try {
    ctx ??= new AudioContext();
    void ctx.resume();
    const t = ctx.currentTime;
    const length = Math.floor(ctx.sampleRate * 0.35);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / length, 6);
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    const crack = ctx.createBiquadFilter();
    crack.type = "highpass";
    crack.frequency.value = 900;
    const loud = ctx.createGain();
    loud.gain.setValueAtTime(1.4, t);
    loud.gain.exponentialRampToValueAtTime(0.001, t + 0.3);
    noise.connect(crack).connect(loud).connect(ctx.destination);
    noise.start(t);

    const thump = ctx.createOscillator();
    thump.frequency.setValueAtTime(140, t);
    thump.frequency.exponentialRampToValueAtTime(40, t + 0.2);
    const low = ctx.createGain();
    low.gain.setValueAtTime(0.9, t);
    low.gain.exponentialRampToValueAtTime(0.001, t + 0.25);
    thump.connect(low).connect(ctx.destination);
    thump.start(t);
    thump.stop(t + 0.3);
  } catch {
    // No sound on a browser without Web Audio: the burst still shows.
  }
}
