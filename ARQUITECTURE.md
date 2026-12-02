# Arquitectura de Paso

Frontend sin compilación, con HTML semántico, CSS y scripts clásicos ordenados bajo `window.Paso`. Permite abrir index.html directamente y evita módulos ES, CDN, fuentes externas y fetch de archivos locales. FastAPI sirve los mismos archivos y dos endpoints del mismo origen. Python y Pydantic aíslan el proveedor y sus credenciales.

```mermaid
flowchart LR
  D[Contenido revisado] --> U[Pantallas]
  U --> M[Motor y eventos en memoria]
  M --> U
  M --> R[Recomendación y resumen]
  U -->|refuerzo o pista conectada| A[FastAPI y Pydantic]
  A -->|contexto ficticio validado| O[OpenAI Responses]
  O --> A
  A -->|propuesta validada o respaldo| U
  D -->|respaldo local| U
```

## Estructura definitiva

| Ruta | Responsabilidad |
|---|---|
| ARQUITECTURE.md, PLAN.md | Diseño previo y fases |
| README.md, DECLARACION.md, ACCESIBILIDAD.md, demo-script.md | Uso, alcance, comprobaciones y demo |
| .gitignore | Exclusiones locales |
| frontend/index.html | Landmarks, ajustes y orden de carga |
| frontend/styles/tokens.css, base.css, components.css, portal.css | Paleta, tipografía y componentes |
| frontend/js/config.js, main.js | Configuración y composición |
| frontend/js/data/household.js | Datos, variantes y guía local del pago de luz simulado |
| frontend/js/data/mission.js | Perfiles, niveles, acciones, ayudas y catálogo de refuerzo |
| frontend/js/core/state.js, metrics.js, adaptation.js | Navegación, validación de acciones, intentos y recomendación sin DOM |
| frontend/js/services/scenario-provider.js, summary.js | Respaldo, variante y resumen |
| frontend/js/ui/components.js, accessibility.js | Controles, foco y preferencias |
| frontend/js/screens/home.js, mission.js, results.js, team.js | Catálogo, práctica, resultados y demostración |
| backend/main.py, schemas.py, scenarios.py, provider.py | HTTP, contratos, catálogo permitido y Responses API |
| backend/requirements.txt, .env.example | Dependencias y configuración |
| scripts/contrast-check.cjs, tests/core-tests.cjs, tests/dom-tests.cjs, tests/test_backend.py | Contraste y regresiones |

## Estado y contrato

Sesión y formulario en memoria. Cada intento guarda nivel, paso, habilidad, obstáculo, errores explícitos, correcciones, pistas, ayudas, finalización y origen. El motor recibe configuración y evalúa valores mediante reglas; el último texto solo se usa en memoria y se excluye del resumen. El modo equipo usa una sesión separada y conserva la sesión normal hasta que se elige comenzar una limpia. Los ajustes viven durante la pestaña.

El modo local completa los tres niveles y el refuerzo revisado sin solicitudes de red. El modo servido solicita una variante solo al elegir el refuerzo de formularios. La API recibe plantilla, habilidad, dificultad y conteos acotados. La propuesta contiene exercise_id, template_id, skill_id, difficulty, profile_id, challenge_id e instruction. El modelo elige una combinación de catálogo. Pydantic y reglas de coherencia rechazan IDs y combinaciones externas, claves adicionales e instrucciones fuera de una lista de textos aprobados. Los perfiles están definidos en código, con correo example.com. El navegador vuelve a comprobar el catálogo y obtiene el resultado correcto desde las reglas del formulario. Los textos se insertan como texto.

Ante proveedor no configurado, timeout, rechazo o respuesta inválida, FastAPI devuelve reviewed_fallback. Ante fallo de red o ruta ausente, el navegador usa el mismo respaldo local. El proveedor tiene un plazo configurable de ocho segundos. Una salida estructurada puede ser pedagógicamente inadecuada; la aceptación por catálogo limita ese riesgo y el valor de las variantes requiere revisión humana.

## Requisitos y límites

Navegador moderno con scripts clásicos y Blob. Node para pruebas y contraste. Python 3.11+ para FastAPI, Pydantic 2, HTTPX y Uvicorn. Solo la generación en vivo necesita acceso externo y OPENAI_API_KEY y OPENAI_MODEL. Sin persistencia, autenticación, servicios oficiales ni SMS. Las dos misiones usan el mismo motor de seis pasos y tres niveles. Certificados dispone además de un refuerzo de formulario. El refuerzo usa datos de catálogo y no mide autonomía real. El catálogo usa tarjetas y un buscador local. Cada confirmación genera un comprobante descargable en texto. FastAPI marca el HTML servido para habilitar las solicitudes de variante. El archivo original y su alojamiento estático usan siempre el respaldo local. El enlace directo file:// no prueba otros navegadores por sí solo.

## Rediseño de la oficina virtual

La visita empieza en un mapa con cuatro áreas. La sesión selecciona el escenario mediante missionId. Al alternar entre misiones, el controlador conserva un borrador por misión y comparte el historial de intentos y los comprobantes en memoria. Cada intento identifica su misión y recorrido de nivel. El puntaje reúne ambos historiales y la recomendación se calcula para la misión activa. Salud y Banco Seguro solo muestran vistas previas. Elegir Certificados abre la ficha del servicio y permite iniciar la solicitud. La ficha pertenece al paso 1. La oficina muestra una zona para operar y una guía adyacente con ejemplos resueltos. En un espacio estrecho ambas zonas pasan a una columna. La guía explica qué observar y sus ejemplos usan valores diferentes de los que se evalúan.

La navegación incluye Mis solicitudes. Al confirmar se emite un comprobante ficticio en memoria, con folio, documento y titular del escenario. El comprobante se puede consultar o descargar desde el resultado y desde la carpeta de esa misma sesión. El modo equipo tiene su propia carpeta. Los ejemplos, las pistas y los errores por campo pertenecen al contenido. Los eventos siguen dependiendo de acciones explícitas y el motor de reglas conserva la autoridad sobre la respuesta.

| Ruta | Función en este cambio |
|---|---|
| frontend/js/data/guidance.js | Orientaciones y ejemplos por paso y obstáculo |
| frontend/js/ui/guide.js | Panel de ayuda, ejemplos y registro de su uso |
| frontend/js/services/receipts.js | Emisión en memoria y descarga de comprobantes |
| frontend/js/screens/office.js | Ficha y carpeta de solicitudes |
| ACCESIBILIDAD.md | Relación entre fuentes, decisiones y comprobaciones |

## Pistas, ficha por dato y guía con voz

El objetivo, el título elegible y las pistas del documento comparten el catálogo de certificados de `data/mission.js`. La guía obtiene el texto correspondiente al escenario. El formulario presenta un dato ficticio por pantalla dentro del paso 4. El motor guarda el índice y el borrador en la sesión y comprueba únicamente el dato enviado. Avanzar o volver entre datos conserva el mismo intento. En pantallas estrechas, dos botones alternan el trámite y su guía en el mismo espacio.

| Ruta | Responsabilidad |
|---|---|
| frontend/js/ui/practice-form.js | Dato actual, referencia para copiar, errores y navegación entre campos |
| frontend/js/ui/guide.js | Personaje, pistas escritas, escucha a petición y regreso al trámite |
| frontend/js/services/hint-player.js | Una reproducción a la vez y parada al navegar, ocultar la guía o salir de la pestaña |
| frontend/styles/practice.css | Ficha, énfasis del objetivo, guía compacta y movimiento opcional |
| frontend/audio/ | Clips MP3 generados a partir de las pistas revisadas, con atribución en CREDITOS.md |
| scripts/generar-pistas.py | Herramienta de edición para regenerar el audio local de las pistas |
| tests/practica_browser.py | Pruebas opcionales de teclado, reflujo y reproducción en Chromium con recursos del repositorio |
| docs/capturas/ | Dos vistas generadas durante la prueba de los pasos 3 y 4 |

Cada pista tiene un grupo de audio y un nivel. La reproducción lee un archivo del proyecto únicamente al pulsar Escuchar pista. Comparte la pista visible y permite detenerla o repetirla. El personaje se mueve durante la reproducción si la preferencia del dispositivo admite movimiento. La guía no utiliza micrófono, servicios de voz remotos ni texto introducido por participantes. El modelo de voz y las herramientas de generación solo se usan al preparar los clips.

## Integración de Clara

La guía monta el SVG y la imagen entregados en un componente local. Los gestos se activan con acciones del recorrido y se cancelan al cambiar de pantalla. El movimiento y la visibilidad se controlan en memoria. La explicación y las pistas proceden de guidance.js. El reproductor utiliza MP3 preparados con la voz chilena Copihue. Los menús desplegables conservan el acceso a navegación y ajustes en pantallas pequeñas.

## Comparación entre niveles y criterio de descarga

La adaptación conserva el motivo y la regla aplicada. El servicio de resumen calcula la comparación a partir del último intento de cada paso común de Practicar y Aplicar. La pantalla de cierre y el resumen comparten ese cálculo. El catálogo define el contexto del refuerzo y la opción secundaria del Nivel 3. La interacción con el boletín proporciona orientación local sin pasar por la evaluación de respuestas.

El motor de adaptación expone autonomy(attempts) para comparar conteos acumulados de ayudas y errores. El cierre de Aplicar y el resumen exportable llaman a esa misma función. El desafío documento_guion es una variante local del paso de formulario. El contrato correo_v1 de la API conserva su catálogo de dos desafíos de correo.

## Distribución de la práctica

La pantalla de misión compone la ficha de referencia, la tarea del motor y la guía de Clara. Un módulo de interfaz prepara la ficha con los datos del escenario vigente y la barra de ayuda. El formulario, el reproductor y la guía siguen a cargo de sus respectivas acciones. La presentación usa el ancho disponible en relación con el tamaño de letra: en escritorio las tres zonas quedan a la vista y en celular se muestra el dato activo junto al campo, con acceso a Clara y retorno al mismo borrador.

El contrato de /api/hint comprueba valores y contexto contra el catálogo también en el servidor. Clara muestra el diagnóstico local de inmediato ante una diferencia y puede actualizarlo con una redacción validada si el intento sigue vigente. El resumen distingue los orígenes de las pistas mostradas del origen del escenario.
