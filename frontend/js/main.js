(() => {
  const root = document.getElementById("contenido");
  const catalogControl = document.getElementById("portal-catalog");
  const folderControl = document.getElementById("portal-folder");
  let normal = Paso.state.create();
  let session = normal;
  let avatarHidden = false;
  let encouragement = "";
  const screens = { home: Paso.home, mission: Paso.practice, file: Paso.office.file,
    folder: Paso.office.folder, end: Paso.results, team: Paso.team, summary: Paso.showSummary };

  function render(focus = true) {
    session.avatarHidden = avatarHidden;
    Paso.fieldHelp.close();
    Paso.mobileClara.cleanup();
    Paso.hintPlayer.stop();
    const screen = session.portalView ?? session.screen;
    document.querySelector("#office-menu").open = false;
    document.getElementById("catalog-tools").replaceChildren();
    Paso.sidebar.update(screen);
    const options = document.querySelector("#step-options");
    options.replaceChildren();
    root.replaceChildren();
    root.className = "stack screen-" + screen;
    catalogControl.removeAttribute("aria-current");
    folderControl.removeAttribute("aria-current");
    if (screen === "home") catalogControl.setAttribute("aria-current", "page");
    if (screen === "folder") folderControl.setAttribute("aria-current", "page");
    if (session.demo) root.append(Paso.ui.el("p", "Solo demostración · Datos de demostración", "kicker"));
    screens[screen](root, context());
    if (["file", "mission", "summary", "end"].includes(screen)) {
      const title = root.querySelector("h1");
      const row = Paso.ui.el("div", "", "title-navigation");
      title.replaceWith(row);
      row.append(Paso.ui.button("← Volver al inicio", () => view("home"), "return-home"), title);
    }
    if (encouragement) {
      const message = Paso.ui.el("p", encouragement, "encouragement");
      message.setAttribute("role", "status"); root.prepend(message); encouragement = "";
    }
    document.querySelectorAll("[data-nav]").forEach(control => {
      const active = control.dataset.nav === (screen === "home" ? "home" : screen === "folder" ? "documents" : "practice");
      if (active) control.setAttribute("aria-current", "page"); else control.removeAttribute("aria-current");
    });
    const actions = root.querySelector(".practice-actions");
    if (actions) options.append(actions);
    document.title = root.querySelector("h1").textContent + " · Paso";
    if (focus) Paso.access.focusTitle(root);
  }

  function saveDraft() {
    const form = root.querySelector(".task-form");
    if (form) Object.assign(session.draft, Object.fromEntries(new FormData(form)));
  }

  function view(screen) {
    saveDraft();
    session.portalView = screen;
    render();
  }

  function resume() {
    session.portalView = null;
    render();
  }

  function start(level, exercise) {
    Paso.state.start(session, level, Paso.mission.setup(level, exercise, session.missionId));
    render();
  }

  function openFile() {
    session.screen = "file";
    render();
    Paso.clara.gesture("welcome");
  }

  function firstServiceAttempt() {
    if (!session.scenario) {
      Paso.state.start(session, 1, Paso.mission.setup(1));
      session.screen = "home";
    }
  }

  function openFromCatalog(id) {
    saveDraft();
    if (session.missionId !== id) {
      const { journeys, attempts, receipts, demo } = session;
      journeys.set(session.missionId, session);
      session = journeys.get(id) ?? Object.assign(Paso.state.create(demo), { journeys, attempts, receipts, missionId: id });
      if (!demo) normal = session;
    }
    session.portalView = null;
    if (session.screen !== "home") return render();
    if (id === "hogar") return start(1);
    firstServiceAttempt();
    Paso.state.submit(session, "certificados");
    openFile();
  }

  function advance() {
    encouragement = "✓ Muy bien. Dio un paso más. Seguimos a su ritmo.";
    const step = Paso.state.current(session);
    if (session.reviewing) {
      session.reviewing = false;
      Paso.state.enter(session, session.index + 1);
    } else if (session.returnTo !== null) {
      session.screen = session.returnTo;
      session.returnTo = null;
      session.recommendation = Paso.adaptation.recommend(Paso.metrics.forMission(session));
    } else if (session.index + 1 < session.scenario.steps.length) {
      Paso.state.enter(session, session.index + 1);
    } else {
      if (session.level === 3) session.level3 = "Completado";
      if (session.level === 2 && step.id !== "refuerzo") session.recommendation = Paso.adaptation.recommend(Paso.metrics.forMission(session));
      session.screen = "end";
    }
    render();
    Paso.clara.gesture("nod");
  }

  function reset() {
    if (!window.confirm("¿Quiere empezar de nuevo? Se borrará el progreso de esta práctica.")) return;
    session = Paso.state.create(session.demo);
    if (session.demo) session.screen = "team";
    else normal = session;
    render();
  }

  function context() {
    return { session, start, advance, reset, resume, openFile, openFromCatalog,
      fieldChanged: () => {
        encouragement = "✓ Muy bien. Sigamos con el siguiente dato.";
        render(false);
        Paso.clara.gesture("nod");
        const current = root.querySelector("#dato-actual");
        current.focus();
        Paso.access.frameStep(root, current);
      },
      recordIntroExample: () => {
        firstServiceAttempt();
        session.active.aids.push("ejemplo");
      },
      catalog: () => view("home"), repeat: () => { Paso.state.repeat(session); render(); },
      correct: () => {
        const household = session.missionId === "hogar";
        const index = session.scenario.steps.findIndex(step => step.id === (household ? "verificacion" : "formulario"));
        if (index >= 0) {
          session.reviewing = !household;
          Paso.state.enter(session, index, true);
          render();
        }
      },
      goToStep: id => {
        const index = session.scenario.steps.findIndex(step => step.id === id);
        if (index >= 0) { Paso.state.enter(session, index, true); render(); }
      },
      revisit: id => {
        session.scenario = Paso.mission.setup(session.level, null, session.missionId);
        const index = session.scenario.steps.findIndex(step => step.id === id);
        session.returnTo = "end";
        Paso.state.enter(session, index);
        render();
      },
      summary: () => { session.screen = "summary"; render(); },
      back: () => { session.screen = "end"; render(); },
      leaveTeam: clean => {
        if (clean && !window.confirm("¿Quiere abrir una sesión limpia? Se borrará el progreso de la sesión normal.")) return;
        if (clean) normal = Paso.state.create();
        location.hash = "";
        session = normal;
        render();
      },
      render
    };
  }

  function route() {
    if (location.hash === "#equipo") {
      saveDraft();
      session = Paso.state.create(true);
      session.screen = "team";
      render();
    } else if (session.demo && location.hash !== "#contenido") {
      session = normal;
      render();
    }
  }

  document.getElementById("brand-home").onclick = event => { event.preventDefault(); view("home"); };
  catalogControl.onclick = () => view("home");
  folderControl.onclick = () => view("folder");
  document.querySelectorAll("[data-nav]").forEach(control => control.addEventListener("click", () => {
    if (control.dataset.nav === "documents") return view("folder");
    if (["home", "practice"].includes(control.dataset.nav)) {
      view("home");
      if (control.dataset.nav === "practice") document.getElementById("catalogo")?.focus();
      return;
    }
    if (Paso.mobileClara.open()) return;
    const restore = root.querySelector(".guide-restore");
    if (restore && root.querySelector(".guide-collapsed")) restore.click();
    const help = root.querySelector('.panel-jump[aria-label="Necesito ayuda con este paso"]');
    if (help) help.click();
    const hint = root.querySelector(".request-hint");
    if (hint) hint.click();
    const guide = root.querySelector(".practice-guide");
    if (guide) {
      guide.scrollIntoView({ block: "center", behavior: "instant" });
      const target = guide.querySelector(".request-hint, .listen, button"); target?.focus();
      if (!hint) guide.querySelector(".listen")?.click();
    } else {
      document.getElementById("office-menu").open = true;
      document.getElementById("clara-settings").querySelector("button")?.focus();
    }
  }));
  document.querySelector('#office-menu a[href="#equipo"]').addEventListener("click", event => {
    if (location.hash === "#equipo") { event.preventDefault(); route(); }
  });
  window.addEventListener("hashchange", route);
  document.querySelector("#clara-settings").append(Paso.clara.settings(hidden => {
    avatarHidden = hidden;
    session.avatarHidden = hidden;
  }));
  Paso.ui.accessibility.connect();
  document.querySelector(".office-menu-body").append(Paso.access.controls());
  Paso.sidebar.connect();
  render(false);
  if (location.hash === "#equipo") route();
})();
