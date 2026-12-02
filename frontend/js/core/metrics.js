(() => {
  function attempt(session, step, scenario, obstacle) {
    const startedAt = Date.now();
    const entry = {
      missionId: session.missionId, run: session.run, startedAt, lastActivityAt: startedAt, lastInput: null, hintOrigins: [],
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

  function finishedRuns(attempts) {
    const runs = new Map();
    for (const entry of attempts.filter(row => row.level === 3)) {
      const key = (entry.missionId ?? "certificados") + "/" + (entry.run ?? 0);
      if (!runs.has(key)) runs.set(key, []);
      runs.get(key).push(entry);
    }
    return [...runs.values()].filter(rows => Paso.mission.stepIds.every(id => rows.some(row => row.step === id && row.completed)));
  }
  function points(attempts) {
    const earned = attempts.reduce((sum, row) => sum + (row.completed ? 10 : 0) + 20 * (row.corrections ?? 0), 0);
    const bonuses = finishedRuns(attempts).filter(rows => rows.every(row => !row.hints?.length) ||
      rows.filter(row => row.completed).every(row => row.guideHidden));
    return earned + 30 * bonuses.length;
  }
  function rank(score) { return score >= 250 ? "Autónomo" : score >= 100 ? "Practicante" : "Explorador"; }
  function forMission(session) { return session.attempts.filter(row => row.missionId === session.missionId); }
  Paso.metrics = { attempt, latest, points, rank, finishedRuns, forMission };
})();
