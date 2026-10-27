# Warrior Fitness (working title) — v2

Offline-first Android app: find a workout fast, then do it with big text and timers. No accounts, no server,
no analytics, no network calls (the APK does not even request the INTERNET permission). Favorites and history
live in the phone's localStorage.

**Independent, unofficial app. NOT affiliated with or endorsed by the U.S. Air Force or DoD.** Workout text is
adapted from the public AFPC *Warfighter's Fitness Playbook 2.0* (Feb 2026). No logos, seals, photos or graphics
from that document are used. See `src/data/LICENSE-NOTES.md` and `src/data/SOURCES.md` (copied by `sync-content`).

Stack: TypeScript + React 18 + Vite, wrapped with Capacitor 7 for Android (target/compile SDK 36, min SDK 23).

## Layout
- `src/config.ts` — app name, package id, version (single place; read by `capacitor.config.ts`).
- `src/data/workouts.json`, `src/data/sources.json` — bundled content + citations (About screen).
- `src/lib/` — timer, storage (log/favorites), content helpers, wake lock/vibration/sound. Unit tests beside them.
- `src/screens/` — Home, WorkoutDetail, RunMode, History, About.
- `scripts/` — `sync-content.mjs`, `screenshots.mjs`, `make-icons.mjs`.
- `android/` — Capacitor Android project. `dist-apk/` — built debug APK.

## Develop
```bash
npm install
npm run dev          # Vite dev server (0.0.0.0:5173)
npm run build        # typecheck + production build into dist/
npm run preview      # serve dist/ on 0.0.0.0:8790
npm test             # unit tests (timer, log/favorites storage, content filtering)
npm run screenshots  # mobile-viewport screenshots into screenshots/ (needs preview running; BASE=url to override)
```
Screenshots use `playwright-core` with the system Chrome at `/usr/bin/google-chrome` (override with `CHROME=`).

## Swap / update the workout content
```bash
npm run sync-content                 # copies /workspace/warrior-fitness-content/workouts.json -> src/data/
npm run sync-content -- /other/dir   # or from another directory
```
It validates the file (ids, steps, sourceId, no "DEV PLACEHOLDER" titles), copies `SOURCES.md` and
`LICENSE-NOTES.md` for reference, and uses `sources.json` from the content dir if present, otherwise keeps
`src/data/sources.json` as long as it has an entry for every `sourceId` used (else it writes a stub and warns).
Schema per workout: `{ id, title, category, durationMinutes|null, equipment[], steps:[{text, durationSeconds|null, reps|null}], sourceId, sourcePage, notes }`.
Sources schema: `[{ id, title, publisher?, url?, retrieved?, notes? }]`. Then rebuild (`npm run build`, `npm run apk`).

## Rename the app / package id
Edit `src/config.ts`, then `npx cap sync android`. The package id is also baked into the Android project
(`android/app/build.gradle` `namespace`/`applicationId`, Java folder); for a different id, delete `android/` and run
`npx cap add android`, then re-apply: SDK 36 in `android/variables.gradle`, AGP 8.9.1 in `android/build.gradle`,
remove the INTERNET permission / add VIBRATE in `AndroidManifest.xml`, run `node scripts/make-icons.mjs`.

## Build the debug APK
Needs JDK 21 and the Android SDK (platform `android-36`, build-tools `36.0.0`, platform-tools).
On this box: `ANDROID_HOME=/workspace/android-sdk`, `JAVA_HOME=/usr/lib/jvm/java-21-openjdk-amd64`.
```bash
export ANDROID_HOME=/workspace/android-sdk JAVA_HOME=/usr/lib/jvm/java-21-openjdk-amd64
echo "sdk.dir=$ANDROID_HOME" > android/local.properties
npm run build && npx cap sync android && (cd android && ./gradlew assembleDebug)
mkdir -p dist-apk && cp android/app/build/outputs/apk/debug/app-debug.apk dist-apk/warrior-fitness-debug.apk
# or simply: npm run apk
```
Output: `dist-apk/warrior-fitness-debug.apk` (debug-signed; for testing only, NOT for the Play Store).
Release signing / Play upload are intentionally not set up; they need the owner's approval and a developer account.

## Install the APK on an Android phone
1. Get the file onto the phone: USB/file transfer, Drive, or email to yourself.
2. On the phone open the APK from Files/Downloads. Android asks to allow installs from this source
   (Settings > Apps > Special access > Install unknown apps > pick your browser/Files app > Allow). Then tap Install.
3. Or with a USB cable and USB debugging enabled: `adb install -r dist-apk/warrior-fitness-debug.apk`
   (`adb` is in `$ANDROID_HOME/platform-tools`).
4. Turn "Install unknown apps" back off afterwards.

## Notes
- Screen stays awake in Start mode via the Web Wake Lock API; vibration + a 3-tone beep fire when a timer ends.
  These are untested on a real device so far, check them on the phone.
- Android back button: in Start mode it asks before leaving (same prompt as the X button; back again = keep going). From detail/history/about it goes Home; from Home it exits. Logic: `src/lib/backButton.ts`.
- Workout 1-6 cards show a source-derived subtitle (Playbook page + section/purpose wording) from `src/data/subtitles.json`; it survives `sync-content`. Untested on a physical device/emulator.
