// Sound without assets: a few oscillator beeps, built by the Web Audio API at run time.
// Nothing is loaded, nothing is shipped; silence is the fallback when audio is unavailable.
let context = null;

/** Create the audio context on the first user gesture; safe to call any time. */
export function unlockAudio() {
  try {
    if (!context && typeof AudioContext !== 'undefined') {
      context = new AudioContext();
    }
    if (context && context.state === 'suspended') void context.resume();
  } catch {
    context = null;
  }
}

/** One short beep: frequency in Hz, length in seconds, quiet by design. */
export function beep(frequency, seconds = 0.09, type = 'sine', gain = 0.05) {
  if (!context) return;
  try {
    const now = context.currentTime;
    const oscillator = context.createOscillator();
    const envelope = context.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, now);
    envelope.gain.setValueAtTime(gain, now);
    envelope.gain.exponentialRampToValueAtTime(0.0001, now + seconds);
    oscillator.connect(envelope);
    envelope.connect(context.destination);
    oscillator.start(now);
    oscillator.stop(now + seconds);
  } catch {
    // A beep is garnish; a game that cannot beep still plays.
  }
}

export const SOUND = {
  scan: () => beep(880, 0.08, 'sine', 0.04),
  mine: () => { beep(392, 0.08, 'triangle', 0.05); setTimeout(() => beep(523, 0.1, 'triangle', 0.05), 70); },
  artifact: () => { beep(523, 0.12, 'sine', 0.05); setTimeout(() => beep(784, 0.16, 'sine', 0.05), 110); },
  win: () => { [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => beep(f, 0.16, 'sine', 0.05), i * 120)); },
  denied: () => beep(160, 0.12, 'square', 0.03),
};
