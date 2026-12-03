(() => {
  const root = document.getElementById("contenido");
  const assistant = document.getElementById("clara-assistant");
  const launcher = document.getElementById("clara-launcher");
  const panel = document.getElementById("clara-panel");
  const message = document.getElementById("clara-message");
  const audioStatus = document.getElementById("clara-audio-status");
  const listen = document.getElementById("clara-listen");
  const hint = document.getElementById("clara-hint");
  let audioActive = false;
  let feedbackTimer;
  let correctionVisible = false;

  function guidance() {
    const screen = root.querySelector("[data-clara-instruction]");
    return screen?.dataset ?? {
      claraInstruction: "Está en " + root.querySelector("h1").textContent +
        ". Puede usar los botones de esta pantalla para continuar o volver a Inicio."
    };
  }

  function show(open, focus = false) {
    clearTimeout(feedbackTimer);
    correctionVisible = false;
    panel.hidden = !open;
    launcher.setAttribute("aria-expanded", String(open));
    if (open && focus) listen.focus();
    if (!open && (focus || panel.contains(document.activeElement))) launcher.focus();
  }

  function refresh() {
    const data = guidance();
    correctionVisible = false;
    clearTimeout(feedbackTimer);
    message.textContent = data.claraInstruction;
    hint.hidden = !data.claraHint;
    audioStatus.textContent = "";
  }

  function play(text, audioGroup, autoClose = false) {
    const update = state => {
      audioActive = state === "loading" || state === "playing";
      assistant.classList.toggle("is-speaking", state === "playing");
      listen.textContent = audioActive ? "Detener voz" : "Escuchar instrucciones";
      audioStatus.textContent = state === "error" ? "La voz no está disponible. Puede leer la ayuda aquí." : "";
      if (autoClose && state === "ended" && correctionVisible) {
        feedbackTimer = setTimeout(() => show(false), 1000);
      }
    };
    if (audioGroup) Paso.hintPlayer.play(audioGroup, "indicacion", update, { reportEnd: true });
    else Paso.hintPlayer.read(text, update, { reportEnd: true });
  }

  function close() {
    Paso.hintPlayer.stop();
    show(false, true);
  }

  function openHint() {
    Paso.hintPlayer.stop();
    const data = guidance();
    show(true, true);
    message.textContent = data.claraHint || data.claraInstruction;
  }

  function correction(text) {
    show(true);
    correctionVisible = true;
    message.textContent = text;
    play(text, null, true);
  }

  launcher.onclick = () => {
    if (!panel.hidden) return close();
    refresh();
    show(true, true);
  };
  document.getElementById("clara-close").onclick = close;
  panel.addEventListener("keydown", event => {
    if (event.key === "Escape") close();
  });

  listen.onclick = () => {
    if (audioActive) return Paso.hintPlayer.stop();
    clearTimeout(feedbackTimer);
    correctionVisible = false;
    const data = guidance();
    const audioGroup = message.textContent === data.claraInstruction ? data.claraAudio : null;
    play(message.textContent, audioGroup);
  };
  hint.onclick = openHint;

  Paso.assistant = { refresh, openHint, correction };
})();
