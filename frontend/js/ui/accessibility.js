(() => {
  const preferences = { size: 0, contrast: false };
  function connect() {
    const smaller = document.getElementById("smaller");
    const larger = document.getElementById("larger");
    const contrast = document.getElementById("contrast");
    function update() {
      document.documentElement.style.fontSize = Paso.config.textSizes[preferences.size] + "%";
      document.documentElement.dataset.contrast = String(preferences.contrast);
      smaller.setAttribute("aria-disabled", String(preferences.size === 0));
      larger.setAttribute("aria-disabled", String(preferences.size === Paso.config.textSizes.length - 1));
      contrast.setAttribute("aria-pressed", String(preferences.contrast));
      document.querySelectorAll("[data-font-index]").forEach(control => control.setAttribute("aria-pressed", String(Number(control.dataset.fontIndex) === preferences.size)));
      document.querySelectorAll(".comfort-contrast").forEach(control => control.setAttribute("aria-pressed", String(preferences.contrast)));
    }
    smaller.onclick = () => { preferences.size = Math.max(0, preferences.size - 1); update(); };
    larger.onclick = () => { preferences.size = Math.min(Paso.config.textSizes.length - 1, preferences.size + 1); update(); };
    contrast.onclick = () => { preferences.contrast = !preferences.contrast; update(); };
    update();
  }

  function frameStep(root, focused) {
    const layout = root.querySelector(".step-layout");
    if (!layout || ![...layout.querySelectorAll(".panel-jump")].some(node => node.offsetHeight)) return;
    const notice = document.querySelector(".notice");
    // En una columna, el aviso y el paso quedan juntos sin desplazar el foco fuera de la pantalla.
    if (focused.getBoundingClientRect().bottom - notice.getBoundingClientRect().top <= window.innerHeight) {
      notice.scrollIntoView({ block: "start", behavior: "instant" });
    }
  }

  function focusTitle(root) {
    const title = root.querySelector("h1");
    title.tabIndex = -1;
    title.focus();
    frameStep(root, title);
  }

  Paso.ui ??= {};
  function controls() {
    const { el, button } = Paso.ui;
    const panel = el("section", "", "comfort-widget card stack");
    panel.append(el("h2", "Ver más cómodo"));
    const sizes = el("div", "", "comfort-sizes");
    sizes.setAttribute("role", "group"); sizes.setAttribute("aria-label", "Tamaño de letra");
    ["Normal", "Grande", "Muy grande"].forEach((label, index) => {
      const control = button(label, () => {
        while (preferences.size < index) document.getElementById("larger").click();
        while (preferences.size > index) document.getElementById("smaller").click();
      });
      control.dataset.fontIndex = index;
      control.setAttribute("aria-pressed", String(preferences.size === index));
      sizes.append(control);
    });
    const contrast = button("Alto contraste", () => document.getElementById("contrast").click(), "comfort-contrast");
    contrast.setAttribute("aria-pressed", String(preferences.contrast));
    panel.append(sizes, contrast); return panel;
  }
  Paso.ui.accessibility = Paso.access = { connect, controls, focusTitle, frameStep, preferences };
})();
