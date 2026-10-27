import type { Route } from '../router';

const ITEMS: { key: Route['name']; href: string; label: string; icon: string }[] = [
  { key: 'home', href: '#/', label: 'Workouts', icon: '🏋' },
  { key: 'history', href: '#/history', label: 'History', icon: '📋' },
  { key: 'about', href: '#/about', label: 'About', icon: 'ℹ' },
];

export function NavBar({ route }: { route: Route['name'] }) {
  const active = route === 'workout' ? 'home' : route;
  return (
    <nav className="navbar" aria-label="Main">
      {ITEMS.map((i) => (
        <a
          key={i.key}
          href={i.href}
          className={i.key === active ? 'navbar__item navbar__item--active' : 'navbar__item'}
          aria-current={i.key === active ? 'page' : undefined}
        >
          <span aria-hidden="true" className="navbar__icon">{i.icon}</span>
          {i.label}
        </a>
      ))}
    </nav>
  );
}
