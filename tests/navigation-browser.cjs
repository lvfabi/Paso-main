const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const path = require('node:path');
const fs = require('node:fs');
const { pathToFileURL } = require('node:url');

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true });
  try {
    const page = await browser.newPage({ viewport: { width: 1600, height: 1000 } });
    const errors = []; page.on('pageerror', error => errors.push(error.message));
    await page.addInitScript(() => {
      window.SpeechSynthesisUtterance = function(text) { this.text = text; };
      Object.defineProperty(window, 'speechSynthesis', { value: { getVoices: () => [{lang:'es-CL'}], cancel() {}, resume() {},
        speak(speech) { speech.onstart?.(); setTimeout(() => speech.onend?.(), 40); } } });
    });
    const fit = async () => assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'Sin desplazamiento horizontal');
    const click = name => page.getByRole('button', { name, exact: true }).click();
    const shot = async name => {
      if (!process.env.PASO_SCREENSHOTS) return;
      fs.mkdirSync(process.env.PASO_SCREENSHOTS, {recursive:true});
      await page.screenshot({path:path.join(process.env.PASO_SCREENSHOTS, name+'.png')});
    };
    await page.goto(pathToFileURL(path.resolve('frontend/index.html')).href);
    assert.equal(await page.locator('.header #sidebar-toggle').count(), 0);
    assert.equal(await page.locator('.sidebar-shell').evaluate(n => getComputedStyle(n).backgroundColor), 'rgb(15, 92, 85)');
    assert.equal(await page.locator('.side-menu [data-nav]').count(), 4);
    await shot('navigation-desktop');
    await click('Practicar certificados'); await click('Iniciar solicitud');
    assert.ok(await page.locator('.side-menu').isVisible(), 'La barra no desaparece al practicar');
    await page.locator('[name=codigo]').fill('42');
    const expanded = await page.locator('main').boundingBox();
    await click('Guardar barra lateral');
    const collapsed = await page.locator('main').boundingBox();
    assert.ok(collapsed.width > expanded.width + 170);
    assert.equal(await page.locator('.side-menu').isVisible(), false);
    assert.ok(await page.locator('#sidebar-toggle').evaluate(n => n === document.activeElement));
    assert.equal(await page.locator('[name=codigo]').inputValue(), '42');
    await shot('navigation-collapsed');
    await page.reload();
    assert.equal(await page.locator('#sidebar-toggle').getAttribute('aria-expanded'), 'false');
    await click('Mostrar barra lateral');
    for (const width of [1001, 1280, 1600]) {
      await page.setViewportSize({width, height:900}); await fit();
    }
    await page.setViewportSize({width:390,height:844});
    assert.equal(await page.locator('.sidebar-shell').isVisible(), false);
    assert.equal(await page.locator('.bottom-menu [data-nav]').count(), 4);
    for (const button of await page.locator('.bottom-menu button').all()) assert.ok((await button.boundingBox()).height >= 60);
    await page.locator('.bottom-menu [data-nav=practice]').click();
    assert.ok(await page.locator('#catalogo').evaluate(n => n === document.activeElement));
    await click('Practicar certificados'); await click('Iniciar solicitud');
    await page.locator('[name=codigo]').fill('42');
    await page.locator('.bottom-menu [data-nav=documents]').click();
    assert.equal(await page.locator('h1').textContent(), 'Mis documentos');
    await click('Retomar mi práctica');
    assert.equal(await page.locator('[name=codigo]').inputValue(), '42');
    await page.locator('.bottom-menu [data-nav=help]').click();
    assert.equal(await page.locator('.clara-bubble').evaluate(n => n.hidden), false);
    await page.locator('.clara-circle').click();
    await page.locator('.bottom-menu [data-nav=home]').click();
    await shot('navigation-mobile');
    for (const width of [320,390,768]) {
      await page.setViewportSize({width,height:844}); await fit();
      assert.ok(await page.locator('.bottom-menu').isVisible());
    }
    await page.setViewportSize({width:320,height:844});
    await page.locator('#office-menu > summary').click();
    await page.getByRole('button', {name:'Muy grande',exact:true}).last().click();
    await fit();
    await page.locator('#office-menu > summary').click();
    await shot('navigation-mobile-large');
    assert.deepEqual(errors, []);
    console.log('PASS: navegación verde integrada, persistencia, ancho, borrador, cuatro opciones móviles, ayuda, 320–1600px y texto ampliado.');
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode=1; });
