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
    assert.match(await page.locator('h1').textContent(), /Mi Fonasa/);
    assert.match(await page.locator('.health-access').textContent(), /ClaveÚnica/);
    assert.equal(await page.locator('input').count(), 0, 'No invented authentication fields before reference captures');
    assert.equal(await page.locator('.journey-option').count(), 0, 'No questionnaire');
    assert.match(await page.locator('[role=status]').textContent(), /preparación|Preparación/);
    if (dir) await page.screenshot({ path: path.join(dir, 'health-proposal.png'), fullPage: true });
    await page.getByRole('button', { name: 'Practicar consulta de tramo' }).click();
    await page.getByRole('button', { name: 'Ir a Mi Fonasa' }).press('Enter');
    assert.match(await page.locator('h1').textContent(), /Ingreso a Mi Fonasa/);
    assert.equal(await page.locator('input').count(), 0);
    await page.getByRole('button', { name: 'Continuar con ClaveÚnica de práctica' }).press('Enter');
    await page.getByRole('button', { name: 'Mis bonos', exact: true }).press('Enter');
    assert.match(await page.locator('.health-practice [role=status]').textContent(), /Mi información de afiliación/);
    await page.getByRole('button', { name: 'Cerrar ayuda' }).click();
    await page.getByRole('button', { name: 'Mi información de afiliación' }).press('Enter');
    assert.match(await page.locator('h1').textContent(), /Mi información de afiliación/);
    assert.deepEqual(await page.locator('.health-practice-card dd').allTextContents(), ['Rosa', 'B']);
    await page.getByRole('button', { name: 'Repetir la práctica' }).click();
    assert.match(await page.locator('h1').textContent(), /Servicios en línea/);
    await page.getByRole('button', { name: '← Volver a Salud', exact: true }).click();
    await page.getByRole('button', { name: '← Volver a las cuatro áreas', exact: true }).click();
    await page.setViewportSize({ width: 390, height: 844 });
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    await page.getByRole('button', { name: 'Aumentar tamaño del texto' }).click();
    await page.getByRole('button', { name: 'Contraste', exact: true }).click();
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    if (dir) await page.screenshot({ path: path.join(dir, 'dashboard-mobile.png'), fullPage: true });
    assert.deepEqual(errors, []);
    console.log('PASS: 4 areas, only Health enabled, 4 health cards, tramo practice including corrections and restart, mobile and contrast, no browser errors.');
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
