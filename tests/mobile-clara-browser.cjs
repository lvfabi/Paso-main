const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
const fs = require('node:fs');
(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true });
  try {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
    const errors = []; page.on('pageerror', error => errors.push(error.message));
    await page.addInitScript(() => {
      window.spoken = [];
      window.SpeechSynthesisUtterance = function(text) { this.text = text; };
      Object.defineProperty(window, 'speechSynthesis', { value: {
        getVoices: () => [{ localService: true, lang: 'es-CL' }], cancel() {},
        speak(speech) { window.spoken.push(speech.text); speech.onstart?.(); setTimeout(() => speech.onend?.(), 30); }
      } });
    });
    await page.goto(pathToFileURL(path.resolve('frontend/index.html')).href);
    await page.getByRole('button', { name: 'Ver ficha de certificados', exact: true }).click();
    assert.ok(await page.locator('.clara-circle').isVisible());
    const circle = await page.locator('.clara-circle').boundingBox();
    assert.equal(circle.width, circle.height, 'Clara must remain circular');
    assert.ok(!(await page.locator('.practice-guide').isVisible()));
    await page.getByRole('button', { name: 'Iniciar solicitud', exact: true }).click();
    await page.locator('[name=codigo]').fill('12');
    await page.getByRole('button', { name: 'Verificar código', exact: true }).click();
    assert.ok(await page.locator('.clara-bubble').isVisible());
    assert.match(await page.locator('.clara-bubble').textContent(), /Faltan 2 números/);
    assert.match((await page.evaluate(() => window.spoken)).at(-1), /Faltan 2 números/);
    assert.equal(await page.locator('[name=codigo]').inputValue(), '12');
    const dir = process.env.PASO_SCREENSHOTS;
    if (dir) { fs.mkdirSync(dir, { recursive: true }); await page.screenshot({ path: path.join(dir, 'clara-floating-correction.png') }); }
    await page.waitForFunction(() => document.querySelector('.clara-bubble').hidden, { timeout: 6000 });
    assert.ok(await page.locator('.clara-circle').isVisible());
    assert.match(await page.locator('.field .error').textContent(), /Faltan 2 números/);
    await page.locator('.clara-circle').click();
    assert.ok(await page.locator('.clara-bubble').isVisible());
    await page.getByRole('button', { name: 'Seguir corrigiendo', exact: true }).click();
    assert.equal(await page.evaluate(() => document.activeElement.name), 'codigo');
    assert.ok(!(await page.locator('.clara-bubble').isVisible()));
    await page.locator('[name=codigo]').fill('4261');
    await page.getByRole('button', { name: 'Verificar código', exact: true }).click();
    assert.ok(!(await page.locator('.clara-bubble').isVisible()));
    await page.setViewportSize({ width: 1600, height: 1100 });
    assert.ok(await page.locator('.practice-guide').isVisible());
    assert.ok(!(await page.locator('.mobile-clara').isVisible()));
    await page.setViewportSize({ width: 320, height: 740 });
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    assert.deepEqual(errors, []);
    console.log('PASS: circular mobile Clara, automatic exact correction audio, timed dismissal, persistent inline error and draft, replay, focus return, desktop unchanged.');
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
