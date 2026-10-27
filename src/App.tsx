import { useEffect, useRef } from 'react';
import { App as CapApp } from '@capacitor/app';
import { APP_NAME } from './config';
import { go, useRoute, type Route } from './router';
import { handleBack } from './lib/backButton';
import { Home } from './screens/Home';
import { WorkoutDetail } from './screens/WorkoutDetail';
import { RunMode } from './screens/RunMode';
import { History } from './screens/History';
import { About } from './screens/About';
import { NavBar } from './components/NavBar';

export function App() {
  const route = useRoute();
  const routeRef = useRef<Route>(route);
  routeRef.current = route;

  // Hardware back button (no-op in a plain browser).
  useEffect(() => {
    const sub = CapApp.addListener('backButton', () =>
      handleBack(routeRef.current, { goHome: () => go('/'), exitApp: () => void CapApp.exitApp() }),
    );
    return () => {
      void sub.then((h) => h.remove());
    };
  }, []);

  useEffect(() => {
    document.title = APP_NAME;
    window.scrollTo(0, 0);
  }, [route]);

  const fullScreen = route.name === 'run';

  return (
    <>
      <main className={fullScreen ? 'screen screen--full' : 'screen'} id="main">
        {route.name === 'home' && <Home />}
        {route.name === 'workout' && <WorkoutDetail id={route.id} />}
        {route.name === 'run' && <RunMode id={route.id} />}
        {route.name === 'history' && <History />}
        {route.name === 'about' && <About />}
      </main>
      {!fullScreen && <NavBar route={route.name} />}
    </>
  );
}
