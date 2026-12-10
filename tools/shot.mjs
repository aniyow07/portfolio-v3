// Takes screenshots of the running dev server for visual checks.
// Usage: node tools/shot.mjs <out-dir> '<json list of shots>'
// Each shot: { name, width?, height?, url?, wait?, js? }  (js runs in the page before the capture)
import { chromium } from 'playwright-core';
import path from 'node:path';

const [outDir, shotsJson] = process.argv.slice(2);
const shots = JSON.parse(shotsJson);
const browser = await chromium.launch({
  channel: 'msedge',
  args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--enable-webgl'],
});
const pages = new Map();
for (const shot of shots) {
  const width = shot.width ?? 1440;
  const height = shot.height ?? 900;
  const key = `${width}x${height}:${shot.url ?? '/'}:${shot.fresh ? shot.name : ''}`;
  let page = pages.get(key);
  if (!page) {
    const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: shot.scale ?? 1 });
    page = await context.newPage();
    page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') console.log(`[${m.type()}]`, m.text().slice(0, 300)); });
    page.on('pageerror', (e) => console.log('[pageerror]', String(e).slice(0, 400)));
    await page.goto(`http://localhost:4330${shot.url ?? '/'}`, { waitUntil: 'load' });
    await page.waitForFunction(() => document.documentElement.classList.contains('space-ready') || document.documentElement.classList.contains('no-space'), null, { timeout: 30000 }).catch(() => console.log('space not ready'));
    await page.waitForTimeout(1500);
    pages.set(key, page);
  }
  if (shot.js) {
    const result = await page.evaluate(shot.js).catch((e) => `JS ERROR: ${e.message}`);
    if (result !== undefined) console.log(`${shot.name}:`, typeof result === 'string' ? result : JSON.stringify(result));
  }
  await page.waitForTimeout(shot.wait ?? 700);
  if (!shot.noShot) await page.screenshot({ path: path.join(outDir, `${shot.name}.png`) });
}
await browser.close();
