/**
 * Four light UI sounds synthesised with Web Audio. No files, no music.
 * The AudioContext is created lazily on the first sound (always after a user gesture).
 */
export type UiSound = 'tap' | 'correct' | 'incorrect' | 'complete';

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let muted = false;

function audio(): { ctx: AudioContext; out: GainNode } | null {
  if (typeof window === 'undefined') return null;
  try {
    if (!ctx) {
      const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = 0.22;
      master.connect(ctx.destination);
    }
    if (ctx.state === 'suspended') void ctx.resume();
    return { ctx, out: master! };
  } catch {
    return null;
  }
}

interface Tone {
  freq: number;
  start: number; // seconds after now
  dur: number;
  gain: number;
  type?: OscillatorType;
  glideTo?: number;
}

function play(tones: Tone[], lowpass = 4200) {
  const a = audio();
  if (!a) return;
  const { ctx: c, out } = a;
  const filter = c.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = lowpass;
  filter.connect(out);
  const t0 = c.currentTime + 0.005;
  for (const t of tones) {
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = t.type ?? 'sine';
    osc.frequency.setValueAtTime(t.freq, t0 + t.start);
    if (t.glideTo) osc.frequency.exponentialRampToValueAtTime(t.glideTo, t0 + t.start + t.dur);
    g.gain.setValueAtTime(0.0001, t0 + t.start);
    g.gain.exponentialRampToValueAtTime(t.gain, t0 + t.start + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + t.start + t.dur);
    osc.connect(g).connect(filter);
    osc.start(t0 + t.start);
    osc.stop(t0 + t.start + t.dur + 0.02);
  }
}

const SOUNDS: Record<UiSound, () => void> = {
  // soft wooden tick
  tap: () => play([{ freq: 1250, glideTo: 820, start: 0, dur: 0.045, gain: 0.35, type: 'triangle' }], 3000),
  // two-note rise, a fifth apart (C6 -> G6)
  correct: () =>
    play([
      { freq: 1046.5, start: 0, dur: 0.16, gain: 0.32 },
      { freq: 1568, start: 0.075, dur: 0.24, gain: 0.28 },
      { freq: 3136, start: 0.075, dur: 0.12, gain: 0.04 },
    ]),
  // low, muted double knock — gentle, not a buzzer
  incorrect: () =>
    play(
      [
        { freq: 220, glideTo: 180, start: 0, dur: 0.1, gain: 0.4, type: 'triangle' },
        { freq: 196, glideTo: 160, start: 0.1, dur: 0.14, gain: 0.32, type: 'triangle' },
      ],
      1400,
    ),
  // short major arpeggio
  complete: () =>
    play([
      { freq: 523.25, start: 0, dur: 0.22, gain: 0.26 },
      { freq: 659.25, start: 0.09, dur: 0.22, gain: 0.26 },
      { freq: 783.99, start: 0.18, dur: 0.26, gain: 0.26 },
      { freq: 1046.5, start: 0.28, dur: 0.5, gain: 0.24 },
      { freq: 2093, start: 0.28, dur: 0.3, gain: 0.03 },
    ]),
};

export function setMuted(value: boolean) {
  muted = value;
}

export function playSound(name: UiSound) {
  if (muted) return;
  SOUNDS[name]();
}
