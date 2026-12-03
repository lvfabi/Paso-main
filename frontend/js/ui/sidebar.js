(() => {
  const navigation = document.getElementById("side-navigation");
  const toggle = document.getElementById("sidebar-toggle");
  const collapse = document.getElementById("sidebar-collapse");
  const drawer = document.getElementById("navigation-drawer");
  const desktop = window.matchMedia?.("(min-width: 1001px)");
  let screen = "home";
  let homeCollapsed = false;

  function restore() {
    document.body.insertBefore(navigation, document.getElementById("contenido"));
  }

  function update(next = screen) {
    screen = next;
    if (drawer.open) drawer.close();
    restore();
    const pinned = screen === "home" && Boolean(desktop?.matches) && !homeCollapsed;
    document.body.classList.toggle("sidebar-pinned", pinned);
    navigation.hidden = !pinned;
    collapse.hidden = !pinned;
    toggle.textContent = pinned ? "Ocultar barra" : "Mostrar barra";
    toggle.setAttribute("aria-expanded", String(pinned));
    toggle.setAttribute("aria-controls", pinned ? navigation.id : drawer.id);
  }

  function open() {
    drawer.append(navigation);
    navigation.hidden = false;
    collapse.hidden = true;
    drawer.showModal();
    toggle.setAttribute("aria-expanded", "true");
    document.getElementById("drawer-close").focus();
  }

  function close() {
    drawer.close();
    update();
    toggle.focus();
  }

  function connect() {
    toggle.addEventListener("click", () => {
      if (document.body.classList.contains("sidebar-pinned")) {
        homeCollapsed = true;
        update();
        toggle.focus();
      } else if (screen === "home" && desktop?.matches) {
        homeCollapsed = false;
        update();
      } else open();
    });
    collapse.addEventListener("click", () => {
      homeCollapsed = true;
      update();
      toggle.focus();
    });
    drawer.addEventListener("cancel", event => { event.preventDefault(); close(); });
    document.getElementById("drawer-close").addEventListener("click", close);
    drawer.addEventListener("click", event => {
      if (event.target === drawer) close();
    });
    navigation.addEventListener("click", event => {
      if (event.target.closest("[data-nav]") && drawer.open) close();
    });
    desktop?.addEventListener("change", () => update());
    const header = document.querySelector(".header");
    const measureHeader = () => {
      const height = header.getBoundingClientRect().height;
      if (height) document.documentElement.style.setProperty("--header-height", height + "px");
    };
    if (window.ResizeObserver) new ResizeObserver(measureHeader).observe(header);
    measureHeader();
    update();
  }

  Paso.sidebar = { connect, update };
})();
