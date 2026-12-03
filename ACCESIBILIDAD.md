# Comprobaciones de accesibilidad

Paso toma WCAG 2.2 AA como referencia. Se usaron Chromium 156 con Playwright 1.62 en Linux, Node 24 con jsdom 31 y Python 3.12. Las pruebas de Chromium cargaron los archivos del repositorio en un origen de prueba en memoria. Para repetirlas ejecute `python tests/practica_browser.py -v`. [Instrucciones](README.md)

| Comprobación | Método | Resultado | Problema encontrado y corrección | Pendiente |
|---|---|---|---|---|
| Contraste normal y alto | Script de luminancia sobre los pares de uso | 64 de 64 superaron sus umbrales. El valor para copiar alcanzó 7,42 a 1 en modo normal y 10,68 a 1 en alto contraste | El dato se perdía entre el resto del texto. Ahora lleva rótulo, borde y valor destacado. El error incluye el texto «Revise este dato» | No comprobado con colores forzados del sistema |
| Pista del certificado | Comparación de la pista con el título de la opción en los tres niveles | En Conocer y Practicar se lee «participación». En Aplicar se lee «asistencia». La segunda pista destaca la misma palabra en la opción | La indicación anterior dejaba implícita la palabra que había que encontrar | Pendiente observar su comprensión con participantes |
| Apertura directa | jsdom con URL de archivo, scripts en orden y una función que detecta llamadas a fetch | El recorrido local completó tres niveles y refuerzo sin llamar a fetch | El navegador compartido bloqueó la apertura directa de archivos con ERR_BLOCKED_BY_ADMINISTRATOR | Apertura directa con doble clic en navegador de usuario: **No comprobado** |
| Desplazamiento en el paso 3 y el paso 4 | Coordenadas de las opciones, referencia y acción principal en Chromium a 320 × 640, 360 × 640, 1280 × 800 y 1527 × 859 | Con tamaño de texto inicial, las tres opciones y el botón principal de cada dato quedaron visibles al llegar al paso correspondiente, sin desplazamiento manual. Sin desborde horizontal en esos estados | La primera medición dejaba el botón fuera de la vista en celular. Se agruparon el contador y la ayuda, se ajustó el ancho de botones y se ubicó el inicio del paso junto al aviso | No comprobado con teclado virtual abierto en teléfono físico |
| Ampliación al 200 % y alto contraste | Cuatro pulsaciones de A+ hasta obtener 40 px desde 20 px, a 320 × 640, con Contraste activado | Se eligió el certificado, se completaron tres datos, se abrió una pista y se volvió a la ficha. La página conservó el ancho de la ventana. El desplazamiento vertical permite alcanzar lo que queda fuera | El correo puede saltar de línea en la arroba | Zoom nativo del navegador al 200 %: **No comprobado** |
| Voz y movimiento | Inspección de solicitudes, reproducción de la segunda pista, evento de reproducción y animación calculada en Chromium | El primer MP3 se solicitó al pulsar Escuchar pista. Clara movió la boca, Detener voz y Volver al trámite pararon la reproducción. Con movimiento reducido la boca quedó quieta | El texto permanece en pantalla. Una prueba con fallo de audio comprobó el mensaje y la posibilidad de reintentar | Volumen e inteligibilidad en parlantes físicos, audífonos y lectores de pantalla: **No comprobado** |
| Correspondencia entre voz y texto | Comparación de las 55 transcripciones en los MP3 con el catálogo de pistas, decodificación con FFmpeg y entrega de un MP3 con FastAPI | Coincidieron las 55 transcripciones. Todos los archivos decodificaron, con FFmpeg | Las variantes de documento tienen clips propios para que la voz nombre el certificado vigente | Pendiente escucha con personas mayores |
| Teclado y foco | Tres niveles con Tab, Enter y entrada de texto en Chromium. Verificación adicional de foco en jsdom | Se completó la misión, se corrigió el obstáculo y se descargó el certificado. El campo incorrecto recibió foco. Se comprobó el regreso de la guía al campo y el foco al avanzar de dato | Las ayudas y los subpasos comparten el mismo intento. Se conservan los datos al volver | No comprobado con lector de pantalla |
| Borrador, corrección y ejemplos | Pruebas del motor y DOM simulado | El botón anterior, la guía y Mis solicitudes conservaron lo escrito. El obstáculo precargado quedó separado de una acción incorrecta | Se conservan el índice de dato y el borrador mientras dure el intento | Pendiente prueba con teclado virtual |
| Catálogo, carpeta y modo equipo | DOM simulado con búsqueda, cambios de hash y comprobantes de dos sesiones | Se filtró el catálogo y se recuperó la sesión normal con sus propios datos | El cambio de fragmento mantiene la navegación de equipo compatible con el modo local | No comprobado en Safari ni Firefox |
| Reinicio, descarga y resumen | Diálogo de confirmación, descarga de Chromium y lectura del archivo y del resumen. Comprobación de preferencias en jsdom | Se descargó el documento rotulado, el resumen indicó el Nivel 3 completado y se pudo volver al inicio. El ajuste de texto se conservó al reiniciar | Sin incidencias en estas pruebas | Impresión y portapapeles del sistema: **No comprobado** |
| Respaldo de IA | TestClient y solicitud simulada en frontend | Se obtuvo respaldo por falta de configuración, propuesta inválida, timeout y red interrumpida | Sin incidencias en estas pruebas | Generación con proveedor real: **No comprobado** |

El aviso de simulación está en el flujo de la página. La ficha y la guía comparten espacio en celular. En escritorio pueden consultarse lado a lado. En Chromium a 1280 × 714 se comprobaron las posiciones de la ficha, el trámite, Clara y la barra inferior. Ocultar la guía y volver a pedir una pista con teclado conservó el foco y el borrador. A 360 × 640 el dato activo quedó junto al campo. Falta comprobar esta distribución con participantes y teclado virtual. [Distribución de Practicar](docs/capturas/distribucion-practicar.png) [Pista en escritorio](docs/capturas/pista-certificado.png) · [Ficha en celular](docs/capturas/dato-de-practica.png)

## Investigación aplicada al rediseño

- En pruebas de usabilidad con personas mayores, Nielsen Norman Group observó dificultades para encontrar mensajes de error y entender cómo corregirlos. Paso coloca el mensaje junto al campo, lleva el foco al primer dato que requiere atención y, en el obstáculo del correo, identifica el carácter que se debe revisar. El motor acepta diferencias de mayúsculas en el nombre, el identificador y el dominio del correo. [Estudio de Nielsen Norman Group](https://www.nngroup.com/articles/usability-for-senior-citizens/)
- Hirmas y colaboradores estudiaron experiencias de salud digital en tres regiones de Chile mediante nueve grupos focales y dieciséis entrevistas. Los participantes describieron apoyo para aprender y preocupación por el uso de datos personales. Paso ofrece una guía voluntaria con muestras ficticias. Los valores del ejemplo y los de la solicitud se distinguen para que la persona pueda probar la acción por sí misma. [Estudio chileno en Estudios Públicos](https://estudiospublicos.cl/index.php/cep/article/view/2504)
- La WAI destaca la utilidad de las instrucciones, la organización predecible y la ubicación consistente de la navegación. Paso mantiene Trámites y servicios y Mis solicitudes en la cabecera. La persona puede pasar de un campo a su guía y volver. [Orientaciones de W3C WAI para personas mayores](https://www.w3.org/WAI/older-users/developing/)
- El diseño de servicios de GOV.UK documenta tres momentos de una transacción. La ficha explica qué se necesita y qué se obtendrá, el borrador permite revisar y corregir, y la confirmación entrega una referencia. Paso adapta esa estructura a la solicitud ficticia de un certificado de taller. [Inicio de un servicio](https://design-system.service.gov.uk/patterns/start-using-a-service/) · [Revisión de respuestas](https://design-system.service.gov.uk/patterns/check-answers/) · [Confirmación](https://design-system.service.gov.uk/patterns/confirmation-pages/)

La disposición con el trámite a la izquierda y la guía a la derecha es una decisión del prototipo. En una pantalla estrecha el trámite aparece primero y hay controles para ir a la guía y volver. Queda pendiente observar con personas mayores si encuentran los ejemplos, si consiguen retomar la tarea y si reconocen el comprobante al final.

## Comprobación de Clara y de la pantalla completa

Se midió `document.documentElement.scrollHeight` sobre el portal renderizado en Chromium. A 320 × 640 y 360 × 640, con el texto inicial y el menú cerrado, la altura medida fue 640 px en la portada anterior, la ficha, el código, la elección de documento, la entrada de datos, la revisión y el comprobante. También dieron 640 px la pregunta final, el directorio de los niveles siguientes, los cierres de nivel, la recomendación, el refuerzo de correo y la guía con la tercera pista del correo. El resumen detallado, los paneles desplegados y el texto ampliado pueden requerir desplazamiento vertical. El contenido sigue accesible por teclado.

Los dos PNG coinciden byte por byte con los del paquete entregado. Se inspeccionó una captura del retrato en el portal y se comprobó la selección de las animaciones de saludo y asentimiento en Chromium. Se ejercitaron la boca durante la reproducción, el retorno al reposo, la lectura de una explicación, la parada, el ocultamiento de Clara y la preferencia de movimiento reducido. El texto se mantuvo disponible. La boca utiliza un movimiento aproximado.

La voz incluida es Copihue, sintetizada a partir de un modelo femenino de español de Chile. La naturalidad percibida, el volumen en un celular físico, la comodidad de los gestos y la utilidad con participantes mayores quedan pendientes de una sesión de escucha y práctica. [Muestra de la voz](frontend/audio/documento-participacion-2.mp3)

## Indicadores para el One Pager

En la revisión previa al mapa, el script de contraste pasó 62 comprobaciones. En las 40 con umbral 4,5:1 el mínimo fue 6,47:1. En las 22 con umbral 3:1 el mínimo fue 4,28:1. El aviso del boletín utiliza texto sobre el fondo suave de la aplicación y una región de estado. Se puede activar por teclado. El foco permanece en el botón y el certificado sigue disponible. La lectura del aviso con tecnología de asistencia queda pendiente. Los paneles explicativos expandidos pueden requerir desplazamiento vertical.

En la actualización de pistas por intento se comprobó en Chromium el recorrido de tres niveles por teclado, los anchos de 320 y 360 píxeles y los ajustes de texto y contraste. En el formulario, Copiar y Pegar se probaron también en el caso de código y en los tres campos de perfil. El aviso de copia usa una región de estado y Pegar devuelve el foco al campo. Quedan pendientes la escucha del diagnóstico variable en dispositivos físicos con voz local y una prueba con lector de pantalla.

## Mapa de misiones y pago simulado

| Comprobación | Método y resultado | Ajuste o pendiente |
|---|---|---|
| Distribución del mapa | Chromium, a 1280 px las cuatro tarjetas forman dos filas de dos. A 320 y 360 px caben sin desplazamiento horizontal. | En celular se recorre la lista verticalmente para mantener el tamaño de lectura. |
| Vistas previas | En DOM simulado, Salud y Banco Seguro muestran cuatro pasos. Volver al mapa devuelve el foco al botón que abrió el recorrido. | Pendiente probar con lector de pantalla y participantes. |
| Comprobante de luz | Chromium cargó los recursos locales desde el origen de prueba. Se activaron las acciones con teclado y se comprobó el contenido del TXT descargado, incluido el importe de práctica y el número de operación. | La navegación directa a file:// en este Chromium quedó bloqueada por la configuración del navegador. |

## Integración del diseño de version-gabo

Se ejecutaron de nuevo las 64 comprobaciones de contraste de tokens, las 12 pruebas del motor, las 16 de DOM y las 11 del backend. En Chromium se comprobó el regreso al mapa y la recuperación del código escrito. Los anchos 1280, 700, 360 y 320 px quedaron sin desplazamiento horizontal en la verificación. La nueva portada mide 1677 px de alto a 1366 × 768 y requiere desplazamiento vertical. Las comprobaciones anteriores de ausencia de scroll corresponden al diseño previo. Las pruebas visuales adicionales aportadas por version-gabo quedan pendientes de ejecutar en esta integración.

## Ajuste compacto del diseño de Gabriel

La prueba test_laptop_missions_fit pasó en Chromium. Completa los tres niveles de Hogar y Certificados a 1280 × 720 y 1366 × 768. Comprueba la altura total del documento en cada paso, con las tres pistas del segundo dato y al regresar al mapa. En esas condiciones cabe sin desplazamiento vertical. Abrir detalles, el resumen o ampliar el texto puede necesitar desplazamiento.

La comprobación adicional de texto a 150 % y 200 % en el formulario de luz conservó el campo visible y sin desbordamiento horizontal. Los controles de accesibilidad y documentos del inicio se reúnen en un desplegable. El lector de pantalla y el teclado virtual en dispositivos físicos siguen pendientes.

Pasaron nuevamente 12 pruebas del motor, 16 de DOM y 64 pares de contraste. Los valores de referencia, errores y lógica del formulario de luz coinciden con version-gabo. Se conservaron el dibujo de Clara, Lexend local y la paleta verde.

## Barra lateral plegable

La navegación actual se comprobó en Chromium entre 320 y 1600 px, con texto normal y ampliado. En escritorio, la barra verde permanece en todas las pantallas y se puede guardar o restaurar con el mismo control, manteniendo el foco y el borrador. La preferencia se recuerda si el almacenamiento está disponible. En celular y tablet, la barra inferior ofrece Inicio, Practicar, Mis documentos y Ayuda con texto e iconos. La selección incluye una marca y aria-current. Los controles miden al menos 60 px de alto. Se reserva espacio según la altura real de la barra para no tapar el final del contenido.

El menú superpuesto usa dialog modal nativo. La prueba comprueba que al abrirlo se conserva el ancho de las tres columnas, que Escape lo cierra y que el foco vuelve al control de apertura. Regresar al mapa y retomar conserva el código escrito. Se comprobó que al ampliar texto el campo sigue accesible y que a 320 y 360 px no aparece scroll horizontal. El buscador se trasladó al menú superior. Queda pendiente la comprobación con lector de pantalla.

Las 12 pruebas de motor, 16 de DOM y 64 pares de contraste pasaron. También pasaron las dos pruebas de Chromium de barra lateral y recorrido de laptop.

## Referencia dentro del formulario de luz y pie de página

La verificación y el formulario de Hogar muestran el dato ficticio en un recuadro junto al campo dentro de la tarjeta central, siguiendo la distribución observada en version-gabo. La ficha izquierda se oculta en estos pasos de escritorio. Las pistas, evaluación y registro conservan el comportamiento previo.

El mensaje de ánimo se trasladó desde la barra lateral a un pie de página en el flujo del documento. La prueba de laptop verifica en los tres niveles el valor de referencia, su visibilidad y la ausencia de scroll en ambas resoluciones.

## Inicio centrado y acompañamiento al cerrar niveles

Se limitó el ancho del Inicio en escritorio a 1120 px y se centró su contenido. El cierre usa una tarjeta de puntuación y una acción principal centradas, con Clara en una tarjeta adyacente. El detalle de los indicadores de Aplicar puede desplegarse. Cada cierre ofrece tres indicaciones revisadas y audio local, sin contabilizarlas como ayudas de la misión.

Las pruebas de DOM verifican la presencia de Clara y que consultar sus indicaciones de cierre conserva el puntaje. Las pruebas de Chromium comprueban el centrado del botón y los puntos, la presencia del retrato y los tres niveles de ambas misiones sin scroll con texto normal en las dos resoluciones de laptop. En el cierre se comprobó el reflujo sin scroll horizontal a 320 y 360 px y con texto ampliado al 200 %. No se ha evaluado esta distribución con participantes ni lector de pantalla.

## Resumen visual y restauración del formulario de luz

El resumen incorpora seis indicadores, tarjetas por nivel, avance con progress y ayudas con meter. Ambos incluyen rótulos y cifras, y los pasos tienen estados escritos. Los detalles técnicos y el historial están en desplegables. El reporte copiado conserva el contenido completo. Se comprobó el respaldo de selección manual cuando el portapapeles no está disponible y la visibilidad del historial al imprimir en Chromium.

La prueba de DOM verifica que los totales incluyen repeticiones y el avance por nivel usa el último intento. En Chromium se comprobó el reflujo del resumen a 320 y 360 px. El formulario de luz se restauró a ficha izquierda, campo central y Clara derecha en escritorio. El resumen largo permite desplazarse. La captura del informe usa datos del modo equipo y lo indica visiblemente. Sigue pendiente una prueba con lector de pantalla.
