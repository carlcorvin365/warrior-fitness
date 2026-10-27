import type { Source, Step, Workout } from '../types';
import rawWorkouts from '../data/workouts.json';
import rawSources from '../data/sources.json';
import rawSubtitles from '../data/subtitles.json';

const str = (v: unknown, d = ''): string => (typeof v === 'string' ? v : d);
const numOrNull = (v: unknown): number | null =>
  typeof v === 'number' && isFinite(v) && v > 0 ? v : null;

/** Defensive normalisation so a slightly-off content file cannot crash the UI. */
export function normalizeWorkouts(raw: unknown, subtitles: Record<string, string> = {}): Workout[] {
  if (!Array.isArray(raw)) return [];
  const out: Workout[] = [];
  for (const r of raw) {
    if (!r || typeof r !== 'object') continue;
    const w = r as Record<string, unknown>;
    const id = str(w.id);
    const title = str(w.title);
    if (!id || !title) continue;
    const steps: Step[] = Array.isArray(w.steps)
      ? w.steps
          .filter((s): s is Record<string, unknown> => !!s && typeof s === 'object')
          .map((s) => ({
            text: str(s.text),
            durationSeconds: numOrNull(s.durationSeconds),
            reps: numOrNull(s.reps),
          }))
      : [];
    out.push({
      id,
      title,
      category: str(w.category, 'Other') || 'Other',
      durationMinutes: numOrNull(w.durationMinutes),
      equipment: Array.isArray(w.equipment) ? w.equipment.filter((e): e is string => typeof e === 'string') : [],
      steps,
      sourceId: str(w.sourceId),
      sourcePage: str(w.sourcePage),
      notes: str(w.notes),
      subtitle: subtitles[id] || undefined,
    });
  }
  return out;
}

export function normalizeSources(raw: unknown): Source[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((s): s is Record<string, unknown> => !!s && typeof s === 'object' && typeof (s as any).id === 'string')
    .map((s) => ({
      id: str(s.id),
      title: str(s.title, str(s.id)),
      publisher: str(s.publisher) || undefined,
      url: str(s.url) || undefined,
      retrieved: str(s.retrieved) || undefined,
      notes: str(s.notes) || undefined,
    }));
}

export const WORKOUTS: Workout[] = normalizeWorkouts(rawWorkouts, rawSubtitles as Record<string, string>);
export const SOURCES: Source[] = normalizeSources(rawSources);

/** True when the bundled content is the dev-only fixture, not real workouts. */
export const IS_DEV_FIXTURE: boolean = WORKOUTS.some((w) => w.id.startsWith('dev-placeholder'));

export function getWorkout(id: string): Workout | undefined {
  return WORKOUTS.find((w) => w.id === id);
}

export function categoriesOf(workouts: Workout[]): string[] {
  return Array.from(new Set(workouts.map((w) => w.category))).sort((a, b) => a.localeCompare(b));
}

export interface Filters {
  query: string;
  category: string | null;
  favoritesOnly: boolean;
}

export function filterWorkouts(workouts: Workout[], f: Filters, favorites: string[]): Workout[] {
  const terms = f.query.toLowerCase().split(/\s+/).filter(Boolean);
  return workouts.filter((w) => {
    if (f.category && w.category !== f.category) return false;
    if (f.favoritesOnly && !favorites.includes(w.id)) return false;
    if (terms.length === 0) return true;
    const hay = [w.title, w.category, ...w.equipment, ...w.steps.map((s) => s.text)].join(' ').toLowerCase();
    return terms.every((t) => hay.includes(t));
  });
}

export function durationLabel(w: Workout): string {
  if (w.durationMinutes) return `${w.durationMinutes} min`;
  return 'Self-paced';
}

/** Source text numbers its steps ("1. Glute Bridge"); the UI draws its own numbers. */
export function stepText(s: Step): string {
  return s.text.replace(/^\s*\d{1,2}\.\s+/, '');
}

/** Let long slash-joined titles ("Cool-Down/Recovery/Mobility") wrap at the slashes. */
export function titleText(title: string): string {
  return title.replace(/\//g, '/\u200b');
}
