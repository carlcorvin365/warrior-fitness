import { describe, expect, it } from 'vitest';
import {
  createTimer, displaySeconds, formatClock, isDone, isRunning, pauseTimer, remainingMs, resetTimer, startTimer,
} from './timer';

describe('timer', () => {
  it('starts idle with full time', () => {
    const t = createTimer(30);
    expect(isRunning(t)).toBe(false);
    expect(remainingMs(t, 1000)).toBe(30000);
  });

  it('counts down against the clock and finishes', () => {
    const t = startTimer(createTimer(10), 1000);
    expect(isRunning(t)).toBe(true);
    expect(remainingMs(t, 4000)).toBe(7000);
    expect(isDone(t, 10999)).toBe(false);
    expect(isDone(t, 11000)).toBe(true);
    expect(remainingMs(t, 99999)).toBe(0);
  });

  it('pause freezes remaining time and resume continues from it', () => {
    let t = startTimer(createTimer(10), 0);
    t = pauseTimer(t, 4000);
    expect(isRunning(t)).toBe(false);
    expect(remainingMs(t, 50000)).toBe(6000);
    t = startTimer(t, 60000);
    expect(remainingMs(t, 62000)).toBe(4000);
  });

  it('displaySeconds rounds up so 0 only shows when finished', () => {
    const t = startTimer(createTimer(5), 0);
    expect(displaySeconds(t, 0)).toBe(5);
    expect(displaySeconds(t, 4001)).toBe(1);
    expect(displaySeconds(t, 5000)).toBe(0);
  });

  it('reset restores full time, stopped', () => {
    const t = resetTimer(pauseTimer(startTimer(createTimer(10), 0), 3000));
    expect(remainingMs(t, 0)).toBe(10000);
    expect(isRunning(t)).toBe(false);
  });

  it('does not start a finished timer or double-start a running one', () => {
    const done = pauseTimer(startTimer(createTimer(1), 0), 5000);
    expect(isRunning(startTimer(done, 6000))).toBe(false);
    const run = startTimer(createTimer(10), 0);
    expect(startTimer(run, 5000)).toBe(run);
  });

  it('formats clock values', () => {
    expect(formatClock(0)).toBe('0:00');
    expect(formatClock(65)).toBe('1:05');
    expect(formatClock(3600)).toBe('1:00:00');
    expect(formatClock(-3)).toBe('0:00');
  });
});
