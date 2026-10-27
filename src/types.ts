export interface Step {
  text: string;
  durationSeconds: number | null;
  reps: number | null;
}

export interface Workout {
  id: string;
  title: string;
  category: string;
  durationMinutes: number | null;
  equipment: string[];
  steps: Step[];
  sourceId: string;
  sourcePage: string;
  notes: string;
  /** Display-only disambiguation text taken from the Playbook (src/data/subtitles.json). */
  subtitle?: string;
}

export interface Source {
  id: string;
  title: string;
  publisher?: string;
  url?: string;
  retrieved?: string;
  notes?: string;
}

export interface LogEntry {
  id: string;
  workoutId: string;
  workoutTitle: string;
  completedAt: string; // ISO 8601
  note: string;
}
