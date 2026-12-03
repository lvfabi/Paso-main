# Paso

Paso es un videojuego educativo para personas mayores en Chile. Ofrece un espacio para practicar cómo encontrar un servicio, usar un código, completar y revisar datos y reconocer el resultado. La falta de espacios de práctica es la hipótesis de trabajo del proyecto.

El mapa ofrece dos misiones de seis pasos y tres niveles. **Pensión y Certificados** permite obtener un certificado ficticio de taller. **Cuentas del Hogar** permite pagar una boleta de luz simulada y guardar un comprobante de texto. **Salud** y **Banco Seguro** ofrecen una vista previa de cuatro acciones. Todo el recorrido funciona con datos ficticios.

Para probar Hogar, elija **Practicar pago de luz → Pago en línea**. Consulte una **boleta ficticia descargable** y escriba el **Número de cliente**, sin confundirlo con el medidor. Complete la validación de seguridad de práctica, revise el suministro y monto, elija un medio de pago simulado y confirme para obtener el comprobante. No se solicitan código de cuatro números, titular, correo ni datos bancarios. Los niveles siguientes practican la confusión con el medidor y cambian la boleta. El ingreso se basa en la página pública de CGE; el pago posterior es una representación educativa simplificada. [Fuente y alcance](docs/flujo-hogar.md). El mapa conserva los borradores y resultados de ambas misiones hasta la recarga.

**Puntos de Autonomía.** Cada intento de paso completado suma 10 puntos y cada corrección registrada suma 20. Completar los seis pasos de Aplicar suma un bono de 30 por recorrido si no se pidió ninguna pista o si Clara estaba oculta al completar cada paso. Repetir permite seguir sumando. El contador del mapa cuenta cada misión una sola vez al terminar Aplicar. Los rangos del juego son Explorador (0–99), Practicante (100–249) y Autónomo (250 o más). Describen la actividad en el juego. Evaluar autonomía en un portal real requeriría otro estudio.

## Abrir sin conexión

### Despliegue en Vercel

Importe el repositorio con **Root Directory vacío (raíz del repositorio)** y
**Framework Preset: FastAPI**. No seleccione `backend`: la aplicación también
necesita la carpeta `frontend`. `app.py` exporta el backend con una importación
absoluta de paquete; `requirements.txt` instala las dependencias compartidas de
`backend/requirements.txt`. No se necesitan comandos personalizados de compilación
ni una carpeta de salida. Las rutas `/api/hint` y `/api/variant` funcionan con
respuestas revisadas aun sin configurar un proveedor de IA.

**Menú → Voz de Clara** permite escuchar una muestra, detenerla y elegir una voz.
La selección automática prioriza nombres de voces femeninas en español y variantes
marcadas como naturales o neuronales; no cambia artificialmente el tono para
simular una voz femenina. Una selección manual se recuerda en este navegador.
La API no informa el género y la disponibilidad/calidad depende del dispositivo:
esto no instala voces ni conecta un servicio de síntesis externo. Las voces de
Azure solo se eligen si el navegador ya las ofrece. [Catálogo de referencia](https://learn.microsoft.com/azure/ai-services/speech-service/language-support).

Las fichas usan nombres verosímiles, como Rosa González Soto, y correos ficticios
en example.com. **?** explica el papel de cada dato con un ejemplo: aparece al
pasar el mouse o enfocar con teclado y se cierra al salir o pulsar Escape.
En teléfono se abre con un toque y se cierra al tocar fuera; solo hay una ayuda
abierta a la vez. El código de ingreso representa un **SMS simulado** de cuatro
números: no se envían mensajes reales. La boleta también explica cliente, medidor,
titular, dirección, fechas, cargos y total. El documento TALLER es una inscripción
ficticia, no un RUT. Frontend y backend comparten el catálogo de estos datos.

Desde la carpeta clonada de Paso-main, abra `frontend/index.html` en su navegador. Mantenga las carpetas `styles`, `js`, `assets` y `audio` junto al archivo. Para actualizar desde la terminal de VS Code en esa carpeta, ejecute `git pull --ff-only` y recargue la página.

1. En el directorio, elija **Practicar certificados** y luego **Iniciar solicitud**.
2. En **Seleccione un certificado**, compare la palabra destacada en el objetivo con las opciones. La segunda pista nombra el título exacto del nivel.
3. En **Datos del solicitante**, lea el recuadro **Copie este dato** y complete el campo. **Siguiente dato** y **Volver un paso** permiten recorrer la ficha. **Ver más cómodo** ofrece tres tamaños y **Contraste** activa la paleta oscura en verdes. Estos controles también están en **Menú**. Al terminar el correo, **Comprobar información** abre la revisión.
4. Clara utiliza en todas sus intervenciones la misma voz del navegador que Cuentas del Hogar. Se prefiere español de Chile y se recuerda la voz seleccionada en este navegador cuando está disponible. Los 78 MP3 de Copihue se conservan como catálogo histórico. **Dame una pista** y **Otra pista** avanzan por tres grados de ayuda por campo y reproducen la indicación. **Escuchar a Clara** permite repetirla o detenerla. En celular, Clara aparece en un círculo sobre la barra inferior: los errores abren la corrección y activan la lectura, y el mensaje se cierra un segundo después del audio. Lo escrito y la corrección junto al campo se conservan. Puede volver a abrir el mensaje y elegir **Ver más ayuda**. La lectura de mensajes variables depende de la voz disponible en el dispositivo. **Sin movimiento** y **Ocultar a Clara** siguen disponibles en **Menú**.

**← Volver al inicio** o el logo **Paso** permiten volver al mapa y retomar el borrador. La tarjeta de bienvenida usa la misma voz que las pistas y correcciones. Cada campo tiene tres grados de ayuda: orientación, corrección guiada y ejemplo literal.

**Mis documentos** permite consultar el borrador o descargar los comprobantes emitidos. [Ver el mapa de misiones](docs/capturas/mapa-de-misiones.png) **Retomar mi práctica** vuelve al punto en que estaba. El recorrido usa scripts clásicos y contenido local. En el modo de archivo, el refuerzo usa el catálogo revisado y la voz lee los textos con el motor de voz disponible en el dispositivo. [Distribución del nivel Practicar](docs/capturas/distribucion-practicar.png) · [Paso 3 en escritorio](docs/capturas/pista-certificado.png) · [Paso 4 en celular](docs/capturas/dato-de-practica.png)

## Iniciar con el backend

Desde la raíz del proyecto, con Python 3.11 o posterior:

```sh
python -m venv .venv
source .venv/bin/activate
python -m pip install -r backend/requirements.txt
python -m uvicorn backend.main:app --host 127.0.0.1 --port 8000
```

En Windows PowerShell puede activar el entorno con `.venv\Scripts\Activate.ps1`. Abra `http://127.0.0.1:8000/`. FastAPI sirve la interfaz y las rutas `POST /api/variant` y `POST /api/hint` desde ese origen. Puede arrancar con el respaldo sin configurar el proveedor.

| Variable | Configuración |
|---|---|
| OPENAI_API_KEY | Clave del proveedor en el entorno del proceso de Python |
| OPENAI_MODEL | Identificador de un modelo disponible en su cuenta que admita Responses API y Structured Outputs |
| OPENAI_TIMEOUT_SECONDS | Plazo del proveedor en segundos, ocho por defecto. Acepta un valor mayor que cero y hasta ocho, dentro del plazo del cliente de diez segundos |

Configure las variables en su terminal o gestor de secretos antes de iniciar Uvicorn. `backend/.env.example` es una referencia y no se carga automáticamente. Consulte los modelos y sus capacidades en el catálogo oficial. [Modelos de OpenAI](https://developers.openai.com/api/docs/models)

El backend pide una combinación del catálogo con Responses API. Comprueba la estructura y coherencia local con Pydantic. El servidor entrega el respaldo ante falta de configuración, error, rechazo o plazo agotado. El cliente recurre al mismo respaldo ante interrupción de red o respuesta fuera del catálogo. El resumen identifica el origen de cada intento. [Structured Outputs](https://developers.openai.com/api/docs/guides/structured-outputs) · [Responses API](https://developers.openai.com/api/reference/resources/responses/methods/create)

## Probar y demostrar

```sh
node --test tests/core-tests.cjs
python -m unittest discover -s tests -p 'test_*.py'
node scripts/contrast-check.cjs
# Prueba opcional de interfaz en DOM simulado, sin dependencias de ejecución del frontend
npm install --prefix /tmp/paso-qa --cache /tmp/paso-qa/cache jsdom@31.0.1
NODE_PATH=/tmp/paso-qa/node_modules node --test tests/dom-tests.cjs
```

Node 20 o posterior para el motor y el contraste. Use Node 24 para la prueba opcional con jsdom. Las pruebas Python usan las dependencias del backend. Vea el registro de ejecución en [ACCESIBILIDAD.md](ACCESIBILIDAD.md) y el guion en [demo-script.md](demo-script.md).

Para repetir las comprobaciones de teclado, descarga, audio y tamaños de pantalla en Chromium, instale Playwright solo en el entorno de pruebas:

```sh
python -m pip install playwright
python -m playwright install chromium
python tests/practica_browser.py -v
```

También puede indicar la ruta de un Chromium instalado con `CHROMIUM_PATH`. El navegador de prueba recibe los archivos del repositorio mediante un origen interceptado en memoria.

Use el enlace **Menú → Modo equipo** o agregue `#equipo` a la dirección. Puede saltar a un nivel o cargar un desempeño ficticio para mostrar la recomendación. La sesión de demostración tiene intentos propios y una etiqueta en pantalla y en el resumen. Puede volver a la sesión previa o iniciar una limpia con confirmación. En la sesión normal, **Empezar de nuevo** borra el progreso con confirmación y mantiene los ajustes. Recargar borra progreso y ajustes de la pestaña.

Para alojamiento estático puede publicar únicamente `frontend/` en un servidor HTTP de archivos o un host de páginas estáticas. El catálogo revisado funciona igual en ese alojamiento. La variante conectada requiere un proceso FastAPI y credenciales del lado servidor. La entrega es para ejecución local.

## Diseño de la interfaz

La rama `clara-inicio-pistas` incorpora el diseño de `version-gabo`. Usa Lexend desde un archivo local, tonos verdes, tarjetas redondeadas, navegación lateral y una barra inferior para celular. Conserva las dos misiones jugables, sus métricas, los datos ficticios y el botón de regreso junto al título. La distribución compacta cabe a 1280 × 720 y 1366 × 768 con texto normal, incluidas las dos misiones en sus tres niveles. Al ampliar el texto, abrir detalles o consultar el resumen se permite desplazamiento vertical. El formulario de luz vuelve a mostrar la ficha a la izquierda, el campo en el centro y Clara a la derecha en escritorio. Se conservan Copiar, Pegar y los datos ficticios. [Formulario de luz](docs/capturas/formulario-luz.png) Los recursos permanecen disponibles sin conexión.

## Arquitectura y archivos

HTML y CSS contienen la interfaz base. Los módulos JavaScript clásicos se cargan en orden bajo `Paso`. El motor no usa el DOM. La sesión, los ajustes y los intentos viven en memoria. [Arquitectura](ARQUITECTURE.md) · [Plan](PLAN.md)

| Ruta | Responsabilidad | Módulos con los que se relaciona | Cuándo necesitaríamos modificarlo |
|---|---|---|---|
| ARQUITECTURE.md | Diseño y contrato | Frontend y backend | Cambia la arquitectura |
| PLAN.md | Fases y prioridades | Entrega | Cambia el alcance |
| README.md | Instalación y mapa de archivos | Todos | Cambia la operación |
| DECLARACION.md | Alcance y evidencia | Producto y pruebas | Cambia lo comprobado |
| ACCESIBILIDAD.md | Registro de evaluación | Interfaz y pruebas | Se ejecuta otra comprobación |
| demo-script.md | Secuencia de presentación | Modo equipo y resumen | Cambia la demo |
| docs/capturas/*.png | Capturas generadas del mapa de misiones, del objetivo y del formulario en escritorio y del correo en celular | README y comprobaciones | Cambia la pantalla de práctica |
| .gitignore | Excluir secretos, entorno y caché | Git y Python | Aparece un nuevo archivo temporal |
| frontend/index.html | Menú, ajustes, plantilla SVG del retrato y carga | CSS y scripts | Añade un módulo de entrada |
| frontend/styles/tokens.css | Colores y alto contraste | Script de contraste | Cambia la paleta |
| frontend/styles/base.css | Tipografía, foco, impresión y reflujo | Todas las pantallas | Cambia un comportamiento global |
| frontend/styles/components.css | Tarjetas, botones y campos | Componentes UI | Cambia un patrón visual |
| frontend/styles/portal.css | Portada, catálogo y solicitud por etapas | HTML y pantallas | Cambia la presentación del portal |
| frontend/styles/workspace.css | Ficha a la izquierda, trámite al centro, Clara a la derecha y ayudas al pie cuando caben | Pantalla de misión y componentes de práctica | Cambia la distribución adaptable |
| frontend/styles/practice.css | Dato destacado, guía en una columna y personaje con movimiento opcional | Formulario y guía | Cambian los pasos, la distribución o los gestos del retrato |
| frontend/audio/CREDITOS.md | Licencia de la voz y regeneración de los clips | Pistas y herramienta de edición | Cambia la voz o el procedimiento |
| frontend/audio/*.mp3 | 78 clips generados con la bienvenida, pistas y explicaciones | Guía y reproductor | Cambia una pista o una variante de documento |
| frontend/js/config.js | Plazo del cliente y ajustes | Accesibilidad y proveedor | Cambia la escala de texto |
| frontend/js/main.js | Composición, pantallas y sesiones | Motor y pantallas | Cambia una transición |
| frontend/js/data/hints.js | Prepara señales, filtra valores de práctica y explica diferencias localmente | Motor y proveedor de escenarios | Se amplían perfiles o diagnósticos |
| frontend/js/ui/clipboard.js | Copia datos ficticios y pega desde memoria de la sesión | Ficha y formulario | Cambian los controles de copia |
| backend/hints.py | Calcula correcciones literales y valida la elección del modelo entre dos redacciones aprobadas | Contratos y proveedor | Se amplían los patrones de error |
| frontend/js/data/mission.js | Niveles, perfil, textos y catálogo | Motor, pantalla de práctica y proveedor | Cambia la misión |
| frontend/js/data/household.js | Boletas, perfiles, obstáculos y pistas de Hogar | Configuración de misión, guía y motor | Cambia el ejercicio de pago o sus importes |
| frontend/js/data/guidance.js | Indicaciones, explicaciones, ejemplos y pistas | Guía y misión | Cambia una ayuda didáctica |
| frontend/js/core/state.js | Intentos y evaluación de acciones | Contenido y métricas | Se agrega un tipo de interacción |
| frontend/js/core/metrics.js | Historial, puntaje, bono, rango y recorridos completos | Estado, resumen, adaptación | Cambia un evento |
| frontend/js/core/adaptation.js | Selección del repaso y motivo | Métricas y resultados | Cambia el umbral |
| frontend/js/services/scenario-provider.js | Solicitud y respaldo local | Configuración, catálogo y backend | Cambia la ruta o contrato |
| frontend/js/services/receipts.js | Emitir y descargar certificados y comprobantes de pago ficticios | Solicitud, carpeta y modo equipo | Cambia el contenido del comprobante |
| frontend/js/services/hint-player.js | Reproducir y detener un solo clip, avisar del resultado | Guía, navegación y pestaña | Cambia el comportamiento del audio |
| frontend/js/services/summary.js | Agregados y texto copiable | Métricas y resultados | Cambia un indicador |
| frontend/assets/clara/clara-original.png | Dibujo original aprobado | Retrato de Clara | Con una nueva ilustración aprobada |
| frontend/assets/clara/clara.png | Copia optimizada usada en pantalla | Plantilla SVG de index.html | Al actualizar el dibujo y comprobar su encuadre |
| frontend/js/ui/clara.js | Montaje del retrato y preferencias de visibilidad y movimiento | Guía, controlador, SVG y practice.css | Cambian los gestos o las preferencias |
| frontend/js/ui/guide.js | Guía de práctica, ejemplos resueltos y registro de ayudas | Contenido y pantallas | Cambia la interacción con la guía |
| frontend/js/ui/practice-form.js | Referencia, campo, error y avance entre datos | Pantalla de misión y motor | Cambia la presentación de un dato |
| frontend/js/ui/workspace.js | Compone la ficha del escenario y el control para ocultar o mostrar la guía sin perder el borrador | Pantalla de misión, guía y componentes | Cambian los datos de referencia o las acciones de ayuda |
| frontend/js/ui/components.js | Controles, columnas y acceso por teclado a los paneles | Pantallas y contenido | Cambia un componente compartido |
| frontend/js/ui/accessibility.js | Tamaño, contraste y foco | Ajustes y controlador | Cambia una preferencia |
| frontend/js/screens/home.js | Mapa de cuatro áreas, marcador, vistas previas y buscador | Controlador | Cambia el inicio |
| frontend/js/screens/office.js | Ficha de servicio, comprobante y carpeta de solicitudes | Motor y comprobantes | Cambia la presentación de una solicitud |
| frontend/js/screens/mission.js | Seis pasos y refuerzo | Motor, contenido y componentes | Se agrega un control de práctica |
| frontend/js/screens/summary.js | Indicadores, avance visual y detalles desplegables del resumen | Servicio de resumen, métricas y controlador | Cambia la lectura o exportación del reporte |
| frontend/styles/summary.css | Tarjetas, barras, reflujo e impresión del resumen | Pantalla de resumen y paleta | Cambia el diseño del informe |
| frontend/js/screens/results.js | Recomendación, cierre y resumen | Adaptación y proveedor | Cambian acciones posteriores al nivel |
| frontend/js/screens/team.js | Navegación y datos de demo | Motor y controlador | Cambia el caso de muestra |
| backend/main.py | API y servicio estático | FastAPI, contratos y escenarios | Cambia una ruta |
| backend/schemas.py | Contrato estricto y combinaciones | Escenarios y proveedor | Se aprueba una combinación |
| backend/scenarios.py | Origen, validación y respaldo | Contrato y proveedor | Cambia el respaldo |
| backend/provider.py | Petición Responses y plazo | Configuración y contrato | Cambia el proveedor |
| backend/requirements.txt | Dependencias de Python | FastAPI y pruebas | Se actualizan versiones |
| backend/.env.example | Referencia de variables | Uvicorn y proveedor | Cambia una variable |
| scripts/contrast-check.cjs | Contraste de pares de uso | Paleta CSS | Cambia una combinación |
| scripts/generar-pistas.py | Síntesis y codificación de archivos de voz durante la edición | Contenido y MP3 | Cambia un texto de pista o la voz |
| tests/core-tests.cjs | Regresiones del motor | Motor y contenido | Cambia una regla |
| tests/dom-tests.cjs | Recorrido y respaldo en DOM simulado | Interfaz y servicios | Cambia el flujo principal |
| tests/practica_browser.py | Teclado, descarga, reflujo y reproducción en Chromium | Archivos distribuidos en frontend | Cambian los controles o la navegación |
| tests/test_backend.py | Contrato, servicio y respaldo | FastAPI y escenarios | Cambia el contrato |
| frontend/assets/fonts/Lexend.ttf | Fuente incluida para uso local | friendly.css | Cambia la tipografía |
| frontend/assets/fonts/OFL.txt | Licencia de Lexend | Fuente local | Cambia el archivo tipográfico |
| frontend/styles/friendly.css | Paleta, tipografía, tarjetas y navegación adaptable | Pantallas, tokens y componentes | Cambia la presentación general |
| frontend/styles/laptop.css | Ajusta el diseño de Gabriel para laptop con texto normal | Pantallas de inicio, misión y resultados | Cambian tamaños, contenido o distribución de escritorio |
| frontend/styles/companion.css | Distribución del retrato y gestos de Clara | Guía y retrato | Cambia el espacio de acompañamiento |
| frontend/styles/mobile-clara.css | Burbuja y retrato de Clara en celular | mobile-clara.js | Cambia la ayuda móvil |
| frontend/js/ui/sidebar.js | Barra plegable en el Inicio y menú superpuesto durante la práctica | Controlador, navegación y diálogo nativo | Cambian el foco o el comportamiento del menú |
| frontend/js/ui/mobile-clara.js | Apertura, foco, voz y cierre de la burbuja móvil | Guía, espacio de práctica y reproductor | Cambia la interacción móvil |
| tests/friendly-browser.cjs | Comprobación opcional del nuevo diseño | Interfaz y Playwright | Cambian navegación o contraste |
| tests/companion-browser.cjs | Comprobación opcional del retrato y la distribución | Clara y Playwright | Cambia la composición |
| tests/mobile-clara-browser.cjs | Comprobación opcional de ayuda móvil | Clara móvil y Playwright | Cambia la burbuja |
| tests/audio-browser.cjs | Comprobación opcional del respaldo de voz | Reproductor y Playwright | Cambia la reproducción |
| .git/, .venv/, __pycache__/ | Metadatos y archivos generados | Git y Python | Los mantiene cada herramienta |

- Para cambiar la instrucción de verificación, edite `prompt` en `mission.js`. Los ejemplos y pistas de la guía están en `guidance.js`. Si edita una pista, regenere sus MP3 y ejecute las pruebas de interfaz. [Instrucciones de voz](frontend/audio/CREDITOS.md)
- Para agregar un perfil, añádalo a `profiles` con datos ficticios y dominio reservado `example.com`. Selecciónelo en `levels`. Si se ofrece en el refuerzo, actualice ambos catálogos.
- Para cambiar el umbral de tres pistas más intentos incorrectos, edite `adaptation.js` y compruebe sus pruebas.
- Para agregar una plantilla de ejercicio, actualice contratos y catálogo de backend, validador de frontend, caso de respaldo y representación. Pruebe combinaciones válidas e inválidas.
- Para incorporar un trámite que requiera arrastrar, elegir fecha u otra interacción nueva, amplíe el motor y la pantalla, defina una alternativa por teclado y pruebe errores, foco y repetición.

## Límites

El contenido cubre dos misiones jugables, un refuerzo de correo de Certificados y dos vistas previas. Las indicaciones de Hogar están escritas y usan la voz local en español si el dispositivo dispone de ella. No se reproduce un trámite chileno verificado. No se evalúa la rapidez. La recomendación usa una regla provisional y un intento por paso. La generación en vivo, la evaluación integral de accesibilidad y la transferencia a plataformas reales están pendientes. [Declaración](DECLARACION.md)

## Cambiar las ayudas de Clara

Edite el texto en `frontend/js/data/guidance.js` y regenere los audios con el procedimiento de créditos. La plantilla de `frontend/index.html` superpone las partes del dibujo aprobado. El montaje y las preferencias están en `frontend/js/ui/clara.js`. Para ajustar el saludo, el asentimiento o la boca, modifique sus animaciones en `frontend/styles/practice.css`. El inicio y el avance de una acción correcta se conectan desde `frontend/js/main.js`, y el inicio y el fin de la voz desde `frontend/js/ui/guide.js`. [Escuchar una pista](frontend/audio/documento-participacion-2.mp3) · [Créditos y regeneración](frontend/audio/CREDITOS.md)

## Presentación al jurado

[One Pager](ONE-PAGER.md) · [Versión PDF para imprimir](docs/Paso-One-Pager.pdf) · [Guion de 85 segundos](demo-script.md). El Markdown contiene la síntesis de producto y el PDF su versión de una página. Actualice ambos cuando cambien la evidencia o el alcance.

En **Menú → Modo equipo → Ver comparación ficticia de niveles** se puede mostrar la tarjeta de diagnóstico con dos pistas frente a una. En la práctica normal, las cifras proceden de los intentos de esa sesión.

En Aplicar, el código es 7394 y la ficha corresponde a Persona Muestra. El documento ficticio viene escrito como DEMO2403. Al compararlo con la ficha, la persona puede corregirlo a DEMO-2403. Este desafío se ejecuta localmente. La plantilla del backend sigue limitada a ejercicios de correo.

El indicador de autonomía suma las pistas, las demás ayudas y los errores de todos los intentos de Practicar y Aplicar, excluido el refuerzo. El desglose opcional de pistas usa el último intento de cada paso. Ambos describen la sesión. Las repeticiones, el nuevo perfil y el cambio de desafío influyen en la comparación.

## Probar la pista adaptativa

En Practicar, llegue al correo precargado y pulse **Dame una pista**, o compruebe dos veces el dato sin corregirlo. Clara señala el punto que falta antes de «com» y muestra el motivo y el origen. **Copiar** toma el dato de la ficha. **Pegar** usa la última copia de esta sesión aunque el navegador deniegue el permiso del portapapeles. Una copia enviada al portapapeles del dispositivo puede seguir disponible después de cerrar Paso.

El navegador mantiene el último valor del intento y la hora de actividad en memoria. Al pedir ayuda envía únicamente coincidencias literales con el catálogo ficticio, junto con el paso, los conteos y los segundos desde la última actividad. Ante errores repetidos se usa la pausa inmediatamente anterior al envío. Una entrada libre se compara en el dispositivo. El tiempo solo aporta contexto para la pista. Los MP3 de indicaciones y pistas generales se distribuyen con Paso. El diagnóstico variable se lee con una voz española local cuando el dispositivo la ofrece; el texto sigue visible si falta esa voz.

Para comprobar el ajuste de laptop con Chromium y Playwright disponibles, ejecute el comando siguiente. Recorre Hogar y Certificados en sus tres niveles a ambas resoluciones, abre las tres pistas del segundo dato y vuelve al mapa con progreso.

    python tests/practica_browser.py PracticeBrowserTests.test_laptop_missions_fit -v


La navegación de escritorio usa una barra verde de 250 px con Inicio, Practicar, Mis documentos y Pedir ayuda. **Guardar barra** está integrado arriba de sus opciones y deja un control lateral de 76 px para volver a abrirla. La elección se recuerda en este navegador y la barra se conserva al navegar entre pantallas. En celular y tablet aparecen las mismas cuatro acciones en una barra inferior verde, con iconos, texto y una marca para la opción actual. El contenido reserva espacio para esa barra y Clara se coloca encima. El buscador del mapa y los ajustes siguen en Menú. La práctica conserva el borrador al volver al Inicio.

La prueba de laptop incluye ahora el menú superpuesto. Para verificar también apertura, cierre con Escape y conservación del formulario, ejecute:

    python tests/practica_browser.py PracticeBrowserTests.test_sidebar_drawer PracticeBrowserTests.test_laptop_missions_fit -v

El mensaje Puede volver a intentar. Aquí aprendemos con calma aparece al pie de la página, fuera de la barra lateral.


El Inicio limita el contenido a 1120 px y lo centra en escritorio. Al terminar un nivel, la puntuación aparece en una tarjeta compacta junto a Clara. El botón para continuar queda centrado dentro de la tarjeta. Clara explica las opciones del cierre y ofrece tres pistas de navegación con audios locales en español chileno. Estas indicaciones del cierre orientan la navegación y no se suman a las métricas de los pasos de aprendizaje. [Cierre de Conocer](docs/capturas/cierre-conocer.png) · [Inicio centrado](docs/capturas/inicio-centrado.png)


El resumen muestra seis indicadores de sesión y tres tarjetas de nivel por misión practicada. Las barras de avance y de ayudas incluyen valores escritos y nombres accesibles. Los indicadores globales reúnen todas las repeticiones. El avance y las ayudas por nivel usan el último intento de cada paso. El detalle técnico y el historial se consultan en desplegables. Copiar e imprimir conservan el reporte completo y la copia manual sigue disponible. [Resumen visual con datos de demostración](docs/capturas/resumen-visual.png)
