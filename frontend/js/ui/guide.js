(() => {
  const { el, button } = Paso.ui;

  function sample(rows) {
    const figure = el("figure", "", "worked-example");
    figure.append(el("figcaption", "Ejemplo resuelto"));
    const list = el("ol");
    for (const [caption, value, change] of rows) {
      const item = el("li");
      const result = el("strong", value);
      if (change) {
        const index = value.indexOf(change);
        result.replaceChildren(value.slice(0, index), el("mark", change), value.slice(index + change.length));
      }
      item.append(el("span", caption, "example-caption"), result);
      list.append(item);
    }
    figure.append(list);
    return figure;
  }

  function disclosure(label, region, listener, closeLabel = label) {
    const control = button(label, () => {
      const open = region.hidden;
      region.hidden = !open;
      control.setAttribute("aria-expanded", String(open));
      control.textContent = open ? closeLabel : label;
      listener?.(open);
    });
    control.setAttribute("aria-controls", region.id);
    control.setAttribute("aria-expanded", "false");
    region.hidden = true;
    return control;
  }

  function frame() {
    const guide = el("aside", "", "practice-guide stack");
    guide.setAttribute("aria-labelledby", "guide-heading");
    const heading = el("h2", "Guía de práctica");
    heading.id = "guide-heading";
    guide.append(heading);
    return guide;
  }

  function specimen() {
    const figure = el("figure", "", "document-sample");
    figure.append(el("figcaption", "Muestra de certificado · Sin validez"),
      el("strong", "Certificado de participación"), el("p", "Taller de lectura"),
      el("p", "Folio de ejemplo · EJ-028", "sample-folio"));
    return figure;
  }

  function introduction(context) {
    const guide = frame();
    if (context.session.screen !== "home") {
      guide.append(el("p", "Su práctica sigue abierta. Puede volver al punto donde la dejó."),
        button("Retomar mi práctica", context.resume, "primary"));
      return guide;
    }
    guide.append(el("p", "Elija el servicio que entrega documentos. Su ficha le explicará cómo iniciar la solicitud."),
      el("p", "Use los datos ficticios de Paso. Puede pedir ayuda, repetir o detenerse.", "guide-detail"));
    const example = specimen();
    example.id = "ejemplo-inicial";
    const toggle = disclosure("Ver un ejemplo", example, open => {
      if (open) context.recordIntroExample();
    }, "Ocultar ejemplo");
    if (window.matchMedia?.("(min-width: 60em)").matches) {
      example.hidden = false;
      toggle.setAttribute("aria-expanded", "true");
      toggle.textContent = "Ocultar ejemplo";
    }
    guide.append(toggle, example);
    return guide;
  }

  function stages(session) {
    const detail = el("details", "", "guide-stages");
    detail.append(el("summary", "Ver las seis etapas"));
    const list = el("ol");
    ["Servicio", "Verificación", "Documento", "Información", "Revisión", "Resultado"].forEach((name, index) => {
      const item = el("li", name);
      if (index === session.index) {
        item.setAttribute("aria-current", "step");
        item.append(el("strong", " · Paso actual"));
      }
      list.append(item);
    });
    detail.append(list);
    return detail;
  }

  function forStep(session, guideKey, targets) {
    const content = Paso.guidance[guideKey];
    const guide = frame();
    const direction = el("p", content.direction);
    direction.hidden = session.hiddenHelp || session.level !== 1;
    const example = guideKey === "ficha" ? specimen() : sample(content.example);
    example.id = "ejemplo-paso";
    const exampleButton = disclosure("Ver un ejemplo", example, open => {
      if (open) session.active.aids.push("ejemplo");
    }, "Ocultar ejemplo");

    const panel = el("div", "", "guide-tools stack compact");
    panel.id = "ayudas";
    const helpButton = disclosure("Necesito ayuda", panel);
    const message = el("p", "", "guide-feedback");
    message.setAttribute("role", "status");
    const actions = el("div", "", "guide-actions");
    actions.append(helpButton, exampleButton);
    const highlight = enabled => targets.forEach(node => node.classList.toggle("guided", enabled));
    highlight(!direction.hidden);
    panel.append(
      button("Ver otra explicación", () => {
        session.active.aids.push("explicación");
        message.textContent = content.explanation;
      }),
      button("Pedir una pista", () => {
        const tier = Math.min(3, session.active.hints.length + 1);
        session.active.hints.push(tier);
        message.textContent = "Pista " + tier + " de 3. " + content.hints[tier - 1];
        if (tier === 3) highlight(true);
      }),
      button("Intentarlo sin indicaciones", () => {
        session.active.aids.push("ocultar indicaciones");
        session.hiddenHelp = true;
        direction.hidden = true;
        example.hidden = true;
        exampleButton.setAttribute("aria-expanded", "false");
        exampleButton.textContent = "Ver un ejemplo";
        panel.hidden = true;
        helpButton.setAttribute("aria-expanded", "false");
        highlight(false);
        message.textContent = "";
        helpButton.focus();
      }), message
    );
    guide.append(direction, actions, example, panel);
    if (session.scenario.steps.length > 1) panel.append(stages(session));
    return guide;
  }

  Paso.guide = { introduction, forStep };
})();
