#set page(width: 13.333in, height: 7.5in, margin: 0.48in, fill: white)
#set text(font: "New Computer Modern", size: 18pt, lang: "es")
#set par(leading: 0.45em)

// Versión segura para Typst Online: las imágenes se muestran como marcadores
// hasta subir la carpeta Images/ al mismo proyecto. Para activarlas, reemplaza
// el contenido de image_card y eye_card por la llamada #image(path, ...).

#let blue = rgb("#0f2787")
#let violet = rgb("#3E2A9E")
#let gray = rgb("#667085")
#let pale = rgb("#F2F4F7")

#let title_slide(title, score: none) = {
  block(width: 100%, below: 12pt)[
    #grid(
      columns: (1fr, auto),
      gutter: 12pt,
      [#text(size: 27pt, weight: "bold", fill: blue)[#title]],
      if score == none { [] } else {
        box(fill: pale, inset: 5pt, radius: 3pt)[
          #text(size: 12pt, fill: gray)[#score]
        ]
      },
    )
  ]
}

#let kicker(label) = text(size: 12pt, weight: "bold", fill: violet)[#label]

#let bullets(items) = [
  #for item in items [
    - #item
  ]
]

#let image_card(path, caption) = [
  #box(
    width: 100%,
    height: 3.05in,
    fill: rgb("#F7F8FA"),
    stroke: 1pt + rgb("#98A2B3"),
  )[
    #align(center + horizon)[
      #text(size: 13pt, weight: "bold", fill: gray)[Imagen pendiente]
      #v(4pt)
      #text(size: 10pt, fill: gray)[#path]
    ]
  ]
  #v(3pt)
  #align(center)[#text(size: 10.5pt, fill: gray)[#caption]]
]

#let eye_card(path, label) = [
  #text(size: 11pt, weight: "bold")[#label]
  #v(3pt)
  #box(
    width: 100%,
    height: 2.25in,
    fill: rgb("#F7F8FA"),
    stroke: 1pt + rgb("#98A2B3"),
  )[
    #align(center + horizon)[
      #text(size: 11pt, weight: "bold", fill: gray)[Imagen pendiente]
      #v(3pt)
      #text(size: 9pt, fill: gray)[#path]
    ]
  ]
]

// 1
#align(center + horizon)[
  #text(size: 38pt, weight: "bold", fill: blue)[Wayfinder]
  #v(8pt)
  #text(size: 23pt)[Sustento de usuario, tareas, eye tracking y construcción del conocimiento]
  #v(18pt)
  #text(size: 15pt)[Interacción Humano–Computador · 2026]
]
#pagebreak()

// 2 · Requisito 1
#title_slide([1. Caracterización del usuario], score: [3 ptos])
#kicker[Usuario objetivo]
#text(size: 21pt, weight: "bold")[Estudiantes universitarios de pregrado de la línea de cursos de investigación]
#v(8pt)
#grid(
  columns: (1fr, 1fr, 1fr),
  gutter: 16pt,
  [
    #kicker[Etapas]
    #bullets((
      [Exploración y delimitación],
      [Construcción del estado del arte],
    ))
  ],
  [
    #kicker[Necesidades]
    #bullets((
      [Encontrar papers relevantes],
      [Definir términos y alcance],
      [Elegir con criterios y trazabilidad],
    ))
  ],
  [
    #kicker[Objetivos]
    #bullets((
      [Construir el estado del arte],
      [Justificar fuentes seleccionadas],
      [Organizar la evidencia],
    ))
  ],
)
#v(10pt)
#box(fill: pale, inset: 9pt, width: 100%)[
  #text(size: 13pt)[
    En exploración buscan descubrir vocabulario y papers clave; al construir el estado del arte buscan consultas precisas y suficiente cobertura sin perderse.
  ]
]
#pagebreak()

// 3 · Requisito 2
#title_slide([2. Tareas principales], score: [3 ptos])
#grid(
  columns: (1fr, 1fr),
  gutter: 18pt,
  [
    #kicker[Objetivos del usuario]
    #bullets((
      [Buscar y obtener papers],
      [Ampliar desde papers clave],
      [Evaluar y seleccionar papers],
    ))
  ],
  [
    #kicker[Demostración en el prototipo]
    #bullets((
      [Buscar: consulta, filtros y resultados],
      [Explorar: relaciones y papers relacionados],
      [Evaluar: criterios, decisiones y motivos],
    ))
  ],
)
#v(10pt)
#text(size: 14pt, fill: gray)[Tareas tomadas del análisis jerárquico de `main.typ`.]
#pagebreak()

// 4 · Buscar
#title_slide([Objetivo: buscar y obtener papers])
#grid(
  columns: (1.35fr, 1fr),
  gutter: 16pt,
  [
    #image_card("Images/buscar_participante03.png", [Wayfinder · búsqueda · participante 3])
  ],
  [
    #kicker[Cómo lo alcanza]
    #bullets((
      [Fija criterios antes de buscar],
      [Consulta, filtra y revisa resultados],
      [Preselecciona por título y resumen],
      [Busca el texto completo],
      [Deja registrada la consulta],
    ))
  ],
)
#pagebreak()

// 5 · Explorar
#title_slide([Objetivo: ampliar desde papers clave])
#grid(
  columns: (1.35fr, 1fr),
  gutter: 16pt,
  [
    #image_card("Images/explorar_participante03.png", [Wayfinder · explorar relaciones · participante 3])
  ],
  [
    #kicker[Cómo lo alcanza]
    #bullets((
      [Elige un paper de partida],
      [Revisa referencias y trabajos que lo citan],
      [Explora papers similares],
      [Registra el paper nuevo y su vía],
      [Repite hasta que no aparezcan nuevos papers],
    ))
  ],
)
#pagebreak()

// 6 · Evaluar
#title_slide([Objetivo: evaluar y seleccionar])
#grid(
  columns: (1.35fr, 1fr),
  gutter: 16pt,
  [
    #image_card("Images/evaluar_participante03.png", [Wayfinder · criterios y selección · participante 3])
  ],
  [
    #kicker[Cómo lo alcanza]
    #bullets((
      [Revisa datos y texto del paper],
      [Contrasta tema y criterios],
      [Juzga calidad e impacto],
      [Incluye, marca dudoso o descarta],
      [Anota el criterio que no cumple],
    ))
  ],
)
#pagebreak()

// 7 · Requisito 3
#title_slide([3. Evidencia eye tracking], score: [4 ptos])
#grid(
  columns: (1fr, 1fr),
  gutter: 18pt,
  [
    #kicker[Qué se evaluó]
    #bullets((
      [Buscar],
      [Buscar · Resultados],
      [Explorar],
      [Evaluar y revisar papers],
      [Cierre],
    ))
  ],
  [
    #kicker[Evidencias disponibles]
    #bullets((
      [Sesiones P03, P04 y P05],
      [Mapas de calor],
      [Recorridos de mirada],
      [Tiempo por pantalla],
    ))
  ],
)
#v(10pt)
#text(size: 13pt, fill: gray)[Precisión: el informe advierte que solo son fiables las zonas grandes cuando el error aumenta.]
#pagebreak()

// 8 · P03
#title_slide([Eye tracking · P03])
#grid(
  columns: (1fr, 1fr),
  gutter: 14pt,
  [#eye_card("Images/eye-P03-mapa-calor.png", [Mapa de calor])],
  [#eye_card("Images/eye-P03-tiempo.png", [Recorrido / tiempo])],
)
#v(8pt)
#text(size: 14pt)[
  Sesión: 8 min 24 s. Buscar: 74 s. Resultados: 46 s. Explorar: 22 s.
  Evaluar: 81 s; revisar paper: 110 s; cierre: 42 s. Error final registrado: 534 px.
  Interpretación limitada: revisar paper concentró el mayor tiempo entre las etapas de evaluación; el error alto requiere interpretar solo zonas grandes.
]
#pagebreak()

// 9 · P04
#title_slide([Eye tracking · P04])
#grid(
  columns: (1fr, 1fr),
  gutter: 14pt,
  [#eye_card("Images/eye-P04-mapa-calor.png", [Mapa de calor])],
  [#eye_card("Images/eye-P04-tiempo.png", [Recorrido / tiempo])],
)
#v(8pt)
#text(size: 14pt)[
  Sesión: 8 min 15 s. Buscar: 80 s. Resultados: 76 s. Explorar: 69 s.
  Evaluar: 76 s; revisar paper: 75 s; cierre: 3 s. Error final registrado: 279 px.
  Interpretación limitada: las etapas principales muestran tiempos similares; cierre fue la etapa más breve registrada.
]
#pagebreak()

// 10 · P05
#title_slide([Eye tracking · P05])
#grid(
  columns: (1fr, 1fr),
  gutter: 14pt,
  [#eye_card("Images/eye-P05-mapa-calor.png", [Mapa de calor])],
  [#eye_card("Images/eye-P05-tiempo.png", [Recorrido / tiempo])],
)
#v(8pt)
#text(size: 14pt)[
  Sesión: 5 min 23 s. Buscar: 57 s. Resultados: 36 s. Explorar: 23 s.
  Evaluar: 66 s; revisar paper: 65 s; cierre: 44 s. Error final registrado: 310 px.
  Interpretación limitada: Evaluar y revisar paper tuvieron tiempos cercanos; el error registrado requiere cautela en zonas pequeñas.
]
#pagebreak()

// 11 · Requisito 4
#title_slide([4. Construcción del conocimiento], score: [5 ptos])
#grid(
  columns: (1fr, 1fr),
  gutter: 18pt,
  [
    #kicker[La interfaz hace visible]
    #bullets((
      [La transformación de tema a consulta],
      [Conceptos, filtros y fuentes],
      [Relaciones entre papers],
      [Criterios de inclusión y exclusión],
      [Motivos de inclusión o descarte],
    ))
  ],
  [
    #kicker[Qué favorece]
    #bullets((
      [Comprender vocabulario del área],
      [Organizar conceptos y evidencia],
      [Relacionar papers y vías],
      [Comparar papers con criterios comunes],
      [Mantener trazabilidad de decisiones],
    ))
  ],
)
#v(10pt)
#text(size: 13pt, fill: gray)[Síntesis basada en el HTA y en las necesidades documentadas.]
#pagebreak()

// 12 · Requisito 5
#title_slide([5. Necesidades, interacción e IA], score: [5 ptos])
#table(
  columns: (1fr, 1.15fr, 1.15fr),
  inset: 7pt,
  [#text(weight: "bold")[Necesidad / objetivo]],
  [#text(weight: "bold")[Interacción]],
  [#text(weight: "bold")[Aporte a la tarea]],
  [Delimitar el tema],
  [Prompt, consulta y filtros],
  [Hace visible el alcance de la búsqueda],
  [Comparar muchos papers],
  [Criterios y decisiones],
  [Aplica una evaluación con pasos comunes],
  [Ampliar desde papers clave],
  [Referencias, citas y similares],
  [Relaciona hallazgos y vías de búsqueda],
  [Conservar trazabilidad],
  [Registro de consulta y motivos],
  [Permite justificar y retomar decisiones],
)
#pagebreak()

// 13 · Síntesis
#title_slide([Síntesis])
#align(center + horizon)[
  #text(size: 25pt, weight: "bold")[La interfaz convierte necesidades de búsqueda]
  #v(8pt)
  #text(size: 25pt, weight: "bold")[en una tarea visible, trazable y verificable.]
  #v(18pt)
  #text(size: 16pt)[El usuario delimita · verifica · selecciona · organiza.]
]
