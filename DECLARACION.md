# Declaración técnica y de producto

## Implementado

- Portal ficticio con buscador local, catálogo y etapas de solicitud. La ficha explica el resultado antes de iniciar. La carpeta Mis solicitudes conserva los comprobantes hasta recargar, cerrar o reiniciar. Las dos misiones futuras aparecen como informativas.

- Misión ficticia con seis acciones y tres niveles. El último cambia el documento objetivo. Un formulario precargado presenta un obstáculo en el Nivel 2.
- Verificación mediante un código visible en la misma pantalla, sin SMS, autenticación ni plataforma oficial. El documento se construye localmente con un rótulo de práctica y un número ficticio.
- Ayudas escritas previamente que incluyen una explicación, un ejemplo resuelto por paso y tres niveles de pista. Abrir un ejemplo registra una ayuda. Los ajustes de tamaño y contraste viven en la pestaña.
- Motor de reglas para comprobar respuestas, medir acciones explícitas y explicar una sugerencia. El resumen separa obstáculos, errores, correcciones y ayudas. La regla orientativa revisa el último intento por paso.
- Modo equipo con intentos separados, selección de nivel y caso ficticio rotulado.
- Resumen con historial, origen, campo de copia manual, opción de copia y estilos de impresión. Se mantienen únicamente datos de sesión en memoria.

## IA y respaldo

Solo el refuerzo de formulario puede usar IA. El proveedor puede proponer una de dos combinaciones. Las instrucciones, perfiles, obstáculos, respuesta correcta y plantilla fueron escritos previamente. El Nivel 3 y el respaldo usan contenido local revisado para el prototipo. El modelo no evalúa al participante. Su entrada contiene IDs, plantilla, dificultad y conteos, sin valores escritos en el formulario. Pydantic y el catálogo impiden incorporar instrucciones externas o datos nuevos. Una combinación admitida puede ser poco pertinente para la persona y debe revisarse antes de ampliar el catálogo.

## Evidencia y pendientes

Pasaron siete pruebas del motor, seis de DOM simulado, seis del backend y 58 comprobaciones de contraste. También se midió la disposición de cuatro pantallas con un renderizador estático. El modo local, el contenido de la descarga, los cambios de foco, el resumen y la separación del modo equipo se ejercitaron mediante simulación DOM. Las pruebas del backend usan dobles para las respuestas del proveedor y verifican el respaldo real sin configuración.

Generación en vivo pendiente por falta de clave y modelo. Queda pendiente comprobar el navegador real, incluida la apertura directa, tamaños de pantalla, zoom, teclado completo, descarga y lector de pantalla. Consulte el registro de métodos y resultados en [ACCESIBILIDAD.md](ACCESIBILIDAD.md).

## Indicadores del proyecto y contribución potencial

El ODS 4 se relaciona con oportunidades de aprendizaje durante toda la vida. El ODS 10 se relaciona con reducir barreras para participar en actividades digitales. Paso propone observar tareas completadas, ayudas usadas, correcciones logradas y desempeño en una variante diferente. Son indicadores del proyecto y contribuciones potenciales. Una sesión describe lo ocurrido dentro de la simulación.

Una versión posterior necesitaría sesiones con personas mayores, evaluación de accesibilidad con tecnologías de asistencia y una evaluación de transferencia en plataformas reales. La ausencia de espacios de práctica es una hipótesis de trabajo. El prototipo no aporta evidencia de eficacia, impacto poblacional ni autonomía en trámites reales.
