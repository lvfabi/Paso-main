(() => {
  const { el, button } = Paso.ui;
  const services = [
    { id: "certificados", title: "Pensión y Certificados", action: "Ver ficha de certificados", icon: "document",
      description: "Practique buscar un servicio, ingresar un código y obtener un certificado en línea." },
    { id: "hogar", title: "Cuentas del Hogar", action: "Practicar pago de luz", icon: "energy",
      description: "Practique elegir su cuenta de luz, ingresar el número de cliente y reconocer el comprobante de pago." },
    { id: "salud", title: "Salud", icon: "calendar", description: "Explore cómo pedir hora en un CESFAM o prestador de Fonasa y guardar el comprobante.",
      preview: ["Identificar el centro de atención y el canal de reserva disponible.", "Elegir la prestación y revisar los horarios disponibles.", "Revisar la fecha y confirmar la solicitud de hora.", "Guardar el comprobante de la reserva para la atención."] },
    { id: "banco", title: "Banco Seguro", icon: "bank", description: "Revisar movimientos, validar un destinatario y detectar mensajes sospechosos.",
      preview: ["Acceder por el canal habitual del banco.", "Revisar fechas, montos y movimientos de la cuenta ficticia.", "Comparar los datos del destinatario antes de confirmar.", "Reconocer un mensaje sospechoso y consultar por el canal habitual."] }
  ];

  function preview(root, service, context) {
    Paso.hintPlayer.stop();
    document.getElementById("home-shortcut").hidden = false;
    root.replaceChildren();
    if (context.session.demo) root.append(el("p", "Solo demostración · Datos de demostración"));
    root.append(Paso.ui.pageHead(service.title, "Próxima misión"));
    document.title = service.title + " · Paso";
    const steps = el("ol", "", "preview-steps");
    service.preview.forEach(text => steps.append(el("li", text)));
    root.append(el("p", "Este es el recorrido que practicará. Los canales disponibles dependen de la institución."), steps,
      button("Volver al mapa", () => {
        context.catalog();
        document.getElementById("abrir-" + service.id).focus();
      }));
    Paso.access.focusTitle(root);
  }

  function serviceCard(service, context, root) {
    const card = el("article", "", "card service-card");
    const info = el("div", "", "service-copy");
    const launch = button(service.action ?? "Ver recorrido de " + service.title, () => {
      if (service.preview) preview(root, service, context);
      else context.openFromCatalog(service.id);
    }, service.preview ? "subtle" : "primary");
    launch.id = "abrir-" + service.id;
    const icon = el("span", "", "service-icon " + service.icon);
    icon.setAttribute("aria-hidden", "true");
    const header = el("div", "", "mission-card-heading");
    header.append(icon, el("h3", service.title));
    info.append(header, el("p", service.preview ? "Próxima misión" : "Disponible · 3 niveles", "service-status"),
      el("p", service.description), launch);
    card.append(info);
    return { card, service };
  }

  function welcome() {
    const card = el("section", "", "welcome-clara");
    card.setAttribute("aria-label", "Bienvenida de Clara");
    const greeting = Paso.guidance.greeting;
    const status = el("p");
    status.setAttribute("role", "status");
    let playing = false;
    const listen = button("Escuchar a Clara", () => {
      if (playing) return Paso.hintPlayer.stop();
      Paso.hintPlayer.play("bienvenida", "indicacion", state => {
        playing = state === "playing" || state === "loading";
        listen.textContent = playing ? "Detener voz" : "Escuchar a Clara";
        status.textContent = state === "error" ? "Puede leer la bienvenida en esta tarjeta." : "";
      });
    });
    card.append(Paso.clara.portrait(), el("p", greeting), listen, status);
    return card;
  }

  function scoreboard(session) {
    const score = Paso.metrics.points(session.attempts);
    const count = new Set(Paso.metrics.finishedRuns(session.attempts).map(rows => rows[0].missionId)).size;
    const panel = el("section", "", "scoreboard");
    const progress = el("progress");
    progress.max = 250;
    progress.value = Math.min(score, 250);
    progress.setAttribute("aria-label", "Avance hacia el rango Autónomo");
    progress.setAttribute("aria-valuetext", score + " puntos. El rango Autónomo se alcanza con 250.");
    panel.append(el("h2", "Puntos de Autonomía"), el("strong", score + " pts · " + Paso.metrics.rank(score)),
      progress, el("p", count + " de 2 misiones disponibles completadas"));
    return panel;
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
    const entries = services.map(service => serviceCard(service, context, root));
    const status = el("p", "", "muted search-status");
    status.setAttribute("role", "status");
    const empty = el("p", "Pruebe con otra palabra o seleccione Ver todos.", "card");
    empty.hidden = true;

    const heading = el("h2", "Mapa de misiones");
    heading.id = "catalogo";
    heading.tabIndex = -1;
    const directory = el("section", "", "mission-map stack");
    directory.setAttribute("aria-labelledby", heading.id);
    const rows = el("div", "", "service-directory");
    rows.append(...entries.map(entry => entry.card));
    const finder = el("details");
    finder.append(el("summary", "Buscar en el mapa"), search(entries, status, empty));
    directory.append(heading, rows, finder, status, empty);
    root.append(Paso.ui.pageHead("Trámites en línea"), scoreboard(context.session), welcome(), directory,
      Paso.guide.introduction(context));
  }

  Paso.home = home;
})();
