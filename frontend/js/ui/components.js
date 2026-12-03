(() => {
  function el(tag, value = "", className = "") {
    const node = document.createElement(tag);
    node.textContent = value;
    if (className) node.className = className;
    return node;
  }

  function button(label, action, className = "") {
    const node = el("button", label, className);
    node.type = "button";
    node.addEventListener("click", event => action(node, event));
    return node;
  }

  function box(...children) {
    const node = el("div", "", "card stack");
    node.append(...children);
    return node;
  }

  function list(data) {
    const node = el("dl");
    for (const [label, value] of Object.entries(data)) node.append(el("dt", label, "muted"), el("dd", value));
    return node;
  }

  function pageHead(title, context = "", progress) {
    const header = el("div", "", "page-head");
    if (context) header.append(el("p", context, "kicker"));
    if (progress) {
      header.firstElementChild.setAttribute("aria-current", "step");
      const blocks = el("span", "", "step-blocks");
      blocks.setAttribute("aria-hidden", "true");
      for (let i = 1; i <= progress.total; i++) {
        blocks.append(el("span", i < progress.current ? "✓" : "", i === progress.current ? "current" : ""));
      }
      header.firstElementChild.append(blocks);
    }
    header.append(el("h1", title));
    return header;
  }

  function split(guide, work) {
    const layout = el("div", "", "office-layout");
    const practice = Boolean(guide.querySelector(".cl-art"));
    layout.classList.add("step-layout");
    layout.dataset.panel = "work";
    work.id = "panel-tramite";
    guide.id = "panel-guia";
    const guideHeading = guide.querySelector("h2");
    const workHeading = work.querySelector("h2");
    guideHeading.tabIndex = -1;
    workHeading.tabIndex = -1;
    let returnTarget = workHeading;
    const jump = button(practice ? "Necesito ayuda" : "Ir a la guía de práctica", () => {
      layout.dataset.panel = "guide";
      guideHeading.focus();
      if (practice) Paso.clara.gesture("welcome");
      Paso.hintPlayer.stop();
      guide.querySelector(".listen")?.click();
      if (practice) Paso.access.frameStep(layout.parentElement, guideHeading);
    }, "panel-jump");
    if (practice) jump.setAttribute("aria-label", "Necesito ayuda con este paso");
    jump.setAttribute("aria-controls", guide.id);
    work.addEventListener("focusin", event => {
      layout.dataset.panel = "work";
      if (event.target !== jump) returnTarget = event.target;
    });
    guide.addEventListener("focusin", () => { layout.dataset.panel = "guide"; });
    const toolbar = work.querySelector(".field-toolbar");
    if (toolbar) toolbar.append(jump);
    else if (workHeading.parentElement === work) workHeading.after(jump);
    else work.prepend(jump);
    const back = button("Volver al trámite", () => {
      Paso.hintPlayer.stop();
      layout.dataset.panel = "work";
      returnTarget.focus();
      if (practice) Paso.access.frameStep(layout.parentElement, returnTarget);
    }, "panel-jump");
    back.setAttribute("aria-controls", work.id);
    const status = guide.querySelector(".audio-status");
    if (status) status.after(back);
    else guide.append(back);
    layout.append(work, guide);
    return layout;
  }

  Paso.ui = { el, button, box, list, pageHead, split };
})();
