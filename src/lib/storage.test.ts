import { beforeEach, describe, expect, it } from 'vitest';
import { addLogEntry, deleteLogEntry, getFavorites, listLog, toggleFavorite } from './storage';

function memoryStore() {
  const m = new Map<string, string>();
  return {
    getItem: (k: string) => (m.has(k) ? m.get(k)! : null),
    setItem: (k: string, v: string) => void m.set(k, v),
    raw: m,
  };
}

describe('log storage', () => {
  let store: ReturnType<typeof memoryStore>;
  beforeEach(() => { store = memoryStore(); });

  it('starts empty', () => {
    expect(listLog(store)).toEqual([]);
  });

  it('stores workout, date and trimmed note, newest first', () => {
    addLogEntry({ workoutId: 'a', workoutTitle: 'A', note: '  felt good ' }, store, new Date('2026-10-01T10:00:00Z'));
    addLogEntry({ workoutId: 'b', workoutTitle: 'B' }, store, new Date('2026-10-02T10:00:00Z'));
    const log = listLog(store);
    expect(log.map((e) => e.workoutId)).toEqual(['b', 'a']);
    expect(log[1].note).toBe('felt good');
    expect(log[0].note).toBe('');
    expect(log[1].completedAt).toBe('2026-10-01T10:00:00.000Z');
  });

  it('persists across reads (survives a reload of the same storage)', () => {
    addLogEntry({ workoutId: 'a', workoutTitle: 'A' }, store);
    expect(listLog(store)).toHaveLength(1);
  });

  it('deletes by id', () => {
    const e = addLogEntry({ workoutId: 'a', workoutTitle: 'A' }, store);
    addLogEntry({ workoutId: 'b', workoutTitle: 'B' }, store);
    deleteLogEntry(e.id, store);
    expect(listLog(store).map((x) => x.workoutId)).toEqual(['b']);
  });

  it('ignores corrupt storage instead of throwing', () => {
    store.setItem('wf.log.v1', '{not json');
    expect(listLog(store)).toEqual([]);
    store.setItem('wf.log.v1', JSON.stringify([{ id: 1 }, 'x', null]));
    expect(listLog(store)).toEqual([]);
    expect(() => addLogEntry({ workoutId: 'a', workoutTitle: 'A' }, store)).not.toThrow();
  });
});

describe('favorites storage', () => {
  it('toggles on and off', () => {
    const store = memoryStore();
    expect(toggleFavorite('x', store)).toEqual(['x']);
    expect(toggleFavorite('y', store)).toEqual(['x', 'y']);
    expect(toggleFavorite('x', store)).toEqual(['y']);
    expect(getFavorites(store)).toEqual(['y']);
  });
});
