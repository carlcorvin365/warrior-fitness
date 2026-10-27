import { useMemo, useState } from 'react';
import { APP_NAME } from '../config';
import { WORKOUTS, categoriesOf, durationLabel, filterWorkouts, titleText } from '../lib/workouts';
import { getFavorites, toggleFavorite } from '../lib/storage';
import { FavButton } from '../components/FavButton';
import { DevBanner } from '../components/DevBanner';

export function Home() {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<string | null>(null);
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [favs, setFavs] = useState<string[]>(() => getFavorites());

  const categories = useMemo(() => categoriesOf(WORKOUTS), []);
  const shown = useMemo(
    () => filterWorkouts(WORKOUTS, { query, category, favoritesOnly }, favs),
    [query, category, favoritesOnly, favs],
  );

  return (
    <>
      <header className="topbar">
        <h1>{APP_NAME}</h1>
      </header>
      <DevBanner />

      <div className="search">
        <label htmlFor="search" className="sr-only">Search workouts</label>
        <input
          id="search"
          type="search"
          className="input"
          placeholder="Search workouts"
          value={query}
          autoComplete="off"
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>

      <div className="chips" role="group" aria-label="Filter workouts">
        <button
          type="button"
          className={favoritesOnly ? 'chip chip--on' : 'chip'}
          aria-pressed={favoritesOnly}
          onClick={() => setFavoritesOnly((v) => !v)}
        >
          ★ Favorites
        </button>
        <button
          type="button"
          className={category === null ? 'chip chip--on' : 'chip'}
          aria-pressed={category === null}
          onClick={() => setCategory(null)}
        >
          All
        </button>
        {categories.map((c) => (
          <button
            key={c}
            type="button"
            className={category === c ? 'chip chip--on' : 'chip'}
            aria-pressed={category === c}
            onClick={() => setCategory(category === c ? null : c)}
          >
            {c}
          </button>
        ))}
      </div>

      <p className="count" role="status">
        {shown.length} {shown.length === 1 ? 'workout' : 'workouts'}
      </p>

      {shown.length === 0 ? (
        <p className="empty">
          {favoritesOnly && favs.length === 0
            ? 'No favorites yet. Tap the star on a workout to save it here.'
            : 'No workouts match. Try clearing the search or filters.'}
        </p>
      ) : (
        <ul className="cards">
          {shown.map((w) => (
            <li key={w.id} className="wcard">
              <a className="wcard__link" href={`#/workout/${encodeURIComponent(w.id)}`}>
                <span className="wcard__title">{titleText(w.title)}</span>
                {w.subtitle && <span className="wcard__sub">{w.subtitle}</span>}
                <span className="wcard__meta">
                  <span className="tag">{w.category}</span>
                  <span>{durationLabel(w)}</span>
                </span>
                <span className="wcard__equip">
                  {w.equipment.length ? w.equipment.join(', ') : 'No equipment'}
                </span>
              </a>
              <FavButton
                on={favs.includes(w.id)}
                title={w.title}
                onToggle={() => setFavs(toggleFavorite(w.id))}
              />
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
