(() => {
  const sources = { reviewed: "Contenido revisado", reviewed_fallback: "Respaldo revisado", ai: "Propuesta de IA validada" };
  function comparison(attempts) {
    const steps = Paso.mission.stepIds;
    function hints(level) {
      const latest = Paso.metrics.latest(attempts.filter(entry => entry.level === level && steps.includes(entry.step)));
      if (latest.length !== steps.length || latest.some(entry => !entry.completed)) return null;
      return latest.reduce((sum, entry) => sum + entry.hints.length, 0);
    }
    const practice = hints(2);
    const apply = hints(3);
    const counts = `Practicar: ${practice ?? "pendiente"} · Aplicar: ${apply ?? "pendiente"}.`;
    let change = "La comparación requiere seis pasos completos en ambos niveles.";
    if (practice !== null && apply !== null) {
      if (practice === apply) change = "Pidió la misma cantidad de pistas en ambos niveles.";
      else if (!practice) change = "En Practicar pidió cero pistas. La variación porcentual carece de base.";
      else {
        const percent = Math.abs((apply - practice) / practice * 100).toLocaleString("es-CL", { maximumFractionDigits: 1 });
        change = `En Aplicar pidió un ${percent} % ${apply < practice ? "menos" : "más"} de pistas.`;
      }
    }
    return { counts, change };
  }

  function report(session) {
    const { skills } = Paso.mission;
    const total = { completed: 0, obstacles: 0, incorrect: 0, corrections: 0 };
    const aidCounts = new Map();
    const records = session.attempts.map(entry => {
      total.completed += Number(entry.completed);
      total.obstacles += Number(Boolean(entry.obstacle));
      total.incorrect += entry.incorrect;
      total.corrections += entry.corrections;
      const helps = entry.hints.length + entry.aids.length;
      if (helps) aidCounts.set(entry.skill, (aidCounts.get(entry.skill) ?? 0) + helps);
      return {
        title: `Intento ${entry.number} · Nivel ${entry.level} · ${entry.title}`,
        detail: `${entry.completed ? "Completado" : "Incompleto"}. ${skills[entry.skill]}. Obstáculo: ${entry.obstacle ?? "ninguno"}. Intentos incorrectos: ${entry.incorrect}. Correcciones: ${entry.corrections}. ${entry.practicedSkills.length ? "Habilidad adicional: " + entry.practicedSkills.map(id => skills[id]).join(", ") + ". " : ""} Pistas: ${entry.hints.join(", ") || "ninguna"}. Otras ayudas: ${entry.aids.join(", ") || "ninguna"}. Misión: ${entry.missionId === "hogar" ? "Cuentas del Hogar" : "Pensión y Certificados"}. Origen: ${sources[entry.origin]}. Origen de pistas mostradas: ${entry.hintOrigins?.map(id => sources[id]).join(", ") || "ninguna"}.`
      };
    });
    const comparisonResult = comparison(Paso.metrics.forMission(session));
    const diag = Paso.adaptation.autonomy(Paso.metrics.forMission(session));
    const score = Paso.metrics.points(session.attempts);
    const highlights = {
      "Puntos de Autonomía": score, "Nivel de avance del juego": Paso.metrics.rank(score),
      "Indicador de autonomía": diag.label + ". " + diag.detail,
      "Pistas de Clara por nivel": comparisonResult.counts + " " + comparisonResult.change,
      "Regla de repaso": session.recommendation?.rule ?? "Pendiente hasta terminar Practicar.",
      "Tareas completadas por intento": total.completed,
      "Obstáculos presentados": total.obstacles,
      "Intentos incorrectos": total.incorrect,
      "Correcciones logradas": total.corrections,
      "Ayudas por habilidad": [...aidCounts].map(([id, count]) => `${skills[id]} (${count})`).join(", ") || "Sin ayudas usadas",
      "Resultado del Nivel 3": session.level3,
      "Origen de los escenarios": [...new Set(session.attempts.map(entry => sources[entry.origin]))].join(", ") || "Sin escenarios iniciados",
      "Recomendación orientativa": session.recommendation?.reason ?? "Pendiente hasta terminar el Nivel 2."
    };
    const note = Paso.config.historyMessage + ". El contenido copiado, impreso o descargado queda bajo su control.";
    const text = [session.demo ? "Datos de demostración · Resumen de la sesión" : "Resumen de la sesión",
      ...Object.entries(highlights).map(([key, value]) => `${key}: ${value}`),
      ...records.flatMap(row => [row.title, row.detail]), note].join("\n");
    return { highlights, records, note, text };
  }
  Paso.summary = { report, comparison };
})();
