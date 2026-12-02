// Optional visual/regression check. Supply Playwright through NODE_PATH.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true });
  try {
    const page = await browser.newPage({ viewport: { width: 1600, height: 1150 } });
    const errors = []; page.on('pageerror', error => errors.push(error.message));
    const dir = process.env.PASO_SCREENSHOTS;
    async function shot(name) { if (dir) { fs.mkdirSync(dir, { recursive: true }); await page.evaluate(() => scrollTo(0, 0)); await page.screenshot({ path: path.join(dir, name + '.png'), fullPage: true }); } }
    async function fit() { assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'No horizontal overflow'); }
    async function auditText() {
      const issues = await page.evaluate(() => {
        const rgb = value => value.match(/[\d.]+/g)?.map(Number);
        const luminance = color => color.slice(0, 3).map(v => v / 255).map(v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4).reduce((s, v, i) => s + v * [.2126, .7152, .0722][i], 0);
        const issues = [];
        for (const node of document.querySelectorAll('body *')) {
          if (!node.checkVisibility() || node.closest('[aria-hidden=true],svg') || ![...node.childNodes].some(n => n.nodeType === 3 && n.textContent.trim())) continue;
          const style = getComputedStyle(node);
          if (style.visibility === 'hidden' || !node.getBoundingClientRect().height) continue;
          const size = parseFloat(style.fontSize);
          let parent = node, background;
          while (parent) { const c = rgb(getComputedStyle(parent).backgroundColor); if (c && (c[3] == null || c[3] === 1)) { background = c; break; } parent = parent.parentElement; }
          const foreground = rgb(style.color);
          const a = luminance(foreground), b = luminance(background || [255, 255, 255]);
          const ratio = (Math.max(a, b) + .05) / (Math.min(a, b) + .05);
          if (size < 16 || ratio < 4.5) issues.push({ text: node.textContent.trim().slice(0, 65), size, ratio: +ratio.toFixed(2), class: node.className });
        }
        return issues;
      });
      assert.deepEqual(issues, [], 'Rendered text must be at least 16px and contrast at least 4.5:1');
    }
    await page.goto(pathToFileURL(path.resolve('frontend/index.html')).href);
    await page.evaluate(() => document.fonts.ready);
    assert.ok(await page.evaluate(() => document.fonts.check('20px Lexend')));
    assert.equal(await page.locator('.service-card').count(), 4);
    assert.ok(await page.locator('.home-widgets .cl-art').isVisible());
    assert.equal(await page.locator('.home-widgets .comfort-widget button[data-font-index]').count(), 3);
    await fit(); await auditText(); await shot('friendly-home-desktop');
    await page.getByRole('button', { name: 'Ver ficha de certificados', exact: true }).click();
    await page.getByRole('button', { name: 'Iniciar solicitud', exact: true }).click();
    await page.locator('[name=codigo]').fill('12');
    await page.getByRole('button', { name: 'Verificar código', exact: true }).click();
    assert.equal(await page.locator('[name=codigo]').inputValue(), '12');
    assert.match(await page.locator('.field .error').textContent(), /Revisemos juntos/);
    await auditText(); await shot('friendly-error-desktop');
    await page.locator('.side-menu [data-nav=home]').click();
    assert.match(await page.locator('.resume-widget').textContent(), /Paso 2 de 6/);
    await page.getByRole('button', { name: 'Continuar', exact: true }).click();
    assert.equal(await page.locator('[name=codigo]').inputValue(), '12');
    await page.locator('[name=codigo]').fill('4261');
    await page.getByRole('button', { name: 'Verificar código', exact: true }).click();
    await page.getByRole('button', { name: 'Certificado de participación', exact: true }).click();
    for (const [key, value] of [['nombre','Persona Demo'],['documento','DEMO-2401'],['correo','practica01@example.com']]) {
      await page.locator(`[name=${key}]`).fill(value);
      await page.getByRole('button', { name: key === 'correo' ? 'Comprobar información' : 'Siguiente dato', exact: true }).click();
    }
    await page.getByRole('button', { name: 'Confirmar y enviar solicitud', exact: true }).click();
    await page.locator('.side-menu [data-nav=documents]').click();
    assert.equal(await page.locator('.receipt').count(), 1);
    await page.locator('.side-menu [data-nav=home]').click();
    assert.match(await page.locator('.documents-widget').textContent(), /Certificado/);
    await page.getByRole('button', { name: 'Practicar pago de luz', exact: true }).click();
    await page.getByRole('button', { name: 'Luz eléctrica', exact: true }).click();
    await page.locator('[name=codigo]').fill('5182');
    await page.getByRole('button', { name: 'Verificar código', exact: true }).click();
    await page.getByRole('button', { name: 'Boleta de noviembre', exact: true }).click();
    await fit(); await shot('friendly-household-desktop');
    await page.setViewportSize({ width: 390, height: 844 });
    await fit(); await shot('friendly-practice-mobile');
    await page.locator('.bottom-menu [data-nav=home]').click();
    await fit(); await auditText(); await shot('friendly-home-mobile');
    await page.locator('.home-widgets [data-font-index="2"]').click();
    await page.locator('.home-widgets .comfort-contrast').click();
    await fit(); await auditText(); await shot('friendly-mobile-contrast');
    assert.equal(await page.locator('html').getAttribute('data-contrast'), 'true');
    assert.ok(await page.locator('.notice').isVisible());
    await page.locator('.bottom-menu [data-nav=help]').click();
    assert.ok(await page.locator('.home-guide .listen').evaluate(node => node === document.activeElement));
    await page.locator('.home-widgets [data-font-index="0"]').click();
    await page.locator('.home-widgets .comfort-contrast').click();
    await page.getByRole('button', { name: 'Continuar', exact: true }).click();
    for (const [key, value] of [['titular','Titular Demo'],['cliente','CLI-8840'],['correo','hogar01@example.com']]) {
      await page.locator(`[name=${key}]`).fill(value);
      await page.getByRole('button', { name: key === 'correo' ? 'Comprobar información' : 'Siguiente dato', exact: true }).click();
    }
    await page.getByRole('button', { name: 'Confirmar pago simulado', exact: true }).click();
    await page.locator('.bottom-menu [data-nav=documents]').click();
    assert.equal(await page.locator('.receipt').count(), 2, 'Both original journeys still issue their documents');
    await page.locator('.bottom-menu [data-nav=home]').click();
    for (const width of [320, 768, 1024, 1280, 1600]) {
      await page.setViewportSize({ width, height: 900 }); await fit();
    }
    assert.deepEqual(errors, []);
    console.log('PASS: Lexend, 4 services, Clara, resume with draft intact, certificates and household entry, document widget, mobile, text sizes, contrast, no browser errors.');
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
