import { useEffect, useState } from 'react';

export type Route =
  | { name: 'home' }
  | { name: 'workout'; id: string }
  | { name: 'run'; id: string }
  | { name: 'history' }
  | { name: 'about' };

export function parseHash(hash: string): Route {
  const parts = hash.replace(/^#\/?/, '').split('/').filter(Boolean).map(decodeURIComponent);
  if (parts[0] === 'workout' && parts[1]) return { name: 'workout', id: parts[1] };
  if (parts[0] === 'run' && parts[1]) return { name: 'run', id: parts[1] };
  if (parts[0] === 'history') return { name: 'history' };
  if (parts[0] === 'about') return { name: 'about' };
  return { name: 'home' };
}

export function useRoute(): Route {
  const [route, setRoute] = useState<Route>(() => parseHash(window.location.hash));
  useEffect(() => {
    const on = () => setRoute(parseHash(window.location.hash));
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);
  return route;
}

export const go = (path: string) => {
  window.location.hash = path;
};
export const back = () => window.history.back();
