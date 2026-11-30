(() => {
  const { el, button, list, pageHead, split } = Paso.ui;

  function receiptCard(receipt) {
    const card = el("article", "", "receipt stack");
    const title = el("h2", receipt.title);
    title.id = "certificado-" + receipt.folio;
    card.setAttribute("aria-labelledby", title.id);
    const download = button("Descargar documento de práctica", () => Paso.receipts.download(receipt), "primary");
    const data = list({ "Titular de práctica": receipt.holder, "Folio de la solicitud": receipt.folio });
    data.lastElementChild.id = "folio-" + receipt.folio;
    download.setAttribute("aria-describedby", title.id + " " + data.lastElementChild.id);
    card.append(el("p", "✓  Certificado emitido", "issued"), title,
      el("p", "Documento de práctica · Sin validez", "receipt-caption"), data, download);
    return card;
  }

  function file(root, context) {
    const { session } = context;
    const start = button("Iniciar solicitud", context.advance, "primary");
    const panel = el("section", "", "work-panel stack service-file");
    panel.append(el("h2", "Ficha del trámite"),
      list({
        "Para qué sirve": "Permite guardar una copia de su participación, asistencia o inscripción a un taller.",
        "Qué necesita": "El código y la ficha de persona ficticia que aparecerán en esta práctica.",
        "Qué recibirá": "Un certificado de práctica descargable con un folio para identificarlo."
      }), start);
    root.append(pageHead("Certificados de talleres", "Paso 1 de 6 · Servicio elegido"),
      split(Paso.guide.forStep(session, "ficha", [start]), panel),
      button("Repetir este paso", context.repeat, "subtle"));
  }

  function folder(root, context) {
    const { session } = context;
    root.append(pageHead("Mis solicitudes", "Oficina virtual"));
    const board = el("section", "", "work-panel stack");
    if (session.screen === "mission" && session.scenario.steps.length > 1 && session.index > 0 && !session.receipt) {
      const draft = el("div", "", "pending-file stack compact");
      draft.append(el("h2", "Solicitud en preparación"), el("p", "Certificados de talleres · Paso " + (session.index + 1) + " de 6"));
      board.append(draft);
    }
    board.append(el("h2", "Comprobantes de esta sesión"));
    if (session.receipts.length) {
      for (const receipt of [...session.receipts].reverse()) board.append(receiptCard(receipt));
    } else {
      board.append(el("p", "Aquí aparecerá su certificado cuando confirme la solicitud."));
    }
    if (session.screen === "home") board.append(button("Buscar un trámite", context.catalog, "primary"));
    else board.append(button("Retomar mi práctica", context.resume, "primary"));
    root.append(board);
  }

  Paso.office = { file, folder, receiptCard };
})();
