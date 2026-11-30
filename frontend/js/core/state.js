(() => {
  function create(demo = false) {
    return { demo, level: 1, index: 0, attempts: [], values: {}, scenario: null, screen: "home",
      portalView: null, receipts: [], receipt: null, draft: null, recommendation: null, level3: "Pendiente", hiddenHelp: false, returnTo: null };
  }

  function enter(session, index, preserve = false) {
    session.index = index;
    session.draft = null;
    const step = current(session);
    const obstacle = !preserve && step.usesChallenge ? session.scenario.challenge : undefined;
    session.active = Paso.metrics.attempt(session, step, session.scenario, obstacle);
    session.hiddenHelp = false;
    session.screen = "mission";
    if (!preserve) {
      for (const field of step.fields ?? []) delete session.values[field];
      if (obstacle) session.values[obstacle.field] = obstacle.corrupt(session.scenario.expected[obstacle.field]);
    }
  }

  function start(session, level, scenario) {
    Object.assign(session, { level, scenario, values: {}, receipt: null, portalView: null, returnTo: null, reviewing: false });
    if (level === 3) session.level3 = "En curso";
    enter(session, 0);
  }

  function current(session) {
    return session.scenario.steps[session.index];
  }

  function submit(session, value) {
    const step = current(session);
    const errors = {};
    let explicitError = false;
    if (step.kind === "fields") {
      for (const field of step.fields) {
        const normalize = session.scenario.normalize?.[field] ?? (text => text.trim());
        const written = normalize(value[field]);
        if (written === normalize(session.scenario.expected[field])) continue;
        const baseline = session.scenario.challenge;
        if (!session.active.obstacle || baseline?.field !== field ||
            written !== normalize(baseline.corrupt(session.scenario.expected[field]))) explicitError = true;
        errors[field] = written ? "Revise este dato con la información de práctica." : "Complete este campo con el dato de práctica.";
      }
    } else if (value !== (session.scenario.selections?.[step.id] ?? step.expected)) {
      if (session.level !== 1) session.active.incorrect += 1;
      errors.choice = "Intente otra opción. Puede revisar la indicación o pedir ayuda.";
    }
    if (explicitError) session.active.incorrect += 1;
    if (session.active.incorrect && !session.active.practicedSkills.includes("resolver_errores")) {
      session.active.practicedSkills.push("resolver_errores");
    }
    if (Object.keys(errors).length) return errors;
    if (step.kind === "fields") {
      for (const field of step.fields) session.values[field] = session.scenario.expected[field];
    }
    if (session.active.obstacle || session.active.incorrect) session.active.corrections += 1;
    session.active.completed = true;
    return {};
  }

  function repeat(session) {
    enter(session, session.index);
  }

  Paso.state = { create, enter, start, current, submit, repeat };
})();
