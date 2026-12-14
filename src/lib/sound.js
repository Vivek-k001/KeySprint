/**
 * Minimal Web Audio API synthesizer for tactile mechanical key feedback.
 * Avoids external audio asset dependencies and fails silently if blocked.
 */
let audioCtx = null;

function getContext() {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return null;
    audioCtx = new AudioContextClass();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function playKeyClick(isCorrect = true) {
  const ctx = getContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = isCorrect ? 'triangle' : 'sawtooth';
  osc.frequency.setValueAtTime(isCorrect ? 520 : 170, now);
  osc.frequency.exponentialRampToValueAtTime(isCorrect ? 180 : 95, now + 0.035);

  gain.gain.setValueAtTime(isCorrect ? 0.035 : 0.05, now);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.04);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + 0.045);
}
