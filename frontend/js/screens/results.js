(() => {
  const { el, button, box } = Paso.ui;
  function results(root, context) {
    const { session } = context;
    const recommendation = session.recommendation;
    if (session.level === 1) {
      root.append(el("h1", "Terminó el nivel Conocer"), el("p", "Encontró el servicio y reconoció la confirmación en esta práctica."),
        button("Continuar al Nivel 2", () => context.start(2), "primary"));
    } else if (session.level === 2 && session.active?.step === "refuerzo") {
      root.append(el("h1", "Terminó el refuerzo"), el("p", "Corrigió el correo con la tarjeta de práctica."),
        button("Continuar al Nivel 3", () => context.start(3), "primary"));
    } else if (session.level === 2) {
      root.append(el("h1", "Su siguiente actividad"), box(el("h2", "Sugerencia orientativa"),
        el("p", recommendation?.reason ?? "Puede continuar al Nivel 3.")));
      const status = el("p");
      status.setAttribute("role", "status");
      if (recommendation?.step) root.append(button("Practicar la actividad sugerida", async control => {
        if (control.getAttribute("aria-disabled") === "true") return;
        if (recommendation.skill !== "completar_formulario") return context.revisit(recommendation.step);
        control.setAttribute("aria-disabled", "true");
        status.textContent = "Preparando el ejercicio de práctica…";
        const exercise = await Paso.scenarioProvider.variant(recommendation);
        if (control.isConnected) context.start(2, exercise);
      }, "primary"), status);
      root.append(button("Continuar al Nivel 3", () => context.start(3)));
    } else {
      root.append(el("h1", "Terminó el nivel Aplicar"), el("p", "Eligió un documento distinto y reconoció el resultado en esta práctica."));
    }
    root.append(button("Repetir este nivel", () => context.start(session.level)));
    document.querySelector("#step-options").append(button("Empezar de nuevo", context.reset));
    if (Paso.summary) root.append(button("Ver resumen de la sesión", context.summary));
  }
  Paso.results = results;
})();

Paso.showSummary = (root, context) => {
  const { el, button, box, list } = Paso.ui;
  const report = Paso.summary.report(context.session);
  root.classList.add("wide");
  root.append(el("h1", "Resumen de la sesión"), box(list(report.highlights)),
    el("h2", "Evolución entre intentos"));
  for (const row of report.records) {
    const item = el("div", "", "record stack compact");
    item.append(el("h3", row.title), el("p", row.detail));
    root.append(item);
  }
  if (!report.records.length) root.append(el("p", "Todavía no hay intentos."));
  root.append(el("p", report.note, "muted"), el("p", "Estas son observaciones de una práctica."));
  const label = el("label", "Texto del resumen para copiar");
  label.htmlFor = "texto-resumen";
  const copy = el("textarea");
  copy.id = "texto-resumen";
  copy.rows = 4;
  copy.value = report.text;
  copy.readOnly = true;
  const status = el("p");
  status.setAttribute("role", "status");
  const controls = el("div", "", "stack no-print");
  controls.append(button("Copiar resumen", async () => {
    try {
      await navigator.clipboard.writeText(report.text);
      status.textContent = "Resumen copiado.";
    } catch {
      copy.focus();
      copy.select();
      status.textContent = "Texto seleccionado. Use la opción Copiar de su dispositivo.";
    }
  }, "primary"), label, copy, status, button("Imprimir resumen", () => window.print()),
  button("Volver a la práctica", context.back), button("Empezar de nuevo", context.reset));
  root.append(controls);
};
