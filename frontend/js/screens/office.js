(() => {
  const { el, button, list, pageHead } = Paso.ui;

  function receiptCard(receipt) {
    const card = el("article", "", "receipt stack");
    const title = el("h2", receipt.title);
    title.id = "certificado-" + receipt.folio;
    card.setAttribute("aria-labelledby", title.id);
    const download = button(receipt.amount ? "Descargar comprobante" : "Descargar certificado", () => Paso.receipts.download(receipt), "primary");
    const data = el("p", receipt.amount ? "Número de operación · " : "Folio · ");
    data.append(el("strong", receipt.folio));
    data.lastElementChild.id = "folio-" + receipt.folio;
    download.setAttribute("aria-label", "Descargar documento de práctica");
    download.setAttribute("aria-describedby", title.id + " " + data.lastElementChild.id);
    card.append(el("p", receipt.amount ? "✓ Pago simulado completado" : "✓  Certificado emitido", "issued"), title,
      el("p", receipt.amount ? receipt.amount + " · Simulación sin cobro real" : "Documento de práctica · Sin validez", "receipt-caption"), data, download);
    if (receipt.cliente) data.before(list({ "Número de cliente ficticio": receipt.cliente, "Dirección": receipt.direccion, "Medio de pago": receipt.medio }));
    return card;
  }

  function file(root, context) {
    const { session } = context;
    const start = button("Iniciar solicitud", context.advance, "primary");
    const panel = el("section", "", "work-panel stack service-file");
    panel.append(el("h2", "Ficha del trámite"),
      list({
        "Para qué sirve": "Acreditar una actividad de taller.",
        "Qué necesita": "El código y la ficha ficticia de Paso.",
        "Qué recibirá": "Un certificado con folio."
      }), start);
    root.append(pageHead("Certificados de talleres", "Paso 1 de 6 · Servicio elegido", { current: 1, total: session.scenario.steps.length }),
      Paso.workspace.compose(session, Paso.state.current(session), Paso.guide.forStep(session, "ficha", [start]), panel),
      button("Repetir este paso", context.repeat, "subtle practice-actions"));
  }

  function folder(root, context) {
    const { session } = context;
    root.append(pageHead("Mis documentos", "SU ESPACIO DE PRÁCTICA"));
    const board = el("section", "", "work-panel stack");
    if (session.screen === "mission" && session.scenario.steps.length > 1 && session.index > 0 && !session.receipt) {
      const draft = el("div", "", "pending-file stack compact");
      draft.append(el("h2", "Solicitud en preparación"), el("p", (session.missionId === "hogar" ? "Cuentas del Hogar · Paso " : "Certificados de talleres · Paso ") + (session.index + 1) + " de 6"));
      board.append(draft);
    }
    board.append(el("h2", "Comprobantes de esta sesión"));
    if (session.receipts.length) {
      for (const receipt of [...session.receipts].reverse()) board.append(receiptCard(receipt));
    } else {
      board.append(el("p", "Aún no tiene documentos. Al terminar una práctica, podrá encontrar y descargar aquí su comprobante."));
    }
    if (session.screen === "home") board.append(button("Buscar un trámite", context.catalog, "primary"));
    else board.append(button("Retomar mi práctica", context.resume, "primary"));
    root.append(board);
  }

  Paso.office = { file, folder, receiptCard };
})();
