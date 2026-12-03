(() => {
  const { el, button, list } = Paso.ui;

  function indicators(data) {
    const values = [
      ["Puntos de Autonomía", data.score, data.rank + " · Rango del juego"],
      ["Pasos completados", data.completed, "Incluye las repeticiones"],
      ["Correcciones logradas", data.corrections, "Datos o elecciones corregidos"],
      ["Ayudas utilizadas", data.help, "Pistas y otros apoyos"],
      ["Obstáculos de la práctica", data.obstacles, "Introducidos por el programa"],
      ["Intentos incorrectos", data.incorrect, "Registrados al comprobar una respuesta"]
    ];
    const grid = el("div", "", "summary-indicators");
    for (const [label, value, caption] of values) {
      const card = el("div", "", "summary-indicator");
      const metric = el("dl");
      metric.append(el("dt", label), el("dd", String(value)));
      card.append(metric, el("p", caption, "muted"));
      grid.append(card);
    }
    return grid;
  }

  function missionProgress(mission) {
    const section = el("section", "", "summary-mission");
    section.append(el("h2", mission.title));
    const levels = el("div", "", "summary-levels");
    const maximum = Math.max(1, ...mission.levels.map(level => level.help));
    for (const level of mission.levels) {
      const card = el("article", "", "summary-level");
      const heading = el("h3", level.title);
      const progress = el("progress");
      progress.max = level.steps.length;
      progress.value = level.completed;
      progress.setAttribute("aria-label", level.title + ", pasos completados");
      const status = level.completed === level.steps.length ? "✓ Nivel completado"
        : level.started ? "En práctica" : "Aún no iniciado";
      const count = el("p", level.completed + " de " + level.steps.length + " pasos", "summary-progress-count");
      const help = el("meter");
      help.min = 0;
      help.max = maximum;
      help.value = level.help;
      help.setAttribute("aria-label", "Ayudas utilizadas en " + level.title);
      const steps = el("ol", "", "summary-steps");
      for (const step of level.steps) {
        const item = el("li");
        item.classList.toggle("step-completed", step.status === "Completado");
        const sign = el("span", step.status === "Completado" ? "✓" : "○", "summary-step-sign");
        sign.setAttribute("aria-hidden", "true");
        item.append(sign, el("span", step.title), el("span", step.status, "summary-step-status"));
        steps.append(item);
      }
      const details = el("details");
      details.append(el("summary", "Ver los pasos"), steps);
      card.append(heading, el("p", status, "summary-level-status"), progress, count,
        el("p", level.help + " ayudas utilizadas"), help,
        el("p", level.corrections + " correcciones · " + level.incorrect + " intentos incorrectos", "muted"), details);
      levels.append(card);
    }
    section.append(levels);
    return section;
  }

  function showSummary(root, context) {
    const { session } = context;
    const report = Paso.summary.report(session);
    root.classList.add("wide", "visual-summary");
    root.append(el("h1", "Resumen de la sesión"),
      el("p", "Así fue su práctica. Puede ver los pasos completados, las ayudas y las correcciones de cada nivel."),
      indicators(report.visual));
    if (!report.visual.missions.length) root.append(el("p", "Todavía no hay intentos."));
    for (const mission of report.visual.missions) root.append(missionProgress(mission));
    root.append(el("p", "Los niveles muestran el último intento de cada paso. Los indicadores de arriba incluyen todas las repeticiones.", "muted"));
    const recommendation = el("section", "", "summary-next");
    recommendation.append(el("h2", "Qué puede practicar después"),
      el("p", session.recommendation?.step ? session.recommendation.reason : "Puede repetir un paso o elegir otra misión desde el Inicio."));
    root.append(recommendation);
    const technical = el("details", "", "summary-detail");
    technical.append(el("summary", "Detalle para quien acompaña la práctica"), list(report.highlights));
    const history = el("details", "", "summary-detail");
    history.append(el("summary", "Ver la evolución entre intentos"));
    for (const row of report.records) {
      const item = el("div", "", "record stack compact");
      item.append(el("h3", row.title), el("p", row.detail));
      history.append(item);
    }
    root.append(technical, history, el("p", report.note, "muted"),
      el("p", "Estas son observaciones de esta práctica."));
    const manual = el("details", "", "summary-manual no-print");
    const label = el("label", "Texto del resumen para copiar");
    label.htmlFor = "texto-resumen";
    const copy = el("textarea");
    copy.id = "texto-resumen";
    copy.rows = 5;
    copy.value = report.text;
    copy.readOnly = true;
    manual.append(el("summary", "Seleccionar y copiar el texto manualmente"), label, copy);
    const status = el("p");
    status.setAttribute("role", "status");
    const controls = el("div", "", "actions summary-controls no-print");
    controls.append(button("Copiar resumen", async () => {
      try {
        await navigator.clipboard.writeText(report.text);
        status.textContent = "Resumen copiado.";
      } catch {
        manual.open = true;
        copy.focus();
        copy.select();
        status.textContent = "Texto seleccionado. Use la opción Copiar de su dispositivo.";
      }
    }, "primary"), button("Imprimir resumen", () => window.print()),
    button("Volver a la práctica", context.back), button("Empezar de nuevo", context.reset));
    root.append(controls, status, manual);
  }

  Paso.showSummary = showSummary;
})();
