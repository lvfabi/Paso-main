const { test } = require("node:test");
const assert = require("node:assert/strict");
const vm = require("node:vm");
const fs = require("node:fs");
const path = require("node:path");
const sandbox = {};
sandbox.window = sandbox;
vm.createContext(sandbox);
for (const file of ["config", "data/household", "data/mission", "core/metrics", "core/state", "core/adaptation", "ui/accessibility"]) {
  vm.runInContext(fs.readFileSync(path.join(__dirname, "../frontend/js", file + ".js"), "utf8"), sandbox);
}
const { mission, state, adaptation, access } = sandbox.Paso;

function formSession(demo = false) {
  const session = state.create(demo);
  state.start(session, 2, mission.setup(2));
  state.enter(session, 3);
  return session;
}
test("El obstáculo precargado queda separado del error y de la corrección", () => {
  const session = formSession();
  const expected = session.scenario.expected;
  const prefilling = { ...expected, correo: session.values.correo };
  assert.ok(state.submit(session, prefilling).correo);
  assert.equal(session.active.incorrect, 0);
  assert.ok(session.active.obstacle);
  assert.equal(session.active.corrections, 0);
  state.submit(session, expected);
  assert.equal(session.active.corrections, 1);
});
test("Repetir crea un intento y conserva la preferencia de acceso", () => {
  const session = formSession();
  const old = session.active;
  access.preferences.size = 2;
  state.repeat(session);
  assert.equal(session.active.number, old.number + 1);
  assert.equal(access.preferences.size, 2);
});
test("La recomendación usa el último intento del paso", () => {
  const session = formSession();
  session.active.incorrect = 3;
  assert.equal(adaptation.recommend(session.attempts.slice(1)).step, "formulario");
  state.repeat(session);
  state.submit(session, session.scenario.expected);
  assert.equal(adaptation.recommend(session.attempts.slice(1)).step, null);
});
test("Una explicación no cuenta como error", () => {
  const session = formSession();
  session.active.aids.push("explicación");
  assert.equal(session.active.incorrect, 0);
});
test("Los intentos de demostración viven en otra sesión", () => {
  const demo = formSession(true);
  const normal = state.create();
  assert.equal(demo.attempts.length, 2);
  assert.equal(normal.attempts.length, 0);
});
test("Los tres niveles y el refuerzo usan las mismas reglas", () => {
  const session = state.create();
  for (const [level, exercise] of [[1], [2], [3], [2, mission.fallback]]) {
    const scenario = mission.setup(level, exercise);
    state.start(session, level, scenario);
    scenario.steps.forEach((step, index) => {
      if (index) state.enter(session, index);
      const answer = step.kind === "fields" ? scenario.expected : scenario.selections?.[step.id] ?? step.expected;
      assert.equal(Object.keys(state.submit(session, answer)).length, 0, step.id);
    });
  }
  assert.equal(session.attempts.length, 19);
  assert.ok(session.attempts.every(entry => entry.completed));
  assert.equal(session.attempts.filter(entry => entry.obstacle).length, 3);
  assert.equal(session.attempts.at(-1).origin, "reviewed_fallback");
});

test("Acepta diferencias de formato del perfil y todavía exige el correo correcto", () => {
  const session = formSession();
  const formatted = { nombre: "rosa  GONZÁLEZ soto", documento: "taller-2401", correo: "rosa.gonzalez01@EXAMPLE.COM" };
  assert.ok(state.submit(session, { ...formatted, correo: "practica09@example.com" }).correo);
  assert.equal(session.active.incorrect, 1);
  assert.equal(Object.keys(state.submit(session, formatted)).length, 0);
  assert.equal(session.values.nombre, "Rosa González Soto");
  assert.equal(session.values.correo, "rosa.gonzalez01@example.com");
});

test("Los tres datos comparten un intento y solo se comprueba el campo enviado", () => {
  const session = formSession();
  const attempt = session.active;
  assert.ok(state.submitField(session, "Nombre distinto").nombre);
  assert.equal(attempt.incorrect, 1);
  assert.equal(session.fieldIndex, 0);
  assert.deepEqual(Object.keys(state.submitField(session, "Rosa González Soto")), []);
  assert.equal(session.fieldIndex, 1);
  state.previousField(session, "DEMO-");
  assert.equal(session.draft.documento, "DEMO-");
  state.submitField(session, session.draft.nombre);
  state.submitField(session, "TALLER-2401");
  assert.equal(session.active.completed, false);
  assert.ok(state.submitField(session, session.values.correo).correo);
  assert.equal(attempt.incorrect, 1);
  state.submitField(session, session.scenario.expected.correo);
  assert.equal(session.active, attempt);
  assert.equal(attempt.corrections, 1);
  assert.equal(attempt.completed, true);
  state.repeat(session);
  assert.equal(session.fieldIndex, 0);
  assert.deepEqual(Object.keys(session.draft), []);
  assert.equal(session.values.nombre, undefined);
});

test("Autonomía cuenta todas las ayudas y errores de los intentos, excluido el refuerzo", () => {
  const row = (level, step, hints, aids, incorrect) => ({ level, step, hints, aids, incorrect });
  const attempts = [row(2, "documento", [1], ["ejemplo"], 1), row(2, "documento", [], ["escucha de pista"], 0),
    row(2, "refuerzo", [1, 2], [], 3), row(1, "documento", [], [], 5)];
  assert.equal(adaptation.autonomy(attempts).label, "Comparación pendiente");
  const diag = adaptation.autonomy([...attempts, row(3, "documento", [], [], 2)]);
  assert.equal(diag.label, "Menos ayudas y más errores");
  assert.match(diag.detail, /Practicar: ayudas \(3\), errores \(1\).*Aplicar: ayudas \(0\), errores \(2\)/);
});

test("El guion precargado en Aplicar cuenta como obstáculo y admite corrección", () => {
  const session = state.create();
  const scenario = mission.setup(3);
  assert.equal(scenario.expected.codigo, "7394");
  state.start(session, 3, scenario);
  state.enter(session, 3);
  assert.equal(session.values.documento, "TALLER2403");
  assert.ok(state.submit(session, { ...scenario.expected, documento: session.values.documento }).documento);
  assert.equal(session.active.incorrect, 0);
  state.submit(session, scenario.expected);
  assert.equal(session.active.corrections, 1);
  assert.equal(session.active.completed, true);
});

test("Hogar reutiliza seis pasos, varía la boleta y conserva certificados por defecto", () => {
  const scenario = mission.setup(1, null, "hogar");
  assert.equal(scenario.steps.length, 6);
  assert.equal(scenario.steps[0].expected, "pago");
  assert.equal(scenario.expected.cliente, "1234567");
  assert.equal(scenario.expected.codigo, undefined);
  assert.equal(Object.keys(scenario.fields).join(), "cliente");
  assert.equal(scenario.target, "Cuenta de luz · Noviembre de 2026");
  assert.equal(mission.setup(2, null, "hogar").challenge.corrupt("1234567"), "7654321");
  assert.equal(mission.setup(3, null, "hogar").expected.cliente, "2345678");
  assert.equal(mission.setup(1).expected.codigo, "4261");
});

test("Puntos por pasos, correcciones y un único bono por recorrido completo", () => {
  const metrics = sandbox.Paso.metrics;
  const rows = mission.stepIds.map(step => ({step, level:3, run:1, missionId:"hogar", completed:true, hints:[], corrections:0}));
  assert.equal(metrics.points(rows.slice(0,5)),50);
  assert.equal(metrics.points(rows),90);
  rows[0].corrections = 1;
  rows[0].hints = [1];
  assert.equal(metrics.points(rows),80);
  rows.forEach(row => { row.guideHidden = true; });
  assert.equal(metrics.points(rows),110);
  assert.equal(metrics.points([...rows, {...rows[0], run:2}]),140);
  assert.equal(metrics.rank(99), "Explorador");
  assert.equal(metrics.rank(100), "Practicante");
  assert.equal(metrics.rank(250), "Autónomo");
});
