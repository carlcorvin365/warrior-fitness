// All persistence is localStorage on the device. Nothing is sent anywhere.
import type { LogEntry } from '../types';

const LOG_KEY = 'wf.log.v1';
const FAV_KEY = 'wf.favorites.v1';

type KV = Pick<Storage, 'getItem' | 'setItem'>;

function defaultStore(): KV {
  return globalThis.localStorage;
}

function readJson<T>(store: KV, key: string, fallback: T): T {
  try {
    const raw = store.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return parsed as T;
  } catch {
    return fallback;
  }
}

function isLogEntry(x: unknown): x is LogEntry {
  if (!x || typeof x !== 'object') return false;
  const e = x as Record<string, unknown>;
  return (
    typeof e.id === 'string' &&
    typeof e.workoutId === 'string' &&
    typeof e.workoutTitle === 'string' &&
    typeof e.completedAt === 'string' &&
    typeof e.note === 'string'
  );
}

/** Newest first. Corrupt entries are dropped instead of crashing the app. */
export function listLog(store: KV = defaultStore()): LogEntry[] {
  const raw = readJson<unknown>(store, LOG_KEY, []);
  const arr = Array.isArray(raw) ? raw.filter(isLogEntry) : [];
  return arr.sort((a, b) => (a.completedAt < b.completedAt ? 1 : a.completedAt > b.completedAt ? -1 : 0));
}

export function addLogEntry(
  input: { workoutId: string; workoutTitle: string; note?: string },
  store: KV = defaultStore(),
  now: Date = new Date(),
): LogEntry {
  const entry: LogEntry = {
    id: `${now.getTime()}-${Math.random().toString(36).slice(2, 8)}`,
    workoutId: input.workoutId,
    workoutTitle: input.workoutTitle,
    completedAt: now.toISOString(),
    note: (input.note ?? '').trim(),
  };
  const all = [entry, ...listLog(store)];
  store.setItem(LOG_KEY, JSON.stringify(all));
  return entry;
}

export function deleteLogEntry(id: string, store: KV = defaultStore()): void {
  const all = listLog(store).filter((e) => e.id !== id);
  store.setItem(LOG_KEY, JSON.stringify(all));
}

export function getFavorites(store: KV = defaultStore()): string[] {
  const raw = readJson<unknown>(store, FAV_KEY, []);
  return Array.isArray(raw) ? raw.filter((x): x is string => typeof x === 'string') : [];
}

/** Returns the new favorites list. */
export function toggleFavorite(workoutId: string, store: KV = defaultStore()): string[] {
  const favs = getFavorites(store);
  const next = favs.includes(workoutId) ? favs.filter((f) => f !== workoutId) : [...favs, workoutId];
  store.setItem(FAV_KEY, JSON.stringify(next));
  return next;
}
