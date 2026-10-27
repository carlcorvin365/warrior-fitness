import { describe, expect, it } from 'vitest';
import { filterWorkouts, normalizeWorkouts, stepText, WORKOUTS } from './workouts';

const sample = normalizeWorkouts([
  { id: '1', title: 'Row Day', category: 'Strength', equipment: ['rower'], steps: [{ text: '1. Pull', durationSeconds: 30, reps: null }], sourceId: 'S1' },
  { id: '2', title: 'Easy Run', category: 'Run', equipment: [], steps: [], sourceId: 'S1', notes: null },
  { id: '', title: 'bad' },
]);

describe('workouts', () => {
  it('normalizes and drops invalid entries', () => {
    expect(sample.map((w) => w.id)).toEqual(['1', '2']);
    expect(sample[1].notes).toBe('');
  });
  it('filters by query, category and favorites', () => {
    const none = { query: '', category: null, favoritesOnly: false };
    expect(filterWorkouts(sample, none, [])).toHaveLength(2);
    expect(filterWorkouts(sample, { ...none, query: 'rower' }, []).map((w) => w.id)).toEqual(['1']);
    expect(filterWorkouts(sample, { ...none, category: 'Run' }, []).map((w) => w.id)).toEqual(['2']);
    expect(filterWorkouts(sample, { ...none, favoritesOnly: true }, ['2']).map((w) => w.id)).toEqual(['2']);
  });
  it('strips source step numbering for display', () => {
    expect(stepText(sample[0].steps[0])).toBe('Pull');
  });
  it('bundled content is loaded and is not the dev fixture', () => {
    expect(WORKOUTS.length).toBeGreaterThan(0);
    expect(WORKOUTS.some((w) => /dev placeholder/i.test(w.title))).toBe(false);
  });
});
