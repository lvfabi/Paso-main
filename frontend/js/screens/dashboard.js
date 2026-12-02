(() => {
  const { el, button } = Paso.ui;
  function icon(path) {
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", "0 0 24 24"); svg.setAttribute("fill", "none");
    svg.setAttribute("stroke", "currentColor"); svg.setAttribute("stroke-width", "1.6");
    svg.setAttribute("stroke-linecap", "round"); svg.setAttribute("stroke-linejoin", "round");
    svg.setAttribute("aria-hidden", "true");
    const shape = document.createElementNS("http://www.w3.org/2000/svg", "path");
    shape.setAttribute("d", path); svg.append(shape); return svg;
  }
  function dashboard(root, context) {
    const game = context.session.journey ??= Paso.journey.create();
    // Only the health preparation screen is open in this release.
    if (game.area !== "salud") game.area = null;
    if (game.area === "salud") {
      root.append(button("← Volver a las cuatro áreas", () => { game.area = null; context.render(); }, "subtle"));
      const intro = el("section", "", "health-intro stack");
      intro.append(el("p", "SALUD · MI FONASA", "kicker"), el("h1", "Primero, aprendamos a ingresar."),
        el("p", "Comenzaremos por el acceso con ClaveÚnica y después practicaremos cuatro gestiones, de menor a mayor dificultad."));
      const access = el("div", "", "health-access stack");
      access.append(el("strong", "Acceso con ClaveÚnica"), el("p", "Aprenda a reconocer la entrada a Mi Fonasa y a ingresar con un perfil de práctica."),
        el("p", "En este espacio solo se usarán datos ficticios. Clara le acompañará cuando necesite ayuda."));
      intro.append(access); root.append(intro);
      const notice = el("p", "Esta práctica está en preparación. Pronto podrá ingresar con un perfil ficticio y completar sus gestiones paso a paso.", "health-pending");
      notice.setAttribute("role", "status"); root.append(notice, el("h2", "Su recorrido de práctica"));
      const tasks = el("ol", "", "health-tasks");
      Paso.healthTasks.forEach((task, index) => {
        const row = el("li", "", "health-task");
        const number = el("span", String(index + 1).padStart(2, "0"), "health-task-number"); number.setAttribute("aria-hidden", "true");
        const copy = el("div", "", "stack compact");
        const label = el("p", `${task.level} · En preparación`, "kicker");
        const reference = el("a", "Ver referencia oficial (otra pestaña)");
        reference.href = task.source; reference.target = "_blank"; reference.rel = "noopener noreferrer";
        copy.append(label, el("h3", task.title), el("p", task.description), reference);
        row.append(number, copy); tasks.append(row);
      }); root.append(tasks);
      return;
    }
    const welcome = el("section", "", "journey-welcome");
    const copy = el("div", "", "stack");
    copy.append(el("p", "SU CAMINO DIGITAL", "kicker"), el("h1", "Un paso hoy. Más confianza mañana."),
      el("p", "Un lugar para practicar trámites, equivocarse con tranquilidad y aprender a hacerlos. Comenzamos con Salud."));
    const companion = el("div", "", "journey-companion");
    const portrait = el("img"); portrait.src = "assets/clara/clara.png"; portrait.alt = "";
    companion.append(portrait, el("p", "Soy Clara. Avanzaremos paso a paso.")); welcome.append(copy, companion);
    const heading = el("h2", "Elija su área de práctica"); heading.id = "areas-practica";
    const grid = el("section", "", "journey-grid"); grid.setAttribute("aria-labelledby", heading.id);
    for (const item of Paso.areas) {
      const card = button("", () => { if (item.enabled) { game.area = item.id; context.render(); } }, "journey-area area-" + item.id);
      card.disabled = !item.enabled;
      const top = el("span", "", "journey-card-top");
      const badge = el("span", "", "journey-icon"); badge.append(icon(item.icon));
      top.append(badge, el("span", item.enabled ? "EXPLORAR" : "PRÓXIMAMENTE", "journey-badge"));
      card.append(top, el("span", item.name, "journey-area-name"), el("span", item.subtitle, "journey-area-subtitle"),
        el("span", item.description, "journey-area-description"), el("span", item.detail, "journey-area-detail"),
        el("span", item.enabled ? "Entrar a Salud →" : "En preparación", "journey-area-action"));
      grid.append(card);
    }
    const note = el("div", "", "journey-note");
    note.append(el("strong", "Aprender haciendo, a su ritmo."), el("p", "El simulador de Salud se está preparando. Practicaremos con datos ficticios y ayudas de Clara. Las otras áreas estarán disponibles más adelante."));
    root.append(welcome, heading, grid, note);
  }
  Paso.dashboard = dashboard;
})();
