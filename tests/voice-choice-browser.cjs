const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
(async () => {
  const browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
  try {
    const page=await browser.newPage({viewport:{width:390,height:844}});
    const errors=[]; page.on('pageerror',e=>errors.push(e.message));
    await page.addInitScript(()=>{
      if (!localStorage.getItem('voice-test-initialized')) {
        localStorage.setItem('paso.clara.voice','male'); localStorage.setItem('voice-test-initialized','yes');
      }
      window.spoken=[]; window.cancellations=0;
      window.SpeechSynthesisUtterance=function(text){this.text=text;};
      const voices=[
        {voiceURI:'male',name:'Microsoft Lorenzo Online (Natural)',lang:'es-CL',localService:false},
        {voiceURI:'basic',name:'Microsoft Sabina',lang:'es-MX',localService:true},
        {voiceURI:'female',name:'Microsoft Catalina Online (Natural)',lang:'es-CL',localService:false},
        {voiceURI:'mexico',name:'Microsoft Dalia Online (Natural)',lang:'es-MX',localService:false}
      ];
      Object.defineProperty(window,'speechSynthesis',{value:{getVoices:()=>voices, resume(){}, cancel(){window.cancellations++;},
        speak(speech){window.spoken.push({text:speech.text,voice:speech.voice.voiceURI,rate:speech.rate,pitch:speech.pitch});speech.onstart?.();}
      }});
    });
    await page.goto(pathToFileURL(path.resolve('frontend/index.html')).href);
    await page.locator('.home-guide .listen').click();
    assert.equal(await page.evaluate(()=>window.spoken.at(-1).voice),'female','Migra una voz masculina guardada a una femenina natural');
    assert.equal(await page.evaluate(()=>window.spoken.at(-1).pitch),1,'No simula una voz femenina subiendo el tono');
    await page.locator('#office-menu > summary').click();
    await page.locator('#clara-voice').selectOption('mexico');
    await page.getByRole('button',{name:'Escuchar una muestra',exact:true}).click();
    assert.equal(await page.evaluate(()=>window.spoken.at(-1).voice),'mexico');
    const before=await page.evaluate(()=>window.spoken.length);
    await page.getByRole('button',{name:'Detener muestra',exact:true}).click();
    assert.equal(await page.evaluate(()=>window.spoken.length),before,'Detener no vuelve a hablar');
    assert.ok(await page.evaluate(()=>window.cancellations>0));
    await page.reload();
    await page.locator('.home-guide .listen').click();
    assert.equal(await page.evaluate(()=>window.spoken.at(-1).voice),'mexico','Recuerda la elección manual');
    await page.locator('#office-menu > summary').click();
    await page.locator('#clara-voice').selectOption('');
    await page.getByRole('button',{name:'Escuchar una muestra',exact:true}).click();
    assert.equal(await page.evaluate(()=>window.spoken.at(-1).voice),'female');
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    assert.deepEqual(errors,[]);
    console.log('PASS: voz femenina natural por delante de masculina guardada y básica, elección persistente, muestra/detener, tono normal y celular.');
  } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
