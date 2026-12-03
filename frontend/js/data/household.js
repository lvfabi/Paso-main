(() => {
  // Ingreso basado en la página pública de CGE. El pago posterior es una
  // práctica simplificada: no reproduce una pasarela ni solicita credenciales.
  const fields = { cliente: "Número de cliente" };
  const profiles = {
    hogar01: { titular: "Rosa González Soto", cliente: "1234567", medidor: "7654321", direccion: "Calle de Práctica 123, Casa 1", periodo: "Noviembre de 2026", vencimiento: "15 de diciembre de 2026" },
    hogar03: { titular: "Luis Herrera Díaz", cliente: "2345678", medidor: "8765432", direccion: "Pasaje de Práctica 456, Casa 2", periodo: "Diciembre de 2026", vencimiento: "15 de enero de 2027" }
  };
  const paymentMethods = { tarjeta: "Pago con tarjeta (simulado)", banco: "Pago desde banco (simulado)" };
  function setup(level) {
    const profileId = level === 3 ? "hogar03" : "hogar01";
    const profile = profiles[profileId];
    const amount = level === 3 ? "$31.800" : "$24.500";
    return {
      missionId: "hogar", profileId, profile, fields,
      target: "Cuenta de luz · " + profile.periodo, amount, origin: "reviewed",
      billNumber: level === 3 ? "PR-100002" : "PR-100001",
      charges: level === 3 ? { "Cargo fijo": "$1.200", "Energía y distribución": "$25.523", "IVA": "$5.077" }
        : { "Cargo fijo": "$1.200", "Energía y distribución": "$19.388", "IVA": "$3.912" },
      expected: { cliente: profile.cliente }, normalize: { cliente: value => value.trim() },
      challenge: level === 1 ? null : {
        field: "cliente", label: "Se escribió el número de medidor en lugar del número de cliente",
        feedback: "Ese es el número de medidor. Busque «Número de cliente» en la boleta y escriba " + profile.cliente + ".",
        corrupt: () => profile.medidor
      },
      steps: [
        { id: "servicio", kind: "choice", skill: "encontrar_y_elegir", title: "Pague su cuenta de luz",
          panelTitle: "Servicios de electricidad", prompt: "Práctica basada en el ingreso de CGE. Elija Pago en línea para consultar su cuenta ficticia.",
          options: [["pago", "Pago en línea"], ["copia", "Copia de boleta"], ["consumo", "Historial de consumo"]], expected: "pago" },
        { id: "verificacion", kind: "fields", skill: "completar_formulario", title: "Ingrese el número de cliente",
          panelTitle: "Consulte su cuenta", fields: ["cliente"], usesChallenge: true, security: true, submitLabel: "Consultar cuenta" },
        { id: "documento", kind: "account", skill: "revisar_informacion", title: "Revise su cuenta de luz",
          panelTitle: "Cuenta pendiente de pago", expected: "continuar" },
        { id: "formulario", kind: "payment", skill: "encontrar_y_elegir", title: "Elija cómo pagar",
          panelTitle: "Medio de pago de práctica", expected: "continuar" },
        { id: "revision", kind: "review", skill: "revisar_informacion", title: "Revise antes de pagar",
          panelTitle: "Resumen del pago simulado", expected: "confirmar" },
        { id: "resultado", kind: "receipt", skill: "confirmar_y_descargar", title: "Su comprobante de práctica", expected: "terminar" }
      ],
      descriptions: { pago: "Consulte una cuenta y practique su pago.", copia: "Obtenga una copia de una boleta.", consumo: "Revise el consumo de meses anteriores." },
      confirmLabel: "Confirmar pago simulado", documentLabel: "Cuenta de luz"
    };
  }
  function guide(key, scenario) {
    const lines = {
      servicio: ["Para pagar su cuenta, entre a «Pago en línea». Aquí todos los datos son ficticios.", "Busque el servicio que permite pagar.", "Copia de boleta sirve para obtener el documento, no para pagarlo.", "Elija «Pago en línea»."],
      verificacion: ["Busque «Número de cliente» en la boleta. No lo confunda con el número de medidor. Complete la validación de práctica y consulte la cuenta.", "El número de cliente identifica la cuenta. El número de medidor identifica el aparato.", "Use el dato rotulado «Número de cliente», no el de medidor.", "Escriba " + scenario.profile.cliente + ", marque la validación de práctica y pulse «Consultar cuenta»."],
      documento: ["Compare el número de cliente y la dirección con la boleta. Revise también el período, el vencimiento y el total.", "Compruebe que la dirección y el número de cliente sean los de su boleta.", "El total de esta cuenta ficticia es " + scenario.amount + ".", "Si los datos corresponden, pulse «Continuar al pago». Si no, vuelva a consultar el número."],
      formulario: ["Elija uno de los dos medios de pago de práctica. No necesita ingresar datos de tarjeta ni claves de banco.", "Puede elegir cualquiera de los dos medios de pago simulados.", "Marque Pago con tarjeta o Pago desde banco. Ninguno realiza un cobro.", "Después de elegir, pulse «Revisar pago»."],
      revision: ["Revise el número de cliente, la dirección, el total y el medio de pago. Todavía puede volver y corregir.", "Compare el resumen con su boleta ficticia.", "El monto a confirmar es " + scenario.amount + ".", "Si todo corresponde, pulse «Confirmar pago simulado». No se realizará ningún cobro."],
      resultado: ["Terminó el pago de práctica. Puede guardar el comprobante con su número de operación.", "Busque el número de operación en el comprobante.", "Pulse «Descargar comprobante» para guardarlo.", "Después puede pulsar «Terminar práctica». Su documento queda en Mis documentos durante esta sesión."]
    };
    const [direction, ...hints] = lines[key];
    return { direction, hints, localVoice: true };
  }
  Paso.household = { setup, guide, paymentMethods };
})();
