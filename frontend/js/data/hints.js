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
    const typed = data.user_input;
    const expected = data.expected_value;
    if (data.field && typeof expected === "string" && values.has(expected) && typeof typed === "string") {
      if (data.field === "correo" && typed === expected.replace("@", "")) return true;
      if (typed.length === expected.length + 1 && [...typed].some((c, i) =>
        c === " " && typed.slice(0, i) + typed.slice(i + 1) === expected)) return true;
    }
    return values.has(typed) && values.has(expected);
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
    } else if (value && value.trim() === target) {
      message = "Hay un espacio sobrante al principio o al final. Bórrelo y vuelva a intentar.";
      reason = "Hay un espacio sobrante.";
    } else if (value && value.length > target.length && value.replace(/ /g, "") === target.replace(/ /g, "")) {
      message = "Hay un espacio de más en el texto. Bórrelo para que quede así: «" + target + "».";
      reason = "Hay un espacio de más.";
    } else if (field === "correo" && value === target.replace(".com", "com")) {
      message = "Falta el punto antes de «com».";
      reason = "Revise el final del correo.";
    } else if (field === "correo" && value === target.replace("@", "")) {
      message = "Falta el símbolo «@» en el correo.";
      reason = "Revise el correo de la ficha.";
    } else if (target.includes("-") && value === target.replace("-", "")) {
      message = "Falta el guion «-» entre las letras y los números. Debe quedar así: «" + target + "».";
      reason = "Falta el guion.";
    } else if (!value) {
      message = "Pulse «Copiar» junto a «" + target + "» y luego «Pegar» en el campo.";
      reason = "El campo está vacío.";
    } else {
      const area = field === "cliente" ? "el número de cliente de la boleta" : field === "documento" ? "las letras y los números del final" : field === "codigo" ? "los cuatro números" : "el dato";
      message = "Compare " + area + " con su ficha. Debe quedar «" + target + "».";
      reason = "El dato difiere de la ficha.";

    }
    return { message, reason, origin: "reviewed_fallback" };
  }
  Paso.hints = { payload, safeForNetwork, local };
})();
