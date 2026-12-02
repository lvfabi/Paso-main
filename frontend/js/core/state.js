(() => {
  function create(demo = false) {
    return { demo, missionId: "certificados", journeys: new Map(), run: 0, level: 1, index: 0, attempts: [], values: {}, scenario: null, screen: "home",
      portalView: null, receipts: [], receipt: null, draft: null, recommendation: null, level3: "Pendiente", hiddenHelp: false, returnTo: null };
  }

  function enter(session, index, preserve = false) {
    if (session.active) session.active.lastInput = null;
    session.index = index;
    session.draft = {};
    session.fieldIndex = 0;
    session.guideHints = {};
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
    Object.assign(session, { missionId: scenario.missionId ?? "certificados", run: session.run + 1, level, scenario, values: {}, receipt: null, portalView: null, returnTo: null, reviewing: false });
    if (level === 3) session.level3 = "En curso";
    enter(session, 0);
  }

  function current(session) {
    return session.scenario.steps[session.index];
  }

  function recordIncorrect(session) {
    session.active.incorrect += 1;
    if (!session.active.practicedSkills.includes("resolver_errores")) session.active.practicedSkills.push("resolver_errores");
  }

  function checkFields(session, values, fields) {
    const errors = {};
    let explicitError = false;
    for (const field of fields) {
      const normalize = session.scenario.normalize?.[field] ?? (text => text.trim());
      const expected = session.scenario.expected[field];
      const written = normalize(values[field] ?? "");
      if (written === normalize(expected)) continue;
      const baseline = session.scenario.challenge;
      if (!session.active.obstacle || baseline?.field !== field || written !== normalize(baseline.corrupt(expected))) explicitError = true;
      errors[field] = written ? "Revise este dato con la información de práctica." : "Complete este campo con el dato de práctica.";
    }
    if (explicitError) recordIncorrect(session);
    return errors;
  }

  function complete(session) {
    for (const field of current(session).fields ?? []) session.values[field] = session.scenario.expected[field];
    if (!session.active.completed && (session.active.obstacle || session.active.incorrect)) session.active.corrections += 1;
    session.active.completed = true;
    session.active.guideHidden = Boolean(session.guideCollapsed || session.avatarHidden);
  }

  function submit(session, value) {
    const step = current(session);
    if (step.kind === "fields") {
      const errors = checkFields(session, value, step.fields);
      if (Object.keys(errors).length) return errors;
    } else if (value !== (session.scenario.selections?.[step.id] ?? step.expected)) {
      session.active.pauseBeforeSubmit = Date.now() - session.active.lastActivityAt;
      session.active.lastInput = value;
      session.active.lastActivityAt = Date.now();
      if (session.level !== 1) recordIncorrect(session);
      return { choice: "Intente otra opción. Puede revisar la indicación o pedir ayuda." };
    }
    complete(session);
    return {};
  }

  function submitField(session, value) {
    const fields = current(session).fields;
    const key = fields[session.fieldIndex];
    session.active.pauseBeforeSubmit = Date.now() - session.active.lastActivityAt;
    session.active.lastInput = value;
    session.active.lastActivityAt = Date.now();
    session.draft[key] = value;
    const errors = checkFields(session, session.draft, [key]);
    if (errors[key]) return errors;
    session.active.lastInput = null;
    if (session.fieldIndex + 1 === fields.length) complete(session);
    else session.fieldIndex += 1;
    return {};
  }

  function previousField(session, value) {
    session.draft[current(session).fields[session.fieldIndex]] = value;
    session.fieldIndex = Math.max(0, session.fieldIndex - 1);
  }

  function repeat(session) {
    enter(session, session.index);
  }

  Paso.state = { create, enter, start, current, submit, submitField, previousField, repeat };
})();
