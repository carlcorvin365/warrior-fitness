// Screen wake lock + end-of-timer cues. All local; no network.

let wakeLock: WakeLockSentinel | null = null;
let wantWake = false;

async function acquire() {
  try {
    if ('wakeLock' in navigator && document.visibilityState === 'visible') {
      wakeLock = await navigator.wakeLock.request('screen');
      wakeLock.addEventListener('release', () => {
        wakeLock = null;
      });
    }
  } catch {
    /* unsupported or denied: the workout still works, screen may dim */
  }
}

function onVisibility() {
  if (wantWake && !wakeLock) void acquire();
}

export function keepAwake(on: boolean) {
  wantWake = on;
  if (on) {
    document.addEventListener('visibilitychange', onVisibility);
    void acquire();
  } else {
    document.removeEventListener('visibilitychange', onVisibility);
    void wakeLock?.release().catch(() => {});
    wakeLock = null;
  }
}

let audioCtx: AudioContext | null = null;

/** Call from a user gesture (Start tap) so audio is allowed to play later. */
export function primeAudio() {
  try {
    const AC = window.AudioContext ?? (window as any).webkitAudioContext;
    if (!AC) return;
    audioCtx = audioCtx ?? new AC();
    if (audioCtx.state === 'suspended') void audioCtx.resume();
  } catch {
    /* ignore */
  }
}

function beep(freq: number, startOffset: number, length: number) {
  if (!audioCtx) return;
  const t0 = audioCtx.currentTime + startOffset;
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = 'sine';
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.exponentialRampToValueAtTime(0.6, t0 + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + length);
  osc.connect(gain).connect(audioCtx.destination);
  osc.start(t0);
  osc.stop(t0 + length + 0.05);
}

export function timerEndCue() {
  try {
    navigator.vibrate?.([300, 150, 300, 150, 500]);
  } catch {
    /* ignore */
  }
  beep(880, 0, 0.25);
  beep(880, 0.35, 0.25);
  beep(1175, 0.7, 0.5);
}
