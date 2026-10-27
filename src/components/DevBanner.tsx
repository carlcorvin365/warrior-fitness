import { IS_DEV_FIXTURE } from '../lib/workouts';

export function DevBanner() {
  if (!IS_DEV_FIXTURE) return null;
  return (
    <div className="devbanner" role="note">
      DEV BUILD: these are fake placeholder workouts for UI testing, not real workouts.
    </div>
  );
}
