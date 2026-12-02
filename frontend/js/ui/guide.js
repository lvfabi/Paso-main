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
    guide.append(el("p", "Las tarjetas agrupan los trámites por lo que necesita hacer. Para obtener un comprobante, busque el servicio de certificados."),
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
    ["Servicio", "Verificación", "Documento", "Información", "Revisión", "Resultado"].forEach((name, index) => {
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
    direction.hidden = session.hiddenHelp || session.level !== 1;
    direction.className = "guide-direction";
    const invitation = el("p", "Puede pedirme una pista cuando lo necesite.", "guide-invitation");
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
    const helpButton = disclosure("Más opciones", panel);
    const actions = el("div", "", "guide-actions");
    actions.append(helpButton);
    panel.append(exampleButton, example);
    const highlight = enabled => targets.forEach(node => node.classList.toggle("guided", enabled));
    const showWord = enabled => targets.forEach(node => node.classList.toggle("hint-match", enabled));
    highlight(!direction.hidden);

    let tier = session.guideHints[content.audioGroup] ?? 0;
    let speaking = false;
    let explanation = false;
    function showHint() {
      explanation = false;
      listen.textContent = "Escuchar a Clara";
      message.textContent = "Pista " + tier + " de 3. " + content.hints[tier - 1];
      if (tier >= 2) showWord(true);
      if (tier === 3) highlight(true);
    }
    function requestHint() {
      if (tier < content.hints.length) {
        tier += 1;
        session.active.hints.push(tier);
        session.guideHints[content.audioGroup] = tier;
      }
      showHint();
    }
    const nextHint = button("Dame una pista", () => {
      Paso.hintPlayer.stop();
      audioStatus.textContent = "";
      requestHint();
    }, "request-hint");
    const listen = button("Escuchar a Clara", () => {
      if (speaking) {
        Paso.hintPlayer.stop();
        return;
      }
      if (!explanation) {
        if (tier) showHint();
        else if (direction.hidden) requestHint();
      }
      let counted = false;
      Paso.hintPlayer.play(content.audioGroup, explanation ? "explicacion" : (tier || "indicacion"), state => {
        speaking = state === "loading" || state === "playing";
        listen.textContent = speaking ? "Detener voz" : "Escuchar a Clara";
        guide.classList.toggle("is-speaking", state === "playing");
        if (state === "playing" && !counted) {
          counted = true;
          session.active.aids.push(explanation ? "escucha de explicación" : tier ? "escucha de pista" : "escucha de indicación");
        }
        audioStatus.textContent = state === "error" ? "El audio no pudo reproducirse. Puede leer la pista y volver a escucharla." : "";
      });
    }, "listen");
    const hintActions = el("div", "", "guide-actions hint-actions");
    hintActions.append(listen, nextHint);
    if (tier && !session.hiddenHelp) showHint();

    panel.append(
      button("Ver otra explicación", () => {
        Paso.hintPlayer.stop();
        audioStatus.textContent = "";
        session.active.aids.push("explicación");
        explanation = true;
        listen.textContent = "Escuchar a Clara";
        message.textContent = content.explanation;
      }),
      button("Intentarlo sin indicaciones", () => {
        Paso.hintPlayer.stop();
        session.active.aids.push("ocultar indicaciones");
        session.hiddenHelp = true;
        explanation = false;
        listen.textContent = "Escuchar a Clara";
        direction.hidden = example.hidden = panel.hidden = true;
        exampleButton.setAttribute("aria-expanded", "false");
        exampleButton.textContent = "Ver un ejemplo";
        helpButton.setAttribute("aria-expanded", "false");
        highlight(false);
        showWord(false);
        audioStatus.textContent = message.textContent = "";
        helpButton.focus();
      })
    );
    if (session.scenario.steps.length > 1) panel.append(stages(session));
    guide.append(invitation, direction, hintActions, message, audioStatus, actions, panel);
    return guide;
  }

  Paso.guide = { introduction, forStep };
})();
