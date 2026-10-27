import { useState } from 'react';
import { addLogEntry } from '../lib/storage';
import type { Workout } from '../types';
import { go } from '../router';

export function CompleteForm({ workout, onCancel, onSaved }: { workout: Workout; onCancel?: () => void; onSaved?: () => void }) {
  const [note, setNote] = useState('');
  const [saved, setSaved] = useState(false);

  if (saved) {
    return (
      <div className="card" role="status">
        <p className="big-msg">Saved to your history ✓</p>
        <a className="btn btn--primary" href="#/history">View history</a>
        <a className="btn" href="#/">Back to workouts</a>
      </div>
    );
  }

  return (
    <form
      className="card"
      onSubmit={(e) => {
        e.preventDefault();
        addLogEntry({ workoutId: workout.id, workoutTitle: workout.title, note });
        setSaved(true);
        onSaved?.();
      }}
    >
      <label htmlFor="note" className="label">Note (optional)</label>
      <textarea
        id="note"
        className="input"
        rows={3}
        value={note}
        onChange={(e) => setNote(e.target.value)}
        placeholder="How did it go?"
      />
      <button type="submit" className="btn btn--primary">Mark complete</button>
      <button type="button" className="btn" onClick={onCancel ?? (() => go('/'))}>
        Cancel
      </button>
    </form>
  );
}
