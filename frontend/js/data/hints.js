(() => {
  const labels = { horarios: "Horarios de atención", consultas: "Consultas", inscripcion: "Certificado de inscripción", inicio: "Aparecen los servicios", formulario: "Está abierto el formulario", certificados: "Certificados", confirmar: "Confirmar y enviar", confirmacion: "Hay una confirmación y un número",
    participacion: "Certificado de participación", asistencia: "Certificado de asistencia" };

  function payload(session, guideKey, input, afterSubmit = false) {
    const active = session.active;
    const step = Paso.state.current(session);
    const key = step.fields?.[session.fieldIndex] ?? null;
    const expected = key ? session.scenario.expected[key] : session.scenario.selections?.[step.id] ?? step.expected ?? null;
    return {
      level: session.level, step_id: guideKey === "ficha" ? "ficha" : step.id, skill_id: step.skill,
      field: key, user_input: guideKey === "ficha" ? null : input ?? active.lastInput, expected_value: guideKey === "ficha" ? null : expected,
      incorrect_count: Math.min(999, active.incorrect), hints_used: Math.min(999, active.hints.length),
      seconds_idle: Math.min(86400, Math.max(0, Math.floor((afterSubmit ? active.pauseBeforeSubmit : Date.now() - active.lastActivityAt) / 1000)))
    };
  }

  function safeForNetwork(data) {
    const values = new Set([null, ""]);
    if (data.field) {
      for (const profile of Object.values(Paso.mission.profiles)) {
        const value = profile[data.field];
        if (!value) continue;
        values.add(value);
        for (const challenge of Object.values(Paso.mission.challenges)) {
          if (challenge.field === data.field) values.add(challenge.corrupt(value));
        }
      }
      if (data.field === "codigo") Paso.mission.levels.forEach(level => values.add(level.code));
    } else {
      Object.keys(labels).concat(["horarios", "consultas", "inscripcion", "formulario", "inicio"]).forEach(value => values.add(value));
    }
    return values.has(data.user_input) && values.has(data.expected_value);
  }

  function local(data) {
    const { user_input: value, expected_value: target, field } = data;
    let message, reason;
    if (!target) {
      message = "Revise qué recibirá y pulse «Iniciar solicitud».";
      reason = "Está consultando la ficha del servicio.";
    } else if (value === target) {
      message = "El dato coincide con la ficha. Puede continuar.";
      reason = "Los valores coinciden.";
    } else if (!field) {
      message = "Seleccione «" + labels[target] + "».";
      reason = value ? "Eligió «" + labels[value] + "» y el objetivo pide «" + labels[target] + "»." : "Es la opción indicada por el objetivo.";
    } else if (field === "correo" && value === target.replace(".com", "com")) {
      message = "Agregue un punto justo antes de «com».";
      reason = "Falta el punto al final del correo.";
    } else if (field === "documento" && value === target.replace("-", "")) {
      message = "Escriba un guion entre DEMO y los números.";
      reason = "Falta el guion del documento.";
    } else if (!value) {
      message = "Pulse «Copiar» junto a «" + target + "» y luego «Pegar» en el campo.";
      reason = "El campo está vacío.";
    } else {
      const index = [...target].findIndex((char, i) => char !== value[i]);
      message = index < 0 ? "Borre lo que aparece después de «" + target + "»." :
        "En la posición " + (index + 1) + " debe aparecer " + (target[index] === " " ? "un espacio" : "«" + target[index] + "»") + ". Compare con «" + target + "».";
      reason = index < 0 ? "Sobran caracteres al final." : "El dato difiere de la ficha en esa posición.";
    }
    return { message, reason, origin: "reviewed_fallback" };
  }
  Paso.hints = { payload, safeForNetwork, local };
})();
