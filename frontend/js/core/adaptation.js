(() => {
  function recommend(attempts) {
    const current = Paso.metrics.latest(attempts.filter(entry => entry.level === 2 && entry.step !== "refuerzo"));
    const candidate = current.find(entry => !entry.completed) ??
      current.find(entry => entry.hints.length + entry.incorrect >= 3);
    if (!candidate) return { step: null, skill: null, reason: "Puede continuar con una variante.", rule: "Ningún último intento registrado quedó incompleto ni alcanzó tres pistas y errores sumados." };
    const detail = candidate.completed ?
      `Pistas en el último intento (${candidate.hints.length}) y errores (${candidate.incorrect})` :
      "El último intento quedó incompleto";
    const rule = candidate.completed
      ? `En ese paso, ${candidate.hints.length} pistas + ${candidate.incorrect} errores alcanzan el umbral de 3.`
      : "El repaso prioriza un paso que quedó incompleto en su último intento.";
    return { step: candidate.step, skill: candidate.skill, rule, reason: `Repase «${candidate.title}». ${detail}.`, hints: candidate.hints.length, incorrect: candidate.incorrect };
  }

  Paso.adaptation = { recommend };
})();
