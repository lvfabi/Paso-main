(() => {
  const { el, button, list, pageHead } = Paso.ui;

  function documentTitle(title, word, tag) {
    const name = el(tag);
    const start = title.indexOf(word);
    name.append(title.slice(0, start), el("span", word, "document-word"), title.slice(start + word.length));
    return name;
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
          panel.dispatchEvent(new Event("paso-error", { bubbles: true }));
          if (lastFeedback && lastFeedback !== feedback) lastFeedback.textContent = "";
          lastFeedback = feedback;
          feedback.textContent = step.id === "documento"
            ? `Su objetivo es «${session.scenario.target}». Puede volver a elegir.`
            : step.id === "resultado"
              ? "Mire el estado y el número que aparecen en el comprobante."
              : session.missionId === "hogar" ? "Busque la cuenta de luz eléctrica." : "Ese servicio tiene otra función. Busque el que entrega documentos de talleres.";
        }
      }, "choice-row");
      control.setAttribute("aria-describedby", feedback.id);
      if (step.id !== "resultado") {
        const copy = el("span", "", "choice-copy");
        const description = el("span", (session.scenario.descriptions ?? Paso.mission.descriptions)[id], "choice-description");
        const title = step.id === "documento" ? documentTitle(label, (session.scenario.words ?? Paso.mission.certificateTypes)[id], "strong") : el("strong", label);
        copy.append(title, description);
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
    const entries = Object.entries(session.scenario.fields ?? Paso.mission.fields);
    const data = el("dl", "", "review-data");
    for (const [label, value] of [[session.scenario.documentLabel ?? "Certificado", session.scenario.target], ...entries.map(([key, name]) => [name, session.values[key]])]) {
      const row = el("div");
      row.append(el("dt", label), el("dd", value));
      data.append(row);
    }
    if (session.scenario.amount) panel.append(el("p", "Monto de práctica: " + session.scenario.amount + " · Simulación sin cobro real", "goal-note"));
    panel.append(data);
    const reference = el("details", "", "reference-details");
    reference.append(el("summary", "Consultar ficha"),
      list(Object.fromEntries(entries.map(([key, label]) => [label, session.scenario.profile[key]]))));
    const confirm = button(session.scenario.confirmLabel ?? "Confirmar y enviar", () => finish("confirmar"), "primary");
    confirm.setAttribute("aria-label", session.scenario.confirmLabel ?? "Confirmar y enviar solicitud");
    panel.append(reference, button("Corregir información", context.correct), confirm);
    return [confirm];
  }

  const panelTitles = {
    servicio: "Directorio de servicios", verificacion: "Ingreso al servicio",
    documento: "Su objetivo", formulario: "Complete la solicitud", refuerzo: "Revisión del correo",
    revision: "Borrador de la solicitud"
  };

  function mission(root, context) {
    const session = context.session;
    const step = Paso.state.current(session);
    const panel = el("section", "", "work-panel stack step-" + step.id);
    if (step.id === "resultado") {
      const receipt = Paso.office.receiptCard(session.receipt);
      const bulletin = session.scenario.secondaryDownload;
      if (bulletin) {
        const note = el("p", "", "bulletin-note");
        note.id = "aviso-boletin";
        note.setAttribute("role", "status");
        const secondary = button(bulletin.label, () => { note.textContent = bulletin.feedback; }, "subtle");
        secondary.setAttribute("aria-describedby", note.id);
        const downloads = el("div", "", "receipt-downloads");
        downloads.append(receipt.querySelector("button"), secondary);
        receipt.append(downloads, note);
      }
      panel.append(receipt);
    } else {
      panel.append(el("h2", panelTitles[step.id]));
    }
    if (step.id === "documento") {
      const goal = documentTitle(session.scenario.target, session.scenario.targetWord, "p");
      goal.className = "goal-note";
      panel.append(goal);
    } else if (!["formulario", "verificacion", "revision", "resultado"].includes(step.id)) panel.append(el("p", step.prompt));
    const finish = value => {
      const errors = Paso.state.submit(session, value);
      if (Object.keys(errors).length) return errors;
      if (step.id === "servicio" && !session.returnTo && session.missionId !== "hogar") context.openFile();
      else {
        if (step.kind === "review") Paso.receipts.issue(session);
        context.advance();
      }
      return errors;
    };
    let targets;
    if (step.kind === "fields") targets = Paso.practiceForm.render(panel, session, step, context);
    else if (step.kind === "review") targets = review(panel, session, context, finish);
    else if (step.id === "resultado") {
      const card = panel.firstElementChild;
      const question = el("section", "", "stack compact");
      question.hidden = true;
      question.append(el("p", (session.missionId === "hogar" ? "Pago simulado · Operación " : "Emitido · Folio ") + session.receipt.folio));
      targets = choices(question, session, step, finish);
      const next = button("Continuar a la pregunta", () => {
        card.hidden = next.hidden = true;
        question.hidden = false;
        const heading = root.querySelector("h1");
        heading.textContent = step.prompt;
        heading.focus();
      }, "primary");
      question.append(button("Volver al comprobante", () => {
        question.hidden = true;
        card.hidden = next.hidden = false;
        root.querySelector("h1").textContent = step.title;
        next.focus();
      }));
      panel.append(next, question);
    } else targets = choices(panel, session, step, finish);

    const exercise = session.scenario.steps.length === 1;
    const stage = exercise ? session.scenario.contextTitle : "Paso " + (session.index + 1) + " de 6 · Nivel " + session.level + " · " + Paso.mission.levels[session.level - 1].title;
    const isChallengeField = session.active.obstacle && step.usesChallenge && step.fields[session.fieldIndex] === session.scenario.challenge?.field;
    const guideKey = step.guide || (isChallengeField && session.scenario.guide) || step.id;
    const guide = Paso.guide.forStep(session, guideKey, targets);
    const tools = el("div", "", "actions practice-actions");
    tools.append(button("Repetir este paso", context.repeat, "subtle"), button("Empezar de nuevo", context.reset, "subtle"));
    root.append(pageHead(step.title, stage, exercise ? null : { current: session.index + 1, total: session.scenario.steps.length }),
      Paso.workspace.compose(session, step, guide, panel), tools);
  }
  Paso.practice = mission;
})();
