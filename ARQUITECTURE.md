# Arquitectura de Paso

Frontend sin compilación, con HTML semántico, CSS y scripts clásicos ordenados bajo `window.Paso`. Permite abrir index.html directamente y evita módulos ES, CDN, fuentes externas y fetch de archivos locales. FastAPI sirve los mismos archivos y un endpoint del mismo origen. Python y Pydantic aíslan el proveedor y sus credenciales.

```mermaid
flowchart LR
  D[Contenido revisado] --> U[Pantallas]
  U --> M[Motor y eventos en memoria]
  M --> U
  M --> R[Recomendación y resumen]
  U -->|solo refuerzo conectado| A[FastAPI y Pydantic]
  A -->|IDs y conteos| O[OpenAI Responses]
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
| frontend/js/data/mission.js | Perfiles, niveles, acciones, ayudas y catálogo de refuerzo |
| frontend/js/core/state.js, metrics.js, adaptation.js | Navegación, validación de acciones, intentos y recomendación sin DOM |
| frontend/js/services/scenario-provider.js, summary.js | Respaldo, variante y resumen |
| frontend/js/ui/components.js, accessibility.js | Controles, foco y preferencias |
| frontend/js/screens/home.js, mission.js, results.js, team.js | Catálogo, práctica, resultados y demostración |
| backend/main.py, schemas.py, scenarios.py, provider.py | HTTP, contratos, catálogo permitido y Responses API |
| backend/requirements.txt, .env.example | Dependencias y configuración |
| scripts/contrast-check.cjs, tests/core-tests.cjs, tests/dom-tests.cjs, tests/test_backend.py | Contraste y regresiones |

## Estado y contrato

Sesión y formulario en memoria. Cada intento guarda nivel, paso, habilidad, obstáculo, errores explícitos, correcciones, pistas, ayudas, finalización y origen. El motor recibe configuración y evalúa valores mediante reglas; los valores escritos no entran en los eventos. El modo equipo usa una sesión separada y conserva la sesión normal hasta que se elige comenzar una limpia. Los ajustes viven durante la pestaña.

El modo local completa los tres niveles y el refuerzo revisado sin solicitudes de red. El modo servido solicita una variante solo al elegir el refuerzo de formularios. La API recibe plantilla, habilidad, dificultad y conteos acotados. La propuesta contiene exercise_id, template_id, skill_id, difficulty, profile_id, challenge_id e instruction. El modelo elige una combinación de catálogo. Pydantic y reglas de coherencia rechazan IDs y combinaciones externas, claves adicionales e instrucciones fuera de una lista de textos aprobados. Los perfiles están definidos en código, con correo example.com. El navegador vuelve a comprobar el catálogo y obtiene el resultado correcto desde las reglas del formulario. Los textos se insertan como texto.

Ante proveedor no configurado, timeout, rechazo o respuesta inválida, FastAPI devuelve reviewed_fallback. Ante fallo de red o ruta ausente, el navegador usa el mismo respaldo local. El proveedor tiene un plazo configurable de ocho segundos. Una salida estructurada puede ser pedagógicamente inadecuada; la aceptación por catálogo limita ese riesgo y el valor de las variantes requiere revisión humana.

## Requisitos y límites

Navegador moderno con scripts clásicos y Blob. Node para pruebas y contraste. Python 3.11+ para FastAPI, Pydantic 2, HTTPX y Uvicorn. Solo la generación en vivo necesita acceso externo y OPENAI_API_KEY y OPENAI_MODEL. Sin persistencia, autenticación, servicios oficiales ni SMS. Tres niveles de una misión y un único refuerzo de formulario. El refuerzo usa datos de catálogo y no mide autonomía real. El catálogo usa tarjetas y un buscador local. El portal ofrece un único documento descargable de texto. FastAPI marca el HTML servido para habilitar las solicitudes de variante. El archivo original y su alojamiento estático usan siempre el respaldo local. El enlace directo file:// no prueba otros navegadores por sí solo.

## Rediseño de la oficina virtual

La visita empieza en un directorio. Elegir Certificados abre la ficha del servicio y permite iniciar la solicitud. La ficha pertenece al paso 1. La oficina muestra una zona para operar y una guía adyacente con ejemplos resueltos. En un espacio estrecho ambas zonas pasan a una columna. La guía explica qué observar y sus ejemplos usan valores diferentes de los que se evalúan.

La navegación incluye Mis solicitudes. Al confirmar se emite un comprobante ficticio en memoria, con folio, documento y titular del escenario. El comprobante se puede consultar o descargar desde el resultado y desde la carpeta de esa misma sesión. El modo equipo tiene su propia carpeta. Los ejemplos, las pistas y los errores por campo pertenecen al contenido. Los eventos siguen dependiendo de acciones explícitas y el motor de reglas conserva la autoridad sobre la respuesta.

| Ruta | Función en este cambio |
|---|---|
| frontend/js/data/guidance.js | Orientaciones y ejemplos por paso y obstáculo |
| frontend/js/ui/guide.js | Panel de ayuda, ejemplos y registro de su uso |
| frontend/js/services/receipts.js | Emisión en memoria y descarga de comprobantes |
| frontend/js/screens/office.js | Ficha y carpeta de solicitudes |
| ACCESIBILIDAD.md | Relación entre fuentes, decisiones y comprobaciones |
