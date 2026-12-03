(() => {
  let cancel = null;
  let voiceId;
  let manual = false;
  try { voiceId = localStorage.getItem("paso.clara.voice"); } catch { /* Preferencia opcional. */ }
  try { manual = localStorage.getItem("paso.clara.voiceManual") === "true"; } catch { /* Preferencia opcional. */ }
  const identity = voice => voice.voiceURI || voice.name || voice.lang;
  // La API del navegador no informa el género. Solo se clasifican nombres
  // conocidos; una voz desconocida se puede escuchar y seleccionar manualmente.
  // Nombres de Azure: https://learn.microsoft.com/azure/ai-services/speech-service/language-support
  const female = voice => /catalina|dalia|elvira|ximena|salom[eé]|belkys|ramona|andrea|elena|beatriz|candela|carlota|larissa|nuria|renata|helena|sabina|hilda|paulina|m[oó]nica|female|femenina/i.test(voice.name || "");
  const male = voice => /lorenzo|gonzalo|emilio|manuel|jorge|cecilio|gerardo|liberto|luciano|pelayo|tomas|tom[aá]s|tristan|pablo|raul|ra[uú]l|diego|carlos|\bmale\b|masculin/i.test(voice.name || "");
  const natural = voice => /natural|neural|premium|enhanced/i.test(voice.name || "");
  const score = voice => (female(voice) ? 1000 : male(voice) ? -1000 : 0) + (natural(voice) ? 250 : 0)
    + (/^es[-_]CL$/i.test(voice.lang) ? 60 : /^es[-_](MX|AR|CO|PE|UY|US)$/i.test(voice.lang) ? 40 : 10) + (!voice.localService ? 20 : 0);
  function available() {
    return (window.speechSynthesis?.getVoices() ?? []).filter(voice => /^es(?:[-_]|$)/i.test(voice.lang)).sort((a, b) => score(b) - score(a));
  }
  function selectVoice(voices = available()) {
    const saved = voices.find(voice => identity(voice) === voiceId);
    if (manual && saved) return saved;
    const best = voices[0];
    return saved && best && score(saved) >= score(best) ? saved : best;
  }

  function stop() {
    cancel?.();
  }

  function play(group, tier, update, fallbackText) {
    stop();
    const audio = document.createElement("audio");
    let active = true;
    function finish(state) {
      if (!active) return;
      active = false;
      cancel = null;
      audio.onplaying = audio.onended = audio.onerror = null;
      audio.pause();
      if (state === "error" && fallbackText) read(fallbackText, update);
      else update(state);
    }
    cancel = () => finish("idle");
    audio.onplaying = () => { if (active) update("playing"); };
    audio.onended = () => finish("idle");
    audio.onerror = () => finish("error");
    update("loading");
    audio.src = "audio/" + group + "-" + tier + ".mp3";
    try {
      const started = audio.play();
      started?.catch(() => finish("error"));
    } catch {
      finish("error");
    }
  }

  function read(text, update, options = {}) {
    stop();
    const synth = window.speechSynthesis;
    if (!synth || !window.SpeechSynthesisUtterance) { update("error"); return; }
    let active = true, timer, speech;
    const finish = state => {
      if (!active) return;
      active = false;
      clearTimeout(timer);
      synth.removeEventListener?.("voiceschanged", ready);
      if (speech) speech.onstart = speech.onend = speech.onerror = null;
      cancel = null;
      update(state);
    };
    cancel = () => { finish("idle"); synth.cancel(); };
    function ready() {
      if (!active || speech) return;
      clearTimeout(timer);
      synth.removeEventListener?.("voiceschanged", ready);
      const voice = selectVoice();
      if (voice) {
        voiceId = identity(voice);
        try { localStorage.setItem("paso.clara.voice", voiceId); } catch { /* Se conserva durante esta sesión. */ }
      }
      speech = new SpeechSynthesisUtterance(text);
      if (voice) speech.voice = voice;
      speech.lang = voice?.lang || "es-CL";
      speech.rate = .96;
      speech.pitch = 1;
      speech.onstart = () => { if (active) update("playing"); };
      speech.onend = () => finish(options.reportEnd ? "ended" : "idle");
      speech.onerror = () => finish("error");
      try { synth.resume?.(); synth.speak(speech); } catch { finish("error"); }
    }
    update("loading");
    if (synth.getVoices().length) ready();
    else {
      synth.addEventListener?.("voiceschanged", ready);
      // Some mobile engines expose no voices until first use. Let the device
      // choose its default Spanish voice instead of refusing to speak.
      timer = setTimeout(ready, 500);
    }
  }

  window.addEventListener("pagehide", stop);
  document.addEventListener("visibilitychange", () => { if (document.hidden) stop(); });
  function controls() {
    const { el, button } = Paso.ui;
    const panel = el("section", "", "voice-settings stack");
    const label = el("label", "Voz de Clara"); label.htmlFor = "clara-voice";
    const select = el("select"); select.id = label.htmlFor;
    const status = el("p", "", "voice-settings-status"); status.setAttribute("role", "status");
    let sampling = false;
    const sample = button("Escuchar una muestra", () => {
      if (sampling) { stop(); return; }
      read("Hola, soy Clara. Estoy aquí para acompañarle. Vamos paso a paso, con tranquilidad. Si se equivoca, lo revisamos juntos.", state => {
        sampling = state === "loading" || state === "playing";
        sample.textContent = sampling ? "Detener muestra" : "Escuchar una muestra";
        status.textContent = state === "error" ? "La voz no está disponible en este momento. Puede volver a intentarlo." : "";
      });
    });
    function refresh() {
      const voices = available();
      select.replaceChildren();
      const automatic = el("option", "Voz recomendada"); automatic.value = ""; select.append(automatic);
      voices.forEach(voice => {
        const name = (voice.name || "Voz en español").replace(/^Microsoft\s+/i, "").replace(/\s+Online\b.*$/i, "");
        const option = el("option", name + (natural(voice) ? " · Natural" : ""));
        option.value = identity(voice); select.append(option);
      });
      select.value = manual && voices.some(v => identity(v) === voiceId) ? voiceId : "";
      const selected = selectVoice(voices);
      status.textContent = selected ? "Voz seleccionada: " + selected.name + "." : "Las voces se cargan desde su dispositivo. Pulse Escuchar una muestra para probar.";
    }
    select.addEventListener("change", () => {
      stop(); manual = Boolean(select.value); voiceId = select.value || undefined;
      try { localStorage.setItem("paso.clara.voiceManual", String(manual)); if (voiceId) localStorage.setItem("paso.clara.voice", voiceId); else localStorage.removeItem("paso.clara.voice"); } catch { /* Se recuerda durante la sesión. */ }
      refresh();
    });
    window.speechSynthesis?.addEventListener?.("voiceschanged", refresh);
    panel.append(label, select, sample, status); refresh();
    return panel;
  }
  Paso.hintPlayer = { play, stop, read, controls };
})();
