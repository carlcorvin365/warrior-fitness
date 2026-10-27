import { APP_NAME, APP_VERSION } from '../config';
import { SOURCES, WORKOUTS, IS_DEV_FIXTURE } from '../lib/workouts';
import { DevBanner } from '../components/DevBanner';

export function About() {
  const usedIds = Array.from(new Set(WORKOUTS.map((w) => w.sourceId).filter(Boolean)));
  const rows = usedIds.map((id) => ({
    id,
    src: SOURCES.find((s) => s.id === id),
    pages: Array.from(new Set(WORKOUTS.filter((w) => w.sourceId === id).map((w) => w.sourcePage).filter(Boolean))),
  }));

  return (
    <>
      <header className="topbar"><h1>About</h1></header>
      <DevBanner />

      <section className="card">
        <h2>{APP_NAME}</h2>
        <p>Version {APP_VERSION}</p>
        <p>
          <strong>Independent, unofficial app.</strong> {APP_NAME} is NOT affiliated with, sponsored by, or
          endorsed by the U.S. Air Force or the Department of Defense. It makes publicly available fitness
          material easier to use on a phone. Workout content is from the public Warfighter's Fitness Playbook 2.0 published by the Air Force Personnel Center (AFPC). It does not use any official logos, seals, or branding.
        </p>
      </section>

      <section className="card">
        <h2>Content sources</h2>
        {IS_DEV_FIXTURE && (
          <p><strong>This build contains fake placeholder workouts for testing, not real content.</strong></p>
        )}
        <ul className="plain">
          {rows.map(({ id, src, pages }) => (
            <li key={id} className="source">
              <strong>{src?.title ?? id}</strong>
              {src?.publisher && <div>Publisher: {src.publisher}</div>}
              {src?.url && <div className="url">{src.url}</div>}
              {src?.retrieved && <div>Retrieved: {src.retrieved}</div>}
              {pages.length > 0 && <div>Pages used: {pages.join('; ')}</div>}
              {src?.notes && <div>{src.notes}</div>}
            </li>
          ))}
        </ul>
        <p className="small">
          Always follow your unit's and a medical professional's guidance. Stop if you feel pain, and check
          with your health provider before starting a new program.
        </p>
      </section>

      <section className="card">
        <h2>Privacy</h2>
        <p>
          <strong>This app collects no data.</strong> There are no accounts, no servers, no analytics, and the
          app makes no network connections. Your favorites and workout history are stored only on this device
          and are deleted if you clear the app's data or uninstall it.
        </p>
      </section>
    </>
  );
}
