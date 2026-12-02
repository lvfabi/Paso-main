(() => {
  function issue(session) {
    if (session.receipt) return session.receipt;
    const number = String(session.receipts.length + 1).padStart(4, "0");
    const receipt = {
      folio: "PASO-" + number, title: session.scenario.target,
      missionId: session.missionId, amount: session.scenario.amount, holder: session.scenario.profile.nombre ?? session.scenario.profile.titular
    };
    session.receipt = receipt;
    session.receipts.push(receipt);
    return receipt;
  }

  function download(receipt) {
    const text = ["DOCUMENTO DE PRÁCTICA · SIN VALIDEZ", "Portal Ciudadano de Práctica", "",
      receipt.title, "Titular de práctica: " + receipt.holder,
      ...(receipt.amount ? ["Monto simulado: " + receipt.amount, "Sin cobro real"] : []),
      (receipt.amount ? "Número de operación: " : "Folio: ") + receipt.folio, "Estado: Emitido"].join("\n");
    const url = URL.createObjectURL(new Blob([text], { type: "text/plain;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = (receipt.amount ? "pago-simulado-" : "certificado-") + receipt.folio + ".txt";
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  Paso.receipts = { issue, download };
})();
