(() => {
  let cancel = null;

  function stop() {
    cancel?.();
  }

  function play(group, tier, update) {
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

  window.addEventListener("pagehide", stop);
  document.addEventListener("visibilitychange", () => { if (document.hidden) stop(); });
  Paso.hintPlayer = { play, stop };
})();
