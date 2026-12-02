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
    const fields = step.id === "refuerzo" ? step.fields : Object.keys(Paso.mission.fields);
    const active = step.fields?.[session.fieldIndex];
    const add = (key, label, value) => {
      const row = el("div", "", "sheet-row");
      const term = el("dt", label);
      if (key === active) {
        row.classList.add("sheet-current");
        term.append(el("span", "Copie este dato", "sheet-marker"));
      }
      row.append(term, el("dd", value));
      data.append(row);
    };
    fields.forEach(key => add(key, Paso.mission.fields[key], session.scenario.profile[key]));
    if (step.id === "verificacion") add("codigo", "Código de práctica", session.scenario.expected.codigo);
    sheet.append(header, data);
    return sheet;
  }

  function compose(session, step, guide, work) {
    const layout = split(guide, work);
    layout.classList.add("practice-workspace");
    layout.prepend(practiceSheet(session, step));
    const bar = el("div", "", "workspace-actions");
    bar.setAttribute("role", "group");
    bar.setAttribute("aria-label", "Ayuda de Clara");
    const hint = guide.querySelector(".request-hint");
    const ask = button("Pedir una pista", () => {
      showGuide(true);
      hint.click();
    }, "primary workspace-hint");
    const toggle = button("", () => showGuide(Boolean(session.guideCollapsed)));
    toggle.setAttribute("aria-controls", guide.id);
    function showGuide(show) {
      if (!show) Paso.hintPlayer.stop();
      session.guideCollapsed = !show;
      layout.classList.toggle("guide-collapsed", !show);
      toggle.setAttribute("aria-expanded", String(show));
      toggle.textContent = show ? "Ocultar ayuda de Clara" : "Mostrar ayuda de Clara";
    }
    showGuide(!session.guideCollapsed);
    bar.append(ask, toggle);
    layout.append(bar);
    return layout;
  }

  Paso.workspace = { compose };
})();
