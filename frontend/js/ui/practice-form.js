(() => {
  const { el, button } = Paso.ui;

  function reference(key, session, verify) {
    if (session.missionId === "hogar") {
      const card = Paso.workspace.bill(session, true, true);
      card.classList.add("field-reference", "bill-reference");
      return card;
    }
    if (verify) {
      const message = el("div", "", "sample-message");
      message.append(el("p", "SMS simulado · Mensaje de texto en su teléfono"), el("strong", session.scenario.expected[key], "verification-code"));
      return message;
    }
    const card = el("div", "", "field-reference");
    const value = session.scenario.profile[key];
    const sample = el("strong", value);
    if (key === "correo") {
      const at = value.indexOf("@") + 1;
      sample.replaceChildren(value.slice(0, at), el("wbr"), value.slice(at));
    }
    card.append(el("span", Paso.fieldHelp.copyPrompt(key)), sample);
    return card;
  }

  function render(panel, session, step, context) {
    const index = session.fieldIndex;
    const key = step.fields[index];
    const total = step.fields.length;
    const verify = key === "codigo";
    const labelText = Paso.mission.fieldLabel(session.scenario, key);
    const form = el("form", "", "stack task-form");
    form.noValidate = true;
    const count = el("h3", `Dato ${index + 1} de ${total}`, "field-count");
    count.tabIndex = -1;
    count.id = "dato-actual";
    if (total > 1) {
      const toolbar = el("div", "", "field-toolbar");
      toolbar.append(count);
      form.append(toolbar);
    }

    const card = reference(key, session, verify);
    const input = el("input");
    const placeholders = {
      titular: "Copie el titular de la boleta", cliente: "Escriba el número de cliente",
      nombre: "Escriba el nombre de la ficha",
      documento: "Copie el documento con guion",
      correo: "Escriba el correo de la ficha",
      codigo: "Escriba los cuatro números"
    };
    input.placeholder = placeholders[key];
    input.name = key;
    input.id = "campo-" + key;
    input.value = session.draft[key] ?? session.values[key] ?? "";
    input.autocomplete = "off";
    input.spellcheck = false;
    if (verify || key === "cliente") input.inputMode = "numeric";
    if (key === "correo") input.inputMode = "email";
    const label = el("label", labelText);
    label.htmlFor = input.id;
    const labelRow = el("div", "", "field-label-row");
    labelRow.append(label, Paso.fieldHelp.marker(key, session.scenario, labelText));
    const error = el("p", "", "error");
    card.id = input.id + "-dato";
    error.id = input.id + "-error";
    input.setAttribute("aria-describedby", [card.id, error.id].join(" "));
    const field = el("div", "", "field");
    const edit = el("div", "", "paste-row");
    const status = el("p", "", "paste-status");
    status.setAttribute("role", "status");
    input.addEventListener("input", () => {
      session.active.lastInput = input.value;
      session.active.lastActivityAt = Date.now();
    });
    edit.append(input, Paso.clipboard.paste(session, input, status));
    field.append(labelRow, edit, error, status);
    const helpActions = el("div", "", "field-help-actions");
    helpActions.append(button("Pedir ayuda", () => document.querySelector('[data-nav="help"]').click(), "help-button"));
    field.append(helpActions);
    if (session.missionId !== "hogar") card.append(Paso.clipboard.copy(session, session.scenario.expected[key], labelText));
    if (!verify && total === 1 && session.missionId !== "hogar") card.firstElementChild.textContent = Paso.fieldHelp.copyPrompt(key);
    form.append(card, field);
    if (verify) form.prepend(el("p", "En una verificación por SMS, recibiría un mensaje en su teléfono. Aquí lo mostramos en pantalla: no enviaremos ningún SMS real.", "sms-context"));

    let security;
    const securityError = el("p", "", "error");
    if (step.security) {
      const check = el("label", "", "security-check");
      security = el("input"); security.type = "checkbox"; security.name = "seguridad";
      security.checked = session.draft.seguridad === "on";
      securityError.id = "seguridad-error";
      security.setAttribute("aria-describedby", securityError.id);
      check.append(security, el("span", "Completar validación de seguridad de práctica"));
      security.addEventListener("change", () => { session.draft.seguridad = security.checked ? "on" : ""; securityError.textContent = ""; security.removeAttribute("aria-invalid"); });
      form.append(check, el("p", "Casilla de práctica. No es una verificación real de CGE.", "muted"), securityError);
    }

    const last = index + 1 === total;
    const submit = el("button", step.submitLabel ?? (verify ? "Verificar código" : last ? "Comprobar información" : "Siguiente dato"), "primary");
    submit.type = "submit";
    const actions = el("div", "", "actions field-actions");
    actions.append(submit);
    if (index > 0) {
      const previous = button("Volver un paso", () => {
        Paso.state.previousField(session, input.value);
        context.fieldChanged(false);
      });
      actions.append(previous);
    }
    form.append(actions);
    form.addEventListener("submit", event => {
      event.preventDefault();
      if (security && !security.checked) {
        session.draft[key] = input.value;
        securityError.textContent = "Revisemos juntos. Falta marcar la validación de seguridad de práctica. Su número de cliente sigue escrito.";
        securityError.setAttribute("role", "alert");
        security.setAttribute("aria-invalid", "true"); security.focus();
        panel.dispatchEvent(new Event("paso-error", { bubbles: true }));
        return;
      }
      const errors = Paso.state.submitField(session, input.value);
      if (errors[key]) {
        const obstacle = session.scenario.challenge;
        const baseline = session.active.obstacle && obstacle?.field === key &&
          input.value.trim() === obstacle.corrupt(session.scenario.expected[key]);
        if (document.activeElement === input) error.setAttribute("role", "alert");
        else error.removeAttribute("role");
        const missingDigits = verify && /^\d{0,3}$/.test(input.value.trim()) ? 4 - input.value.trim().length : 0;
        const detailed = Paso.hints.local(Paso.hints.payload(session, step.guide || step.id, input.value, true));
        const meter = key === "cliente" && input.value.trim() === session.scenario.profile.medidor;
        const explanation = meter ? "Escribió el número de medidor. Busque «Número de cliente» en la boleta y escriba " + session.scenario.expected.cliente + "."
          : missingDigits ? `Faltan ${missingDigits} ${missingDigits === 1 ? "número" : "números"} en el código. Revise la ficha y complete los cuatro.` : baseline ? obstacle.feedback : detailed.message;
        const message = "Revisemos juntos. " + explanation;
        if (error.textContent !== message) error.textContent = message;
        input.setAttribute("aria-invalid", "true");
        input.focus();
        panel.dispatchEvent(new Event("paso-error", { bubbles: true }));
      } else if (session.active.completed) context.advance();
      else context.fieldChanged();
    });
    panel.append(form);
    return [input];
  }

  Paso.practiceForm = { render };
})();
