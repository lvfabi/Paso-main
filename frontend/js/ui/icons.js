(() => {
  const paths = {
    home: ["M3 10.5 12 3l9 7.5", "M5 9v11h5v-6h4v6h5V9"],
    practice: ["M12 6c-3-2-6-2-9-1v15c3-1 6-1 9 1 3-2 6-2 9-1V5c-3-1-6-1-9 1Z", "M12 6v15M6 9h3M6 12h3M15 9h3M15 12h3"],
    documents: ["M3 7V5a2 2 0 0 1 2-2h5l2 3h7a2 2 0 0 1 2 2v1", "M3 7h6l2 2h10l-2 11H3a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1Z"],
    help: ["M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z", "M9.5 9a2.5 2.5 0 0 1 5 0c0 2-2.5 2-2.5 4M12 16h.01"],
    collapse: ["M3 4h18v16H3Z", "M8 4v16M16 9l-3 3 3 3"],
    expand: ["M3 4h18v16H3Z", "M8 4v16M13 9l3 3-3 3"],
    document: ["M14 2H5v20h14V7Z", "M14 2v6h5M8 11h5M8 14h7", "m9 18 2 2 4-4"],
    energy: ["M3 10 12 3l9 7M5 9v12h14V9", "m13 10-4 5h4l-2 4 5-6h-4l1-3Z"],
    calendar: ["M12 21S2 15 2 8.5C2 3 9 1.5 12 6c3-4.5 10-3 10 2.5C22 15 12 21 12 21Z", "M8 11h8M12 7v8"],
    bank: ["m2 8 10-6 10 6ZM4 21h16M3 18h18M6 9v9M12 9v9M18 9v9"]
  };
  function create(name) {
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    for (const [key, value] of Object.entries({ viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", "stroke-width": "1.8", "stroke-linecap": "round", "stroke-linejoin": "round", "aria-hidden": "true", focusable: "false", class: "paso-icon" })) svg.setAttribute(key, value);
    for (const d of paths[name] ?? paths.help) {
      const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
      path.setAttribute("d", d); svg.append(path);
    }
    return svg;
  }
  document.querySelectorAll("[data-icon]").forEach(node => node.replaceChildren(create(node.dataset.icon)));
  Paso.icons = { create };
})();
