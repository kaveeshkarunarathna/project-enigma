/**
 * Draws the Google Play feature graphic (1024 × 500) into
 * assets/store/feature-graphic.png, in the storybook night style.
 * Run: node scripts/make-feature-graphic.js (needs Playwright's Chromium).
 */
/* global __dirname */
const path = require('path');
const { chromium } = require('playwright');

const root = path.join(__dirname, '..');
const fs = require('fs');
// Fonts as data URLs: a page set from a string cannot load file:// fonts.
const font = (p) =>
  'data:font/ttf;base64,' + fs.readFileSync(path.join(root, 'node_modules/@expo-google-fonts', p)).toString('base64');

// A fixed pseudo-random star field, so the picture is the same every run.
let seed = 7;
const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const stars = Array.from({ length: 90 }, () => {
  const r = rand() * 1.4 + 0.4;
  return `<circle cx="${(rand() * 1024).toFixed(1)}" cy="${(rand() * 380).toFixed(1)}" r="${r.toFixed(2)}" fill="#F3E9D2" opacity="${(0.35 + rand() * 0.5).toFixed(2)}"/>`;
}).join('');

const constellation = (pts) =>
  `<polyline points="${pts.map((p) => p.join(',')).join(' ')}" fill="none" stroke="#F3E9D2" stroke-opacity="0.45" stroke-width="1.4"/>` +
  pts
    .map(
      ([x, y]) =>
        `<circle cx="${x}" cy="${y}" r="14" fill="url(#glow)"/><circle cx="${x}" cy="${y}" r="3.2" fill="#FFF8E7"/>`,
    )
    .join('');

const html = `<!doctype html><html><head><style>
@font-face { font-family: Lato; font-weight: 300; src: url(${font('lato/300Light/Lato_300Light.ttf')}); }
@font-face { font-family: Literata; font-style: italic; src: url(${font('literata/400Regular_Italic/Literata_400Regular_Italic.ttf')}); }
html, body { margin: 0; width: 1024px; height: 500px; overflow: hidden; }
.word { position: absolute; left: 0; right: 0; top: 178px; text-align: center; font: 300 82px Lato; letter-spacing: 0.3em; padding-left: 0.3em; color: #F3E9D2; }
.tag { position: absolute; left: 0; right: 0; top: 292px; text-align: center; font: italic 34px Literata; color: #E9DCC0; }
</style></head><body>
<svg width="1024" height="500" viewBox="0 0 1024 500" style="position:absolute;inset:0">
  <defs>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#1B1B4B"/><stop offset="1" stop-color="#2A2358"/>
    </linearGradient>
    <radialGradient id="glow"><stop offset="0" stop-color="#FFF8E7" stop-opacity="0.55"/><stop offset="1" stop-color="#FFF8E7" stop-opacity="0"/></radialGradient>
    <radialGradient id="moonGlow"><stop offset="0" stop-color="#E8C98E" stop-opacity="0.25"/><stop offset="1" stop-color="#E8C98E" stop-opacity="0"/></radialGradient>
  </defs>
  <rect width="1024" height="500" fill="url(#sky)"/>
  ${stars}
  <circle cx="512" cy="96" r="90" fill="url(#moonGlow)"/>
  <path d="M533 56 a46 46 0 1 0 22 78 a38 38 0 1 1 -22 -78z" fill="#E3C48A"/>
  ${constellation([[90, 120], [170, 84], [236, 132], [300, 70]])}
  ${constellation([[760, 92], [838, 58], [902, 112], [950, 176]])}
  <path d="M0 430 C 120 380, 220 420, 330 400 S 560 360, 680 405 S 900 370, 1024 410 L1024 500 L0 500Z" fill="#3B2E5E" opacity="0.9"/>
  <path d="M0 465 C 150 430, 300 470, 450 450 S 760 430, 1024 460 L1024 500 L0 500Z" fill="#4A3B6E"/>
</svg>
<div class="word">STELLIBRIA</div>
<div class="tag">Read a page. Light a star.</div>
</body></html>`;

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1024, height: 500 }, deviceScaleFactor: 1 });
  await page.setContent(html, { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: path.join(root, 'assets/store/feature-graphic.png'), omitBackground: false });
  await browser.close();
  console.log('assets/store/feature-graphic.png');
})();
