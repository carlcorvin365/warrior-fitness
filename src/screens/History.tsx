import { useState } from 'react';
import { deleteLogEntry, listLog } from '../lib/storage';
import { getWorkout } from '../lib/workouts';

function fmt(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleString(undefined, { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' });
}

export function History() {
  const [log, setLog] = useState(() => listLog());
  return (
    <>
      <header className="topbar"><h1>History</h1></header>
      {log.length === 0 ? (
        <p className="empty">No completed workouts yet. Finish one and it will show up here. History stays on this phone.</p>
      ) : (
        <>
          <p className="count" role="status">{log.length} {log.length === 1 ? 'session' : 'sessions'} completed</p>
          <ul className="cards">
            {log.map((e) => (
              <li key={e.id} className="hcard">
                <div className="hcard__main">
                  <span className="wcard__title">{e.workoutTitle}</span>
                  {getWorkout(e.workoutId)?.subtitle && <span className="wcard__sub">{getWorkout(e.workoutId)?.subtitle}</span>}
                  <time dateTime={e.completedAt} className="hcard__date">{fmt(e.completedAt)}</time>
                  {e.note && <span className="hcard__note">{e.note}</span>}
                </div>
                <button
                  type="button"
                  className="iconbtn"
                  aria-label={`Delete ${e.workoutTitle} from ${fmt(e.completedAt)}`}
                  onClick={() => {
                    if (window.confirm('Delete this history entry?')) {
                      deleteLogEntry(e.id);
                      setLog(listLog());
                    }
                  }}
                >
                  🗑
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
    </>
  );
}
