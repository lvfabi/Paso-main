(() => {
  const { el, button, box } = Paso.ui;
  function diagnosis(session) {
    const { counts, change } = Paso.summary.comparison(Paso.metrics.forMission(session));
    const diag = Paso.adaptation.autonomy(Paso.metrics.forMission(session));
    const card = box(el("h2", "Diagnóstico de autonomía: " + diag.label));
    card.classList.add("autonomy-card");
    const details = el("details");
    details.append(el("summary", "Ver el detalle de esta práctica"), el("p", diag.detail), el("p", "Pistas de Clara · " + counts), el("p", change), el("p", "Se compara el último intento de cada uno de los seis pasos. Escuchar de nuevo una pista y realizar el refuerzo quedan fuera del conteo. La medida describe esta simulación."));

    card.append(details);
    return card;
  }
  function results(root, context) {
    const { session } = context;
    const recommendation = session.recommendation;
    if (session.level === 1) {
      root.append(el("h1", "Terminó el nivel Conocer"), el("p", "Encontró el servicio y reconoció la confirmación en esta práctica."),
        button("Continuar al Nivel 2", () => context.start(2), "primary"));
    } else if (session.level === 2 && session.active?.step === "refuerzo") {
      root.append(el("h1", "Terminó el refuerzo"), el("p", "Corrigió el correo para la reserva de hora en biblioteca."),
        button("Continuar al Nivel 3", () => context.start(3), "primary"));
    } else if (session.level === 2) {
      const suggestion = box(el("p", recommendation?.step
        ? "¡Buen trabajo! Antes de avanzar, puede practicar una vez más el paso donde necesitó ayuda."
        : "¡Muy bien! Completó esta práctica. Ya puede pasar al siguiente nivel con datos nuevos."));
      root.append(el("h1", "Su siguiente actividad"), suggestion);
      const status = el("p");
      status.setAttribute("role", "status");
      if (recommendation?.step) root.append(button("Practicar la actividad sugerida", async control => {
        if (control.getAttribute("aria-disabled") === "true") return;
        if (session.missionId === "hogar" || recommendation.skill !== "completar_formulario") return context.revisit(recommendation.step);
        control.setAttribute("aria-disabled", "true");
        status.textContent = "Preparando el ejercicio de práctica…";
        const exercise = await Paso.scenarioProvider.variant(recommendation);
        if (control.isConnected) context.start(2, exercise);
      }, "primary"), status);
      root.append(button("Continuar al Nivel 3", () => context.start(3), recommendation?.step ? "" : "primary"));
    } else {
      root.append(el("h1", "Terminó el nivel Aplicar"), el("p", "¡Excelente! Terminó los tres niveles de esta misión y demostró su autonomía en esta práctica."), diagnosis(session));
    }
    const earned = Paso.metrics.points(Paso.metrics.forMission(session).filter(row => row.run === session.run));
    const award = el("div", "", "points-award");
    award.append(el("span", "Puntos de Autonomía"), el("strong", "+" + earned),
      el("span", "Total de la sesión · " + Paso.metrics.points(session.attempts) + " pts"));
    root.querySelector("h1").after(award);
    const actions = el("div", "", "actions result-links");
    actions.append(button("Repetir este nivel", () => context.start(session.level)));
    if (Paso.summary) actions.append(button("Ver resumen de la sesión", context.summary));
    root.append(actions);
    const panel = el("section", "", "result-card");
    panel.setAttribute("aria-label", "Su resultado y siguiente actividad");
    for (const child of [...root.children]) {
      if (child.tagName !== "H1") panel.append(child);
    }
    const layout = el("div", "", "result-layout");
    layout.append(panel, Paso.guide.results(session));
    root.append(layout);
    document.querySelector("#step-options").append(button("Empezar de nuevo", context.reset));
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
