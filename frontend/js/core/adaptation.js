(() => {
  function recommend(attempts) {
    const current = Paso.metrics.latest(attempts.filter(entry => entry.level === 2 && entry.step !== "refuerzo"));
    const candidate = current.find(entry => !entry.completed) ??
      current.find(entry => entry.hints.length + entry.incorrect >= 3);
    const rule = "Se prioriza un paso incompleto. En un paso completado, el umbral de 3 se alcanza sumando pistas y errores del último intento.";
    if (!candidate) return { step: null, skill: null, reason: "Puede continuar con una variante.", rule };
    const detail = candidate.completed ?
      `Pistas en el último intento (${candidate.hints.length}) y errores (${candidate.incorrect})` :
      "El último intento quedó incompleto";
    return { step: candidate.step, skill: candidate.skill, rule, reason: `Repase «${candidate.title}». ${detail}.`, hints: candidate.hints.length, incorrect: candidate.incorrect };
  }

  function levelTotals(attempts, level) {
    const rows = attempts.filter(entry => entry.level === level && entry.step !== "refuerzo");
    if (!rows.length) return null;
    return rows.reduce((totals, entry) => {
      totals.help += entry.hints.length + entry.aids.length;
      totals.errors += entry.incorrect;
      return totals;
    }, { help: 0, errors: 0 });
  }

  function autonomy(attempts) {
    const practice = levelTotals(attempts, 2);
    const apply = levelTotals(attempts, 3);
    const describe = totals => totals ? `ayudas (${totals.help}), errores (${totals.errors})` : "pendiente";
    const detail = `Practicar: ${describe(practice)}. Aplicar: ${describe(apply)}. Totales de esta sesión, incluidas las repeticiones de pasos y excluido el refuerzo.`;
    if (!practice || !apply) return { label: "Comparación pendiente", detail };
    function trend(before, after, noun) {
      if (after === before) return noun + " sin cambio";
      return (after < before ? "menos " : "más ") + noun;
    }
    const help = trend(practice.help, apply.help, "ayudas");
    const errors = trend(practice.errors, apply.errors, "errores");
    return { label: help[0].toUpperCase() + help.slice(1) + " y " + errors, detail };
  }

  Paso.adaptation = { recommend, autonomy };
})();
