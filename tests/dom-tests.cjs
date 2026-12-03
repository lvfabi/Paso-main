const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { JSDOM } = require("jsdom");

const frontend = path.join(__dirname, "../frontend");
function setup() {
  const dom = new JSDOM(fs.readFileSync(path.join(frontend, "index.html"), "utf8"), {
    url: "file:///paso/index.html", runScripts: "outside-only"
  });
  const { window } = dom;
  window.confirm = () => true;
  window.HTMLMediaElement.prototype.play = () => Promise.resolve();
  window.HTMLMediaElement.prototype.pause = () => {};
  window.fetch = () => { throw new Error("El modo local no debe llamar a fetch"); };
  window.document.querySelectorAll("script[src]").forEach(script => {
    window.eval(fs.readFileSync(path.join(frontend, script.getAttribute("src")), "utf8"));
  });
  const click = label => {
    const controls = [...window.document.querySelectorAll("button")];
    const control = controls.find(button => (button.getAttribute("aria-label") ?? button.textContent) === label)
      ?? controls.find(button => button.textContent === label);
    assert.ok(control, label);
    control.focus();
    control.click();
  };
  const fill = (name, value) => { window.document.querySelector(`[name="${name}"]`).value = value; };
  const title = () => window.document.querySelector("h1").textContent;
  return { dom, window, click, fill, title };
}

test("Interfaz local: tres niveles, ayudas, refuerzo, descarga, resumen y reinicio", async () => {
  const { dom, window, click, fill, title } = setup();
  try {
    let download;
    let downloadLabel;
    let requests = 0;
    window.fetch = () => { requests += 1; throw new Error("Solicitud inesperada"); };
    window.URL.createObjectURL = blob => { download = blob; return "blob:test"; };
    window.URL.revokeObjectURL = () => {};
    window.HTMLAnchorElement.prototype.click = function () { downloadLabel = this.download; };
    click("A+");
    click("Ver un ejemplo");
    assert.match(window.document.querySelector("#ejemplo-inicial").textContent, /Muestra de certificado/);
    click("Practicar certificados");
    assert.equal(window.document.activeElement.tagName, "H1");
    for (const level of [1, 2, 3]) {
      if (level > 1) click("Certificados");
      assert.equal(title(), "Certificados de talleres");
      click("Iniciar solicitud");
      fill("codigo", "0000");
      click("Verificar código");
      assert.equal(window.document.activeElement.name, "codigo");
      assert.equal(window.document.activeElement.getAttribute("aria-invalid"), "true");
      fill("codigo", level === 3 ? "7394" : "4261");
      click("Verificar código");
      click(level === 3 ? "Certificado de asistencia" : "Certificado de participación");
      fill("nombre", level === 3 ? "Persona Muestra" : "Persona Demo");
      click("Siguiente dato");
      if (level === 3) {
        assert.equal(window.document.querySelector('[name="documento"]').value, "DEMO2403");
        click("Siguiente dato");
        assert.match(window.document.querySelector('[id="campo-documento-error"]').textContent, /guion/);
      }
      fill("documento", level === 3 ? "DEMO-2403" : "DEMO-2401");
      click("Siguiente dato");
      if (level === 2) {
        assert.equal(window.document.querySelector('[name="correo"]').value, "practica01@examplecom");
        for (let step = 0; step < 3; step++) click(step ? "Otra pista" : "Dame una pista");
        assert.equal(window.document.activeElement.textContent, "Otra pista");
      }
      fill("correo", level === 3 ? "practica03@example.com" : "practica01@example.com");
      click("Comprobar información");
      if (level === 1) {
        click("Corregir información");
        assert.equal(title(), "Datos del solicitante");
        assert.equal(window.document.querySelector('[name="nombre"]').value, "Persona Demo");
        click("Siguiente dato");
        click("Siguiente dato");
        assert.equal(window.document.querySelector('[name="correo"]').value, "practica01@example.com");
        click("Comprobar información");
        assert.equal(title(), "Revisión de la solicitud");
      }
      click("Confirmar y enviar solicitud");
      const bulletin = [...window.document.querySelectorAll("button")].find(node => node.textContent === "Descargar boletín");
      assert.equal(Boolean(bulletin), level === 3);
      if (bulletin) {
        const prior = download;
        click("Descargar boletín");
        assert.equal(prior, download);
        assert.match(window.document.querySelector("#aviso-boletin").textContent, /nombre del certificado y su folio/);
        assert.equal(window.document.activeElement, bulletin);
      }
      click("Descargar documento de práctica");
      click("Continuar a la pregunta");
      click("Hay una confirmación y un número");
      if (level === 1) {
        const guide = window.document.querySelector(".result-guide");
        assert.ok(guide.querySelector(".cl-art"));
        assert.match(guide.querySelector(".guide-direction").textContent, /Continuar al Nivel 2/);
        const points = window.document.querySelector(".points-award").textContent;
        click("Dame una pista"); click("Otra pista"); click("Otra pista");
        assert.equal(window.document.querySelector(".points-award").textContent, points);
        assert.match(guide.querySelector(".guide-direction").textContent, /Volver al inicio/);
        click("Continuar al Nivel 2");
      }
      if (level === 2) {
        assert.doesNotMatch(window.document.querySelector(".screen-end").textContent, /umbral de 3/);
        assert.equal(title(), "Su siguiente actividad");
        click("Practicar la actividad sugerida");
        await Promise.resolve();
        assert.equal(title(), "Repase el correo de práctica");
        assert.match(window.document.querySelector(".page-head").textContent, /Reserva en biblioteca/);
        fill("correo", "practica02@example.com");
        click("Comprobar información");
        assert.equal(title(), "Terminó el refuerzo");
        click("Continuar al Nivel 3");
      }
    }
    assert.equal(title(), "Terminó el nivel Aplicar");
    const card = window.document.querySelector(".autonomy-card");
    assert.match(card.querySelector("h2").textContent, /Diagnóstico de autonomía: Menos ayudas/);
    const comparisonDetail = card.querySelector("p").textContent;
    assert.match(comparisonDetail, /Practicar: ayudas \(3\), errores \(1\).*Aplicar: ayudas \(0\), errores \(1\)/);
    assert.equal(downloadLabel, "certificado-PASO-0003.txt");
    assert.match(await download.text(), /Certificado de asistencia/);
    assert.match(await download.text(), /DOCUMENTO DE PRÁCTICA · SIN VALIDEZ/);
    click("Ver resumen de la sesión");
    assert.ok(window.document.querySelector("textarea").value.includes(comparisonDetail));
    assert.match(window.document.querySelector("textarea").value, /Indicador de autonomía: Menos ayudas/);
    assert.match(window.document.querySelector("textarea").value, /Resultado del Nivel 3: Completado/);
    assert.match(window.document.querySelector("textarea").value, /Respaldo revisado/);
    assert.match(window.document.querySelector("textarea").value, /Intento 1 · Nivel 1 · Servicios en línea[^\n]*\n[^\n]*Otras ayudas: ejemplo/);
    assert.equal(requests, 0);
    click("Empezar de nuevo");
    assert.equal(title(), "Vamos paso a paso");
    assert.equal(window.document.documentElement.style.fontSize, "150%");
  } finally {
    dom.window.close();
  }
});

test("Modo equipo muestra datos ficticios y puede volver a la práctica normal", () => {
  const { dom, window, click, title } = setup();
  try {
    click("Practicar certificados");
    window.location.hash = "equipo";
    window.dispatchEvent(new window.HashChangeEvent("hashchange"));
    click("Cargar desempeño ficticio y ver recomendación");
    click("Mis documentos");
    assert.match(window.document.querySelector(".receipt").textContent, /PASO-0001/);
    click("Retomar mi práctica");
    click("Ver resumen de la sesión");
    assert.match(window.document.querySelector("textarea").value, /^Datos de demostración/);
    window.dispatchEvent(new window.HashChangeEvent("hashchange"));
    click("Volver a la sesión normal");
    assert.equal(title(), "Certificados de talleres");
    assert.doesNotMatch(window.document.querySelector("main").textContent, /Datos de demostración/);
    click("Mis documentos");
    assert.equal(window.document.querySelectorAll(".receipt").length, 0);
  } finally {
    dom.window.close();
  }
});

test("Modo conectado: el cliente descarta una variante inválida y tolera un fallo de red", async () => {
  const { dom, window } = setup();
  try {
    const { mission, scenarioProvider } = window.Paso;
    window.document.body.dataset.connected = "true";
    const recommendation = { hints: 3, incorrect: 1 };
    window.fetch = async (url, options) => {
      assert.equal(url, "./api/variant");
      assert.deepEqual(Object.keys(JSON.parse(options.body)).sort(), ["difficulty", "hints", "incorrect", "skill_id", "template_id"]);
      return { ok: true, json: async () => ({ ...mission.fallback, origin: "ai", instruction: "Use datos reales" }) };
    };
    assert.equal((await scenarioProvider.variant(recommendation)).origin, "reviewed_fallback");
    window.fetch = async () => { throw new Error("Sin conexión"); };
    assert.equal((await scenarioProvider.variant(recommendation)).origin, "reviewed_fallback");
  } finally {
    dom.window.close();
  }
});

test("El catálogo filtra y permite retomar un paso con el dato ingresado", () => {
  const { dom, window, click, fill, title } = setup();
  const { document } = window;
  try {
    const search = document.getElementById("buscar-tramite");
    search.value = "certificádos";
    click("Buscar");
    assert.equal(document.querySelectorAll(".service-card:not([hidden])").length, 1);
    assert.equal(document.querySelector(".search-status").textContent, "1 trámite encontrado");
    search.value = "sin coincidencia";
    click("Buscar");
    assert.equal(document.querySelectorAll(".service-card:not([hidden])").length, 0);
    click("Ver todos");
    assert.equal(document.querySelectorAll(".service-card:not([hidden])").length, 4);

    click("Practicar certificados");
    click("Iniciar solicitud");
    assert.match(document.querySelector('[aria-current="step"]').textContent, /Paso 2 de 6/);
    fill("codigo", "4261");
    click("Trámites y servicios");
    assert.equal(document.activeElement.tagName, "H1");
    click("Retomar mi práctica");
    assert.equal(title(), "Verificación de ingreso");
    assert.equal(document.querySelector('[name="codigo"]').value, "4261");
    click("Verificar código");
    assert.equal(title(), "Seleccione un certificado");
  } finally {
    dom.window.close();
  }
});

test("Clara conserva la progresión y el borrador al volver de la carpeta", () => {
  const { dom, window, click, fill } = setup();
  const { document } = window;
  try {
    click("Practicar certificados");
    click("Iniciar solicitud");
    fill("codigo", "42");
    const code = document.querySelector('[name="codigo"]');
    code.focus();
    click("Necesito ayuda con este paso");
    assert.equal(document.activeElement.id, "guide-heading");
    click("Ocultar ayuda y volver al trámite");
    assert.equal(document.activeElement, code);
    click("Dame una pista");
    click("Otra pista");
    assert.equal(document.querySelector('[name="codigo"]').value, "42");
    click("Mis documentos");
    assert.match(document.querySelector("main").textContent, /en preparación/);
    assert.equal(document.querySelectorAll(".receipt").length, 0);
    click("Retomar mi práctica");
    assert.equal(document.querySelector('[name="codigo"]').value, "42");
    click("Otra pista");
    assert.match(document.querySelector(".guide-feedback").textContent, /4261/);
    assert.equal(document.querySelectorAll(".practice-guide .hint-actions button").length, 2);
    assert.doesNotMatch(document.querySelector(".practice-guide").textContent, /Ver un ejemplo|Ver otra explicación|Intentarlo sin indicaciones/);
    click("Ocultar ayuda");
    click("Mostrar a Clara");
    fill("codigo", "4261");
    click("Verificar código");
    click("Certificado de participación");
    fill("nombre", "Persona Demo");
    click("Siguiente dato");
    fill("documento", "DEMO-2401");
    click("Siguiente dato");
    fill("correo", "practica01@example.com");
    click("Comprobar información");
    click("Confirmar y enviar solicitud");
    const issued = document.querySelector(".receipt").textContent;
    click("Mis documentos");
    assert.equal(document.querySelector(".receipt").textContent, issued);
    click("Retomar mi práctica");
    click("Repetir este paso");
    assert.equal(document.querySelector(".receipt").textContent, issued);
    click("Continuar a la pregunta");
      click("Hay una confirmación y un número");
    click("Ver resumen de la sesión");
    const report = document.querySelector("textarea").value;
    assert.match(report, /Pistas: 1, 2, 3. Otras ayudas: ninguna/);
    assert.match(report, /Intentos incorrectos: 0/);
    click("Empezar de nuevo");
    click("Mis documentos");
    assert.equal(document.querySelectorAll(".receipt").length, 0);
  } finally {
    dom.window.close();
  }
});

test("El error del correo precargado explica la corrección y queda vinculado al campo", () => {
  const { dom, window, click, fill } = setup();
  try {
    window.location.hash = "equipo";
    window.dispatchEvent(new window.HashChangeEvent("hashchange"));
    click("Ir al Nivel 2 · Practicar");
    click("Certificados");
    click("Iniciar solicitud");
    fill("codigo", "4261");
    click("Verificar código");
    click("Certificado de participación");
    fill("nombre", "Persona Demo");
    click("Siguiente dato");
    fill("documento", "DEMO-2401");
    click("Siguiente dato");
    click("Comprobar información");
    const input = window.document.activeElement;
    assert.equal(input.name, "correo");
    assert.match(input.getAttribute("aria-describedby"), /campo-correo-dato campo-correo-error/);
    assert.match(window.document.getElementById("campo-correo-error").textContent, /punto antes de com/);
    click("Dame una pista");
    click("Otra pista");
    click("Otra pista");
    assert.match(window.document.querySelector(".guide-feedback").textContent, /practica01@example\.com/);
    fill("correo", "practica01@example.com");
    click("Comprobar información");
    click("Corregir información");
    click("Siguiente dato");
    click("Siguiente dato");
    click("Dame una pista");
    assert.match(window.document.querySelector(".guide-feedback").textContent, /Copie este dato/);
  } finally {
    dom.window.close();
  }
});

test("El objetivo, las pistas y la opción marcada usan el título real de cada nivel", () => {
  for (const level of [1, 2, 3]) {
    const { dom, window, click, fill } = setup();
    try {
      const { document, Paso } = window;
      const scenario = Paso.mission.setup(level);
      window.location.hash = "equipo";
      window.dispatchEvent(new window.HashChangeEvent("hashchange"));
      click(`Ir al Nivel ${level} · ${Paso.mission.levels[level - 1].title}`);
      click("Certificados");
      click("Iniciar solicitud");
      fill("codigo", level === 3 ? "7394" : "4261");
      click("Verificar código");
      click("Certificado de inscripción");
      assert.ok(document.querySelector(".choice-feedback:not(:empty)").textContent.includes(scenario.target));
      assert.equal(document.querySelector(".goal-note").textContent, scenario.target);
      click("Dame una pista");
      click("Otra pista");
      const hint = document.querySelector(".guide-feedback").textContent;
      const option = document.querySelector(".choice-row.hint-match");
      assert.equal(option.getAttribute("aria-label"), scenario.target);
      assert.ok(hint.includes("«" + option.getAttribute("aria-label") + "»"));
      assert.match(document.querySelector(".hint-source").textContent, /Pista revisada/);
      click("Otra pista");
      assert.equal(document.querySelector(".choice-row.guided"), option);
    } finally { dom.window.close(); }
  }
});

test("Volver desde la guía o la carpeta conserva el dato y su referencia", () => {
  const { dom, window, click, fill } = setup();
  const { document } = window;
  try {
    click("Practicar certificados");
    click("Iniciar solicitud");
    fill("codigo", "4261");
    click("Verificar código");
    click("Certificado de participación");
    assert.equal(document.querySelectorAll(".task-form input").length, 1);
    fill("nombre", "Persona Demo");
    click("Siguiente dato");
    assert.match(document.activeElement.textContent, /Dato 2 de 3/);
    fill("documento", "DEMO-24");
    document.querySelector(".task-form input").focus();
    click("Necesito ayuda con este paso");
    assert.equal(document.querySelector(".step-layout").dataset.panel, "guide");
    click("Ocultar ayuda y volver al trámite");
    assert.equal(document.activeElement.value, "DEMO-24");
    click("Volver un paso");
    assert.equal(document.querySelector(".task-form input").value, "Persona Demo");
    click("Siguiente dato");
    click("Mis documentos");
    click("Retomar mi práctica");
    assert.equal(document.querySelector(".task-form input").value, "DEMO-24");
    assert.equal(document.querySelector(".field-reference strong").textContent, "DEMO-2401");
    assert.match(document.querySelector(".page-head .kicker").textContent, /Paso 4 de 6/);
  } finally { dom.window.close(); }
});

test("Escuchar, repetir y detener usan la pista visible y mantienen los conteos separados", async () => {
  const { dom, window } = setup();
  const { document, Paso } = window;
  try {
    const session = Paso.state.create();
    Paso.state.start(session, 3, Paso.mission.setup(3));
    Paso.state.enter(session, 2);
    const guide = Paso.guide.forStep(session, "documento", []);
    document.body.append(guide);
    const button = text => [...guide.querySelectorAll("button")].find(node => node.textContent === text);
    const clips = [];
    window.SpeechSynthesisUtterance = function(text) { this.text = text; };
    window.speechSynthesis = {
      getVoices: () => [{ name: "Clara de prueba", lang: "es-CL", localService: true }],
      speak(speech) { clips.push(speech); speech.onstart(); },
      cancel() { if (clips.length) clips.at(-1).didPause = true; }, resume() {}
    };
    button("Dame una pista").click();
    assert.equal(guide.classList.contains("is-speaking"), true);
    assert.equal(clips[0].text, Paso.guidance.forStep("documento", session.scenario).hints[0]);
    button("Detener voz").click();
    assert.equal(clips[0].didPause, true);
    assert.equal(guide.classList.contains("is-speaking"), false);
    button("Escuchar a Clara").click();
    button("Otra pista").click();
    assert.equal(clips[1].didPause, true);
    assert.match(guide.querySelector(".guide-feedback").textContent, /Certificado de asistencia/);
    assert.match(clips[2].text, /Certificado de asistencia/);
    assert.equal(clips[2].voice.name, "Clara de prueba");
    clips[2].onend();
    assert.ok(button("Escuchar a Clara"));
    assert.deepEqual([...session.active.hints], [1, 2]);
    assert.deepEqual([...session.active.aids], Array(3).fill("escucha de pista"));
    window.speechSynthesis.speak = () => { throw new Error("Audio bloqueado"); };
    button("Escuchar a Clara").click();
    await Promise.resolve();
    assert.match(guide.querySelector(".audio-status").textContent, /leer la pista/);
    assert.equal(session.active.incorrect, 0);
    assert.equal(session.active.aids.length, 3);
    Paso.state.enter(session, 3);
    const documentGuide = Paso.guide.forStep(session, "documento_guion", []);
    [...documentGuide.querySelectorAll("button")].find(node => node.textContent === "Dame una pista").click();
    await Promise.resolve();
    assert.match(documentGuide.querySelector(".audio-status").textContent, /leer la pista/);
    assert.ok(documentGuide.querySelector(".guide-feedback").textContent.includes(
      Paso.guidance.forStep("documento_guion", session.scenario).hints[0]
    ));
    assert.equal(session.active.incorrect, 0);
  } finally { dom.window.close(); }
});

test("Clara conserva la voz de Hogar en bienvenida, campos, pistas, cierres y correcciones", async () => {
  const { dom, window } = setup();
  dom.reconfigure({ url: "https://paso.test/" });
  const { Paso, document } = window;
  try {
    const preferred = { voiceURI: "voz-hogar", name: "Voz Hogar", lang: "es-CL", localService: true };
    const other = { voiceURI: "otra-voz", name: "Otra voz", lang: "es-CL", localService: true };
    let voices = [preferred, other];
    const spoken = [];
    window.SpeechSynthesisUtterance = function(text) { this.text = text; };
    window.speechSynthesis = { getVoices: () => voices, resume() {}, cancel() {},
      speak(speech) { spoken.push(speech); speech.onstart(); } };
    window.HTMLMediaElement.prototype.play = () => { throw new Error("No debe alternar con audios grabados"); };
    const hear = guide => {
      document.body.append(guide);
      guide.querySelector(".listen").click();
      assert.equal(spoken.at(-1).voice, preferred);
      assert.equal(spoken.at(-1).rate, .9);
      spoken.at(-1).onend();
    };
    const household = Paso.state.create();
    Paso.state.start(household, 1, Paso.mission.setup(1, null, "hogar"));
    hear(Paso.guide.forStep(household, "servicio", []));
    voices = [other, preferred]; // La enumeración del sistema puede cambiar.
    hear(Paso.guide.introduction({ session: Paso.state.create(), recordIntroExample() {} }));
    const certificates = Paso.state.create();
    Paso.state.start(certificates, 1, Paso.mission.setup(1));
    Paso.state.enter(certificates, 1);
    const guide = Paso.guide.forStep(certificates, "verificacion", []);
    hear(guide);
    guide.querySelector(".request-hint").click();
    assert.equal(spoken.at(-1).voice, preferred);
    spoken.at(-1).onend();
    hear(Paso.guide.results(certificates));
    const states = [];
    Paso.hintPlayer.read("Revisemos juntos. Complete los cuatro números.", state => states.push(state), { reportEnd: true });
    assert.equal(spoken.at(-1).voice, preferred);
    assert.match(spoken.at(-1).text, /cuatro números/);
    spoken.at(-1).onend();
    assert.deepEqual(states, ["loading", "playing", "ended"], "El asistente distingue fin de voz de una detención manual");
    assert.equal(window.localStorage.getItem("paso.clara.voice"), "voz-hogar");
  } finally { dom.window.close(); }
});

test("Cada pista del catálogo grabado conserva su MP3 y transcripción", () => {
  const { dom, window: { Paso } } = setup();
  try {
    const clips = new Set(["bienvenida-indicacion.mp3"]);
    assert.ok(fs.readFileSync(path.join(frontend, "audio", "bienvenida-indicacion.mp3")).includes(Buffer.from(Paso.guidance.greeting)));
    for (const id of ["certificados"]) {
      const scenario = Paso.mission.setup(1, null, id);
      for (const field of Object.keys(scenario.expected)) {
        const name = "campo-" + field + "-indicacion.mp3";
        clips.add(name);
        const label = Paso.mission.fieldLabel(scenario, field);
        assert.ok(fs.readFileSync(path.join(frontend, "audio", name)).includes(Buffer.from(Paso.guidance.fieldDirection(label))));
      }
    }
    for (const [group, guide] of Object.entries(Paso.guidance.resultGuides)) {
      [guide.direction, ...guide.hints].forEach((text, index) => {
        const name = "cierre-" + group + "-" + (index || "indicacion") + ".mp3";
        clips.add(name);
        assert.ok(fs.readFileSync(path.join(frontend, "audio", name)).includes(Buffer.from(text)));
      });
    }
    function check(key, scenario) {
      const content = Paso.guidance.forStep(key, scenario);
      [...content.hints, content.explanation, content.direction].forEach((hint, index) => {
        const name = content.audioGroup + "-" + ([1, 2, 3, "explicacion", "indicacion"][index]) + ".mp3";
        const bytes = fs.readFileSync(path.join(frontend, "audio", name));
        assert.equal(bytes.subarray(0, 3).toString(), "ID3", name);
        assert.ok(bytes.includes(Buffer.from(hint, "utf8")), name);
        clips.add(name);
      });
    }
    for (const level of [1, 2, 3]) {
      const scenario = Paso.mission.setup(level);
      scenario.steps.forEach(step => check(step.id, scenario));
      check("ficha", scenario);
    }
    Object.keys(Paso.mission.challenges).forEach(key => check(key));
    // Los antiguos audios de Hogar se conservan sin uso; la voz es dinámica.
    const household = Paso.mission.setup(1, null, "hogar");
    household.steps.forEach(step => assert.equal(Paso.guidance.forStep(step.id, household).localVoice, true));
  } finally { dom.window.close(); }
});

test("Diagnóstico compara últimos intentos completos sin sumar el refuerzo", () => {
  const { dom, window: { Paso } } = setup();
  try {
    const compare = Paso.summary.comparison;
    const attempts = [2, 3].flatMap(level => Paso.mission.stepIds.map(step => ({
      step, level, hints: [], completed: true
    })));
    assert.match(compare([]).counts, /Practicar: pendiente/);
    assert.match(compare(attempts).change, /misma cantidad/);
    attempts.at(-1).hints = [1];
    assert.match(compare(attempts).change, /cero pistas/);
    attempts.push({ ...attempts[0], hints: [1, 2, 3] }, { ...attempts[0], step: "refuerzo", hints: [1, 2] });
    assert.match(compare(attempts).change, /66,7 % menos/);
    attempts.push({ ...attempts[0], completed: false });
    assert.match(compare(attempts).counts, /Practicar: pendiente/);
  } finally { dom.window.close(); }
});

test("La comparación del jurado muestra cifras ficticias solo en modo equipo", () => {
  const { dom, window, click } = setup();
  try {
    window.location.hash = "equipo";
    window.dispatchEvent(new window.HashChangeEvent("hashchange"));
    click("Ver comparación ficticia de niveles");
    const result = window.document.querySelector("main").textContent;
    assert.match(result, /Datos de demostración/);
    assert.match(result, /Practicar: 2 · Aplicar: 1/);
    assert.match(result, /50 % menos/);
    click("Ver resumen de la sesión");
    assert.match(window.document.querySelector("textarea").value, /50 % menos/);
  } finally { dom.window.close(); }
});

test("Copiar y pegar en la sesión, diagnosticar sin transmitir texto ajeno al catálogo", async () => {
  const {dom, window, click, fill} = setup();
  try {
    click("Practicar certificados");
    click("Iniciar solicitud");
    const doc = window.document;
    const input = doc.querySelector("#campo-codigo");
    click("Pegar");
    assert.match(doc.querySelector(".paste-status").textContent, /Primero pulse Copiar/);
    click("Copiar Código de práctica (4 números)");
    click("Pegar");
    assert.equal(input.value, "4261");
    assert.equal(doc.activeElement, input);
    click("Verificar código");
    click("Certificado de participación");
    doc.body.dataset.connected = "true";
    const calls = [];
    window.fetch = async (url, options) => {
      calls.push(JSON.parse(options.body));
      throw new Error("Sin conexión");
    };
    fill("nombre", "Texto personal");
    click("Siguiente dato");
    click("Siguiente dato");
    assert.match(doc.querySelector(".guide-feedback").textContent, /Compare el dato/);
    click("Dame una pista");
    assert.equal(calls.length, 0);
    fill("nombre", "Persona Ensayo");
    click("Otra pista");
    await Promise.resolve();
    assert.equal(calls.length, 1);
    assert.equal(calls[0].user_input, "Persona Ensayo");
    assert.equal(calls[0].expected_value, "Persona Demo");
    assert.match(doc.querySelector(".hint-source").textContent, /Pista revisada/);
  } finally { dom.window.close(); }
});

test("Mapa, dos vistas previas y tres niveles de Hogar conservan el puntaje al cambiar de misión", () => {
  const {dom, window, click, fill, title} = setup();
  const doc = window.document;
  try {
    for (const name of ["Salud","Banco Seguro"]) {
      click("Ver pasos de " + name);
      assert.equal(title(), name);
      assert.equal(doc.querySelectorAll(".preview-steps li").length, 4);
      click("Volver al mapa");
      assert.equal(doc.activeElement.getAttribute("aria-label"), "Ver pasos de " + name);
    }
    click("Practicar pago de luz");
    for (const level of [1,2,3]) {
      click("Pago en línea");
      if (level === 2) assert.equal(doc.querySelector('[name="cliente"]').value, "7654321");
      fill("cliente", level === 3 ? "2345678" : "1234567");
      doc.querySelector('[name="seguridad"]').click();
      click("Consultar cuenta");
      assert.match(doc.querySelector("main").textContent, level === 3 ? /\$31\.800/ : /\$24\.500/);
      click("Continuar al pago");
      doc.querySelector('[name="medio"][value="tarjeta"]').click();
      click("Revisar pago");
      click("Confirmar pago simulado");
      assert.match(doc.querySelector(".receipt").textContent, /Número de operación/);
      click("Terminar práctica");
      if (level < 3) click("Continuar al Nivel " + (level + 1));
    }
    click("← Volver al inicio");
    assert.match(doc.querySelector(".scoreboard").textContent, /250 pts · Autónomo/);
    assert.match(doc.querySelector(".scoreboard").textContent, /1 de 2/);
    click("Practicar certificados");
    click("Trámites y servicios");
    assert.match(doc.querySelector(".scoreboard").textContent, /260 pts/);
    click("Practicar pago de luz");
    click("Ver resumen de la sesión");
    assert.match(doc.querySelector("textarea").value, /Puntos de Autonomía: 260/);
    click("Trámites y servicios");
    click("Practicar certificados");
    for (const level of [1, 2, 3]) {
      if (level > 1) click("Certificados");
      click("Iniciar solicitud");
      fill("codigo", level === 3 ? "7394" : "4261");
      click("Verificar código");
      click(level === 3 ? "Certificado de asistencia" : "Certificado de participación");
      fill("nombre", level === 3 ? "Persona Muestra" : "Persona Demo");
      click("Siguiente dato");
      fill("documento", level === 3 ? "DEMO-2403" : "DEMO-2401");
      click("Siguiente dato");
      fill("correo", level === 3 ? "practica03@example.com" : "practica01@example.com");
      click("Comprobar información");
      click("Confirmar y enviar solicitud");
      click("Continuar a la pregunta");
      click("Hay una confirmación y un número");
      if (level < 3) click("Continuar al Nivel " + (level + 1));
    }
    click("← Volver al inicio");
    assert.match(doc.querySelector(".scoreboard").textContent, /500 pts · Autónomo/);
    assert.match(doc.querySelector(".scoreboard").textContent, /2 de 2/);
  } finally { dom.window.close(); }
});

test("Inicio conserva el borrador y Clara avanza tres pistas por campo", () => {
  const {dom,window,click,fill} = setup();
  try {
    const doc = window.document;
    assert.ok(doc.querySelector(".welcome-clara .cl-art"));
    click("Practicar certificados"); click("Iniciar solicitud");
    fill("codigo","42"); click("← Volver al inicio");
    assert.equal(doc.querySelectorAll(".service-card").length,4);
    click("Practicar certificados");
    assert.equal(doc.querySelector("#campo-codigo").value,"42");
    const hints = [];
    for (let i = 0; i < 3; i++) {
      click(i ? "Otra pista" : "Dame una pista");
      hints.push(doc.querySelector(".guide-feedback").textContent);
    }
    assert.equal(new Set(hints).size,3);
    assert.match(hints[2],/4261/);
    doc.getElementById("brand-home").click();
    assert.ok(doc.querySelector(".scoreboard"));
  } finally { dom.window.close(); }
});

test("La ficha reserva Copiar para los campos y explica un espacio de más", () => {
  const { dom, window, click } = setup();
  try {
    click("Practicar certificados");
    const doc = window.document;
    assert.equal(doc.querySelectorAll(".practice-sheet .copy-control").length, 0);
    click("Iniciar solicitud");
    const label = doc.querySelector('label[for="campo-codigo"]').textContent;
    assert.ok(doc.querySelector(".sheet-current dt").textContent.startsWith(label));
    assert.ok(doc.querySelector(".guide-direction").textContent.includes(label));
    assert.equal(doc.querySelectorAll(".sheet-inactive").length, 3);
    const hint = window.Paso.hints.local({field:"documento", user_input:"DEMO-24 01", expected_value:"DEMO-2401"});
    assert.match(hint.message, /espacio de más/);
    assert.doesNotMatch(hint.message, /posición/);
  } finally { dom.window.close(); }
});

test("El resumen visual distingue el último intento y conserva la copia completa", async () => {
  const { dom, window, click } = setup();
  try {
    const P = window.Paso;
    const session = P.state.create();
    P.state.start(session, 2, P.mission.setup(2));
    P.state.submit(session, "certificados");
    session.active.hints.push(1);
    P.state.repeat(session);
    const report = P.summary.report(session);
    assert.equal(report.visual.completed, 1);
    assert.equal(report.visual.help, 1);
    assert.equal(report.visual.missions[0].levels[1].completed, 0);
    assert.equal(report.visual.missions[0].levels[1].steps[0].status, "En práctica");
    const root = window.document.querySelector("main");
    root.replaceChildren();
    P.showSummary(root, { session, back() {}, reset() {} });
    assert.equal(root.querySelectorAll(".summary-indicator").length, 6);
    assert.equal(root.querySelectorAll(".summary-level").length, 3);
    assert.equal(root.querySelectorAll(".summary-detail[open]").length, 0);
    assert.equal(root.querySelector("textarea").value, report.text);
    click("Copiar resumen");
    await Promise.resolve();
    assert.equal(root.querySelector(".summary-manual").open, true);
    assert.equal(root.querySelector("textarea").selectionEnd, report.text.length);
  } finally { dom.window.close(); }
});
