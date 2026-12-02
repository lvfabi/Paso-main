(() => {
  const create = () => ({ area: null, started: false, step: 0, completed: {} });
  function award(game, area, step) {
    const key = `${area}:${step}`;
    const fresh = !game.completed[key];
    game.completed[key] = true;
    return fresh ? 25 : 0;
  }
  const points = game => Object.keys(game.completed).length * 25;
  const progress = (game, area) => Object.keys(game.completed).filter(key => key.startsWith(area + ":")).length;
  Paso.journey = { create, award, points, progress };
})();
