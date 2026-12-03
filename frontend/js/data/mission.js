(() => {
  const profiles = {
    demo01: { nombre: "Rosa González Soto", documento: "TALLER-2401", correo: "rosa.gonzalez01@example.com" },
    demo02: { nombre: "Elena Muñoz Rojas", documento: "TALLER-2402", correo: "elena.munoz02@example.com" },
    demo03: { nombre: "Luis Herrera Díaz", documento: "TALLER-2403", correo: "luis.herrera03@example.com" }
  };
  const fields = { nombre: "Nombre", documento: "Documento", correo: "Correo de práctica" };
  const certificateTypes = { participacion: "participación", asistencia: "asistencia", inscripcion: "inscripción" };
  const skills = {
    encontrar_y_elegir: "Encontrar y elegir",
    verificacion: "Verificar el ingreso",
    completar_formulario: "Completar un formulario",
    revisar_informacion: "Revisar la información",
    confirmar_y_descargar: "Reconocer y descargar el resultado",
    resolver_errores: "Resolver errores"
  };
  const steps = [
    { id: "servicio", skill: "encontrar_y_elegir", kind: "choice", title: "Servicios en línea",
      prompt: "Elija el servicio que permite obtener el comprobante de un taller.",
      options: [["horarios","Horarios de atención"],["certificados","Certificados"],["consultas","Consultas"]], expected: "certificados" },
    { id: "verificacion", skill: "verificacion", kind: "fields", title: "Verificación de ingreso",
      prompt: "Copie los cuatro números del SMS simulado que se muestra en esta página. No se enviará un mensaje a su teléfono.", fields: ["codigo"] },
    { id: "documento", skill: "encontrar_y_elegir", kind: "choice", title: "Seleccione un certificado",
      prompt: "Elija el certificado que necesita para su taller.",
      options: Object.entries(certificateTypes).map(([id, word]) => [id, "Certificado de " + word]) },
    { id: "formulario", usesChallenge: true, skill: "completar_formulario", kind: "fields", title: "Datos del solicitante",
      prompt: "Copie los datos ficticios de la ficha en los campos correspondientes.", fields: Object.keys(fields) },
    { id: "revision", skill: "revisar_informacion", kind: "review", title: "Revisión de la solicitud",
      prompt: "Revise el borrador. Al confirmar se emitirá su certificado de práctica.", expected: "confirmar" },
    { id: "resultado", skill: "confirmar_y_descargar", kind: "choice", title: "Resultado de la solicitud",
      prompt: "¿Qué indica que terminó la solicitud?",
      options: [["formulario","Está abierto el formulario"],["confirmacion","Hay una confirmación y un número"],["inicio","Aparecen los servicios"]], expected: "confirmacion" }
  ];
  const descriptions = {
    horarios: "Consulte los horarios de atención de una oficina.",
    certificados: "Obtenga un documento de un taller realizado.",
    consultas: "Envíe una pregunta sobre un servicio.",
    participacion: "Deja constancia de que participó en el taller.",
    asistencia: "Deja constancia de que asistió a una actividad.",
    inscripcion: "Deja constancia de que se anotó en el taller."
  };
  const normalize = {
    nombre: text => text.trim().replace(/\s+/g, " ").toLocaleLowerCase("es-CL"),
    documento: text => text.trim().toUpperCase(),
    correo: text => text.trim().replace(/@.*$/, domain => domain.toLowerCase())
  };
  const fieldMessages = {
    codigo: "Lea de nuevo los cuatro números del mensaje y escríbalos en el mismo orden.",
    nombre: "Copie el nombre tal como aparece en el dato de la ficha.",
    documento: "Copie las letras, el guion y los números del documento de práctica.",
    correo: "Compare los números, la arroba y el punto con el correo de la ficha."
  };
  const reservation = "Reserva de hora en biblioteca";
  const bulletin = {
    label: "Descargar boletín",
    feedback: "El boletín contiene novedades del taller. Para guardar su trámite, compruebe el nombre del certificado y su folio. Luego elija «Descargar certificado»."
  };
  const levels = [
    { title: "Conocer", profile: "demo01", target: "participacion", code: "4261", description: "Una práctica guiada con indicaciones a la vista." },
    { title: "Practicar", profile: "demo01", target: "participacion", code: "4261", description: "Revise un dato que viene escrito en el formulario.", challenge: "correo_punto" },
    { title: "Aplicar", secondaryDownload: bulletin, profile: "demo03", target: "asistencia", code: "7394", challenge: "documento_guion", description: "Use otra ficha y revise el formato de sus datos." }
  ];
  const challenges = {
    documento_guion: { field: "documento", label: "Falta el guion del documento de práctica", feedback: "Compare las letras y los números con la ficha. Sepárelos con un guion.", corrupt: value => value.replace("-", "") },
    correo_punto: { field: "correo", label: "Falta un punto en el correo de práctica", feedback: "Falta el punto antes de com. Agréguelo y vuelva a comprobar el correo.", corrupt: value => value.replace(".com", "com") },
    correo_digito: { field: "correo", label: "El correo de práctica contiene un número distinto", feedback: "Revise el número justo antes de la arroba y cámbielo por el de la ficha.", corrupt: value => value.replace(/\d@/, "9@") }
  };
  const instructions = {
    documento_guion: "Compare el documento escrito con la ficha y revise dónde va el guion.",
    correo_punto: "Compare el correo escrito con la tarjeta y revise dónde va el punto.",
    correo_digito: "Compare el correo escrito con la tarjeta y revise el número antes de la arroba."
  };
  const fallback = { exercise_id: "repaso_punto", template_id: "correo_v1", skill_id: "completar_formulario", difficulty: 2, profile_id: "demo02", challenge_id: "correo_punto", instruction: instructions.correo_punto, origin: "reviewed_fallback" };
  function setup(level, exercise, missionId = "certificados") {
    if (missionId === "hogar") return Paso.household.setup(level, steps);
    if (exercise) return {
      steps: [{ ...steps[3], id: "refuerzo", title: "Repase el correo de práctica", fields: ["correo"], guide: exercise.challenge_id, prompt: exercise.instruction }],
      contextTitle: "Reserva en biblioteca", normalize, expected: profiles[exercise.profile_id], profile: profiles[exercise.profile_id],
      challenge: challenges[exercise.challenge_id], origin: exercise.origin
    };
    const info = levels[level - 1];
    const profile = profiles[info.profile];
    return {
      steps, profile, normalize, secondaryDownload: info.secondaryDownload, guide: info.challenge, target: steps[2].options.find(([id]) => id === info.target)[1],
      targetWord: certificateTypes[info.target], expected: { ...profile, codigo: info.code }, selections: { documento: info.target },
      challenge: challenges[info.challenge], origin: "reviewed"
    };
  }
  function fieldLabel(scenario, key) {
    return key === "codigo" ? "Código del SMS (4 números)" : (scenario.fields ?? fields)[key];
  }
  Paso.mission = { fieldLabel, reservation, stepIds: steps.map(step => step.id), fields, skills, levels, profiles, challenges, descriptions, certificateTypes, fieldMessages, instructions, fallback, setup };
})();
