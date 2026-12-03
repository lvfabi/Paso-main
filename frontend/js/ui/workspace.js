(() => {
  const { el, button, split } = Paso.ui;

  function bill(session, active = false, compact = false) {
    const { profile, amount } = session.scenario;
    const card = el("section", "", "household-bill stack");
    card.setAttribute("aria-label", "Boleta de luz ficticia");
    const masthead = el("header", "", "bill-masthead");
    masthead.append(el("p", "PASO · ELECTRICIDAD", "kicker"), el("h3", "Boleta de luz"),
      el("p", "N.º " + session.scenario.billNumber, "bill-number"),
      el("p", "EJEMPLO FICTICIO · SIN VALIDEZ", "bill-stamp"));
    card.append(masthead);
    const data = el("dl");
    const extra = el("dl");
    for (const [key, label, value] of [
      ["cliente", "Número de cliente", profile.cliente], ["titular", "Titular", profile.titular],
      ["direccion", "Dirección del suministro", profile.direccion], ["medidor", "Número de medidor", profile.medidor],
      ["periodo", "Período", profile.periodo], ["vencimiento", "Vencimiento", profile.vencimiento], ["monto", "Total a pagar", amount]
    ]) {
      const row = el("div", "", "bill-row");
      row.dataset.billField = key;
      const term = el("dt", label);
      term.append(Paso.fieldHelp.marker(key, session.scenario, label));
      row.append(term, el("dd", value));
      if (key === "cliente" && active) {
        if (session.level === 1) row.classList.add("sheet-current");
        row.append(Paso.clipboard.copy(session, value, label));
      }
      (compact && !["cliente", "medidor"].includes(key) ? extra : data).append(row);
    }
    card.append(data);
    const charges = el("dl", "", "bill-charges");
    for (const [label, value] of Object.entries(session.scenario.charges)) {
      const row = el("div", "", "bill-charge");
      const key = { "Cargo fijo": "cargo_fijo", "Energía y distribución": "energia", "IVA": "iva" }[label];
      const term = el("dt", label); term.append(Paso.fieldHelp.marker(key, session.scenario, label));
      row.append(term, el("dd", value)); charges.append(row);
    }
    const disclaimer = el("p", "Valores de ejemplo. No corresponde a una cuenta real ni permite pagar servicios.", "bill-disclaimer");
    const download = button("Descargar boleta ficticia", () => downloadBill(session), "bill-download");
    if (compact) {
      const details = el("details", "", "bill-details");
      details.append(el("summary", "Ver la boleta completa"), extra, charges, disclaimer, download);
      card.append(details);
    } else card.append(charges, disclaimer, download);
    return card;
  }

  function downloadBill(session) {
    const paper = bill(session);
    paper.querySelectorAll("button").forEach(node => node.remove());
    const html = '<!doctype html><html lang="es-CL"><meta charset="utf-8"><title>Boleta ficticia de luz</title><style>body{font:20px/1.5 system-ui;color:#17292B;max-width:700px;margin:40px auto;padding:24px}header{border-top:8px solid #0F5C55;border-bottom:2px solid #0F5C55}h3{font-size:32px}.bill-stamp{font-weight:bold;color:#0F5C55}.bill-row{padding:12px 0;border-bottom:1px solid #CFDDD8}dt{color:#42595B}dd{margin:0;font-weight:bold}.bill-charge{display:flex;justify-content:space-between;gap:20px}.bill-charges{padding:20px;background:#F3F7F5}.bill-disclaimer{font-weight:bold}</style>' + paper.outerHTML + '</html>';
    const url = URL.createObjectURL(new Blob([html], { type: "text/html;charset=utf-8" }));
    const link = el("a"); link.href = url; link.download = "boleta-ficticia-" + session.scenario.billNumber + ".html"; link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function practiceSheet(session, step) {
    const sheet = el("aside", "", "practice-sheet");
    const household = session.missionId === "hogar";
    const heading = el("h2", household ? "Su boleta de práctica" : "Ficha de práctica");
    heading.id = "titulo-ficha";
    sheet.setAttribute("aria-labelledby", heading.id);
    const header = el("div", "", "sheet-header");
    const icon = el("span", "", "sheet-icon");
    icon.setAttribute("aria-hidden", "true");
    const caption = el("div");
    caption.append(heading, el("p", "Datos ficticios"));
    header.append(icon, caption);
    if (household) {
      sheet.append(header, bill(session, step.fields?.includes("cliente"), true));
      return sheet;
    }
    const data = el("dl");
    const fields = step.id === "refuerzo" ? step.fields : Object.keys(session.scenario.fields ?? Paso.mission.fields);
    const active = step.fields?.[session.fieldIndex];
    const add = (key, label, value) => {
      const row = el("div", "", "sheet-row");
      const term = el("dt", label);
      term.append(Paso.fieldHelp.marker(key, session.scenario, label));
      if (key === active) {
        row.classList.add("sheet-current");
        term.append(el("span", Paso.fieldHelp.copyPrompt(key), "sheet-marker"));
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

  Paso.workspace = { compose, bill };
})();
