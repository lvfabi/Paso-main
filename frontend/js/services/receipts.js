(() => {
  function issue(session) {
    if (session.receipt) return session.receipt;
    const number = String(session.receipts.length + 1).padStart(4, "0");
    const receipt = {
      folio: "PASO-" + number, title: session.scenario.target,
      holder: session.scenario.profile.nombre
    };
    session.receipt = receipt;
    session.receipts.push(receipt);
    return receipt;
  }

  function download(receipt) {
    const text = ["DOCUMENTO DE PRÁCTICA · SIN VALIDEZ", "Portal Ciudadano de Práctica", "",
      receipt.title, "Titular de práctica: " + receipt.holder,
      "Folio: " + receipt.folio, "Estado: Emitido"].join("\n");
    const url = URL.createObjectURL(new Blob([text], { type: "text/plain;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "certificado-" + receipt.folio + ".txt";
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  Paso.receipts = { issue, download };
})();
