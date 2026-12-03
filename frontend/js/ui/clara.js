(() => {
  const { el, button } = Paso.ui;
  let sequence = 0;
  let hidden = false;
  let still = false;

  function portrait() {
    const art = document.querySelector("#retrato-clara").content.firstElementChild.cloneNode(true);
    const prefix = "pose-" + (++sequence) + "-";
    for (const node of art.querySelectorAll("*")) {
      if (node.id) node.id = prefix + node.id;
      for (const attr of ["href", "fill", "mask"]) {
        const value = node.getAttribute(attr);
        if (value?.includes("#clara-")) node.setAttribute(attr, value.replace("#clara-", "#" + prefix + "clara-"));
      }
    }
    art.querySelector(".cl-avatar-head").addEventListener("animationend", () => { delete art.dataset.gesture; });
    art.toggleAttribute("hidden", hidden);
    art.classList.toggle("still", still);
    art.dataset.pose = "welcome";
    return art;
  }

  function gesture(name) {
    for (const art of document.querySelectorAll("main .cl-art")) {
    if (art.hasAttribute("hidden")) continue;
    art.dataset.pose = { nod: "celebrate", welcome: "welcome", explain: "explain", review: "review" }[name] ?? "explain";
    if (!still) {
      delete art.dataset.gesture;
      void art.getBoundingClientRect();
      art.dataset.gesture = name;
    }
    }
  }

  function settings(onVisibilityChange) {
    const group = el("div", "", "guide-actions");
    const current = () => document.querySelectorAll("main .cl-art");
    function toggle(label, pressed, change) {
      const control = button(label, () => {
        pressed = !pressed;
        control.setAttribute("aria-pressed", String(pressed));
        change(pressed);
      });
      control.setAttribute("aria-pressed", String(pressed));
      group.append(control);
    }
    toggle("Sin movimiento", still, value => {
      still = value;
      current().forEach(art => { art.classList.toggle("still", value); delete art.dataset.gesture; });
    });
    toggle("Ocultar a Clara", hidden, value => {
      hidden = value;
      onVisibilityChange?.(hidden);
      current().forEach(art => { art.toggleAttribute("hidden", value); delete art.dataset.gesture; });
    });
    group.append(Paso.hintPlayer.controls());
    return group;
  }
  Paso.clara = { portrait, gesture, settings };
})();
