// Renders public/icon.svg into Android launcher icons (original neutral artwork).
import { chromium } from 'playwright-core';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const res = path.join(root, 'android/app/src/main/res');
const svg = fs.readFileSync(path.join(root, 'public/icon.svg'), 'utf8');
const BG = '#0b0f14';
const mark = svg.match(/<g fill[\s\S]*<\/g>/)[0];
const full = (round) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><rect width="512" height="512" rx="${round ? 256 : 96}" fill="${BG}"/>${mark}</svg>`;
// adaptive foreground: 108dp canvas, content inside the central 66dp safe zone
const fg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><g transform="translate(256 256) scale(0.62) translate(-256 -256)">${mark}</g></svg>`;
const sizes = { mdpi: 1, hdpi: 1.5, xhdpi: 2, xxhdpi: 3, xxxhdpi: 4 };

const browser = await chromium.launch({ executablePath: process.env.CHROME ?? '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const page = await browser.newPage();
async function render(markup, px, file) {
  await page.setViewportSize({ width: px, height: px });
  await page.setContent(`<style>html,body{margin:0;background:transparent}svg{width:${px}px;height:${px}px;display:block}</style>${markup}`);
  await page.screenshot({ path: file, omitBackground: true });
}
for (const [d, m] of Object.entries(sizes)) {
  const dir = path.join(res, `mipmap-${d}`);
  await render(full(false), Math.round(48 * m), path.join(dir, 'ic_launcher.png'));
  await render(full(true), Math.round(48 * m), path.join(dir, 'ic_launcher_round.png'));
  await render(fg, Math.round(108 * m), path.join(dir, 'ic_launcher_foreground.png'));
}
await browser.close();
const bgxml = path.join(res, 'values/ic_launcher_background.xml');
if (fs.existsSync(bgxml)) fs.writeFileSync(bgxml, `<?xml version="1.0" encoding="utf-8"?>\n<resources>\n    <color name="ic_launcher_background">${BG}</color>\n</resources>\n`);
console.log('icons written');
