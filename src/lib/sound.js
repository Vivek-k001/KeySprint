/**
 * Procedural Web Audio API mechanical keyboard synthesizer.
 * Models switch stem transients, housing resonance, stabilizer thock,
 * subtle per-key pitch jitter, and left-to-right stereo panning.
 */
export const SWITCH_PROFILES = ['thock', 'tactile', 'clicky'];

let audioCtx = null;
let noiseBuffer = null;
let masterComp = null;

function ensureAudio() {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return null;
    audioCtx = new AudioContextClass();

    masterComp = audioCtx.createDynamicsCompressor();
    masterComp.threshold.value = -14;
    masterComp.knee.value = 12;
    masterComp.ratio.value = 6;
    masterComp.attack.value = 0.002;
    masterComp.release.value = 0.08;
    masterComp.connect(audioCtx.destination);

    // Pre-generate 0.12s white noise buffer once for zero-allocation keystrokes
    const length = Math.floor(audioCtx.sampleRate * 0.12);
    noiseBuffer = audioCtx.createBuffer(1, length, audioCtx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (audioCtx.sampleRate * 0.025));
    }
  }
  return audioCtx;
}

export async function unlockAudio() {
  const ctx = ensureAudio();
  if (!ctx) return false;
  if (ctx.state === 'suspended') {
    try {
      await ctx.resume();
    } catch {
      return false;
    }
  }
  return ctx.state === 'running';
}

function getKeyPan(char = '') {
  const ch = char.toLowerCase();
  if ('`12qaz!@~'.includes(ch)) return -0.48;
  if ('34wsxedc#$'.includes(ch)) return -0.26;
  if ('56rfvtgb%^'.includes(ch)) return -0.06;
  if ('78yuhjnm&*'.includes(ch)) return 0.14;
  if ('90ik,ol.()<>'.includes(ch)) return 0.34;
  if ('-=p[];\'/\\_+{}:"?|'.includes(ch)) return 0.5;
  return 0;
}

const PROFILE_SPEC = {
  thock: {
    bodyStart: 175,
    bodyEnd: 56,
    bodyGain: 0.42,
    bodyDur: 0.055,
    noiseFreq: 950,
    noiseQ: 1.4,
    noiseGain: 0.34,
    noiseDur: 0.032,
    type: 'lowpass'
  },
  tactile: {
    bodyStart: 220,
    bodyEnd: 74,
    bodyGain: 0.34,
    bodyDur: 0.045,
    noiseFreq: 1650,
    noiseQ: 2.2,
    noiseGain: 0.38,
    noiseDur: 0.026,
    type: 'bandpass'
  },
  clicky: {
    bodyStart: 260,
    bodyEnd: 90,
    bodyGain: 0.28,
    bodyDur: 0.038,
    noiseFreq: 3400,
    noiseQ: 3.2,
    noiseGain: 0.46,
    noiseDur: 0.022,
    type: 'bandpass'
  }
};

export function playKeyClick(isCorrect = true, keyChar = '', profile = 'thock') {
  const ctx = ensureAudio();
  if (!ctx || !masterComp || !noiseBuffer) return;

  if (ctx.state === 'suspended') {
    ctx.resume().catch(() => {});
  }

  const now = ctx.currentTime;
  const spec = PROFILE_SPEC[profile] ?? PROFILE_SPEC.thock;
  const isStabilized = keyChar === ' ' || keyChar === '\n';
  const pitchScale = (isStabilized ? 0.72 : 1) * (0.94 + Math.random() * 0.12);

  // Stereo pan across the keyboard
  const panner = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
  if (panner) {
    panner.pan.value = getKeyPan(keyChar);
    panner.connect(masterComp);
  }
  const dest = panner || masterComp;

  // 1. Housing bottom-out thump
  const bodyOsc = ctx.createOscillator();
  const bodyGain = ctx.createGain();
  bodyOsc.type = isCorrect ? 'triangle' : 'sawtooth';
  const startFreq = (isCorrect ? spec.bodyStart : 120) * pitchScale;
  const endFreq = (isCorrect ? spec.bodyEnd : 52) * pitchScale;

  bodyOsc.frequency.setValueAtTime(startFreq, now);
  bodyOsc.frequency.exponentialRampToValueAtTime(endFreq, now + spec.bodyDur);

  bodyGain.gain.setValueAtTime(isCorrect ? spec.bodyGain : 0.28, now);
  bodyGain.gain.exponentialRampToValueAtTime(0.001, now + spec.bodyDur + 0.01);

  bodyOsc.connect(bodyGain);
  bodyGain.connect(dest);
  bodyOsc.start(now);
  bodyOsc.stop(now + spec.bodyDur + 0.015);

  // 2. Switch stem / keycap acoustic burst
  const noiseSrc = ctx.createBufferSource();
  noiseSrc.buffer = noiseBuffer;

  const filter = ctx.createBiquadFilter();
  filter.type = spec.type;
  filter.frequency.setValueAtTime(
    (isCorrect ? spec.noiseFreq : 600) * pitchScale,
    now
  );
  filter.Q.value = spec.noiseQ;

  const noiseGain = ctx.createGain();
  noiseGain.gain.setValueAtTime(isCorrect ? spec.noiseGain : 0.18, now);
  noiseGain.gain.exponentialRampToValueAtTime(0.001, now + spec.noiseDur);

  noiseSrc.connect(filter);
  filter.connect(noiseGain);
  noiseGain.connect(dest);
  noiseSrc.start(now);
  noiseSrc.stop(now + spec.noiseDur + 0.005);
}
