# Declaración técnica y de producto

## Implementado

- Portal ficticio con buscador local, catálogo y etapas de solicitud. La ficha explica el resultado antes de iniciar. La carpeta Mis solicitudes conserva los comprobantes hasta recargar, cerrar o reiniciar. Las dos misiones futuras aparecen como informativas.

- El mapa reúne dos misiones jugables, dos vistas previas y un puntaje de sesión. En Cuentas del Hogar se simula un pago de luz de $24.500 y se obtiene un número de operación. En el segundo nivel falta el guion del número de cliente y en el tercero falta un punto del correo. La ayuda de Hogar usa contenido local revisado.
- Misión de certificados con seis acciones y tres niveles. En Practicar se corrige un correo precargado. En Aplicar cambian el perfil, el código y el certificado objetivo. La persona compara el documento precargado con la ficha para detectar el guion ausente.
- Verificación mediante un código visible en la misma pantalla, sin SMS, autenticación ni plataforma oficial. El documento se construye localmente con un rótulo de práctica y un número ficticio.
- Ayudas escritas previamente que incluyen una explicación, un ejemplo resuelto por paso y tres niveles de pista. Abrir un ejemplo registra una ayuda. Los ajustes de tamaño y contraste viven en la pestaña.
- El segundo nivel de pista del certificado nombra el título que pide el escenario y señala la palabra que lo distingue. En la ficha se presenta un dato por vez, con un valor de referencia rotulado. Volver al dato anterior conserva el borrador y el intento.
- Clara conserva el dibujo aprobado y reproduce a petición 33 pistas, 11 indicaciones y 11 explicaciones con voz femenina chilena. Los MP3 se prepararon con síntesis de voz antes de distribuir el proyecto. La boca se mueve mientras suena el clip si el dispositivo permite movimiento. Escuchar de nuevo conserva el nivel de pista y registra la escucha como ayuda. [Créditos de voz](frontend/audio/CREDITOS.md)
- Motor de reglas para comprobar respuestas, medir acciones explícitas y explicar una sugerencia. El resumen separa obstáculos, errores, correcciones y ayudas. La regla orientativa revisa el último intento por paso.
- Modo equipo con intentos separados, selección de nivel y caso ficticio rotulado.
- Resumen con historial, origen, campo de copia manual, opción de copia y estilos de impresión. Se mantienen únicamente datos de sesión en memoria.

## IA y respaldo

El refuerzo de formulario y las pistas adaptativas pueden consultar un modelo. Para las pistas, el backend verifica los valores ficticios y ofrece dos redacciones revisadas de la corrección. Si falla, aplica la comparación determinista. El proveedor puede proponer una de dos combinaciones. Las instrucciones, perfiles, obstáculos, respuesta correcta y plantilla fueron escritos previamente. El Nivel 3 y el respaldo usan contenido local revisado para el prototipo. El motor evalúa las respuestas. En el refuerzo se envían IDs, plantilla, dificultad y conteos. Las pistas añaden valores del catálogo ficticio y segundos desde la última actividad. Pydantic y el catálogo restringen las instrucciones y datos a las combinaciones permitidas. Una combinación admitida puede ser poco pertinente para la persona y debe revisarse antes de ampliar el catálogo. La guía reproduce el audio incluido en el proyecto y puede usarse aunque el backend esté apagado.

## Evidencia y pendientes

La actualización del mapa pasó doce pruebas del motor, catorce de DOM simulado y 64 comprobaciones de contraste. La prueba del mapa completa ambas misiones en una sesión y llega a 2 de 2 con 500 puntos. Se aprobaron seis pruebas en Chromium, incluida la descarga del comprobante de luz. En la revisión anterior se aprobaron nueve pruebas del backend. Chromium completó los tres niveles por teclado, descargó el documento y reprodujo una pista del certificado. A 320 × 640 y 360 × 640 la referencia y la acción principal de cada dato quedaron a la vista con el tamaño de texto inicial. Las pruebas incluyeron ambos certificados objetivo, la correspondencia de los 55 archivos de voz con sus textos y los controles de parada y movimiento reducido. Las pruebas del backend usan dobles para las respuestas del proveedor y verifican el respaldo real sin configuración.

La generación en vivo sigue pendiente por falta de clave y modelo. Chromium recibió archivos locales mediante un origen de prueba interceptado. Quedan pendientes la apertura con doble clic en equipos de participantes, el zoom nativo, Safari, Firefox, el lector de pantalla y la escucha en parlantes físicos. Las sesiones con personas mayores permitirían evaluar si las pistas se entienden y si se encuentra el siguiente control. [Métodos y resultados](ACCESIBILIDAD.md)

## Indicadores del proyecto y contribución potencial

El ODS 4 se relaciona con oportunidades de aprendizaje durante toda la vida. El ODS 10 se relaciona con reducir barreras para participar en actividades digitales. Paso propone observar tareas completadas, ayudas usadas, correcciones logradas y desempeño en una variante diferente. Son indicadores del proyecto y contribuciones potenciales. Una sesión describe lo ocurrido dentro de la simulación.

Una versión posterior necesitaría sesiones con personas mayores, evaluación de accesibilidad con tecnologías de asistencia y una evaluación de transferencia en plataformas reales. La ausencia de espacios de práctica es una hipótesis de trabajo. El prototipo no aporta evidencia de eficacia, impacto poblacional ni autonomía en trámites reales.

## Lectura de los indicadores

El indicador compara los totales de ayudas y errores de Practicar y Aplicar. Incluye repeticiones y escuchas registradas, y excluye el refuerzo. El desglose «Comparar solo las pistas» toma el último intento de cada paso y excluye las escuchas. Muestra el cambio porcentual cuando ambos niveles tienen seis pasos completos y hay una base positiva. El modo equipo incluye un ejemplo rotulado de dos pistas frente a una. El aviso del boletín es local y no modifica errores ni recomendaciones. La reserva en biblioteca es el contexto previamente escrito para practicar de nuevo la revisión de correo. La IA solo puede proponer combinaciones de la plantilla autorizada. La siguiente evaluación propuesta es validar la transferencia con personas mayores en talleres municipales o bibliotecas, con consentimiento y sin alianzas confirmadas.
