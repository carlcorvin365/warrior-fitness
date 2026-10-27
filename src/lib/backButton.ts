// Android hardware back-button policy (pure so it can be unit tested).
import type { Route } from '../router';

let override: (() => void) | null = null;

/** A screen (Start mode) can claim the back button, e.g. to show an "exit?" prompt. */
export function setBackOverride(fn: (() => void) | null) {
  override = fn;
}

export interface BackNav {
  goHome: () => void;
  exitApp: () => void;
}

/** Start mode: ask first. detail/history/about: Home. Home: exit. */
export function handleBack(route: Route, nav: BackNav): void {
  if (override) return override();
  if (route.name === 'home') return nav.exitApp();
  nav.goHome();
}
