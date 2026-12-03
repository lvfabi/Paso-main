(() => {
  const { el, button, split } = Paso.ui;

  function practiceSheet(session, step) {
    const sheet = el("aside", "", "practice-sheet");
    const heading = el("h2", "Ficha de práctica");
    heading.id = "titulo-ficha";
    sheet.setAttribute("aria-labelledby", heading.id);
    const header = el("div", "", "sheet-header");
    const icon = el("span", "", "sheet-icon");
    icon.setAttribute("aria-hidden", "true");
    const caption = el("div");
    caption.append(heading, el("p", "Datos ficticios"));
    header.append(icon, caption);
    const data = el("dl");
    const fields = step.id === "refuerzo" ? step.fields : Object.keys(session.scenario.fields ?? Paso.mission.fields);
    const active = step.fields?.[session.fieldIndex];
    const add = (key, label, value) => {
      const row = el("div", "", "sheet-row");
      const term = el("dt", label);
      if (key === active) {
        row.classList.add("sheet-current");
        term.append(el("span", "Copie este dato", "sheet-marker"));
      }
      row.append(term, el("dd", value));
      if (step.kind === "fields") {
        if (session.level === 1 && key !== active) row.classList.add("sheet-inactive");
        row.append(Paso.clipboard.copy(session, value, label));
      }
      data.append(row);
    };
    fields.forEach(key => add(key, (session.scenario.fields ?? Paso.mission.fields)[key], session.scenario.profile[key]));
    if (step.id === "verificacion") add("codigo", Paso.mission.fieldLabel(session.scenario, "codigo"), session.scenario.expected.codigo);
    sheet.append(header, data);
    return sheet;
  }

  function compose(session, step, guide, work) {
    const layout = split(guide, work);
    layout.classList.add("practice-workspace");
    layout.classList.toggle("household-fields", session.missionId === "hogar" && step.kind === "fields");
    layout.addEventListener("paso-error", () => guide.dispatchEvent(new Event("paso-error")));
    layout.prepend(practiceSheet(session, step));
    const heading = guide.querySelector("h2");
    const titleRow = el("div", "", "clara-title-row");
    heading.replaceWith(titleRow);
    const hide = button("Ocultar ayuda", () => {
      Paso.hintPlayer.stop();
      session.guideCollapsed = true;
      layout.classList.add("guide-collapsed");
      restore.focus();
    }, "guide-toggle");
    const restore = button("Mostrar a Clara", () => {
      session.guideCollapsed = false;
      layout.classList.remove("guide-collapsed");
      hide.focus();
    }, "guide-restore");
    for (const control of [hide, restore]) control.setAttribute("aria-controls", guide.id);
    hide.setAttribute("aria-expanded", "true");
    restore.setAttribute("aria-expanded", "false");
    const back = guide.querySelector(".panel-jump");
    back.textContent = "Ocultar ayuda";
    back.setAttribute("aria-label", "Ocultar ayuda y volver al trámite");
    titleRow.append(heading, hide, back);
    layout.classList.toggle("guide-collapsed", Boolean(session.guideCollapsed));
    layout.append(restore);
    Paso.mobileClara.mount(layout, guide, work);
    return layout;
  }

  Paso.workspace = { compose };
})();
