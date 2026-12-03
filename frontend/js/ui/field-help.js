(() => {
  let active = null, sequence = 0;
  const copyPrompt = key => ({ codigo: "Copie el código del SMS", nombre: "Copie el nombre completo", documento: "Copie el número de inscripción", correo: "Copie el correo electrónico", cliente: "Copie el número de cliente" }[key] ?? "Copie este dato");
  function explanation(key, scenario) {
    const p = scenario.profile;
    return {
      codigo: "Un código de verificación por SMS llega como mensaje de texto al teléfono. Ejemplo en esta práctica: " + scenario.expected.codigo + ". Aquí el mensaje es simulado y no se envía a su teléfono. No lo comparta con otras personas.",
      nombre: "Es el nombre y los apellidos de quien solicita el documento. Ejemplo ficticio: " + (p.nombre ?? p.titular) + ". Escriba el nombre completo que aparece en la ficha.",
      documento: "En esta práctica es el número de inscripción en un taller. Ejemplo: " + p.documento + ". Permite identificar a la persona inscrita. No es un RUT ni una contraseña.",
      correo: "Es la dirección de correo donde podría recibir avisos o documentos. Ejemplo ficticio: " + p.correo + ". Incluye @ y un punto antes de com. Aquí no se envían correos.",
      cliente: "Identifica la cuenta de electricidad del domicilio. Se encuentra en la boleta como «Número de cliente». Ejemplo ficticio: " + p.cliente + ". Se usa para consultar y pagar la cuenta. No es el número de medidor.",
      titular: "Es la persona a cuyo nombre está la cuenta de luz. Ejemplo ficticio: " + p.titular + ". Se muestra para revisar el suministro; no necesita escribirlo para consultar esta cuenta.",
      direccion: "Es el lugar donde se entrega la electricidad. Ejemplo ficticio: " + p.direccion + ". Revise que corresponda a la vivienda cuya cuenta quiere pagar.",
      medidor: "Identifica el aparato que registra el consumo de electricidad. Ejemplo ficticio: " + p.medidor + ". No lo escriba en el campo Número de cliente.",
      periodo: "Es el mes de la cuenta que está revisando. Ejemplo: " + p.periodo + ". Permite reconocer qué consumo va a pagar.",
      vencimiento: "Es la fecha límite indicada para pagar esta boleta. Ejemplo: " + p.vencimiento + ". Revísela antes de confirmar.",
      monto: "Es el total de esta cuenta ficticia: " + scenario.amount + ". Compare el monto de la boleta con el resumen antes de confirmar. Aquí no se realiza ningún cobro.",
      cargo_fijo: "Es un cargo de la cuenta que no depende directamente de cuánta electricidad se consumió. El valor mostrado es solo un ejemplo ficticio.",
      energia: "Reúne los cargos de energía y distribución usados en este ejemplo. Es parte del total de la boleta. Los valores no representan una tarifa real.",
      iva: "Es el impuesto incluido en los valores de esta boleta ficticia. Ya forma parte del total; no tiene que sumarlo otra vez."
    }[key];
  }
  function close() {
    if (!active) return;
    active.trigger.setAttribute("aria-expanded", "false");
    active.trigger.removeAttribute("aria-describedby");
    active.tip.remove(); active = null;
  }
  function position() {
    if (!active) return;
    const { trigger, tip } = active;
    const rect = trigger.getBoundingClientRect();
    const bottomBar = document.querySelector(".bottom-menu").getBoundingClientRect();
    const bottom = bottomBar.height ? Math.min(innerHeight - 12, bottomBar.top - 10) : innerHeight - 12;
    const notice = document.querySelector(".notice").getBoundingClientRect();
    const top = Math.max(12, Math.min(notice.bottom + 8, innerHeight / 3));
    tip.style.width = Math.min(350, innerWidth - 24) + "px";
    tip.style.maxHeight = Math.max(120, bottom - top) + "px";
    const box = tip.getBoundingClientRect();
    tip.style.left = Math.max(12, Math.min(rect.left, innerWidth - box.width - 12)) + "px";
    const below = rect.bottom + 10;
    tip.style.top = Math.max(top, Math.min(bottom - box.height, below + box.height <= bottom ? below : rect.top - box.height - 10)) + "px";
  }
  function marker(key, scenario, label) {
    const message = explanation(key, scenario);
    if (!message) return document.createTextNode("");
    const trigger = Paso.ui.el("button", "?", "field-info"); trigger.type = "button";
    trigger.dataset.helpField = key;
    trigger.setAttribute("aria-label", "¿Para qué sirve " + label + "?");
    trigger.setAttribute("aria-expanded", "false");
    const id = "dato-ayuda-" + (++sequence);
    function open() {
      if (active?.trigger === trigger) return;
      close();
      const tip = Paso.ui.el("div", "", "field-tooltip");
      tip.id = id; tip.setAttribute("role", "tooltip");
      tip.append(Paso.ui.el("strong", label), Paso.ui.el("p", message));
      document.body.append(tip); active = { trigger, tip };
      trigger.setAttribute("aria-expanded", "true"); trigger.setAttribute("aria-describedby", id);
      position();
    }
    trigger.addEventListener("pointerenter", event => { if (event.pointerType !== "touch") open(); });
    trigger.addEventListener("pointerleave", event => { if (event.pointerType !== "touch" && active?.trigger === trigger) close(); });
    trigger.addEventListener("focus", () => { if (trigger.matches(":focus-visible")) open(); });
    trigger.addEventListener("blur", () => { if (active?.trigger === trigger) close(); });
    trigger.addEventListener("click", event => {
      event.stopPropagation();
      if (matchMedia("(hover: none)").matches && active?.trigger === trigger) close(); else open();
    });
    return trigger;
  }
  document.addEventListener("pointerdown", event => { if (active && !active.trigger.contains(event.target) && !active.tip.contains(event.target)) close(); });
  document.addEventListener("keydown", event => { if (event.key === "Escape") close(); });
  window.addEventListener("resize", close);
  window.addEventListener("scroll", event => { if (active && (!(event.target instanceof Node) || !active.tip.contains(event.target))) close(); }, true);
  Paso.fieldHelp = { marker, close, copyPrompt };
})();
