const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const path = require('node:path');
const fs = require('node:fs');
const { pathToFileURL } = require('node:url');
(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true });
  try {
    for (const touch of [false, true]) {
      const context = await browser.newContext({viewport:{width:touch?390:1600,height:900},hasTouch:touch,isMobile:touch});
      const page = await context.newPage();
      const errors=[]; page.on('pageerror', e=>errors.push(e.message));
      const click = name=>page.getByRole('button',{name,exact:true}).click();
      await page.goto(pathToFileURL(path.resolve('frontend/index.html')).href);
      await click('Practicar certificados'); await click('Iniciar solicitud');
      assert.equal(await page.locator('.task-form input').getAttribute('name'),'codigo');
      assert.match(await page.locator('.sms-context').textContent(),/teléfono/);
      await page.locator('[name=codigo]').fill('42');
      const help = page.locator('.field-label-row .field-info');
      if(touch) await help.tap(); else await help.hover();
      assert.equal(await page.getByRole('tooltip').count(),1);
      assert.match(await page.getByRole('tooltip').textContent(),/SMS.*teléfono/);
      assert.match(await page.getByRole('tooltip').textContent(),/4261/);
      const tip=await page.getByRole('tooltip').boundingBox();
      assert.ok(tip.x>=0 && tip.x+tip.width<=(touch?390:1600));
      if(process.env.PASO_SCREENSHOTS){fs.mkdirSync(process.env.PASO_SCREENSHOTS,{recursive:true});await page.screenshot({path:path.join(process.env.PASO_SCREENSHOTS,touch?'help-touch.png':'help-mouse.png')});}
      if(touch) await page.locator('h1').tap(); else await page.mouse.move(800,120);
      assert.equal(await page.getByRole('tooltip').count(),0);
      assert.equal(await page.locator('[name=codigo]').inputValue(),'42');
      if(touch) await help.tap(); else await help.hover();
      await page.keyboard.press('Escape');
      assert.equal(await page.getByRole('tooltip').count(),0);
      await page.locator('[name=codigo]').fill('4261'); await click('Verificar código');
      await click('Certificado de participación');
      const nameHelp=page.locator('.field-label-row .field-info');
      if(touch) await nameHelp.tap(); else await nameHelp.hover();
      assert.match(await page.getByRole('tooltip').textContent(),/Rosa González Soto/);
      await page.keyboard.press('Escape');
      await page.locator('[name=nombre]').fill('Rosa González Soto'); await click('Siguiente dato');
      if(touch) await page.locator('.field-label-row .field-info').tap(); else await page.locator('.field-label-row .field-info').hover();
      assert.match(await page.getByRole('tooltip').textContent(),/inscripción.*TALLER-2401/);
      await click('← Volver al inicio');
      assert.equal(await page.getByRole('tooltip').count(),0,'No queda una ayuda flotando tras navegar');
      await click('Practicar pago de luz'); await click('Pago en línea');
      const client=page.locator('.field-label-row [data-help-field=cliente]');
      if(touch) await client.tap(); else await client.hover();
      assert.match(await page.getByRole('tooltip').textContent(),/No es el número de medidor/);
      await page.keyboard.press('Escape');
      const meter=page.locator(touch?'.bill-reference [data-help-field=medidor]':'.practice-sheet [data-help-field=medidor]');
      if(touch) await meter.tap(); else await meter.hover();
      assert.match(await page.getByRole('tooltip').textContent(),/aparato.*consumo/);
      assert.equal(await page.getByRole('tooltip').count(),1);
      await page.keyboard.press('Escape');
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
      assert.deepEqual(errors,[]);
      await context.close();
    }
    console.log('PASS: SMS simulado y nombres ficticios, ayudas de cada campo y boleta, hover/salida, tap/fuera, Escape, una ayuda a la vez y borrador intacto.');
  } finally { await browser.close(); }
})().catch(e=>{console.error(e);process.exitCode=1;});
