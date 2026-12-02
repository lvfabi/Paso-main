(() => {
  const fields = { titular: "Titular", cliente: "Número de cliente", correo: "Correo de práctica" };
  const profiles = {
    hogar01: { titular: "Titular Demo", cliente: "CLI-8840", correo: "hogar01@example.com" },
    hogar03: { titular: "Titular Muestra", cliente: "CLI-9912", correo: "hogar03@example.com" }
  };
  const bills = [["noviembre", "Boleta de noviembre"], ["diciembre", "Boleta de diciembre"], ["pagada", "Boleta ya pagada"]];
  function setup(level, base) {
    const apply = level === 3;
    const profileId = apply ? "hogar03" : "hogar01";
    const profile = profiles[profileId];
    const month = apply ? "diciembre" : "noviembre";
    const changes = [
      { title: "Elija la cuenta del hogar", prompt: "Esta vez pagará una cuenta de luz ficticia.", expected: "luz",
        options: [["luz", "Luz eléctrica"], ["agua", "Agua potable"], ["gas", "Gas de red"]] },
      { title: "Verifique el código de la boleta" },
      { title: "Seleccione la boleta", options: bills },
      { title: "Datos de la boleta", fields: Object.keys(fields) },
      { title: "Revise el pago simulado", prompt: "Compare los datos antes de confirmar el pago de práctica." },
      { title: "Comprobante de pago", prompt: "¿Qué señala que terminó el pago simulado?",
        options: [["formulario","Sigue abierto el formulario"],["confirmacion","Hay un número de operación y comprobante"],["inicio","Aparece el menú principal"]] }
    ];
    return { missionId: "hogar", profileId, profile, fields, targetWord: month, target: "Boleta de " + month,
      steps: base.map((step, i) => ({ ...step, ...changes[i] })), selections: { documento: month },
      expected: { ...profile, codigo: apply ? "8429" : "5182" }, origin: "reviewed",
      normalize: { titular: v => v.trim().toLocaleLowerCase("es-CL"), cliente: v => v.trim().toUpperCase(), correo: v => v.trim() },
      challenge: level === 1 ? null : apply ? Paso.mission.challenges.correo_punto : {
        field: "cliente", label: "Falta el guion del número de cliente", feedback: "Separe CLI y los números con un guion.", corrupt: value => value.replace("-", "")
      },
      descriptions: { luz:"Consumo eléctrico.", agua:"Consumo de agua.", gas:"Suministro de gas.", noviembre:"Consumo de noviembre.", diciembre:"Consumo de diciembre.", pagada:"Esta boleta ya tiene un comprobante." },
      words: { noviembre:"noviembre", diciembre:"diciembre", pagada:"pagada" },
      amount: "$24.500", confirmLabel: "Confirmar pago simulado", documentLabel: "Boleta"
    };
  }
  function guide(key, scenario) {
    const lines = {
      servicio: ["Busque la cuenta que corresponde al consumo eléctrico.", "Compare el tipo de suministro.", "La cuenta de este ejercicio es de luz.", "Seleccione «Luz eléctrica»."],
      verificacion: ["Copie los cuatro números de la boleta de práctica.", "Busque el código en la ficha.", "Compare los dígitos de izquierda a derecha.", "Escriba " + scenario.expected.codigo + " y verifique."],
      documento: ["Revise el mes antes de elegir una boleta.", "Una boleta pagada ya tiene comprobante.", "Busque el mes de " + scenario.targetWord + ".", "Seleccione «" + scenario.target + "»."],
      formulario: ["Compare cada dato con su boleta. Puede copiarlo y pegarlo.", "Busque el dato marcado en la ficha.", "Revise letras, números y signos.", "Use Copiar junto al dato y Pegar junto al campo."],
      revision: ["Revise la boleta, el titular y el monto antes de confirmar.", "Compruebe el mes de consumo.", "El monto de práctica es $24.500.", "Si coincide, pulse «Confirmar pago simulado»."],
      resultado: ["Un comprobante con número de operación indica que terminó.", "Busque el número en el comprobante.", "Puede guardar el comprobante de práctica.", "Elija «Hay un número de operación y comprobante»."]
    };
    const [direction, ...hints] = lines[key];
    return { direction, hints, explanation: hints[1], example: [["Ejemplo de boleta", "Cliente CLI-1000"], ["Después de confirmar", "Comprobante con número de operación"]], audioGroup: "hogar-" + key, localVoice: true };
  }
  Paso.household = { setup, guide };
})();
