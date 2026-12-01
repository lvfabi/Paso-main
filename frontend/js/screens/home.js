(() => {
  const { el, button } = Paso.ui;
  const services = [
    { title: "Certificados de talleres", description: "Solicite el comprobante de su taller.", icon: "document", available: true },
    { title: "Reserva de horas", description: "Practique cómo elegir un día y una hora de atención.", icon: "calendar" },
    { title: "Inscripción a talleres", description: "Practique cómo elegir un taller y reservar un cupo.", icon: "tracking" }
  ];

  function serviceCard(service, context) {
    const card = el("article", "", "card service-card");
    const icon = el("span", "", "service-icon " + service.icon);
    icon.setAttribute("aria-hidden", "true");
    const info = el("div", "", "service-copy");
    info.append(el("h3", service.title), el("p", service.description));
    card.append(icon, info);
    if (service.available) {
      card.classList.add("available");
      const resume = context.session.screen !== "home";
      info.append(resume
        ? el("p", "Práctica iniciada", "service-status")
        : button("Ver ficha de certificados", () => context.openFromCatalog("certificados"), "primary"));
    } else {
      info.append(el("p", "Próximamente", "service-status"));
    }
    return { card, service };
  }

  function search(entries, status, empty) {
    const form = el("form", "", "portal-search");
    form.setAttribute("role", "search");
    const label = el("label", "Buscar un trámite");
    label.htmlFor = "buscar-tramite";
    const input = el("input");
    input.id = label.htmlFor;
    input.type = "search";
    input.placeholder = "Por ejemplo, certificados";
    const actions = el("div", "", "search-actions");
    const submit = el("button", "Buscar", "search-submit");
    submit.type = "submit";
    const clear = button("Ver todos", () => {
      input.value = "";
      filter();
      input.focus();
    });
    clear.hidden = true;
    const normalize = text => text.toLocaleLowerCase("es-CL").normalize("NFD").replace(/\p{M}/gu, "");
    function filter() {
      const terms = normalize(input.value.trim()).split(/\s+/);
      let found = 0;
      for (const { card, service } of entries) {
        const text = normalize(service.title + " " + service.description);
        card.hidden = !terms.every(term => text.includes(term));
        if (!card.hidden) found++;
      }
      clear.hidden = !input.value.trim();
      const future = entries[1].card.closest("details");
      if (future) future.open = terms.length > 0 && entries.slice(1).some(entry => !entry.card.hidden);
      empty.hidden = found > 0;
      status.textContent = found === 1 ? "1 trámite encontrado" : `${found} trámites encontrados`;
    }
    form.addEventListener("submit", event => {
      event.preventDefault();
      filter();
    });
    input.addEventListener("search", () => { if (!input.value) filter(); });
    actions.append(input, submit, clear);
    form.append(label, actions);
    return form;
  }

  function home(root, context) {
    const entries = services.map(service => serviceCard(service, context));
    const status = el("p", "", "muted search-status");
    status.setAttribute("role", "status");
    const empty = el("p", "Pruebe con otra palabra o seleccione Ver todos.", "card");
    empty.hidden = true;

    const heading = el("h2", "Directorio de servicios");
    heading.id = "catalogo";
    heading.tabIndex = -1;
    const directory = el("section", "", "work-panel stack");
    directory.setAttribute("aria-labelledby", heading.id);
    const rows = el("div", "", "service-directory");
    rows.append(entries[0].card);
    const future = el("details");
    future.append(el("summary", "Otros servicios"), ...entries.slice(1).map(entry => entry.card));
    const finder = el("details");
    finder.append(el("summary", "Buscar en el catálogo"), search(entries, status, empty));
    const more = el("details");
    more.append(el("summary", "Más servicios y búsqueda"), finder, future);
    directory.append(heading, rows, more, status, empty);
    const title = Paso.ui.pageHead("Trámites en línea", "Oficina virtual");
    if (context.session.screen === "home") title.append(el("p", "Consiga un certificado para su taller."));
    root.append(title, Paso.ui.split(Paso.guide.introduction(context), directory));

  }

  Paso.home = home;
})();
