(() => {
  let cancel = null;

  function stop() {
    cancel?.();
  }

  function play(group, tier, update, { reportEnd = false } = {}) {
    stop();
    const audio = document.createElement("audio");
    let active = true;
    function finish(state) {
      if (!active) return;
      active = false;
      cancel = null;
      audio.onplaying = audio.onended = audio.onerror = null;
      audio.pause();
      update(state);
    }
    cancel = () => finish("idle");
    audio.onplaying = () => { if (active) update("playing"); };
    audio.onended = () => finish(reportEnd ? "ended" : "idle");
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

  function read(text, update, { reportEnd = false } = {}) {
    stop();
    const synth = window.speechSynthesis;
    const voices = synth?.getVoices().filter(voice => voice.localService && /^es($|[-_])/i.test(voice.lang)) ?? [];
    const voice = voices.find(v => v.lang === "es-CL") ?? voices[0];
    if (!voice || !window.SpeechSynthesisUtterance) { update("error"); return; }
    const speech = new SpeechSynthesisUtterance(text);
    speech.voice = voice;
    speech.lang = voice.lang;
    speech.rate = 0.9;
    const finish = state => {
      speech.onstart = speech.onend = speech.onerror = null;
      cancel = null;
      update(state);
    };
    cancel = () => { finish("idle"); synth.cancel(); };
    speech.onstart = () => update("playing");
    speech.onend = () => finish(reportEnd ? "ended" : "idle");
    speech.onerror = () => finish("error");
    update("loading");
    try { synth.speak(speech); } catch { finish("error"); }
  }

  window.addEventListener("pagehide", stop);
  document.addEventListener("visibilitychange", () => { if (document.hidden) stop(); });
  Paso.hintPlayer = { play, stop, read };
})();
