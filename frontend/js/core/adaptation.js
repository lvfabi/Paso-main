(() => {
  function recommend(attempts) {
    const current = Paso.metrics.latest(attempts.filter(entry => entry.level === 2 && entry.step !== "refuerzo"));
    const candidate = current.find(entry => !entry.completed) ??
      current.find(entry => entry.hints.length + entry.incorrect >= 3);
    if (!candidate) return { step: null, skill: null, reason: "Completó los pasos. Puede probar una variante." };
    const detail = candidate.completed ?
      `En el último intento pidió ${candidate.hints.length} pistas y tuvo ${candidate.incorrect} errores` :
      "El último intento quedó incompleto";
    return { step: candidate.step, skill: candidate.skill, reason: `Repase «${candidate.title}». ${detail}.`, hints: candidate.hints.length, incorrect: candidate.incorrect };
  }

  Paso.adaptation = { recommend };
})();
