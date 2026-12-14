# Wayfinder - prototipo de fidelidad media (v4)

Prototipo navegable de la propuesta para tesistas (subtareas agrupadas). Usa **datos simulados**: los papers, textos, respuestas de la IA y cifras son de ejemplo y no deben citarse.

## Cómo abrirlo

Requiere Node.js 18 o superior (sin dependencias, no hace falta `npm install`).

```
node server.js
```

Luego abre http://localhost:5180. En Windows también basta con doble clic en `iniciar.bat`.
Si no hay Node, `iniciar.bat` intenta con `python -m http.server 5180`.

## Temas de ejemplo

Cada participante puede elegir el tema que conozca mejor en **Tema de ejemplo** (arriba a la derecha de la pregunta, en Buscar). Cambiar de tema recarga la app; cada tema guarda su avance por separado. También se puede fijar desde la URL con `?tema=<id>`, por ejemplo http://localhost:5180/?tema=ml-peft.

| Área | Tema | `id` | Pregunta |
|---|---|---|---|
| Procesamiento de audio (original) | Separación de fuentes musicales | `mss` | ¿Qué arquitecturas de aprendizaje profundo separan mejor las fuentes musicales? |
| Ingeniería de Software | Predicción de defectos de software | `se-defectos` | ¿Qué técnicas de aprendizaje automático predicen mejor los defectos de software? |
| Ingeniería de Software | Generación de pruebas unitarias con LLM | `se-pruebas` | ¿Qué tan eficaces son los modelos de lenguaje grandes para generar pruebas unitarias? |
| Computación Gráfica | Renderizado neuronal de escenas | `cg-render` | ¿Qué representaciones de renderizado neuronal sintetizan vistas nuevas de una escena en tiempo real? |
| Cloud Computing | Autoescalado de microservicios | `cloud-autoescalado` | ¿Qué estrategias de autoescalado reducen el costo sin incumplir los SLO de los microservicios? |
| Bioinformática | Predicción de estructura de proteínas | `bio-proteinas` | ¿Qué modelos de aprendizaje profundo predicen con mayor precisión la estructura de las proteínas? |
| Machine / Deep Learning | Ajuste eficiente de modelos de lenguaje | `ml-peft` | ¿Qué técnicas de ajuste eficiente de parámetros igualan al ajuste completo en modelos de lenguaje? |
| Machine / Deep Learning | Aprendizaje federado con datos no IID | `ml-federado` | ¿Qué técnicas de aprendizaje federado reducen el efecto de los datos no IID entre clientes? |
| Ciencia de datos | Imputación de datos faltantes | `ds-imputacion` | ¿Qué métodos de imputación recuperan mejor los datos faltantes en conjuntos de datos tabulares? |

Todos siguen el mismo guion (3 semillas encadenadas, 8 resultados, 3 por leer, 3 dudosos con una tesis de maestría **ficticia**, un paper de pago y dos resultados fuera del tema), así que las tareas de la prueba son equivalentes entre temas. Títulos, autores, años y medios se tomaron aproximados de papers reales; resúmenes, respuestas de la IA, conexiones y cifras son simulados. Los datos de cada tema están en `js/topics/<id>.js`; para agregar otro, copiar un archivo y registrarlo en `js/topics/index.js`.

## Ultimos cambios

Se busco reducir la sobrecarga cognitiva, condensando la mayor cantidad de subtareas relacionadas en menos interfaces/elementos de interfaz.

| v3 | v4 |
|---|---|
| Inicio + Búsqueda | **1 · Buscar** |
| Mapa + Árbol | **2 · Explorar** |
| Lectura (Ficha + Tabla) + Selección | **3 · Evaluar** |
| Historial, contadores, recorrido | Panel **Avance** (barra superior) |
| Avisos del asesor en Inicio y Selección | Panel **Asesor** (barra superior) |

<!-- ## Pasos

| Paso | Qué permite | Subtareas del HTA |
|---|---|---|
| **1 · Buscar** | Antes de buscar: editor completo (pregunta, interpretación de la IA, bloques de la consulta, sugerencias, criterios y fuentes). Después: la consulta queda como barra **compacta y editable** sobre los resultados; *Actualizar* repite la búsqueda y *Anterior* vuelve a la consulta previa. Cada resultado se despliega con su resumen. Atajos: ↑ ↓, Enter, **G** guardar, **X** descartar (pide motivo) | T1 1, 2, 4, 6 |
| **2 · Explorar** | Un solo lienzo (año × citas). Franja de **Semillas** con lo que aportó cada una y «0 ✓» cuando una ronda no trae nuevos. Vías ← → ≈ autor como filtros. Cualquier nodo: *Crear mapa desde aquí* o doble clic. *Guardar N para evaluar* guarda todos los nuevos | T2 1–5 |
| **3 · Evaluar** | Pestañas Por leer · Dudosos · Incluidos · Descartados. Una **lista** con las respuestas Sí/Dudoso/No en columnas; al elegir una fila se abre su ficha completa (texto con evidencias y preguntas). *Comparar* amplía la lista a la tabla con todas las preguntas. Exportar BibTeX · RIS se habilita cuando no quedan por leer ni dudosos. Atajos: **J/K** anterior/siguiente, **I/D/X** incluir/dudoso/descartar | T3 1–5 |

## Componentes compartidos

| Componente | Dónde aparece | Cubre |
|---|---|---|
| **Control de decisión** | Filas de Buscar, panel de Explorar, ficha y tabla de Evaluar | Guardar, incluir, marcar dudoso o descartar (siempre con motivo), con *Deshacer*. *Incluir* se bloquea con el motivo si el paper está fuera del alcance |
| **Ficha resumida** | Buscar (fila desplegada) y Explorar (panel) | Datos, citas, criterios ✓/✕, acceso y resumen; enlace a la ficha completa en Evaluar |
| **Avance** | Botón con el embudo (encontrados › guardados › incluidos) en la barra | Embudo, motivos de descarte, bitácora de búsquedas y semillas, papers sin texto (pedir al autor), aviso de trabajos nuevos, CSV |
| **Asesor** | Botón *Asesor* en la barra (número = respuestas nuevas) | Enviar alcance y dudosos, ver qué espera respuesta, aplicar o ignorar lo que respondió, historial |

En la demo, la respuesta del asesor llega sola unos 5 segundos después de enviar. -->

## Eye tracking

El eye tracking se activa y calibra **fuera de la interfaz**, con [EyeTrax](https://github.com/ck-zhang/EyeTrax). 
<!-- La app no muestra nada; solo, si se abre con `?rec=<sesión>`, registra en segundo plano qué zonas había en pantalla, la vista activa y los clics (`js/rec.js` → `POST /rec` → `eyetrack/sesiones/<sesión>/ui.jsonl`). Sin ese parámetro no se carga nada. -->

**Preparar una vez** (Windows, Python 3.13):

```
cd eyetrack
python -m venv .venv
.venv\Scripts\python -m pip install --no-deps eyetrax==0.4.0
.venv\Scripts\python -m pip install -r requirements.txt
```

**Cada sesión** (con `node server.js` corriendo):

```
cd eyetrack
.venv\Scripts\python track.py --participante P01
```

En una sesión el participante recorre todas las tareas. Cada vez que se graba a la misma persona se guarda como un **intento** nuevo (`sesiones/P01_attempt1`, `P01_attempt2`…), para comparar cómo responde después de cambiar la interfaz. El número sale solo; `--attempt 3` lo fija.

1. Pide confirmar el **consentimiento informado**. Usa códigos anónimos (P01), nunca nombres.
2. **Colocación**: muestra la cámara con un óvalo guía y comprueba rostro, distancia, centrado, cabeza recta y luz (verde = bien). Espacio empieza.
3. **Calibra** a pantalla completa: 9 puntos × 2 pasadas, 1,5 s por punto, con la cámara en una esquina. Si se pierde el rostro, el punto se repite. La regularización del modelo se elige por validación cruzada dejando un punto fuera.
4. **Valida** con 5 puntos nuevos y muestra dónde estimó la mirada en cada uno, el error medio (< 120 px bueno, < 200 aceptable; unos 40 px ≈ 1° a 60 cm) y un anillo que sigue la mirada en vivo. **Enter** empieza, **R** recalibra. Con webcam la precisión alcanza para zonas (paneles, listas, lector), no para palabras sueltas.
5. Abre Wayfinder con `?rec=P01_attempt1`. Pon el navegador en **pantalla completa (F11)** y en la pantalla principal. El escalado de Windows (125 %, 150 %) se corrige solo.
6. Graba la mirada en `gaze.csv` y una captura en `shots/` cada vez que la pantalla cambia. Si se pierde el rostro más de 1 s, aparece encima una ventana pequeña con la cámara (abajo a la derecha) y se esconde al recuperarlo. La imagen de la cámara **nunca** se guarda.
7. **Ctrl+C** en la consola termina la sesión.

Opciones: `--ver-camara siempre|si-se-pierde|nunca` (la ventana sale en las capturas y puede atraer la mirada, por eso por defecto solo aparece si hace falta); `--pasadas 3` para una calibración más larga; `--modelo sesiones/P01_attempt1/modelo.pkl` reutiliza la calibración en otro intento del mismo participante (igual pasa por colocación y validación); `--raton` hace que el cursor sea la mirada, para probar todo sin cámara; `--vista explorar` abre otro paso; `--tema ml-peft` abre la app en ese tema de ejemplo.

Para una buena calibración: luz de frente (no una ventana detrás), cámara a la altura de los ojos, cabeza quieta y mirar el centro de cada punto hasta que se cierre el anillo.

**Probar la mirada en vivo** antes de una sesión, como en la demo de EyeTrax: hace la misma colocación, calibración y validación, y luego muestra un punto rojo donde se estima la mirada, con la cámara abajo a la izquierda. No graba nada.

```
.venv\Scripts\python prueba.py
.venv\Scripts\python prueba.py --modelo sesiones/P01_attempt1/modelo.pkl
.venv\Scripts\python prueba.py --fondo sesiones/P01_attempt1/shots/<captura>.png
```

La segunda prueba la calibración que usó una sesión; la tercera pone de fondo una captura de Wayfinder, para mirar sus elementos y ver dónde cae el punto. **P** lanza una prueba de precisión de 9 puntos que dice cuánto se desvía la estimación en horizontal y en vertical, fila por fila; **R** recalibra; **C** oculta la cámara.

Parpadeos: EyeTrax trata como parpadeo cualquier fotograma en que el ojo se abre menos del 80 % de su media reciente. Al mirar la parte baja de la pantalla los párpados bajan, así que esa regla descartaba justo esa mirada y la desplazaba hacia arriba. Ahora solo cuenta como parpadeo un cierre por debajo del 45 % de la apertura habitual (`BlinkGate` en `calib.py`). `prueba.py` muestra los dos porcentajes en vivo para comparar.

**Analizar** todas las sesiones (o las que se indiquen):

```
.venv\Scripts\python analyze.py
```

Genera `eyetrack/informe/index.html` (se abre con doble clic, sin servidor) y dos CSV (`fijaciones.csv`, `tiempo_por_zona.csv`). El informe tiene dos partes:

- **Mapa de calor** por pantalla (Buscar, Buscar · Resultados, Explorar, Evaluar, Evaluar · Comparar) sobre la captura que más tiempo estuvo en pantalla sin un panel emergente encima. Suma **toda la mirada** de la pantalla, ponderada por tiempo, no solo las fijaciones, así que no hace falta quedarse quieto para que una zona se marque. Con *Suavizado* e *Intensidad* se ajusta; con varias sesiones se puede ver el agregado.
- **Recorrido de la mirada**, como un editor de video: arriba la captura de cada momento con las fijaciones numeradas y un panel con la pantalla, la zona y la fijación actuales; abajo, pistas con la misma escala y un solo cabezal: en qué pantalla estaba la app, cuándo la mirada cayó **fuera de la pantalla** y una pista por zona. Clic o arrastre sobre las pistas para moverse; con la línea de tiempo enfocada, ← → y Espacio.
- **Precisión real**: el error de la mirada medido con los clics (al hacer clic se suele mirar el objetivo). Si es mucho peor que la validación inicial, el informe lo avisa: la mirada se desvió durante la sesión.

Las fijaciones usan umbrales para webcam (`--disp 2.5` grados ≈ 100 px, `--dur 100` ms). El informe es una app React con [Astryx](https://www.npmjs.com/package/@astryxdesign/core) ya compilada en `eyetrack/informe-app/dist`; solo hay que recompilarla si se cambia su código:

```
cd eyetrack/informe-app
npm install
npm run build
```
