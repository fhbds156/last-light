// The Last Light — every sound is synthesized with WebAudio: no audio
// files, nothing to load, nothing over the network. The context is created
// on the first click (browsers will not start audio before a gesture).

let ctx = null;
let master = null;
let wavesStarted = false;

function ensure() {
  if (ctx) return ctx;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = 0.5;
  master.connect(ctx.destination);
  return ctx;
}

function tone(freq, dur, type, vol, slideTo) {
  const c = ensure();
  if (!c) return;
  const t = c.currentTime;
  const osc = c.createOscillator();
  const gain = c.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  gain.gain.setValueAtTime(0, t);
  gain.gain.linearRampToValueAtTime(vol, t + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(gain);
  gain.connect(master);
  osc.start(t);
  osc.stop(t + dur + 0.05);
}

function noise(dur, vol, filterFreq, slideTo) {
  const c = ensure();
  if (!c) return;
  const t = c.currentTime;
  const len = Math.floor(c.sampleRate * dur);
  const buffer = c.createBuffer(1, len, c.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i += 1) data[i] = Math.random() * 2 - 1;
  const src = c.createBufferSource();
  src.buffer = buffer;
  const filter = c.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(filterFreq, t);
  if (slideTo) filter.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  const gain = c.createGain();
  gain.gain.setValueAtTime(vol, t);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(filter);
  filter.connect(gain);
  gain.connect(master);
  src.start(t);
}

/** Start the ambient waves: looped filtered noise, quiet, like the sea. */
export function startWaves() {
  const c = ensure();
  if (!c || wavesStarted) return;
  wavesStarted = true;
  const len = c.sampleRate * 4;
  const buffer = c.createBuffer(1, len, c.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i += 1) data[i] = (Math.random() * 2 - 1) * 0.5;
  const src = c.createBufferSource();
  src.buffer = buffer;
  src.loop = true;
  const filter = c.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 320;
  const gain = c.createGain();
  gain.gain.value = 0.05;
  const lfo = c.createOscillator();
  lfo.frequency.value = 0.12;
  const lfoGain = c.createGain();
  lfoGain.gain.value = 0.025;
  lfo.connect(lfoGain);
  lfoGain.connect(gain.gain);
  src.connect(filter);
  filter.connect(gain);
  gain.connect(master);
  src.start();
  lfo.start();
}

export const sfx = {
  /** A soft click for any button or hotspot. */
  click() {
    tone(660, 0.07, 'sine', 0.12);
  },
  /** Footsteps as the keeper walks: called by main.js on his stride. */
  step() {
    noise(0.06, 0.08, 500);
  },
  /** Picking something up: a small two-note chime. */
  pickup() {
    tone(523, 0.12, 'sine', 0.16);
    setTimeout(() => tone(784, 0.18, 'sine', 0.16), 90);
  },
  /** A door: a low creak, filter sweeping down. */
  door() {
    noise(0.5, 0.14, 900, 220);
  },
  /** The crank freeing: a metallic clank, then a smooth turn. */
  crank() {
    tone(180, 0.12, 'square', 0.1);
    setTimeout(() => tone(240, 0.2, 'square', 0.08), 120);
    setTimeout(() => tone(320, 0.3, 'sine', 0.1), 260);
  },
  /** A match struck: a short bright burst. */
  match() {
    noise(0.18, 0.2, 5200, 1400);
  },
  /** The lamp catching: a warm swell that rises and holds. */
  ignite() {
    tone(196, 1.4, 'sine', 0.14, 392);
    tone(294, 1.4, 'sine', 0.08, 587);
    setTimeout(() => tone(523, 0.9, 'sine', 0.12), 300);
  },
  /** The gull, far off: a falling cry. */
  gull() {
    tone(1400, 0.35, 'sine', 0.05, 700);
  },
  /** The locked door: a dull thud. */
  locked() {
    tone(110, 0.15, 'sine', 0.18);
  },
  /** The ending: the lamp's fanfare, three warm notes. */
  fanfare() {
    [392, 494, 587].forEach((f, i) => setTimeout(() => tone(f, 0.5, 'sine', 0.14), i * 160));
  },
};
