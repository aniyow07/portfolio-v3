// Checks play mode with real clicks and key presses against the dev server.
import { chromium } from 'playwright-core';
const browser = await chromium.launch({ channel: 'msedge', args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
page.on('console', (m) => { if (m.type() === 'error') console.log('[error]', m.text().slice(0, 300)); });
page.on('pageerror', (e) => console.log('[pageerror]', String(e).slice(0, 300)));
await page.goto('http://localhost:4330/portfolio-v3/', { waitUntil: 'load' });
await page.waitForFunction(() => document.documentElement.classList.contains('space-ready'), null, { timeout: 30000 });
await page.waitForTimeout(1000);
await page.click('[data-play]');
console.log('playing class:', await page.evaluate(() => document.body.classList.contains('playing')));
const speed = () => page.evaluate(() => document.querySelector('[data-speed]').textContent);
for (const key of ['w', 'W', 'ArrowUp', 'a']) {
  await page.keyboard.down(key);
  await page.waitForTimeout(1200);
  console.log(`after holding ${key}: speed`, await speed(), 'distance', await page.evaluate(() => document.querySelector('[data-hud="distance"]').textContent));
  await page.keyboard.up(key);
}
await browser.close();
