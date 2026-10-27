#!/usr/bin/env node
// Copies the real workouts from the content directory into src/data/.
// Usage: npm run sync-content [-- /path/to/content-dir]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const srcDir = path.resolve(process.argv[2] ?? '/workspace/warrior-fitness-content');
const dstDir = path.join(root, 'src', 'data');

const workoutsSrc = path.join(srcDir, 'workouts.json');
if (!fs.existsSync(workoutsSrc)) {
  console.error(`ERROR: ${workoutsSrc} not found. Nothing copied; src/data is unchanged.`);
  process.exit(1);
}

let workouts;
try {
  workouts = JSON.parse(fs.readFileSync(workoutsSrc, 'utf8'));
} catch (e) {
  console.error(`ERROR: workouts.json is not valid JSON: ${e.message}`);
  process.exit(1);
}
if (!Array.isArray(workouts) || workouts.length === 0) {
  console.error('ERROR: workouts.json must be a non-empty array.');
  process.exit(1);
}

const problems = [];
const ids = new Set();
workouts.forEach((w, i) => {
  const at = `entry ${i} (${w?.id ?? '?'})`;
  if (!w.id || !w.title) problems.push(`${at}: missing id/title`);
  if (ids.has(w.id)) problems.push(`${at}: duplicate id`);
  ids.add(w.id);
  if (!w.category) problems.push(`${at}: missing category`);
  if (!Array.isArray(w.steps) || w.steps.length === 0) problems.push(`${at}: no steps`);
  if (!w.sourceId) problems.push(`${at}: missing sourceId`);
  if (/dev[- ]placeholder/i.test(w.title ?? '')) problems.push(`${at}: still a DEV PLACEHOLDER`);
});
if (problems.length) {
  console.error('ERROR: content validation failed:\n  ' + problems.join('\n  '));
  process.exit(1);
}

fs.copyFileSync(workoutsSrc, path.join(dstDir, 'workouts.json'));
console.log(`Copied ${workouts.length} workouts.`);

// Bundled source list used by the About screen: [{id,title,publisher?,url?,retrieved?,notes?}]
// Priority: content-dir sources.json > existing src/data/sources.json (if it covers every
// sourceId in use) > generated stub.
const sourcesJsonSrc = path.join(srcDir, 'sources.json');
const sourcesJsonDst = path.join(dstDir, 'sources.json');
const used = [...new Set(workouts.map((w) => w.sourceId))];
const coverage = (file) => {
  try {
    const ids = new Set(JSON.parse(fs.readFileSync(file, 'utf8')).map((s) => s.id));
    return used.filter((id) => !ids.has(id));
  } catch {
    return used;
  }
};
if (fs.existsSync(sourcesJsonSrc)) {
  fs.copyFileSync(sourcesJsonSrc, sourcesJsonDst);
  console.log('Copied sources.json from content dir.');
} else if (fs.existsSync(sourcesJsonDst) && coverage(sourcesJsonDst).length === 0) {
  console.log('Kept existing src/data/sources.json (covers all sourceIds in use).');
} else {
  const stub = used.map((id) => ({ id, title: id, notes: 'TODO: add title/url' }));
  fs.writeFileSync(sourcesJsonDst, JSON.stringify(stub, null, 2) + '\n');
  console.warn('WARNING: no usable sources.json; wrote a stub from the sourceIds in use. Edit src/data/sources.json.');
}
const missing = coverage(sourcesJsonDst);
if (missing.length) console.warn(`WARNING: sourceIds with no entry in sources.json: ${missing.join(', ')}`);

for (const f of ['SOURCES.md', 'LICENSE-NOTES.md']) {
  const p = [path.join(srcDir, f), path.join(srcDir, 'sources', f)].find((x) => fs.existsSync(x)) ?? '';
  if (p) {
    fs.copyFileSync(p, path.join(dstDir, f));
    console.log(`Copied ${f} (reference only, not shown in app).`);
  } else console.warn(`WARNING: ${f} not found in ${srcDir}.`);
}
fs.rmSync(path.join(dstDir, 'DEV-FIXTURE.md'), { force: true });
console.log('Done. Run `npm run build` (and `npm run apk`) to rebuild.');
