// Synthesised water, reel and catch sounds. No audio files.
let ctx = null, master = null, muted = false, reelOsc = null, reelGain = null;
export function initAudio() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
  try {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    master = ctx.createGain(); master.gain.value = 0.5; master.connect(ctx.destination);
    // gentle water bed: filtered noise, slowly breathing
    const len = ctx.sampleRate * 2, buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) { const w = Math.random() * 2 - 1; last = (last + 0.02 * w) / 1.02; d[i] = last * 3.2; }
    const src = ctx.createBufferSource(); src.buffer = buf; src.loop = true;
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 520;
    const g = ctx.createGain(); g.gain.value = 0.05;
    const lfo = ctx.createOscillator(); lfo.frequency.value = 0.09;
    const lfoG = ctx.createGain(); lfoG.gain.value = 0.025;
    lfo.connect(lfoG); lfoG.connect(g.gain);
    src.connect(lp); lp.connect(g); g.connect(master); src.start(); lfo.start();
  } catch (e) { ctx = null; }
}
export const toggleMute = () => { muted = !muted; if (master) master.gain.value = muted ? 0 : 0.5; return muted; };
export const isMuted = () => muted;
function tone(freq, dur, type = 'sine', vol = 0.2, slideTo = null, delay = 0) {
  if (!ctx || muted) return;
  const t = ctx.currentTime + delay, o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t + dur);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + 0.02);
}
function noiseBurst(dur, freq, vol) {
  if (!ctx || muted) return;
  const len = Math.floor(ctx.sampleRate * dur), buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource(); src.buffer = buf;
  const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = freq;
  const g = ctx.createGain(); g.gain.value = vol;
  src.connect(bp); bp.connect(g); g.connect(master); src.start();
}
export const sfx = {
  cast: () => { noiseBurst(0.35, 1400, 0.12); tone(700, 0.3, 'sine', 0.05, 240); },
  splash: () => noiseBurst(0.3, 900, 0.25),
  nibble: () => tone(520, 0.09, 'sine', 0.1, 380),
  bite: () => { tone(880, 0.16, 'square', 0.12); tone(1180, 0.2, 'square', 0.1, null, 0.1); noiseBurst(0.25, 1100, 0.3); },
  hook: () => { tone(330, 0.25, 'triangle', 0.22, 660); noiseBurst(0.4, 800, 0.3); },
  leap: () => noiseBurst(0.35, 1000, 0.28),
  snap: () => { tone(1400, 0.12, 'sawtooth', 0.18, 200); noiseBurst(0.2, 2000, 0.2); },
  miss: () => tone(300, 0.3, 'sine', 0.14, 170),
  catch: () => { [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.28, 'triangle', 0.2, null, i * 0.09)); noiseBurst(0.5, 700, 0.2); },
  sell: () => { tone(990, 0.12, 'square', 0.1); tone(1320, 0.18, 'square', 0.1, null, 0.08); },
  buy: () => { tone(740, 0.14, 'triangle', 0.18); tone(1100, 0.22, 'triangle', 0.16, null, 0.09); },
  contract: () => { [659, 784, 988, 1318].forEach((f, i) => tone(f, 0.4, 'triangle', 0.2, null, i * 0.12)); },
  click: () => tone(600, 0.06, 'sine', 0.08),
};
export function setReelSound(on, tension) {
  if (!ctx) return;
  if (on && !reelOsc) {
    reelOsc = ctx.createOscillator(); reelOsc.type = 'sawtooth';
    reelGain = ctx.createGain(); reelGain.gain.value = 0.0;
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 900;
    reelOsc.connect(lp); lp.connect(reelGain); reelGain.connect(master); reelOsc.start();
  }
  if (reelOsc) {
    reelOsc.frequency.value = 70 + tension * 1.6;
    reelGain.gain.value = muted ? 0 : on ? 0.028 + tension * 0.0006 : 0;
  }
}
