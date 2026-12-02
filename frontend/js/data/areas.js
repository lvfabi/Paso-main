(() => {
  Paso.areas = [
    { id: "salud", name: "Salud", enabled: true, subtitle: "Mi Fonasa", description: "Aprenda a entrar, revisar su información y gestionar sus bonos.", detail: "4 recorridos propuestos · A su ritmo", icon: "M12 5v14M5 12h14" },
    { id: "pension", name: "Pensión", enabled: false, subtitle: "Sus pagos y beneficios", description: "Un espacio para practicar sus gestiones previsionales.", detail: "Disponible más adelante", icon: "M6 3h12v18H6zM9 8h6M9 12h6M9 16h4" },
    { id: "banco", name: "Banco", enabled: false, subtitle: "Su dinero, con seguridad", description: "Un espacio para aprender a revisar sus operaciones bancarias.", detail: "Disponible más adelante", icon: "M3 9l9-6 9 6H3zM5 11v8m5-8v8m4-8v8m5-8v8M3 21h18" },
    { id: "hogar", name: "Hogar", enabled: false, subtitle: "Las cuentas de su casa", description: "Un espacio para practicar con las cuentas de luz, agua y gas.", detail: "Disponible más adelante", icon: "M3 11l9-8 9 8M5 10v11h14V10M10 21v-7h4v7" }
  ];
  // Alcance propuesto. Los campos y las rutas autenticadas se construirán
  // después de contrastar las capturas de la cuenta con estas fuentes públicas.
  Paso.healthTasks = [
    { title: "Consultar mi tramo y mis cargas", level: "Inicial", description: "Ubicar su información y reconocer quiénes están incorporados a Fonasa.", source: "https://www.chileatiende.gob.cl/momentos-de-vida/Acceder+a+salud+pública/Accede+a+información+y+afíliate+(ingresa)+a+Fonasa" },
    { title: "Revisar mis bonos y obtener una copia", level: "Básico", description: "Encontrar un bono ya comprado, revisar sus datos y guardar una copia.", source: "https://www.chileatiende.gob.cl/fichas/119860/1/pdf" },
    { title: "Comprar un bono de consulta", level: "Intermedio", description: "Elegir a la persona beneficiaria, la atención y el prestador; revisar y simular el pago.", source: "https://www.superdesalud.gob.cl/preguntas-frecuentes/tax-grupos-de-interes/personas-6051/beneficiarios-fonasa-6058/" },
    { title: "Solicitar la devolución de un bono", level: "Avanzado", description: "Identificar un bono no utilizado, revisar sus antecedentes y preparar la solicitud de devolución.", source: "https://www.chileatiende.gob.cl/fichas/119860/1/pdf" }
  ];
})();
