(() => {
  function attempt(session, step, scenario, obstacle) {
    const startedAt = Date.now();
    const entry = {
      startedAt, lastActivityAt: startedAt, lastInput: null, hintOrigins: [],
      number: session.attempts.length + 1, level: session.level, step: step.id, title: step.title,
      skill: step.skill, obstacle: obstacle?.label ?? null, incorrect: 0, corrections: 0,
      hints: [], aids: [], practicedSkills: obstacle ? ["resolver_errores"] : [], completed: false, origin: scenario.origin
    };
    session.attempts.push(entry);
    return entry;
  }

  function latest(attempts) {
    return [...new Map(attempts.map(entry => [entry.step, entry])).values()];
  }

  Paso.metrics = { attempt, latest };
})();
