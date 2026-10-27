// Single place for naming. Android appId/appName are read from here by
// capacitor.config.ts, so renaming = edit this file, then `npx cap sync android`.
// NOTE: if you change appId after the android/ project exists, also update
// `namespace`/`applicationId` in android/app/build.gradle and the Java package folder
// (or delete android/ and re-run `npx cap add android`).
export const APP_NAME = 'Warrior Fitness';
export const APP_ID = 'com.carlcorvin.warriorfitness';
export const APP_VERSION = '2.0.0';
