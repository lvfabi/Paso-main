// Optional browser check; provide Playwright through NODE_PATH.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const fs = require('node:fs');
(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true });
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 1100 } });
    const errors = []; page.on('pageerror', error => errors.push(error.message));
    await page.goto(pathToFileURL(path.resolve('frontend/index.html')).href);
    assert.equal(await page.locator('.journey-area').count(), 4);
    assert.equal(await page.locator('.journey-area:disabled').count(), 3);
    assert.equal(await page.locator('.journey-option').count(), 0);
    assert.equal(await page.getByRole('button', { name: 'Ver ficha de certificados', exact: true }).count(), 0);
    assert.equal(await page.locator('#portal-folder').isVisible(), false);
    const dir = process.env.PASO_SCREENSHOTS;
    if (dir) { fs.mkdirSync(dir, { recursive: true }); await page.screenshot({ path: path.join(dir, 'dashboard-desktop.png'), fullPage: true }); }
    await page.locator('.area-salud').click();
    assert.equal(await page.locator('.health-task').count(), 4);
    assert.match(await page.locator('h1').textContent(), /ingresar/);
    assert.match(await page.locator('.health-access').textContent(), /ClaveÚnica/);
    assert.equal(await page.locator('input').count(), 0, 'No invented authentication fields before reference captures');
    assert.equal(await page.locator('.journey-option').count(), 0, 'No questionnaire');
    assert.match(await page.locator('[role=status]').textContent(), /preparación|Preparación/);
    if (dir) await page.screenshot({ path: path.join(dir, 'health-proposal.png'), fullPage: true });
    await page.getByRole('button', { name: '← Volver a las cuatro áreas', exact: true }).click();
    await page.setViewportSize({ width: 390, height: 844 });
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    await page.getByRole('button', { name: 'Aumentar tamaño del texto' }).click();
    await page.getByRole('button', { name: 'Contraste', exact: true }).click();
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    if (dir) await page.screenshot({ path: path.join(dir, 'dashboard-mobile.png'), fullPage: true });
    assert.deepEqual(errors, []);
    console.log('PASS: 4 areas, only Health enabled, 4 proposed tasks, certificates paused, no quiz or invented fields, mobile and contrast, no browser errors.');
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
