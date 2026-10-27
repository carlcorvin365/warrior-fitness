// Pure, clock-injected countdown logic. Uses an absolute end time while running so
// the display stays correct even if the WebView throttles timers in the background.

export interface TimerState {
  totalMs: number;
  /** Remaining time while paused/idle. Ignored while running (see endsAt). */
  remainingMs: number;
  /** Epoch ms when the timer reaches zero; null when not running. */
  endsAt: number | null;
}

export function createTimer(durationSeconds: number): TimerState {
  const totalMs = Math.max(0, Math.round(durationSeconds * 1000));
  return { totalMs, remainingMs: totalMs, endsAt: null };
}

export function isRunning(t: TimerState): boolean {
  return t.endsAt !== null;
}

export function remainingMs(t: TimerState, now: number): number {
  if (t.endsAt === null) return t.remainingMs;
  return Math.max(0, t.endsAt - now);
}

export function isDone(t: TimerState, now: number): boolean {
  return remainingMs(t, now) <= 0;
}

export function startTimer(t: TimerState, now: number): TimerState {
  if (t.endsAt !== null || t.remainingMs <= 0) return t;
  return { ...t, endsAt: now + t.remainingMs };
}

export function pauseTimer(t: TimerState, now: number): TimerState {
  if (t.endsAt === null) return t;
  return { ...t, remainingMs: remainingMs(t, now), endsAt: null };
}

export function resetTimer(t: TimerState): TimerState {
  return { ...t, remainingMs: t.totalMs, endsAt: null };
}

/** Whole seconds to display, rounded up so "0" only shows when truly finished. */
export function displaySeconds(t: TimerState, now: number): number {
  return Math.ceil(remainingMs(t, now) / 1000);
}

/** Format seconds as m:ss (or h:mm:ss). */
export function formatClock(totalSeconds: number): string {
  const s = Math.max(0, Math.floor(totalSeconds));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  const ss = String(sec).padStart(2, '0');
  if (h > 0) return `${h}:${String(m).padStart(2, '0')}:${ss}`;
  return `${m}:${ss}`;
}
