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
    // Salud es la única área habilitada.
    if (game.area !== "salud") game.area = null;
    if (game.area === "salud" && game.tramoPractice != null) {
      Paso.healthPractice(root, game.tramoPractice, index => {
        game.tramoPractice = index;
        context.render();
      }, () => {
        game.tramoPractice = null;
        context.render();
      });
      return;
    }
    if (game.area === "salud") {
      root.append(button("← Volver a las cuatro áreas", () => { game.area = null; context.render(); }, "subtle"));
      const intro = el("section", "", "health-intro stack");
      intro.append(el("p", "SALUD · MI FONASA", "kicker"), el("h1", "Practique su consulta en Mi Fonasa"),
        el("p", "Aprenda a encontrar su tramo con un perfil de práctica."));
      const access = el("div", "", "health-access stack");
      access.append(el("strong", "Acceso con ClaveÚnica"), el("p", "En Paso puede ensayar el ingreso con un botón y un perfil ficticio."),
        el("p", "En este espacio solo se usarán datos ficticios. Clara le acompañará cuando necesite ayuda."));
      intro.dataset.claraInstruction = "Para empezar, pulse «Practicar consulta de tramo». Usaremos un perfil ficticio.";
      intro.append(access); root.append(intro);
      const notice = el("p", "Ya puede practicar la consulta de tramo. Las otras gestiones están en preparación.", "health-pending");
      notice.setAttribute("role", "status"); root.append(notice, el("h2", "Su recorrido de práctica"));
      const tasks = el("ol", "", "health-tasks");
      Paso.healthTasks.forEach((task, index) => {
        const row = el("li", "", "health-task");
        const number = el("span", String(index + 1).padStart(2, "0"), "health-task-number"); number.setAttribute("aria-hidden", "true");
        const copy = el("div", "", "stack compact");
        const label = el("p", `${task.level} · ${index === 0 ? "Disponible" : "En preparación"}`, "kicker");
        const reference = el("a", "Ver referencia oficial (otra pestaña)");
        reference.href = task.source; reference.target = "_blank"; reference.rel = "noopener noreferrer";
        copy.append(label, el("h3", task.title), el("p", task.description));
        if (index === 0) copy.append(button("Practicar consulta de tramo", () => {
          game.tramoPractice = 0;
          context.render();
        }, "primary"));
        copy.append(reference);
        row.append(number, copy); tasks.append(row);
      }); root.append(tasks);
      return;
    }
    const welcome = el("section", "", "journey-welcome");
    welcome.dataset.claraInstruction = "¿Qué trámite le gustaría practicar? Pulse «Entrar a Salud» para aprender a consultar su tramo.";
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
    note.append(el("strong", "Aprender haciendo, a su ritmo."), el("p", "En Salud ya puede practicar la consulta de tramo con datos ficticios y ayuda de Clara."));
    root.append(welcome, heading, grid, note);
  }
  Paso.dashboard = dashboard;
})();
