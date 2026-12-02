(() => {
  let cancel = null;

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

  function read(text, update) {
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
      const voices = synth.getVoices().filter(voice => /^es[-_]/i.test(voice.lang));
      const voice = voices.find(v => /^es[-_]CL$/i.test(v.lang)) ?? voices.find(v => v.localService) ?? voices[0];
      speech = new SpeechSynthesisUtterance(text);
      if (voice) speech.voice = voice;
      speech.lang = voice?.lang || "es-CL";
      speech.rate = .9;
      speech.onstart = () => { if (active) update("playing"); };
      speech.onend = () => finish("idle");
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
  Paso.hintPlayer = { play, stop, read };
})();
