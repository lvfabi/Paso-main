(() => {
  const { el, button } = Paso.ui;
  function seed(session) {
    const scenario = Paso.mission.setup(2);
    Paso.state.start(session, 2, scenario);
    scenario.steps.forEach((step, index) => {
      if (index > 0) Paso.state.enter(session, index);
      session.active.completed = true;
      if (step.usesChallenge) {
        session.active.hints.push(1, 2);
        session.active.incorrect = 1;
        session.active.corrections = 1;
      }
    });
    Paso.receipts.issue(session);
    session.recommendation = Paso.adaptation.recommend(session.attempts);
    session.screen = "end";
  }

  function seedComparison(session) {
    seed(session);
    const scenario = Paso.mission.setup(3);
    Paso.state.start(session, 3, scenario);
    scenario.steps.forEach((step, index) => {
      if (index) Paso.state.enter(session, index);
      session.active.completed = true;
      if (session.active.obstacle) session.active.corrections = 1;
      if (step.id === "documento") session.active.hints.push(1);
    });
    session.level3 = "Completado";
    session.screen = "end";
  }

  function team(root, context) {
    root.append(el("h1", "Modo equipo"), el("p", "Elija un punto de inicio para mostrar la práctica."));
    Paso.mission.levels.forEach((level, index) => {
      root.append(button(`Ir al Nivel ${index + 1} · ${level.title}`, () => context.start(index + 1)));
    });
    root.append(button("Cargar desempeño ficticio y ver recomendación", () => {
      seed(context.session);
      context.render();
    }, "primary"),
    button("Ver comparación ficticia de niveles", () => {
      seedComparison(context.session);
      context.render();
    }),
    button("Volver a la sesión normal", () => context.leaveTeam(false)),
    button("Empezar una sesión limpia", () => context.leaveTeam(true)));
  }

  Paso.team = team;
})();
