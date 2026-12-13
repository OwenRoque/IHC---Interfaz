# Wayfinder - prototipo de fidelidad media (v4)

Prototipo navegable de la propuesta para tesistas (subtareas agrupadas). Usa **datos simulados**: los papers, textos, respuestas de la IA y cifras son de ejemplo y no deben citarse.

## Cómo abrirlo

Requiere Node.js 18 o superior (sin dependencias, no hace falta `npm install`).

```
node server.js
```

Luego abre http://localhost:5180. En Windows también basta con doble clic en `iniciar.bat`.
Si no hay Node, `iniciar.bat` intenta con `python -m http.server 5180`.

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
.venv\Scripts\python track.py --participante P01 --tarea T1
```

1. Pide confirmar el **consentimiento informado**. Usa códigos anónimos (P01), nunca nombres.
2. **Colocación**: muestra la cámara con un óvalo guía y comprueba rostro, distancia, centrado, cabeza recta y luz (verde = bien). Espacio empieza.
3. **Calibra** a pantalla completa: 9 puntos × 2 pasadas, 1,5 s por punto, con la cámara en una esquina. Si se pierde el rostro, el punto se repite. La regularización del modelo se elige por validación cruzada dejando un punto fuera.
4. **Valida** con 5 puntos nuevos y muestra dónde estimó la mirada en cada uno, el error medio (< 120 px bueno, < 200 aceptable; unos 40 px ≈ 1° a 60 cm) y un anillo que sigue la mirada en vivo. **Enter** empieza, **R** recalibra. Con webcam la precisión alcanza para zonas (paneles, listas, lector), no para palabras sueltas.
5. Abre Wayfinder con `?rec=P01_T1`. Pon el navegador en **pantalla completa (F11)** y en la pantalla principal. El escalado de Windows (125 %, 150 %) se corrige solo.
6. Graba la mirada en `gaze.csv` y una captura en `shots/` cada vez que la pantalla cambia. Si se pierde el rostro más de 1 s, aparece encima una ventana pequeña con la cámara (abajo a la derecha) y se esconde al recuperarlo. La imagen de la cámara **nunca** se guarda.
7. **Ctrl+C** en la consola termina la sesión.

Opciones: `--ver-camara siempre|si-se-pierde|nunca` (la ventana sale en las capturas y puede atraer la mirada, por eso por defecto solo aparece si hace falta); `--pasadas 3` para una calibración más larga; `--modelo sesiones/P01_T1/modelo.pkl` reutiliza la calibración en otra tarea del mismo participante (igual pasa por colocación y validación); `--raton` hace que el cursor sea la mirada, para probar todo sin cámara; `--vista explorar` abre otro paso.

Para una buena calibración: luz de frente (no una ventana detrás), cámara a la altura de los ojos, cabeza quieta y mirar el centro de cada punto hasta que se cierre el anillo.

**Analizar** todas las sesiones (o las que se indiquen):

```
.venv\Scripts\python analyze.py
```

Genera `eyetrack/informe/index.html` (se abre con doble clic, sin servidor) y dos CSV (`fijaciones.csv`, `tiempo_por_zona.csv`). El informe tiene dos partes:

- **Mapa de calor** por paso (Buscar, Explorar, Evaluar) sobre la captura que más tiempo estuvo en pantalla. Suma **toda la mirada** del paso, ponderada por tiempo, no solo las fijaciones, así que no hace falta quedarse quieto para que una zona se marque. Con *Suavizado* e *Intensidad* se ajusta; con varias sesiones se puede ver el agregado.
- **Recorrido de la mirada**: fijaciones numeradas en orden y unidas por líneas sobre la captura de cada momento, con reproducción (1×–8×), barra de tiempo y rastro de 5 s, 15 s o todo el paso. Debajo, una **línea de tiempo por zona** sincronizada: clic para saltar a ese momento.

Las fijaciones usan umbrales para webcam (`--disp 2.5` grados ≈ 100 px, `--dur 100` ms). El informe es una app React con [Astryx](https://www.npmjs.com/package/@astryxdesign/core) ya compilada en `eyetrack/informe-app/dist`; solo hay que recompilarla si se cambia su código:

```
cd eyetrack/informe-app
npm install
npm run build
```
