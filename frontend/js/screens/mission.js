(() => {
  const { el, button, list, pageHead, split } = Paso.ui;

  function field(form, key, session) {
    const wrapper = el("div", "", "field");
    const control = el("input");
    control.id = "campo-" + key;
    control.name = key;
    control.value = session.draft?.[key] ?? session.values[key] ?? "";
    control.autocomplete = "off";
    control.spellcheck = false;
    if (key === "codigo") control.inputMode = "numeric";
    if (key === "correo") control.inputMode = "email";
    const label = el("label", Paso.mission.fields[key] ?? "Código de cuatro números");
    label.htmlFor = control.id;
    wrapper.append(label);
    const descriptions = key === "codigo" ? ["codigo-mensaje"] : [];
    if (key !== "codigo") {
      const reference = el("p", "Dato de la ficha · ", "field-reference");
      reference.id = control.id + "-dato";
      reference.append(el("strong", session.scenario.profile[key]));
      wrapper.append(reference);
      descriptions.push(reference.id);
    }
    const error = el("p", "", "error");
    error.id = control.id + "-error";
    descriptions.push(error.id);
    control.setAttribute("aria-describedby", descriptions.join(" "));
    wrapper.append(control, error);
    form.append(wrapper);
    return control;
  }

  function fields(panel, session, step, finish) {
    const verify = step.id === "verificacion";
    if (verify) {
      const message = el("section", "", "sample-message");
      message.append(el("h3", "Mensaje de verificación simulado"),
        el("p", "Su código de ingreso"), el("strong", session.scenario.expected.codigo, "verification-code"));
      message.querySelector(".verification-code").id = "codigo-mensaje";
      panel.append(message);
    }
    const form = el("form", "", "stack task-form");
    form.noValidate = true;
    form.append(el("h3", verify ? "Ingrese el código" : "Use estos datos de práctica"));
    const controls = step.fields.map(key => field(form, key, session));
    const submit = el("button", verify ? "Verificar código" : "Comprobar información", "primary");
    submit.type = "submit";
    form.append(submit);
    form.addEventListener("submit", event => {
      event.preventDefault();
      const values = Object.fromEntries(new FormData(form));
      const errors = finish(values);
      if (!Object.keys(errors).length) return;
      let first;
      for (const control of controls) {
        const key = control.name;
        const invalid = Boolean(errors[key]);
        const message = document.getElementById(control.id + "-error");
        let tip = Paso.mission.fieldMessages[key];
        const obstacle = session.scenario.challenge;
        if (invalid && session.active.obstacle && obstacle?.field === key &&
            values[key].trim() === obstacle.corrupt(session.scenario.expected[key])) tip = obstacle.feedback;
        message.textContent = invalid ? tip : "";
        if (invalid) {
          control.setAttribute("aria-invalid", "true");
          first ??= control;
        } else control.removeAttribute("aria-invalid");
      }
      first?.focus();
    });
    panel.append(form);
    const focusKey = session.active.obstacle ? session.scenario.challenge?.field : step.fields[0];
    return controls.filter(input => input.name === focusKey);
  }

  function choices(panel, session, step, finish) {
    const options = el("div", "", "choice-list");
    let lastFeedback;
    const expected = session.scenario.selections?.[step.id] ?? step.expected;
    const targets = [];
    for (const [id, label] of step.options) {
      const row = el("div", "", "choice-container");
      const feedback = el("p", "", "choice-feedback");
      feedback.id = "mensaje-" + id;
      feedback.setAttribute("role", "status");
      const control = button(label, () => {
        const errors = finish(id);
        if (errors.choice) {
          if (lastFeedback && lastFeedback !== feedback) lastFeedback.textContent = "";
          lastFeedback = feedback;
          feedback.textContent = step.id === "documento"
            ? "Revise el tipo de certificado que figura en su objetivo y elija ese documento."
            : step.id === "resultado"
              ? "Mire el estado y el número que aparecen en el comprobante."
              : "Ese servicio tiene otra función. Busque el que entrega documentos de talleres.";
        }
      }, "choice-row");
      control.setAttribute("aria-describedby", feedback.id);
      if (step.id !== "resultado") {
        const copy = el("span", "", "choice-copy");
        const description = el("span", Paso.mission.descriptions[id], "choice-description");
        copy.append(el("strong", label), description);
        const arrow = el("span", "→", "row-arrow");
        arrow.setAttribute("aria-hidden", "true");
        control.replaceChildren(copy, arrow);
        control.setAttribute("aria-label", label);
        description.id = "desc-" + id;
        control.setAttribute("aria-describedby", description.id + " " + feedback.id);
      }
      if (id === expected) targets.push(control);
      row.append(control, feedback);
      options.append(row);
    }
    panel.append(options);
    return targets;
  }

  function review(panel, session, context, finish) {
    const entries = Object.entries(Paso.mission.fields);
    panel.append(list({ "Documento solicitado": session.scenario.target,
      ...Object.fromEntries(entries.map(([key, label]) => [label, session.values[key]])) }));
    const reference = el("details", "", "reference-details");
    reference.append(el("summary", "Consultar la ficha de práctica"),
      list(Object.fromEntries(entries.map(([key, label]) => [label, session.scenario.profile[key]]))));
    const confirm = button("Confirmar y enviar solicitud", () => finish("confirmar"), "primary");
    panel.append(reference, button("Corregir información", context.correct), confirm);
    return [confirm];
  }

  const panelTitles = {
    servicio: "Directorio de servicios", verificacion: "Ingreso al servicio",
    documento: "Documentos disponibles", formulario: "Ficha del solicitante", refuerzo: "Revisión del correo",
    revision: "Borrador de la solicitud"
  };

  function mission(root, context) {
    const session = context.session;
    const step = Paso.state.current(session);
    const panel = el("section", "", "work-panel stack");
    if (step.id === "resultado") {
      panel.append(Paso.office.receiptCard(session.receipt), el("h3", "Para terminar la práctica"));
    } else {
      panel.append(el("h2", panelTitles[step.id]));
    }
    panel.append(el("p", step.prompt));
    if (step.id === "documento") {
      panel.append(el("p", "Su objetivo · " + session.scenario.target, "goal-note"));
    }
    const finish = value => {
      const errors = Paso.state.submit(session, value);
      if (Object.keys(errors).length) return errors;
      if (step.id === "servicio" && !session.returnTo) context.openFile();
      else {
        if (step.kind === "review") Paso.receipts.issue(session);
        context.advance();
      }
      return errors;
    };
    let targets;
    if (step.kind === "fields") targets = fields(panel, session, step, finish);
    else if (step.kind === "review") targets = review(panel, session, context, finish);
    else targets = choices(panel, session, step, finish);

    const exercise = session.scenario.steps.length === 1;
    const stage = exercise ? "Refuerzo de formulario" : "Paso " + (session.index + 1) + " de 6";
    const guideKey = step.guide || (step.usesChallenge && session.scenario.guide) || step.id;
    const guide = Paso.guide.forStep(session, guideKey, targets);
    const tools = el("div", "", "actions practice-actions");
    tools.append(button("Repetir este paso", context.repeat, "subtle"), button("Empezar de nuevo", context.reset, "subtle"));
    root.append(pageHead(step.title, stage + " · Nivel " + session.level + " · " + Paso.mission.levels[session.level - 1].title),
      split(guide, panel), tools);
  }
  Paso.practice = mission;
})();
