// Mobile-viewport screenshots of the main screens against `npm run preview` (port 8790).
import { chromium } from 'playwright-core';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const out = path.join(root, 'screenshots');
fs.mkdirSync(out, { recursive: true });
const BASE = process.env.BASE ?? 'http://127.0.0.1:8790/';

const browser = await chromium.launch({ executablePath: process.env.CHROME ?? '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const ctx = await browser.newContext({
  viewport: { width: 393, height: 786 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true,
  permissions: [], serviceWorkers: 'block',
});
const page = await ctx.newPage();
const external = [];
page.on('request', (r) => { if (!r.url().startsWith(BASE) && !r.url().startsWith('data:')) external.push(r.url()); });
const shot = (name) => page.screenshot({ path: path.join(out, `${name}.png`) });

await page.goto(BASE);
await page.waitForSelector('.wcard');
await shot('01-home');

// favorite the first card and filter chips
await page.locator('.fav').first().click();
await page.getByRole('button', { name: '★ Favorites' }).click();
await shot('02-home-favorites');
await page.getByRole('button', { name: '★ Favorites' }).click();

// pick a workout that has timers and reps if possible
await page.getByRole('searchbox').fill('couch');
await page.waitForTimeout(200);
await shot('03-home-search');
await page.getByRole('searchbox').fill('');
await page.goto(BASE + '#/workout/A10-workout4');
await page.waitForSelector('.steps');
await shot('04-detail');
await page.screenshot({ path: path.join(out, '04b-detail-full.png'), fullPage: true });

await page.getByRole('button', { name: /Start/ }).click();
await page.waitForSelector('.run');
await shot('05-run-reps-step');
// Same prompt the hardware back button opens (X button used here).
await page.getByRole('button', { name: /exit|close|✕|×/i }).first().click();
await shot('05b-run-exit-confirm');
await page.getByRole('button', { name: /keep going/i }).click();
await page.getByRole('button', { name: /Next/ }).click();
await page.waitForSelector('.clock');
await page.waitForTimeout(1300);
await shot('06-run-timer');
await page.getByRole('button', { name: /Pause/ }).click();
await shot('07-run-paused');
// finish
while (await page.getByRole('button', { name: /Next/ }).count()) await page.getByRole('button', { name: /Next/ }).click();
await page.getByRole('button', { name: /Finish/ }).click();
await page.waitForSelector('textarea');
await page.fill('textarea', 'Felt strong. Legs tired.');
await shot('08-complete');
await page.getByRole('button', { name: 'Mark complete' }).click();
await page.waitForSelector('text=Saved to your history');
await page.getByRole('link', { name: 'View history' }).click();
await page.waitForSelector('.hcard');
await shot('09-history');
await page.getByRole('link', { name: /About/ }).click();
await page.waitForSelector('.source');
await page.screenshot({ path: path.join(out, '10-about.png'), fullPage: true });

console.log('external requests:', external.length ? external : 'none');
await browser.close();
