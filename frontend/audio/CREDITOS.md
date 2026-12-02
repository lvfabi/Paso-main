# Voz de Clara

Las 33 pistas, 11 indicaciones y 11 explicaciones se sintetizaron con **Copihue**, la variante femenina chilena de tamaño completo de sanoTTS-es-cl. Su modelo se entrenó con la hablante clf_04310 del corpus chileno OpenSLR 71. El audio se distribuye ya preparado. La elección de voz se mantiene al cambiar de equipo. [Modelo y entrenamiento](https://github.com/sauris/sanoTTS-es-cl/tree/6140a34cea1456bb9cea8ce8385c269175f87fc2) · [Corpus chileno](https://www.openslr.org/71/)

Grabaciones de origen © 2018, 2019 Google, Inc. y colaboradores. Se sintetizaron frases de Paso, se normalizó el volumen y se codificaron en MP3. Se distribuyen bajo CC BY-SA 4.0. [Atribución del modelo](https://github.com/sauris/sanoTTS-es-cl/blob/6140a34cea1456bb9cea8ce8385c269175f87fc2/ATTRIBUTION.txt) · [Licencia](https://creativecommons.org/licenses/by-sa/4.0/)

Para regenerar desde la raíz de Paso, use Python con Playwright y Chromium, Node y FFmpeg con libmp3lame. Conserve juntos los archivos de la carpeta demo del modelo.

```sh
git clone https://github.com/sauris/sanoTTS-es-cl.git ../voz-cl
git -C ../voz-cl checkout 6140a34cea1456bb9cea8ce8385c269175f87fc2
python scripts/generar-pistas.py ../voz-cl/demo
```

La naturalidad y la claridad en parlantes de celular están pendientes de evaluación con oyentes en Chile.
