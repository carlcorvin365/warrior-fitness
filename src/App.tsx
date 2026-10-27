import { useEffect } from 'react';
import { APP_NAME } from './config';
import { useRoute } from './router';
import { Home } from './screens/Home';
import { WorkoutDetail } from './screens/WorkoutDetail';
import { RunMode } from './screens/RunMode';
import { History } from './screens/History';
import { About } from './screens/About';
import { NavBar } from './components/NavBar';

export function App() {
  const route = useRoute();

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
