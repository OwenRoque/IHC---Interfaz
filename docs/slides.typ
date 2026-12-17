#set page(
  width: 13.333in,
  height: 7.5in,
  margin: 0.42in,
)
#set text(font: "New Computer Modern", size: 18pt, lang: "es")
#set par(leading: 0.5em)

#let blue = rgb("#0f2787")
#let violet = rgb("#3E2A9E")
#let gray = rgb("#667085")
#let pale = rgb("#F2F4F7")

#let slide-title(title, score: none) = {
  block(width: 100%, below: 10pt)[
    #grid(
      columns: (1fr, auto),
      column-gutter: 12pt,
      [#text(size: 28pt, weight: "bold", fill: blue)[#title]],
      [
        #if score != none {
          box(fill: pale, inset: 5pt, radius: 3pt)[
            #text(size: 13pt, fill: gray)[#score]
          ]
        }
      ],
    )
  ]
}

#let kicker(label) = text(size: 12pt, weight: "bold", fill: violet)[#label]

#let bullets(items) = [
  #for item in items [
    - #item
  ]
]

#let placeholder(title, caption: "") = box(
  width: 100%,
  height: 2.35in,
  fill: rgb("#FAFAFA"),
  stroke: 1pt + rgb("#98A2B3"),
  inset: 10pt,
)[
  #align(center + horizon)[
    #text(size: 16pt, weight: "bold", fill: gray)[#title]
    #v(5pt)
    #text(size: 11pt, fill: gray)[#caption]
  ]
]

// Las imágenes están comentadas para que el archivo compile sin archivos externos.
// Para añadir una captura después:
// #image("Images/buscar-prompt.png", width: 100%, fit: "contain")

// 1. Carátula
#align(center + horizon)[
  #text(size: 38pt, weight: "bold", fill: blue)[Wayfinder]
  #v(10pt)
  #text(size: 24pt)[Búsqueda y evaluación de papers con apoyo de IA]
  #v(18pt)
  #text(size: 16pt)[Interacción Humano–Computador · 2026]
  #v(18pt)
  #text(size: 12pt, fill: gray)[Anexos: carátula · usuarios · HTA · eye tracking · modificaciones]
]
#pagebreak()

// 2. Caracterización del usuario
#slide-title([Caracterización del usuario], score: [Requisito · 3 ptos])
#kicker[Usuario objetivo]
#text(size: 22pt, weight: "bold")[Tesistas de pregrado en cursos de investigación]
#v(10pt)
#grid(
  columns: (1fr, 1fr, 1fr),
  gutter: 16pt,
  [
    #text(weight: "bold")[Etapas]
    #bullets((
      [Exploración y delimitación],
      [Construcción del estado del arte],
    ))
  ],
  [
    #text(weight: "bold")[Necesidades]
    #bullets((
      [Encontrar fuentes pertinentes],
      [Comprender vocabulario y criterios],
      [Reducir resultados sin perder trazabilidad],
    ))
  ],
  [
    #text(weight: "bold")[Objetivos]
    #bullets((
      [Construir una búsqueda defendible],
      [Seleccionar y justificar papers],
      [Organizar evidencia para redactar],
    ))
  ],
)
#pagebreak()

// 3. Tareas y objetivos
#slide-title([¿Qué busca lograr el usuario?], score: [Requisito · 3 ptos])
#grid(
  columns: (1fr, 1fr),
  gutter: 18pt,
  [
    #kicker[Objetivos]
    #bullets((
      [Delimitar y recalibrar el tema de búsqueda],
      [Descubrir candidatos relevantes],
      [Ampliar desde papers clave],
      [Evaluar pertinencia y calidad],
      [Justificar qué se incluye, duda o descarta],
      [Organizar y reutilizar el proceso],
    ))
  ],
  [
    #kicker[Cómo se alcanza]
    #bullets((
      [Buscar: prompt, consulta, filtros y fuentes],
      [Explorar: relaciones, referencias y semillas],
      [Evaluar: criterios, revisión y decisiones],
      [Avance: seguimiento y trazabilidad],
    ))
  ],
)
#pagebreak()

// 4. HTA
#slide-title([Análisis jerárquico de tareas])
#grid(
  columns: (1fr, 1fr),
  gutter: 18pt,
  [
    #kicker[HTA — usuario]
    #text(weight: "bold")[1. Construir el estado del arte]
    #bullets((
      [1.1 Delimitar pregunta y alcance],
      [1.2 Buscar y filtrar papers],
      [1.3 Revisar candidatos],
      [1.4 Ampliar desde papers clave],
      [1.5 Seleccionar y registrar criterios],
      [1.6 Organizar resultados y evidencia],
    ))
  ],
  [
    #kicker[HTA — interfaz]
    #text(weight: "bold")[1. Recorrer el flujo Wayfinder]
    #bullets((
      [1.1 Buscar: prompt → consulta → resultados],
      [1.2 Explorar: mapa → relaciones → paper],
      [1.3 Evaluar: criterios → revisión → decisiones],
      [1.4 Avance: estados, motivos y exportación],
    ))
  ],
)
#pagebreak()

// 5. Buscar
#slide-title([Tarea 1 · Buscar y recalibrar])
#grid(
  columns: (1fr, 1fr),
  gutter: 18pt,
  [
    #placeholder([Captura pendiente], caption: [Buscar · prompt inicial])
  ],
  [
    #kicker[Acciones demostradas]
    #bullets((
      [Redactar o elegir una pregunta],
      [Interactuar con sugerencias y criterios],
      [Revisar términos, exclusiones y fuentes],
      [Ejecutar búsqueda],
      [Volver a buscar y conservar la sesión anterior],
    ))
    #v(8pt)
    #text(size: 13pt, fill: gray)[Énfasis: interacción incremental con IA; no entrega automática de un estado completo.]
  ],
)
#pagebreak()

// 6. Explorar
#slide-title([Tareas 2–3 · Revisar y ampliar])
#grid(
  columns: (1fr, 1fr),
  gutter: 18pt,
  [
    #placeholder([Captura pendiente], caption: [Explorar · mapa de relaciones])
  ],
  [
    #kicker[El usuario puede]
    #bullets((
      [Inspeccionar papers y criterios],
      [Guardar, descartar o marcar duda],
      [Seguir referencias, citas y similares],
      [Cambiar la semilla y explorar otra vía],
      [Retornar a Buscar o continuar a Evaluar],
    ))
  ],
)
#pagebreak()

// 7. Evaluar
#slide-title([Tarea 4 · Evaluar papers])
#grid(
  columns: (1fr, 1fr),
  gutter: 18pt,
  [
    #placeholder([Captura pendiente], caption: [Evaluar · criterios y papers guardados])
  ],
  [
    #kicker[Acciones demostradas]
    #bullets((
      [Definir criterios en lenguaje propio],
      [Revisar qué analiza la IA],
      [Revisar papers y anexar información],
      [Comparar sugerencias con decisiones propias],
      [Editar criterios y revisar de nuevo],
    ))
  ],
)
#pagebreak()

// 8. Eye tracking
#slide-title([Evaluación con eye tracking], score: [Requisito · 4 ptos])
#grid(
  columns: (1fr, 1fr),
  rows: (1fr, 1fr),
  gutter: 12pt,
  [#placeholder([Mapa de calor — Usuario 1], caption: [Insertar evidencia registrada])],
  [#placeholder([Mapa de calor — Usuario 2], caption: [Insertar evidencia registrada])],
  [#placeholder([Mapa de tiempo — Usuario 1], caption: [Insertar evidencia registrada])],
  [#placeholder([Mapa de tiempo — Usuario 2], caption: [Insertar evidencia registrada])],
)
#v(8pt)
#text(size: 13pt, fill: gray)[Presentar por usuario: tarea, pantalla, zonas observadas y duración.]
#pagebreak()

// 9. Interpretación eye tracking
#slide-title([Interpretación de evidencias eye tracking])
#grid(
  columns: (1fr, 1fr),
  gutter: 18pt,
  [
    #kicker[Observar]
    #bullets((
      [Zonas con mayor concentración],
      [Rutas de lectura por tarea],
      [Revisitas y cambios de pantalla],
      [Tiempo en consultas, filtros y criterios],
      [Posibles interrupciones o búsquedas infructuosas],
    ))
  ],
  [
    #kicker[Interpretar]
    #bullets((
      [Completar con datos reales por usuario],
      [Vincular cada patrón con una acción],
      [Distinguir hallazgo de hipótesis],
      [Identificar qué evidencia respalda una modificación],
    ))
  ],
)
#v(10pt)
#box(fill: pale, inset: 10pt, width: 100%)[
  #text(size: 14pt, weight: "bold")[Resultados pendientes:]
  #text(size: 14pt)[Pendiente: completar con datos reales por usuario.]
]
#pagebreak()

// 10. Construcción del conocimiento
#slide-title([Construcción del conocimiento], score: [Requisito · 5 ptos])
#grid(
  columns: (1fr, 1fr),
  gutter: 18pt,
  [
    #kicker[Acompaña el proceso]
    #bullets((
      [Hace visible cómo se traduce la pregunta],
      [Permite organizar conceptos y relaciones],
      [Expone criterios de pertinencia],
      [Conecta papers, referencias y decisiones],
      [Conserva motivos y trazabilidad],
    ))
  ],
  [
    #kicker[Favorece comprender]
    #bullets((
      [Delimitar vocabulario y alcance],
      [Comparar aportes y vías de ampliación],
      [Distinguir evidencia, duda y descarte],
      [Revisar una decisión con criterios explícitos],
      [Construir una visión más organizada del tema],
    ))
  ],
)
#pagebreak()

// 11. Necesidades, interacción e IA
#slide-title([Necesidades, interacción e IA], score: [Requisito · 5 ptos])
#grid(
  columns: (1.15fr, 1fr),
  gutter: 18pt,
  [
    #kicker[Relación]
    #text(weight: "bold")[Necesidad → interacción → aporte]
    #bullets((
      [Delimitar el tema → prompt y criterios → consulta visible],
      [Explorar sin perderse → sugerencias y relaciones → ampliación trazable],
      [Evaluar muchos papers → criterios reutilizables → revisión comparable],
      [Recalibrar → editar y volver a ejecutar → control del usuario],
      [Comprender → explicaciones y evidencia → organización del conocimiento],
    ))
  ],
  [
    #kicker[Rol de la IA]
    #bullets((
      [Apoya interpretación y sugerencias],
      [Ayuda a estructurar criterios],
      [Propone revisiones, no decisión final],
      [El usuario verifica, confirma y corrige],
    ))
  ],
)
#pagebreak()

// 12. Modificaciones
#slide-title([Cuadro de modificaciones de la interfaz])
#table(
  columns: (1.1fr, 1.2fr, 1.2fr, 1fr),
  inset: 7pt,
  [#text(weight: "bold")[Hallazgo]],
  [#text(weight: "bold")[Evidencia]],
  [#text(weight: "bold")[Modificación]],
  [#text(weight: "bold")[Estado]],
  [Pantalla inicial arriba / centrado insuficiente],
  [Captura de usuario / eye tracking],
  [Recentrar el prompt],
  [Por verificar],
  [Filtros pierden ajuste al crecer el historial],
  [Captura / tareas],
  [Scroll independiente],
  [Por verificar],
  [Usuario necesita recalibrar],
  [Tarea de búsqueda],
  [Volver a buscar cerca de resultados],
  [Por verificar],
)
#v(8pt)
#text(size: 13pt, fill: gray)[Completar evidencia, estado y fecha con los resultados finales.]
#pagebreak()

// 13. Cierre
#slide-title([Síntesis])
#align(center + horizon)[
  #text(size: 26pt, weight: "bold")[Wayfinder apoya una búsqueda académica]
  #v(8pt)
  #text(size: 26pt, weight: "bold")[iterativa, trazable y verificable.]
  #v(18pt)
  #grid(
    columns: (1fr, 1fr, 1fr),
    gutter: 16pt,
    [#box(fill: pale, inset: 12pt, width: 100%)[Usuario controla]],
    [#box(fill: pale, inset: 12pt, width: 100%)[IA acompaña]],
    [#box(fill: pale, inset: 12pt, width: 100%)[Conocimiento se organiza]],
  )
]
