(() => {
  const { el, button } = Paso.ui;

  function sample(rows) {
    const figure = el("figure", "", "worked-example");
    figure.append(el("figcaption", "Ejemplo resuelto"));
    const list = el("ol");
    for (const [caption, value, change] of rows) {
      const item = el("li");
      const result = el("strong", value);
      if (change) {
        const index = value.indexOf(change);
        result.replaceChildren(value.slice(0, index), el("mark", change), value.slice(index + change.length));
      }
      item.append(el("span", caption, "example-caption"), result);
      list.append(item);
    }
    figure.append(list);
    return figure;
  }

  function disclosure(label, region, listener, closeLabel = label) {
    const control = button(label, () => {
      const open = region.hidden;
      region.hidden = !open;
      control.setAttribute("aria-expanded", String(open));
      control.textContent = open ? closeLabel : label;
      listener?.(open);
    });
    control.setAttribute("aria-controls", region.id);
    control.setAttribute("aria-expanded", "false");
    region.hidden = true;
    return control;
  }

  function frame(withVoice = false) {
    const guide = el("aside", "", "practice-guide stack");
    guide.setAttribute("aria-labelledby", "guide-heading");
    const heading = el("h2", withVoice ? "Clara, su guía" : "Guía de práctica");
    heading.id = "guide-heading";
    if (withVoice) {
      const header = el("div", "", "guide-heading");
      header.append(Paso.clara.portrait(), heading);
      guide.append(header);
    } else guide.append(heading);
    return guide;
  }

  function specimen() {
    const figure = el("figure", "", "document-sample");
    figure.append(el("figcaption", "Muestra de certificado · Sin validez"),
      el("strong", "Certificado de participación"), el("p", "Taller de lectura"),
      el("p", "Folio de ejemplo · EJ-028", "sample-folio"));
    return figure;
  }

  function introduction(context) {
    const guide = frame();
    if (context.session.screen !== "home") {
      guide.append(el("p", "Su práctica sigue abierta. Puede volver al punto donde la dejó."),
        button("Retomar mi práctica", context.resume, "primary"));
      return guide;
    }
    guide.append(el("p", "Elija qué quiere practicar hoy. Puede obtener un certificado de taller o pagar una cuenta de luz ficticia."),
      el("p", "Use los datos ficticios de Paso. Puede pedir ayuda, repetir o detenerse.", "guide-detail"));
    const example = specimen();
    example.id = "ejemplo-inicial";
    const toggle = disclosure("Ver un ejemplo", example, open => {
      if (open) context.recordIntroExample();
    }, "Ocultar ejemplo");
    if (window.matchMedia?.("(min-width: 60em)").matches) {
      example.hidden = false;
      toggle.setAttribute("aria-expanded", "true");
      toggle.textContent = "Ocultar ejemplo";
    }
    guide.append(toggle, example);
    return guide;
  }

  function stages(session) {
    const detail = el("details", "", "guide-stages");
    detail.append(el("summary", "Ver las seis etapas"));
    const list = el("ol");
    const names = session.missionId === "hogar" ? ["Cuenta", "Código", "Boleta", "Datos", "Revisión", "Comprobante"] : ["Servicio", "Verificación", "Documento", "Información", "Revisión", "Resultado"];
    names.forEach((name, index) => {
      const item = el("li", name);
      if (index === session.index) {
        item.setAttribute("aria-current", "step");
        item.append(el("strong", " · Paso actual"));
      }
      list.append(item);
    });
    detail.append(list);
    return detail;
  }

  function forStep(session, guideKey, targets) {
    const content = Paso.guidance.forStep(guideKey, session.scenario);
    const guide = frame(true);
    const direction = el("p", content.direction);
    direction.hidden = session.hiddenHelp;
    direction.className = "guide-direction";
    const source = el("small", "", "hint-source");
    const message = el("p", "", "guide-feedback");
    message.setAttribute("role", "status");
    const audioStatus = el("p", "", "audio-status");
    audioStatus.setAttribute("role", "status");
    const example = guideKey === "ficha" ? specimen() : sample(content.example);
    example.id = "ejemplo-paso";
    const exampleButton = disclosure("Ver un ejemplo", example, open => {
      if (open) session.active.aids.push("ejemplo");
    }, "Ocultar ejemplo");

    const panel = el("div", "", "guide-tools stack compact");
    panel.id = "ayudas";
    panel.hidden = true;
    panel.append(exampleButton, example);
    const highlight = enabled => targets.forEach(node => node.classList.toggle("guided", enabled));
    const showWord = enabled => targets.forEach(node => node.classList.toggle("hint-match", enabled));
    highlight(!direction.hidden && session.level === 1);

    const field = Paso.state.current(session).fields?.[session.fieldIndex];
    const key = guideKey + "/" + (field ?? "");
    if (session.hintKey !== key) {
      session.guideHints = {};
      session.active.lastHint = null;
    }
    session.hintKey = key;
    let tier = session.guideHints[key] ?? 0;
    let speaking = false;
    let explanation = false;
    let generation = 0;
    let adapted = null;
    function signal(afterSubmit = false) {
      const input = targets.find(node => node.tagName === "INPUT");
      return { ...Paso.hints.payload(session, guideKey, input?.value, afterSubmit), hints_used: tier };
    }
    function display(result) {
      if (!session.active.hintOrigins.includes(result.origin)) session.active.hintOrigins.push(result.origin);
      explanation = false;
      adapted = result;
      session.active.lastHint = result;
      message.textContent = result.message;
      source.textContent = (result.origin === "ai" ? "Pista adaptada a su intento" : "Pista revisada") + " · " + result.reason;
    }
    function adapt(afterSubmit = false, previous = "") {
      const current = ++generation;
      const data = signal(afterSubmit);
      data.previous_hint = previous || null;
      const step = Paso.state.current(session);
      const target = step.options?.find(([id]) => id === data.expected_value)?.[1];
      const observed = data.field && data.user_input && data.user_input !== data.expected_value;
      let literal;
      if (afterSubmit || tier === 2) {
        if (observed) literal = Paso.hints.local(data).message;
        else if (field) literal = "Pulse «Copiar» junto al dato de la ficha y después «Pegar» junto al campo.";
      } else if (tier === 3) {
        if (data.field) literal = "El campo debe quedar así: «" + data.expected_value + "».";
        else if (target) literal = "Seleccione «" + target + "».";
      }
      const fallback = { message: literal ?? content.hints[Math.max(0, tier - 1)], origin: "reviewed_fallback", reason: "Indicación para este paso." };
      if (literal) display(fallback);
      if (session.missionId === "hogar" || document.body.dataset.connected !== "true") return;
      Paso.scenarioProvider.hint(data, fallback).then(result => {
        if (current !== generation || !guide.isConnected || speaking || signal().user_input !== data.user_input) return;
        if (result.message !== previous && (result.message !== fallback.message || result.origin === "ai")) display(result);
      });
    }
    let failures = 0;
    guide.addEventListener("paso-error", () => {
      failures++;
      if (failures >= 2 && tier < 3) { Paso.hintPlayer.stop(); adapt(true); }
    });
    function showHint() {
      explanation = false;
      adapted = null;
      if (!session.active.hintOrigins.includes("reviewed_fallback")) session.active.hintOrigins.push("reviewed_fallback");
      source.textContent = "Pista revisada";
      panel.hidden = tier < 2;
      listen.textContent = "Escuchar a Clara";
      message.textContent = "Pista " + tier + " de 3. " + content.hints[tier - 1];
      if (tier >= 2) showWord(true);
      if (tier === 3) highlight(true);
    }
    function requestHint() {
      if (tier < content.hints.length) {
        tier += 1;
        session.active.hints.push(tier);
        session.guideHints[key] = tier;
      }
      showHint();
    }
    const nextHint = button("Dame una pista", () => {
      Paso.hintPlayer.stop();
      audioStatus.textContent = "";
      if (tier >= 3) {
        if (session.hiddenHelp) {
          session.hiddenHelp = false;
          showHint();
          adapt();
        }
        return;
      }
      const previous = adapted?.message ?? (tier ? content.hints[tier - 1] : "");
      session.active.lastHint = null;
      requestHint();
      adapt(false, previous);
      if (tier === 3) nextHint.setAttribute("aria-disabled", "true");
    }, "primary request-hint");
    const listen = button("Escuchar a Clara", () => {
      if (speaking) {
        Paso.hintPlayer.stop();
        return;
      }
      ++generation;
      const spoken = adapted;
      let counted = false;
      const update = state => {
        speaking = state === "loading" || state === "playing";
        listen.textContent = speaking ? "Detener voz" : "Escuchar a Clara";
        guide.classList.toggle("is-speaking", state === "playing");
        if (state === "playing" && !counted) {
          counted = true;
          session.active.aids.push(explanation ? "escucha de explicación" : tier ? "escucha de pista" : "escucha de indicación");
        }
        audioStatus.textContent = state === "error" ? "El audio no pudo reproducirse. Puede leer la pista y volver a escucharla." : "";
      };
      if (spoken) Paso.hintPlayer.read(spoken.message, update);
      else if (content.localVoice) Paso.hintPlayer.read(explanation ? content.explanation : tier ? content.hints[tier - 1] : content.direction, update);
      else Paso.hintPlayer.play(content.audioGroup, explanation ? "explicacion" : (tier || "indicacion"), update);
    }, "listen");
    const hintActions = el("div", "", "guide-actions hint-actions");
    hintActions.append(nextHint, listen);
    if (tier && !session.hiddenHelp) {
      showHint();
      if (session.active.lastHint) display(session.active.lastHint);
      if (tier === 3) nextHint.setAttribute("aria-disabled", "true");
    }

    panel.append(
      button("Ver otra explicación", () => {
        Paso.hintPlayer.stop();
        audioStatus.textContent = "";
        session.active.aids.push("explicación");
        ++generation; adapted = null; source.textContent = "";
        explanation = true;
        listen.textContent = "Escuchar a Clara";
        message.textContent = content.explanation;
      }),
      button("Intentarlo sin indicaciones", () => {
        Paso.hintPlayer.stop();
        session.active.aids.push("ocultar indicaciones");
        session.hiddenHelp = true;
        nextHint.removeAttribute("aria-disabled");
        explanation = false;
        listen.textContent = "Escuchar a Clara";
        direction.hidden = example.hidden = panel.hidden = true;
        exampleButton.setAttribute("aria-expanded", "false");
        exampleButton.textContent = "Ver un ejemplo";
        ++generation; adapted = null; source.textContent = "";
        highlight(false);
        showWord(false);
        audioStatus.textContent = message.textContent = "";
        nextHint.focus();
      })
    );
    if (session.scenario.steps.length > 1) panel.append(stages(session));
    guide.append(direction, hintActions, message, source, audioStatus, panel);
    return guide;
  }

  Paso.guide = { introduction, forStep };
})();
