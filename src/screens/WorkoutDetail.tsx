import { useState } from 'react';
import { durationLabel, getWorkout, stepText, titleText } from '../lib/workouts';
import { getFavorites, toggleFavorite } from '../lib/storage';
import { back, go } from '../router';
import { FavButton } from '../components/FavButton';
import { CompleteForm } from '../components/CompleteForm';
import { DevBanner } from '../components/DevBanner';

export function WorkoutDetail({ id }: { id: string }) {
  const w = getWorkout(id);
  const [fav, setFav] = useState(() => getFavorites().includes(id));
  const [completing, setCompleting] = useState(false);

  if (!w) {
    return (
      <>
        <header className="topbar"><h1>Not found</h1></header>
        <p className="empty">That workout is not in this version of the app.</p>
        <a className="btn" href="#/">Back to workouts</a>
      </>
    );
  }

  return (
    <>
      <header className="topbar">
        <button type="button" className="iconbtn" onClick={back} aria-label="Back">←</button>
        <h1 className="topbar__title">{titleText(w.title)}</h1>
        <FavButton on={fav} title={w.title} onToggle={() => setFav(toggleFavorite(w.id).includes(w.id))} />
      </header>
      <DevBanner />

      {w.subtitle && <p className="subtitle">{w.subtitle}</p>}
      <p className="wcard__meta">
        <span className="tag">{w.category}</span>
        <span>{durationLabel(w)}</span>
      </p>
      <p className="wcard__equip">Equipment: {w.equipment.length ? w.equipment.join(', ') : 'none'}</p>

      <button type="button" className="btn btn--primary btn--huge" onClick={() => go(`/run/${encodeURIComponent(w.id)}`)}>
        ▶ Start
      </button>

      <h2>Steps</h2>
      <ol className="steps">
        {w.steps.map((s, i) => (
          <li key={i} className="steps__item">
            <span className="steps__text">{stepText(s)}</span>
            {(s.durationSeconds || s.reps) && (
              <span className="steps__badge">
                {s.reps ? `${s.reps} reps` : ''}
                {s.reps && s.durationSeconds ? ' · ' : ''}
                {s.durationSeconds ? `${s.durationSeconds} sec` : ''}
              </span>
            )}
          </li>
        ))}
      </ol>

      {w.notes && (
        <section>
          <h2>Notes</h2>
          <p className="notes">{w.notes}</p>
        </section>
      )}
      <p className="cite">
        Source: {w.sourceId}{w.sourcePage ? `, ${w.sourcePage}` : ''}. See About for details.
      </p>

      {completing ? (
        <CompleteForm workout={w} onCancel={() => setCompleting(false)} />
      ) : (
        <button type="button" className="btn" onClick={() => setCompleting(true)}>
          ✓ Mark complete without starting
        </button>
      )}
    </>
  );
}
