import { useEffect, useRef, useState } from 'react';
import { getWorkout, stepText } from '../lib/workouts';
import {
  createTimer, displaySeconds, formatClock, isDone, isRunning, pauseTimer,
  remainingMs, resetTimer, startTimer, type TimerState,
} from '../lib/timer';
import { keepAwake, primeAudio, timerEndCue } from '../lib/feedback';
import { go } from '../router';
import { setBackOverride } from '../lib/backButton';
import { CompleteForm } from '../components/CompleteForm';

export function RunMode({ id }: { id: string }) {
  const w = getWorkout(id);
  const [index, setIndex] = useState(0);
  const [timer, setTimer] = useState<TimerState | null>(null);
  const [now, setNow] = useState(() => Date.now());
  const [confirmExit, setConfirmExit] = useState(false);
  const [saved, setSaved] = useState(false);
  const cueFired = useRef(false);

  const total = w?.steps.length ?? 0;
  const finished = index >= total;
  const step = w && !finished ? w.steps[index] : null;

  // Hardware back asks before leaving (toggles the prompt; back again = keep going).
  useEffect(() => {
    setBackOverride(saved ? null : () => setConfirmExit((v) => !v));
    return () => setBackOverride(null);
  }, [saved]);

  // Keep the screen on for the whole session.
  useEffect(() => {
    keepAwake(true);
    primeAudio();
    return () => keepAwake(false);
  }, []);

  // Entering a step: timed steps start counting immediately.
  useEffect(() => {
    cueFired.current = false;
    if (step?.durationSeconds) setTimer(startTimer(createTimer(step.durationSeconds), Date.now()));
    else setTimer(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index, id]);

  // Tick while running.
  const running = timer ? isRunning(timer) : false;
  useEffect(() => {
    if (!running) return;
    const h = window.setInterval(() => setNow(Date.now()), 200);
    return () => window.clearInterval(h);
  }, [running]);

  // Fire the end cue once, then settle at 0:00.
  useEffect(() => {
    if (timer && isRunning(timer) && isDone(timer, now) && !cueFired.current) {
      cueFired.current = true;
      timerEndCue();
      setTimer(pauseTimer(timer, now));
    }
  }, [timer, now]);

  if (!w) {
    return (
      <div className="run">
        <p className="empty">Workout not found.</p>
        <a className="btn" href="#/">Back to workouts</a>
      </div>
    );
  }

  const leave = () => go(`/workout/${encodeURIComponent(w.id)}`);

  if (finished) {
    return (
      <div className="run run--done">
        <h1 className="run__title">Workout complete 💪</h1>
        <p className="run__sub">{w.title}</p>
        {confirmExit ? (
          <div className="card" role="alertdialog" aria-label="Leave without saving?">
            <p className="big-msg">Leave without saving?</p>
            <button type="button" className="btn btn--danger" onClick={leave}>Leave</button>
            <button type="button" className="btn" onClick={() => setConfirmExit(false)}>Stay</button>
          </div>
        ) : (
          <CompleteForm workout={w} onCancel={() => setConfirmExit(true)} onSaved={() => setSaved(true)} />
        )}
      </div>
    );
  }

  const next = () => { primeAudio(); setIndex((i) => Math.min(total, i + 1)); };
  const prev = () => { primeAudio(); setIndex((i) => Math.max(0, i - 1)); };

  const t = Date.now(); // re-rendered every 200 ms while running (see `now`)
  const timerDone = timer ? !isRunning(timer) && remainingMs(timer, t) <= 0 : false;
  const paused = timer ? !isRunning(timer) && !timerDone : false;
  const secs = timer ? displaySeconds(timer, t) : 0;
  const pct = ((index + 1) / total) * 100;

  return (
    <div className="run">
      <div className="run__top">
        <button type="button" className="iconbtn" onClick={() => setConfirmExit(true)} aria-label="Exit workout">✕</button>
        <div className="run__progress" aria-live="polite">Step {index + 1} of {total}</div>
      </div>
      <div className="bar" role="progressbar" aria-valuemin={0} aria-valuemax={total} aria-valuenow={index + 1} aria-label="Workout progress">
        <div className="bar__fill" style={{ width: `${pct}%` }} />
      </div>

      {confirmExit && (
        <div className="card" role="alertdialog" aria-label="Exit workout?">
          <p className="big-msg">Exit this workout?</p>
          <button type="button" className="btn btn--danger" onClick={leave}>Exit</button>
          <button type="button" className="btn" onClick={() => setConfirmExit(false)}>Keep going</button>
        </div>
      )}

      <div className="run__body">
        <p className="run__step">{stepText(step!)}</p>

        {step!.reps ? (
          <p className="run__reps" aria-label={`${step!.reps} reps`}>
            × {step!.reps}<span className="run__repslabel"> reps</span>
          </p>
        ) : null}

        {timer && (
          <div className="run__timer" role="timer" aria-label="Countdown">
            <span className={timerDone ? 'clock clock--done' : paused ? 'clock clock--paused' : 'clock'}>
              {formatClock(secs)}
            </span>
            <span className="run__timerstate">{timerDone ? 'Time!' : paused ? 'Paused' : ''}</span>
          </div>
        )}
      </div>

      <div className="run__controls">
        {timer && (
          <div className="row">
            {timerDone ? (
              <button type="button" className="btn" onClick={() => { cueFired.current = false; setTimer(startTimer(resetTimer(timer), Date.now())); }}>
                ↻ Restart timer
              </button>
            ) : (
              <button
                type="button"
                className="btn btn--accent"
                onClick={() => {
                  primeAudio();
                  setTimer(paused ? startTimer(timer, Date.now()) : pauseTimer(timer, Date.now()));
                  setNow(Date.now());
                }}
              >
                {paused ? '▶ Resume' : '⏸ Pause'}
              </button>
            )}
          </div>
        )}
        <div className="row">
          <button type="button" className="btn" onClick={prev} disabled={index === 0}>← Prev</button>
          <button type="button" className="btn btn--primary" onClick={next}>
            {index === total - 1 ? 'Finish ✓' : 'Next →'}
          </button>
        </div>
      </div>
    </div>
  );
}
