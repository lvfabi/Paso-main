(() => {
  const { el, button } = Paso.ui;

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
    const guide = frame(true);
    guide.classList.add("home-guide");
    guide.classList.add("welcome-clara");
    const welcome = Paso.guidance.greeting;
    const audioStatus = el("p", "", "audio-status"); audioStatus.setAttribute("role", "status");
    const listen = button("Escuchar", () => {
      Paso.clara.gesture("explain");
      Paso.hintPlayer.play("bienvenida", "indicacion", state => {
        guide.classList.toggle("is-speaking", state === "playing");
        audioStatus.textContent = state === "error" ? "Puede leer mi mensaje. La voz no está disponible en este equipo en este momento." : "";
      }, welcome);
    }, "listen");
    guide.append(el("p", welcome, "guide-direction"), listen, audioStatus);
    if (context.session.screen !== "home") {
      guide.append(button("Retomar mi práctica", context.resume, "primary"));
      return guide;
    }
    guide.append(el("p", "Use la ficha de práctica. Sus datos reales no son necesarios.", "guide-detail"));
    const example = specimen();
    example.id = "ejemplo-inicial";
    const toggle = disclosure("Ver un ejemplo", example, open => {
      if (open) context.recordIntroExample();
    }, "Ocultar ejemplo");
    guide.append(toggle, example);
    return guide;
  }

  function forStep(session, guideKey, targets) {
    const content = Paso.guidance.forStep(guideKey, session.scenario);
    const guide = frame(true);
    const field = Paso.state.current(session).fields?.[session.fieldIndex];
    const initial = field ? Paso.guidance.fieldDirection(Paso.mission.fieldLabel(session.scenario, field)) : content.direction;
    const direction = el("p", initial);
    direction.hidden = session.hiddenHelp;
    direction.className = "guide-direction";
    const source = el("small", "", "hint-source");
    const message = el("p", "", "guide-feedback");
    message.setAttribute("role", "status");
    const audioStatus = el("p", "", "audio-status");
    audioStatus.setAttribute("role", "status");
    const highlight = enabled => targets.forEach(node => node.classList.toggle("guided", enabled));
    const showWord = enabled => targets.forEach(node => node.classList.toggle("hint-match", enabled));
    highlight(!direction.hidden && session.level === 1);

    const key = guideKey + "/" + (field ?? "");
    if (session.hintKey !== key) {
      session.guideHints = {};
      session.active.lastHint = null;
    }
    session.hintKey = key;
    let tier = session.guideHints[key] ?? 0;
    let speaking = false;
    let generation = 0;
    let adapted = null;
    function signal(afterSubmit = false) {
      const input = targets.find(node => node.tagName === "INPUT");
      return { ...Paso.hints.payload(session, guideKey, input?.value, afterSubmit), hints_used: tier };
    }
    function display(result) {
      if (!session.active.hintOrigins.includes(result.origin)) session.active.hintOrigins.push(result.origin);
      adapted = result;
      session.active.lastHint = result;
      message.textContent = result.message;
      source.textContent = (result.origin === "ai" ? "Pista adaptada a su intento" : "Pista revisada");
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
        else if (target && !content.hints[2].includes(target)) literal = "Seleccione «" + target + "».";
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
      Paso.clara.gesture("review");
      failures++;
      if (failures >= 2 && tier < 3) { Paso.hintPlayer.stop(); adapt(true); }
    });
    function showHint() {
      adapted = null;
      if (!session.active.hintOrigins.includes("reviewed_fallback")) session.active.hintOrigins.push("reviewed_fallback");
      source.textContent = "Pista revisada";
      nextHint.textContent = "Otra pista";
      listen.textContent = "Escuchar a Clara";
      message.textContent = "Pista " + tier + " de 3. " + content.hints[tier - 1];
      if (tier >= 2) showWord(true);
      if (tier === 3) highlight(true);
    }
    function requestHint() {
      Paso.clara.gesture("explain");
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
      if (tier >= 3) return;
      const previous = adapted?.message ?? (tier ? content.hints[tier - 1] : "");
      session.active.lastHint = null;
      requestHint();
      adapt(false, previous);
      if (tier === 3) nextHint.setAttribute("aria-disabled", "true");
      listen.click();
    }, "primary request-hint");
    const listen = button("Escuchar a Clara", () => {
      if (speaking) {
        Paso.hintPlayer.stop();
        return;
      }
      ++generation;
      const spoken = adapted;
      Paso.clara.gesture("explain");
      let counted = false;
      const update = state => {
        speaking = state === "loading" || state === "playing";
        listen.textContent = speaking ? "Detener voz" : "Escuchar a Clara";
        guide.classList.toggle("is-speaking", state === "playing");
        if (state === "playing" && !counted) {
          counted = true;
          session.active.aids.push(tier ? "escucha de pista" : "escucha de indicación");
        }
        audioStatus.textContent = state === "error" ? "El audio no pudo reproducirse. Puede leer la pista y volver a escucharla." : "";
      };
      if (spoken) Paso.hintPlayer.read(spoken.message, update);
      else if (field && !tier) Paso.hintPlayer.play("campo-" + field, "indicacion", update, initial);
      else if (content.localVoice) Paso.hintPlayer.read(tier ? content.hints[tier - 1] : initial, update);
      else Paso.hintPlayer.play(content.audioGroup, (tier || "indicacion"), update, tier ? content.hints[tier - 1] : initial);
    }, "listen");
    const hintActions = el("div", "", "guide-actions hint-actions");
    hintActions.append(nextHint, listen);
    if (tier && !session.hiddenHelp) {
      showHint();
      if (session.active.lastHint) display(session.active.lastHint);
      if (tier === 3) nextHint.setAttribute("aria-disabled", "true");
    }

    guide.append(direction, hintActions, message, source, audioStatus);
    return guide;
  }

  function results(session) {
    const content = Paso.guidance.resultGuide(session);
    const guide = frame(true);
    guide.classList.add("result-guide");
    const text = el("p", content.direction, "guide-direction");
    const status = el("p", "", "audio-status");
    status.setAttribute("role", "status");
    const source = el("small", "Orientación revisada", "hint-source");
    let tier = 0;
    let speaking = false;
    const next = button("Dame una pista", () => {
      if (tier >= content.hints.length) return;
      Paso.hintPlayer.stop();
      text.textContent = content.hints[tier++];
      text.setAttribute("role", "status");
      next.textContent = "Otra pista";
      if (tier === content.hints.length) next.setAttribute("aria-disabled", "true");
    }, "primary request-hint");
    const listen = button("Escuchar a Clara", () => {
      if (speaking) return Paso.hintPlayer.stop();
      Paso.hintPlayer.play(content.audioGroup, tier || "indicacion", state => {
        speaking = state === "loading" || state === "playing";
        listen.textContent = speaking ? "Detener voz" : "Escuchar a Clara";
        guide.classList.toggle("is-speaking", state === "playing");
        status.textContent = state === "error" ? "Puede leer la indicación en esta tarjeta." : "";
      }, text.textContent);
    }, "listen");
    const actions = el("div", "", "guide-actions hint-actions");
    actions.append(next, listen);
    guide.append(text, actions, source, status);
    return guide;
  }

  Paso.guide = { introduction, forStep, results };
})();
