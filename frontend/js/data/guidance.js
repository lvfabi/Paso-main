// Las muestras enseñan el gesto con datos distintos de los que evalúa el escenario.
(() => {
  const service = {
    direction: "Elija la tarjeta «Certificados» para buscar el comprobante de su taller.",
    explanation: "El directorio agrupa los servicios por lo que puede hacer en cada uno. Lea la descripción antes de elegir.",
    example: [["Si necesita", "Saber a qué hora abre una oficina"], ["Busque en el directorio", "Horarios de atención"]],
    hints: ["Lea los nombres de los servicios.", "Busque la sección que entrega documentos.", "El control marcado abre Certificados."]
  };
  const form = {
    direction: "Puede escribir el dato de la ficha o pulsar «Copiar» junto al dato y luego «Pegar» en el campo.",
    explanation: "Complete un dato a la vez. Puede volver al dato anterior para revisarlo.",
    example: [["La ficha de ejemplo dice", "taller@example.com"], ["En el campo Correo se escribe", "taller@example.com"]],
    hints: ["Mire el recuadro que dice «Copie este dato».", "Escriba en el campo lo mismo que aparece en el recuadro.", "Compare lo que escribió en el campo marcado con el dato del recuadro."]
  };
  const point = {
    ...form,
    direction: "Compare el final del correo con el de la ficha antes de continuar.",
    example: [["Correo con un punto ausente", "taller@examplecom"], ["Correo corregido con el punto", "taller@example.com", "."]],
    explanation: "Un punto también forma parte del correo. Busque dónde aparece en la ficha y escríbalo en el mismo lugar.",
    hints: ["Compare el final de los dos correos.", "En el recuadro hay un punto antes de las letras ce, o, eme.", "En el campo marcado, agregue el punto que falta antes de com."]
  };
  const digit = {
    ...form,
    direction: "Compare los números del correo con los de la ficha.",
    example: [["Correo con el número cambiado", "taller9@example.com", "9"], ["La ficha indica un 2. Así queda corregido", "taller2@example.com", "2"]],
    explanation: "Los caracteres que están antes de la arroba también identifican el correo. Compare el número en ambos.",
    hints: ["Mire los números que aparecen antes de la arroba.", "Compare el último número antes de la arroba con el del recuadro.", "En el campo marcado, cambie el número antes de la arroba por el del recuadro."]
  };
  const guides = {
    servicio: service,
    ficha: {
      direction: "Esta ficha le permite saber qué recibirá y qué necesita tener a mano antes de empezar.",
      explanation: "La ficha explica para qué sirve este servicio. El botón Iniciar solicitud abre la verificación.",

      hints: ["Busque qué recibirá al terminar.", "El botón para empezar está al final de la ficha.", "El botón marcado inicia la solicitud."]
    },
    verificacion: {
      direction: "En una verificación por SMS, el código llega como mensaje de texto al teléfono. Aquí tiene un SMS simulado: copie sus cuatro números para continuar.",
      explanation: "SMS es un mensaje de texto que recibe en el teléfono. Aquí solo lo representamos en pantalla: no se envía ningún mensaje real. Nunca comparta un código con otra persona.",
      example: [["Si el mensaje mostrara", "8153"], ["En el campo Código escribiría", "8153"]],
      hints: ["Lea el mensaje de esta página.", "Compare el primer y el último número.", "Escriba el código del mensaje en el campo marcado."]
    },
    documento: {
      direction: "Varios certificados tienen nombres parecidos. La palabra destacada en su objetivo le indica cuál elegir.",
      explanation: "Participación indica que tomó parte en el taller. Asistencia indica que estuvo presente. Inscripción indica que se anotó.",
      example: [["Si quisiera acreditar", "Que reservó un cupo"], ["Elegiría", "Certificado de inscripción"]]
    },
    documento_guion: {
      direction: Paso.mission.instructions.documento_guion,
      explanation: "El guion forma parte del documento ficticio. En la ficha separa las letras de los números.",
      example: [["Documento sin separador", "DEMO8120"], ["Documento con su guion", "DEMO-8120", "-"]],
      hints: ["Compare el documento con la ficha.", "Mire qué hay entre las letras y los números.", "En el campo marcado, escriba el guion que aparece en la ficha."]
    },
    formulario: form, correo_punto: point, correo_digito: digit,
    revision: {
      direction: "Antes de enviar, compare el resumen con su ficha. Si algo cambió al escribirlo, aún puede corregirlo.",
      explanation: "La solicitud todavía es un borrador. Si vuelve a corregir un dato, encontrará el formulario con lo que ya escribió.",
      example: [["Si ve en el borrador", "Un correo distinto al de la ficha"], ["Antes de confirmar", "Elija Corregir información"]],
      hints: ["Lea el resumen de la solicitud.", "Compruebe el nombre y el correo con la ficha.", "Cuando coincidan los datos, use el botón marcado para enviar."]
    },
    resultado: {
      direction: "El comprobante le indica que terminó. Busque el folio: ese número le ayudará a reconocer su solicitud.",
      explanation: "Un folio es el número que permite reconocer un comprobante. En Mis solicitudes puede volver a encontrarlo durante esta sesión.",
      example: [["Estado de ejemplo", "Emitido"], ["Folio de ejemplo", "EJ-028"]],
      hints: ["Lea el estado del comprobante.", "Busque el número que empieza con PASO.", "La respuesta marcada reúne el estado y el número."]
    }
  };
  function forStep(key, scenario) {
    if (scenario?.missionId === "hogar") return Paso.household.guide(key, scenario);
    if (key !== "documento") return { ...guides[key], audioGroup: key };
    return { ...guides.documento, audioGroup: "documento-" + scenario.selections.documento,
      hints: [
        "Lea el nombre del certificado bajo «Su objetivo».",
        `Busque «${scenario.targetWord}». La opción dice «${scenario.target}».`,
        `Elija «${scenario.target}», la opción marcada en la lista.`
      ] };
  }
  function fieldDirection(label) {
    if (label === "Código del SMS (4 números)") return "Busque «Código del SMS (4 números)» en el SMS simulado de la ficha. Representa un mensaje de texto recibido en el teléfono. Copie los cuatro números; no se enviará ningún SMS real.";
    return "Busque «" + label + "» en el recuadro destacado. Pulse «Copiar» y luego «Pegar» en el campo del mismo nombre.";
  }
  const resultGuides = {
    conocer: {
      direction: "Terminó Conocer. Pulse «Continuar al Nivel 2» para practicar con menos indicaciones.",
      hints: ["Mire el botón verde debajo de sus puntos.", "«Continuar al Nivel 2» abre la siguiente práctica. También puede repetir este nivel.", "Para seguir, pulse «Continuar al Nivel 2». Use «Volver al inicio» si quiere elegir otra misión."]
    },
    practicar: {
      direction: "Terminó Practicar. Puede seguir al Nivel 3, donde usará datos nuevos.",
      hints: ["Lea su siguiente actividad junto a sus puntos.", "Puede elegir «Continuar al Nivel 3» o repetir este nivel con los mismos datos.", "Pulse «Continuar al Nivel 3» para probar la variante con otra ficha."]
    },
    repaso: {
      direction: "Puede elegir «Practicar la actividad sugerida» para repasar el paso donde pidió ayuda. También puede continuar al Nivel 3.",
      hints: ["Mire el botón verde de la actividad sugerida.", "El repaso le permite intentarlo otra vez. Continuar al Nivel 3 abre una ficha diferente.", "Elija «Practicar la actividad sugerida» para repasar, o «Continuar al Nivel 3» para avanzar."]
    },
    aplicar: {
      direction: "Terminó los tres niveles. Puede volver al inicio para elegir otra misión o consultar el resumen de esta práctica.",
      hints: ["Arriba encontrará «Volver al inicio».", "«Repetir este nivel» permite practicar de nuevo. «Ver resumen de la sesión» muestra lo que hizo.", "Pulse «Volver al inicio» para elegir otra misión y conservar sus puntos en esta pestaña."]
    }
  };
  function resultGuide(session) {
    const key = session.level === 1 ? "conocer" : session.level === 3 ? "aplicar"
      : session.active?.step !== "refuerzo" && session.recommendation?.step ? "repaso" : "practicar";
    return { ...resultGuides[key], audioGroup: "cierre-" + key };
  }
  Paso.guidance = { resultGuide, resultGuides, forStep, fieldDirection, greeting: "¡Hola! Soy Clara. Para comenzar, elija Practicar certificados o Practicar pago de luz." };
})();
