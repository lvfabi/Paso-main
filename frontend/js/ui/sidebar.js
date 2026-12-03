(() => {
  const navigation = document.getElementById("side-navigation");
  const toggle = document.getElementById("sidebar-toggle");
  let collapsed = false;
  let connected = false;
  try { collapsed = localStorage.getItem("paso.sidebar.collapsed") === "true"; } catch { /* Funciona sin almacenamiento. */ }

  function update() {
    document.body.classList.toggle("sidebar-collapsed", collapsed);
    // La barra se conserva al navegar. El CSS decide entre lateral e inferior.
    navigation.hidden = false;
    toggle.setAttribute("aria-expanded", String(!collapsed));
    const label = collapsed ? "Mostrar barra lateral" : "Guardar barra lateral";
    toggle.setAttribute("aria-label", label);
    toggle.title = label;
    toggle.querySelector(".nav-icon").replaceChildren(Paso.icons.create(collapsed ? "expand" : "collapse"));
    toggle.querySelector(".sidebar-toggle-label").textContent = collapsed ? "Mostrar barra" : "Guardar barra";
  }

  function connect() {
    if (connected) return;
    connected = true;
    toggle.addEventListener("click", () => {
      collapsed = !collapsed;
      try { localStorage.setItem("paso.sidebar.collapsed", String(collapsed)); } catch { /* Preferencia opcional. */ }
      update();
    });
    const header = document.querySelector(".header");
    const measureHeader = () => {
      const height = header.getBoundingClientRect().height;
      if (height) document.documentElement.style.setProperty("--header-height", height + "px");
    };
    if (window.ResizeObserver) new ResizeObserver(measureHeader).observe(header);
    const bottom = document.querySelector(".bottom-menu");
    const measureBottom = () => {
      const height = bottom.getBoundingClientRect().height;
      if (height) document.documentElement.style.setProperty("--bottom-navigation-height", height + "px");
    };
    if (window.ResizeObserver) new ResizeObserver(measureBottom).observe(bottom);
    measureBottom();
    measureHeader();
    update();
  }

  Paso.sidebar = { connect, update };
})();
