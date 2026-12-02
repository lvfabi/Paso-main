(() => {
  function allowed(exercise) {
    const { mission } = Paso;
    const pairs = {
      repaso_punto: ["demo02", "correo_punto"],
      repaso_digito: ["demo03", "correo_digito"]
    };
    const pair = Object.hasOwn(pairs, exercise.exercise_id) && pairs[exercise.exercise_id];
    return pair && pair[0] === exercise.profile_id && pair[1] === exercise.challenge_id &&
      exercise.template_id === "correo_v1" && exercise.skill_id === "completar_formulario" &&
      exercise.difficulty === 2 && exercise.instruction === mission.instructions[exercise.challenge_id] &&
      ["ai", "reviewed_fallback"].includes(exercise.origin);
  }

  async function variant(recommendation) {
    const fallback = { ...Paso.mission.fallback };
    if (document.body.dataset.connected !== "true") return fallback;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), Paso.config.clientTimeoutMs);
    try {
      const response = await fetch(Paso.config.variantEndpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          template_id: fallback.template_id,
          skill_id: fallback.skill_id,
          difficulty: fallback.difficulty,
          hints: Math.min(recommendation.hints, 999),
          incorrect: Math.min(recommendation.incorrect, 999)
        })
      });
      if (!response.ok) return fallback;
      const proposed = await response.json();
      return allowed(proposed) ? proposed : fallback;
    } catch {
      return fallback;
    } finally {
      clearTimeout(timer);
    }
  }
  async function hint(payload) {
    const fallback = Paso.hints.local(payload);
    if (document.body.dataset.connected !== "true" || !Paso.hints.safeForNetwork(payload)) return fallback;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), Paso.config.clientTimeoutMs);
    try {
      const response = await fetch("/api/hint", { method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload), signal: controller.signal });
      if (!response.ok) return fallback;
      const data = await response.json();
      if (!["ai", "reviewed_fallback"].includes(data.origin) ||
        typeof data.message !== "string" || !data.message.trim() || data.message.length > 280 ||
        typeof data.reason !== "string" || !data.reason.trim() || data.reason.length > 140) return fallback;
      return data;
    } catch { return fallback; }
    finally { clearTimeout(timer); }
  }
  Paso.scenarioProvider = { variant, hint };
})();
