(() => {
  function copy(session, value, label) {
    const group = Paso.ui.el("span", "", "copy-control");
    const status = Paso.ui.el("span", "", "copy-status");
    status.setAttribute("role", "status");
    let timer;
    const caption = label.includes("SMS") ? "Copiar código" : label === "Número de cliente" ? "Copiar cliente" : "Copiar";
    const control = Paso.ui.button(caption, () => {
      session.clipboard = value;
      try { navigator.clipboard?.writeText(value)?.catch(() => {}); } catch { /* El portapapeles interno sigue disponible. */ }
      control.textContent = "✓ Copiado";
      status.textContent = label + " copiado.";
      clearTimeout(timer);
      timer = setTimeout(() => { control.textContent = caption; status.textContent = ""; }, 1800);
    });
    control.setAttribute("aria-label", "Copiar " + label);
    group.append(control, status);
    return group;
  }

  function paste(session, input, status) {
    return Paso.ui.button("Pegar", () => {
      if (session.clipboard == null) status.textContent = "Primero pulse Copiar junto a un dato de la ficha.";
      else {
        input.value = session.clipboard;
        input.dispatchEvent(new Event("input", { bubbles: true }));
        status.textContent = "Dato de práctica pegado.";
      }
      input.focus();
    });
  }
  Paso.clipboard = { copy, paste };
})();
