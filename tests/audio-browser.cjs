const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true });
  try {
    for (const emptyVoices of [false, true]) {
      const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
      await page.addInitScript(empty => {
        window.spoken = []; window.endedAt = 0;
        window.SpeechSynthesisUtterance = function(text) { this.text = text; };
        Object.defineProperty(window, 'speechSynthesis', { value: {
          getVoices: () => empty ? [] : [{ lang: 'es-CL', localService: false }], cancel() {}, resume() {},
          speak(speech) { window.spoken.push(speech.text); speech.onstart?.(); setTimeout(() => { window.endedAt = Date.now(); speech.onend?.(); }, 40); }
        } });
        HTMLMediaElement.prototype.play = function() { return Promise.reject(new Error('Force prerecorded audio fallback')); };
      }, emptyVoices);
      await page.goto(pathToFileURL(path.resolve('frontend/index.html')).href);
      assert.equal(await page.getByRole('button', { name: 'Elegir una práctica', exact: true }).count(), 0);
      await page.locator('.home-guide .listen').click();
      await page.waitForFunction(() => window.spoken.length > 0);
      assert.match((await page.evaluate(() => window.spoken)).at(-1), /trámite/);
      await page.getByRole('button', { name: 'Ver ficha de certificados', exact: true }).click();
      await page.getByRole('button', { name: 'Iniciar solicitud', exact: true }).click();
      await page.locator('[name=codigo]').fill('4234');
      await page.getByRole('button', { name: 'Verificar código', exact: true }).click();
      await page.waitForFunction(() => window.spoken.at(-1)?.includes('posición 3'));
      assert.match(await page.locator('.clara-bubble').textContent(), /posición 3.*6/);
      await page.waitForFunction(() => document.querySelector('.clara-bubble').hidden);
      const elapsed = await page.evaluate(() => Date.now() - window.endedAt);
      assert.ok(elapsed >= 950 && elapsed < 1800, `Close one second after speech, observed ${elapsed}ms`);
      assert.equal(await page.locator('[name=codigo]').inputValue(), '4234');
      const circle = await page.locator('.clara-circle').boundingBox();
      const nav = await page.locator('.bottom-menu').boundingBox();
      assert.ok(circle.y + circle.height <= nav.y - 8, 'Clara must sit above navigation');
      await page.locator('.clara-circle').click();
      await page.getByRole('button', { name: 'Escuchar otra vez', exact: true }).click();
      await page.waitForFunction(() => document.querySelector('.clara-bubble').hidden);
      await page.locator('.bottom-menu [data-nav=help]').click();
      await page.getByRole('button', { name: 'Ver más ayuda', exact: true }).click();
      await page.locator('.practice-guide .listen').click();
      await page.waitForFunction(() => window.spoken.at(-1)?.includes('código'));
      const previous = await page.evaluate(() => window.spoken.length);
      await page.locator('.practice-guide .request-hint').click();
      await page.waitForFunction(count => window.spoken.length > count, previous);
      await page.close();
    }
    console.log('PASS: home voice, default/remote Spanish voices, delayed voice list, exact automatic correction, 1-second dismissal, replay and help controls, prerecorded fallback, circle clearance.');
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
