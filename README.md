# Warrior Fitness

An offline-first Android app for airmen: find a workout fast, then do it with big text, step timers, rep counts and a saved history. No accounts, no server, no analytics and no network calls. The APK doesn't even request the INTERNET permission. Favorites and history stay on the phone.

**This is an independent, unofficial app. It is NOT affiliated with or endorsed by the U.S. Air Force or the Department of Defense.** The workout text is adapted from the public AFPC *Warfighter's Fitness Playbook 2.0* (Feb 2026). The app uses no logos, seals, photos or graphics from that document. Sources and usage notes are in `src/data/`.

<p>
  <img src="screenshots/01-home.png" width="220" alt="Home: search, categories, favorites">
  <img src="screenshots/04-detail.png" width="220" alt="Workout detail">
  <img src="screenshots/06-run-timer.png" width="220" alt="Start mode with timer">
  <img src="screenshots/09-history.png" width="220" alt="History">
</p>

## Features
- 46 workouts with search, category filters and favorites.
- A Start mode with step-by-step timers and reps, pause and resume, keep-awake, and vibration and a beep when a timer ends.
- A history of completed workouts, kept on the device.
- An About screen that cites every source.

## Stack
TypeScript, React 18 and Vite, packaged as an Android app with Capacitor 7 (target SDK 36, min SDK 23).

## Develop
```bash
npm install
npm run dev      # dev server
npm test         # unit tests
npm run build    # typecheck and production build
```

## Build a debug APK
This needs JDK 21 and the Android SDK (`android-36`, build-tools `36.0.0`).
```bash
export ANDROID_HOME=/path/to/android-sdk
echo "sdk.dir=$ANDROID_HOME" > android/local.properties
npm run apk      # writes dist-apk/warrior-fitness-debug.apk
```
Debug builds are for testing only. Release signing isn't set up and isn't in this repo.

## Layout
- `src/screens/`: the Home, WorkoutDetail, RunMode, History and About screens.
- `src/lib/`: the timer, storage, content helpers and device features, with unit tests next to them.
- `src/data/`: the bundled workouts, subtitles and source citations.
- `scripts/`: content sync, screenshots and icon generation.
- `android/`: the Capacitor Android project.
