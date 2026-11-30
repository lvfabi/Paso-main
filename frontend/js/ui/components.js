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

  function pageHead(title, context = "") {
    const header = el("div", "", "page-head");
    if (context) header.append(el("p", context, "kicker"));
    header.append(el("h1", title));
    return header;
  }

  function split(guide, work) {
    const layout = el("div", "", "office-layout");
    const guideHeading = guide.querySelector("h2");
    const workHeading = work.querySelector("h2");
    guideHeading.tabIndex = -1;
    workHeading.tabIndex = -1;
    let returnTarget = workHeading;
    const jump = button("Ir a la guía de práctica", () => guideHeading.focus(), "panel-jump");
    work.addEventListener("focusin", event => {
      if (event.target !== jump) returnTarget = event.target;
    });
    if (workHeading.parentElement === work) workHeading.after(jump);
    else work.prepend(jump);
    guide.append(button("Volver al trámite", () => returnTarget.focus(), "panel-jump"));
    layout.append(work, guide);
    return layout;
  }

  Paso.ui = { el, button, box, list, pageHead, split };
})();
