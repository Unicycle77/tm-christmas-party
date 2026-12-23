/** The tree's sounds, made on the main screen with Web Audio, so there's nothing to put in the music folder: a creak as it swings, a crash as it lands. */
let ctx: AudioContext | undefined;

function ready() {
  ctx ??= new AudioContext();
  void ctx.resume();
  return ctx;
}

/** Wood under strain: a low buzz, sliding, in short uneven bites. `strain` 0 to 1. */
export function creak(strain: number) {
  try {
    const c = ready(), t = c.currentTime, length = 0.5 + strain * 0.5;
    const wood = c.createOscillator();
    wood.type = "sawtooth";
    wood.frequency.setValueAtTime(70 + 40 * Math.random(), t);
    wood.frequency.linearRampToValueAtTime(120 + 90 * strain, t + length);
    const body = c.createBiquadFilter();
    body.type = "bandpass";
    body.frequency.value = 620 + 300 * Math.random();
    body.Q.value = 5;
    const bites = c.createGain();
    bites.gain.setValueAtTime(0, t);
    for (let at = 0; at < length - 0.05; at += 0.035 + 0.05 * Math.random()) {
      bites.gain.linearRampToValueAtTime((0.25 + 0.5 * strain) * (0.4 + 0.6 * Math.random()), t + at + 0.008);
      bites.gain.linearRampToValueAtTime(0.02, t + at + 0.03);
    }
    bites.gain.linearRampToValueAtTime(0, t + length);
    wood.connect(body).connect(bites).connect(c.destination);
    wood.start(t);
    wood.stop(t + length);
  } catch {
    // No sound on a browser without Web Audio: the tree still swings.
  }
}

/** A thump, a rush of needles, and the decorations going everywhere. */
export function crash() {
  try {
    const c = ready(), t = c.currentTime;
    const noise = c.createBuffer(1, Math.floor(c.sampleRate * 0.9), c.sampleRate), data = noise.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / data.length, 3);
    const needles = c.createBufferSource(), soft = c.createBiquadFilter(), loud = c.createGain();
    needles.buffer = noise;
    soft.type = "lowpass";
    soft.frequency.setValueAtTime(5000, t);
    soft.frequency.exponentialRampToValueAtTime(700, t + 0.8);
    loud.gain.value = 0.9;
    needles.connect(soft).connect(loud).connect(c.destination);
    needles.start(t);

    const thump = c.createOscillator(), low = c.createGain();
    thump.frequency.setValueAtTime(110, t);
    thump.frequency.exponentialRampToValueAtTime(32, t + 0.3);
    low.gain.setValueAtTime(1, t);
    low.gain.exponentialRampToValueAtTime(0.001, t + 0.45);
    thump.connect(low).connect(c.destination);
    thump.start(t);
    thump.stop(t + 0.5);

    for (let i = 0; i < 12; i++) {
      const at = t + 0.05 + Math.pow(Math.random(), 1.6) * 1.5, glass = c.createOscillator(), ping = c.createGain();
      glass.type = "triangle";
      glass.frequency.value = 1400 + 3200 * Math.random();
      ping.gain.setValueAtTime(0.0001, at);
      ping.gain.exponentialRampToValueAtTime(0.16, at + 0.004);
      ping.gain.exponentialRampToValueAtTime(0.0001, at + 0.12 + 0.2 * Math.random());
      glass.connect(ping).connect(c.destination);
      glass.start(at);
      glass.stop(at + 0.4);
    }
  } catch {
    // As above: the tree still falls.
  }
}
