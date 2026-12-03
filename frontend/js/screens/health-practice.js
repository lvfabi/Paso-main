(() => {
  const { el, button } = Paso.ui;
  const officialGuide = "https://www.chileatiende.gob.cl/fichas/5241-certificado-de-afiliacion-a-fonasa";
  const tramoGuide = "https://www.chileatiende.gob.cl/momentos-de-vida/Acceder%2Ba%2Bsalud%2Bp%C3%BAblica";

  function externalLink(label, url) {
    const link = el("a", label);
    link.href = url;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    return link;
  }

  function healthPractice(root, index, update, exit) {
    root.append(button("← Volver a Salud", exit, "subtle"));
    const panel = el("section", "", "stack health-practice");
    panel.append(el("p", "Paso · Simulación con datos ficticios", "kicker"));
    const header = el("header", "", "practice-portal-header");
    header.append(el("strong", "Mi Fonasa"), el("span", index >= 2 ? "Perfil de práctica · Rosa" : "Portal de práctica"));
    panel.append(header);

    function page(title, instruction, hint) {
      panel.dataset.claraInstruction = instruction;
      if (hint) panel.dataset.claraHint = hint;
      panel.append(el("h1", title));
    }

    if (index === 0) {
      page("Servicios en línea", "Busque el botón «Ir a Mi Fonasa» para acceder a su información personal.",
        "Mi Fonasa es el acceso a su área personal. Pulse «Ir a Mi Fonasa».");
      const entry = el("div", "", "stack practice-portal-card");
      entry.append(el("h2", "Área personal"), el("p", "Consulte su información de afiliación y revise sus servicios."),
        button("Ir a Mi Fonasa", () => update(1), "primary"));
      panel.append(entry);
    } else if (index === 1) {
      page("Ingreso a Mi Fonasa", "En Mi Fonasa puede ingresar con ClaveÚnica. En Paso use el botón de práctica para entrar con el perfil ficticio de Rosa.",
        "Pulse «Continuar con ClaveÚnica de práctica». El perfil de Rosa ya está preparado.");
      const access = el("div", "", "stack practice-portal-card");
      access.append(el("h2", "Identificación"), el("p", "Para este ensayo, Rosa ya tiene un perfil preparado. No ingrese su RUN ni su contraseña."),
        button("Continuar con ClaveÚnica de práctica", () => update(2), "primary"));
      panel.append(access);
    } else if (index === 2) {
      page("Mi área personal", "Para consultar el tramo de Rosa, entre a la sección de afiliación.",
        "Busque «Mi información de afiliación». La sección de bonos sirve para revisar compras de atención.");
      const menu = el("nav", "", "health-practice-actions");
      menu.setAttribute("aria-label", "Servicios del área personal de práctica");
      const feedback = el("p");
      feedback.setAttribute("role", "status");
      menu.append(button("Mi información de afiliación", () => update(3)),
        button("Mis bonos", () => {
          feedback.textContent = "Aquí se revisan los bonos. Para ver el tramo, vuelva a «Mi información de afiliación».";
          Paso.assistant.correction(feedback.textContent);
        }));
      panel.append(el("p", "Elija el servicio que necesita."), menu, feedback);
    } else {
      page("Mi información de afiliación", "Ya llegó a la ficha de Rosa. En la fila «Tramo Fonasa» aparece la letra B. Puede volver al área personal o repetir la práctica.");
      const card = el("dl", "", "health-practice-card");
      card.append(el("dt", "Nombre de práctica"), el("dd", "Rosa"),
        el("dt", "Tramo Fonasa"), el("dd", "B"));
      const resources = el("div", "", "stack");
      resources.append(el("h2", "Cuando quiera hacerlo en el sitio real"),
        el("p", "Busque el acceso a Mi Fonasa y continúe con su ClaveÚnica. El menú dentro de la cuenta puede verse distinto al de esta práctica."),
        externalLink("Ver la guía de acceso a Mi Fonasa en ChileAtiende (otra pestaña)", officialGuide),
        externalLink("Conocer los tramos de Fonasa en ChileAtiende (otra pestaña)", tramoGuide));
      panel.append(card, resources, button("Repetir la práctica", () => update(0), "primary"));
    }

    if (index > 0) panel.append(button(index === 3 ? "← Volver al área personal" : "← Volver", () => update(index - 1), "subtle"));
    root.append(panel);
  }

  Paso.healthPractice = healthPractice;
})();
