const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true });
  try {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
    const errors = [], network = [];
    page.on('pageerror', error => errors.push(error.message));
    page.on('request', request => { if (/^https?:/.test(request.url())) network.push(request.url()); });
    await page.addInitScript(() => {
      window.spoken = [];
      window.SpeechSynthesisUtterance = function(text) { this.text = text; };
      Object.defineProperty(window, 'speechSynthesis', { value: {
        getVoices: () => [{ lang: 'es-CL', localService: true }], cancel() {}, resume() {},
        speak(speech) { window.spoken.push(speech.text); speech.onstart?.(); setTimeout(() => speech.onend?.(), 30); }
      } });
    });
    const click = name => page.getByRole('button', { name, exact: true }).click();
    const fit = async () => assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'Sin desborde horizontal');
    const screenshot = async name => {
      if (!process.env.PASO_SCREENSHOTS) return;
      fs.mkdirSync(process.env.PASO_SCREENSHOTS, { recursive: true });
      await page.screenshot({ path: path.join(process.env.PASO_SCREENSHOTS, name + '.png'), fullPage: true });
    };
    await page.goto(pathToFileURL(path.resolve('frontend/index.html')).href);
    await click('Practicar pago de luz');
    await click('Pago en línea');
    assert.equal(await page.locator('[name=codigo], [name=correo], [name=titular]').count(), 0);
    assert.ok(await page.locator('.bill-reference').isVisible());
    assert.equal(await page.locator('[name=cliente]').getAttribute('inputmode'), 'numeric');
    await page.locator('.bill-reference .bill-details > summary').click();
    const [billDownload] = await Promise.all([page.waitForEvent('download'), page.locator('.bill-reference .bill-download').click()]);
    await page.locator('.bill-reference .bill-details > summary').click();
    const billHtml = fs.readFileSync(await billDownload.path(), 'utf8');
    for (const text of ['Boleta de luz', 'DEMO-100001', '1234567', '7654321', '$24.500', 'SIN VALIDEZ', 'IVA']) assert.ok(billHtml.includes(text), text);
    assert.equal(billHtml.includes('<button'), false, 'La boleta descargada es un documento independiente');
    if (process.env.PASO_SCREENSHOTS) {
      fs.mkdirSync(process.env.PASO_SCREENSHOTS, { recursive: true });
      fs.writeFileSync(path.join(process.env.PASO_SCREENSHOTS, 'boleta-ficticia-luz.html'), billHtml);
    }
    // El requisito de seguridad conserva el número escrito y Clara lo explica.
    await page.locator('[name=cliente]').fill('1234567');
    await click('Consultar cuenta');
    await page.waitForFunction(() => window.spoken.at(-1)?.includes('validación de seguridad'));
    assert.equal(await page.locator('[name=cliente]').inputValue(), '1234567');
    await page.waitForFunction(() => document.querySelector('.clara-bubble').hidden);
    await page.locator('[name=seguridad]').check();
    await page.locator('[name=cliente]').fill('7654321');
    await click('Consultar cuenta');
    await page.waitForFunction(() => window.spoken.at(-1)?.includes('número de medidor'));
    assert.match(await page.locator('.field .error').textContent(), /1234567/);
    await page.waitForFunction(() => document.querySelector('.clara-bubble').hidden);
    assert.equal(await page.locator('[name=cliente]').inputValue(), '7654321');
    // El borrador conserva número y casilla al pasar por Inicio.
    await page.locator('.bottom-menu [data-nav=home]').click();
    await click('Practicar pago de luz');
    assert.equal(await page.locator('[name=cliente]').inputValue(), '7654321');
    assert.ok(await page.locator('[name=seguridad]').isChecked());
    await page.locator('[name=cliente]').fill('1234567');
    // Revisar todos los anchos en la pantalla de entrada.
    for (const width of [320, 390, 768, 1280, 1600]) {
      await page.setViewportSize({ width, height: 900 }); await fit();
    }
    await page.evaluate(() => scrollTo(0, 0));
    await screenshot('household-entry-desktop');
    await page.setViewportSize({ width: 390, height: 844 });
    await page.locator('[name=cliente]').scrollIntoViewIfNeeded();
    await screenshot('household-entry-mobile');
    await click('Consultar cuenta');
    assert.match(await page.locator('.work-panel').textContent(), /Calle de Práctica 123/);
    assert.match(await page.locator('.work-panel').textContent(), /24\.500/);
    await click('Continuar al pago');
    await click('Revisar pago');
    await page.waitForFunction(() => window.spoken.at(-1)?.includes('Elija un medio de pago'));
    await page.waitForFunction(() => document.querySelector('.clara-bubble').hidden);
    await page.getByRole('radio', { name: 'Pago desde banco (simulado)', exact: true }).check();
    await click('Revisar pago');
    assert.equal(await page.locator('.receipt').count(), 0, 'No emitir comprobante antes de confirmar');
    // Se puede cambiar de medio y volver a consultar sin perder el número.
    await click('Cambiar medio de pago');
    assert.ok(await page.getByRole('radio', { name: 'Pago desde banco (simulado)', exact: true }).isChecked());
    await page.getByRole('radio', { name: 'Pago con tarjeta (simulado)', exact: true }).check();
    await click('Revisar pago');
    await click('Corregir número de cliente');
    assert.equal(await page.locator('[name=cliente]').inputValue(), '1234567');
    await page.locator('[name=seguridad]').check(); await click('Consultar cuenta');
    await click('Continuar al pago'); await click('Revisar pago');
    await fit(); await screenshot('household-review-mobile');
    await click('Confirmar pago simulado');
    assert.match(await page.locator('.receipt').textContent(), /Pago con tarjeta/);
    const [download] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Descargar documento de práctica' }).click()]);
    const content = fs.readFileSync(await download.path(), 'utf8');
    for (const text of ['SIN VALIDEZ', '1234567', 'Calle de Práctica 123', '$24.500', 'Pago con tarjeta', 'Sin cobro real']) assert.ok(content.includes(text), text);
    assert.equal(await page.getByRole('button', { name: 'Continuar a la pregunta', exact: true }).count(), 0);
    await click('Terminar práctica');
    await click('Continuar al Nivel 2');
    await click('Pago en línea');
    assert.equal(await page.locator('[name=cliente]').inputValue(), '7654321');
    await page.locator('[name=cliente]').fill('1234567'); await page.locator('[name=seguridad]').check(); await click('Consultar cuenta');
    await click('Continuar al pago'); await page.getByRole('radio', { name: 'Pago desde banco (simulado)', exact: true }).check();
    await click('Revisar pago'); await click('Confirmar pago simulado'); await click('Terminar práctica');
    await click('Continuar al Nivel 3'); await click('Pago en línea');
    assert.equal(await page.locator('[name=cliente]').inputValue(), '8765432');
    await page.locator('[name=cliente]').fill('2345678'); await page.locator('[name=seguridad]').check(); await click('Consultar cuenta');
    assert.match(await page.locator('.work-panel').textContent(), /31\.800/);
    await click('Continuar al pago'); await page.getByRole('radio', { name: 'Pago con tarjeta (simulado)', exact: true }).check();
    await click('Revisar pago'); await click('Confirmar pago simulado'); await click('Terminar práctica');
    await page.locator('.bottom-menu [data-nav=documents]').click();
    assert.equal(await page.locator('.receipt').count(), 3);
    assert.deepEqual(network, [], 'La práctica no envía datos fuera del navegador');
    assert.deepEqual(errors, []);
    console.log('PASS: tres niveles, boleta móvil, medidor/cliente, validación y borradores, Clara automática, volver/cambiar medio, comprobante descargado, sin examen ni red.');
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
