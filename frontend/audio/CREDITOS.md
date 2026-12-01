# Voz de las pistas

Los MP3 contienen las pistas escritas para Paso. Se prepararon con Piper y el modelo de español de Argentina **daniela, high**, entrenado por larcanio. El conjunto de grabaciones de origen es de Google, Inc. (2018 y 2019) y de hablantes voluntarios en Buenos Aires. La ficha del modelo identifica el conjunto OpenSLR 61 y la licencia CC BY-SA 4.0. [Ficha de la voz](https://huggingface.co/rhasspy/piper-voices/blob/main/es/es_AR/daniela/high/MODEL_CARD) · [Grabaciones y autores](https://www.openslr.org/61/)

Los clips de Paso se distribuyen bajo **Creative Commons Atribución-CompartirIgual 4.0 Internacional**. Se sintetizaron frases nuevas, se ajustó el ritmo y se normalizó el volumen. El título de cada MP3 contiene el texto que corresponde a la pista en pantalla. [Licencia](https://creativecommons.org/licenses/by-sa/4.0/)

Para actualizar los clips, instale Node, FFmpeg con libmp3lame y `piper-tts==1.4.2` en un entorno de edición. Descargue los archivos `es_AR-daniela-high.onnx` y `es_AR-daniela-high.onnx.json` a una misma carpeta. Desde la raíz del repositorio ejecute:

```sh
python scripts/generar-pistas.py /ruta/al/modelo/es_AR-daniela-high.onnx
```

El navegador reproduce los MP3 distribuidos con el proyecto. Puede abrir el simulador sin instalar estas herramientas.
