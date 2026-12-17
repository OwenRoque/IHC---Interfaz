#import "@preview/latexlike-report:1.0.0": *

#show: latexlike-report.with(
 
 // ======== Cover ============
 // Use content [] or none, except in author.
  author: "Roque Sosa Owen Haziel", // must be a string ("")
  title: [Wayfinder],
  subtitle: [Informe de Usuarios y Tareas],
  
  participants: [
    Cañapataña Vargas Alex Enrique
  ], // In case of several authors (the name in author parameter will go first) Use content [] or none.
  
  affiliation: [Universidad Nacional de San Agustín],
  year: [2026],
  class: [Interacción Humano-Computador],
  other: none,

  date: [], // You could use #datetime.today().display() for the date.

  logo: image("Images/wayfinder-logo.svg"),

  //========== Theme ===============
  theme-color: rgb("#0f2787"),
  lang: "es", 
  participants-supplement: "Alumnos:", // Change it if you change the language
 
            
  //========= Font =================
  title-font: "New Computer Modern",
  font: "New Computer Modern",
  font-size : 12pt,
  font-weight: 400,

  // ============ Math =============
  math-font: "New Computer Modern Math",
  math-weight: 400,
  math-ref-supplement: auto, //Use none for no supplement, auto for language based or any other function or string you like
  math-numbering: "(1.1)", // The numbering style you like
  
  // ---- Equate package ---
  // For more information, you can refer to equate documentation
  math-number-mode: "label", // Can be "label" or "line" 
  math-sub-numbering: true,  // true or false

  //=========== Page style ===============
  pagebreak-section: true, // For pagebreak after adding a new level one heading (=)
  show-outline: true, // true or false 
  page-paper:"a4",

  // ----- chic header package ----
  // Customize the left/center/right header and left/center/right footer
  // You can add images, text, the number of the current page, etc, or put none if you don't want some part of the header or footer.
  // Some usefull function: chic-page-number(), chic-heading-name()
  h-l: [#smallcaps[Wayfinder]],
  h-r: [#image("Images/wayfinder-logo.svg", width: 13%)],
  h-c: none,

  f-l: [],
  f-r: [],
  f-c: chic-page-number(),
  // For more customitation you can check the documentation. !! Enjoy :D !!
)

// Formato para headers de secciones de nivel 4
#let subsub(body) = text(
  size: 11.5pt, 
  weight: "bold", 
  fill: rgb("#0f2787")
)[#body]

// ======================= Document starts here ======================= //

= Análisis de los Usuarios

#smallcaps[Usuarios Objetivo:] _Estudiantes universitarios de pregrado de la línea de cursos de investigación_ que necesitan #underline[encontrar] #underline[papers relevantes] para sus *_proyectos de investigación_*.

== Análisis de Usuarios Objetivo

- *Tesistas en etapa de _exploración_:* Han elegido o están delimitando su tema y aún no dominan el vocabulario del área. Buscan para descubrir qué términos se usan y cuáles son los papers clave, con búsquedas amplias y, con frecuencia, en buscadores generales o con apoyo de IA. Su principal dificultad es saber por dónde empezar.
- *Tesistas en etapa de _construcción del estado del arte_:* Tienen el tema delimitado y redactan el marco teórico o los trabajos relacionados. Buscan con consultas más precisas, amplían a partir de las referencias de los papers que ya encontraron y necesitan criterios para elegir entre muchos candidatos. Su principal dificultad es lograr una cobertura suficiente sin perderse entre los resultados.
// - *Tesistas en etapa de _cierre y revisión_:* Están en las etapas finales y atienden observaciones del asesor o del jurado. Hacen búsquedas puntuales para cubrir vacíos, actualizar fuentes y comprobar su vigencia y fiabilidad, y deben justificar cómo encontraron cada fuente. Su principal dificultad es verificar y rastrear el origen de lo que ya tienen.


// == Características de Usuarios Objetivo

// === Edad, cultura e idioma <nonumber>

// - Tienen aproximadamente entre 20 y 23 años y son hispanohablantes de universidades peruanas. Su inglés está entre A2 y B2 y lo sostienen con traductor, a algunos les cuesta la jerga técnica al buscar.

// === Educación <nonumber>

// - Cursan la línea de cursos de investigación (PFC I–III) de ingeniería, computación o ciencias, y conocen las normas APA/IEEE en general.

// === Conocimientos específicos <nonumber>

// - Dominan los fundamentos de su carrera, pero no la jerga de su subcampo (o muy poca), y casi no usan operadores booleanos ni filtros avanzados al buscar.
// - Según la etapa en la que se encuentren, su dominio del vocabulario de su tema crece. Al explorar apenas lo conocen, al construir el estado del arte manejan los términos principales, y en el cierre conocen bien el tema y su necesidad pasa a verificar lo que ya tienen.

// === Limitaciones físicas y mentales <nonumber>

// - No presentan limitaciones específicas, pero sí fatiga visual por la lectura prolongada en pantalla.

// === Experiencia con la tecnología <nonumber>

// - Tienen un alfabetismo tecnológico alto y usan a diario Google y chatbots de IA, aunque con distinta frecuencia y confianza para buscar papers: algunos la usan de forma intensiva y otros solo ocasionalmente. Tienen poca experiencia con bases académicas como Scopus, IEEE Xplore o Semantic Scholar.

// === Motivación y actitud <nonumber>

// - Quieren terminar la tesis a tiempo y temen que el jurado note la ausencia de un paper clave. Sienten inseguridad al empezar, frustración tras dos o tres búsquedas fallidas y alivio al hallar una fuente clave, además del estrés propio de las semanas de entrega.
// - Según la etapa en la que se encuentran varía su motivación. Al inicio la inseguridad pesa más al explorar, el temor a omitir fuentes al construir el estado del arte, dudar del tema escogido o sentirse abrumad@ por la cantidad de papers. Conforme avanza el tiempo, la presión por responder observaciones del asesor o del jurado en revisiones. Finalmente, al tener el tema y/o pregunta de investigación clara se sienten mas tranquilos y pasan a la implementación de su trabajo e interpretación de resultados.

// === Experiencia en el dominio del conocimiento <nonumber>

// - La tesis es su primera investigación larga, de varios semestres, y son responsables del estado del arte, la metodología y la redacción. Algunos, además, trabajan o hacen prácticas, y otros cursos finales necesarios para graduarse.

// === Ambiente de trabajo y contexto social <nonumber>

// - Trabajan en casa, en el laboratorio o en la biblioteca, con laptop y con acceso limitado a revistas de pago, sobre todo de noche o en fines de semana. Alternan entre el buscador, los PDFs, el gestor de referencias y los chatbots.

// === Relaciones y patrones de comunicación <nonumber>

// - Se reúnen periódicamente con su asesor, que a veces está poco disponible, y son evaluados por el jurado al final, cuyas observaciones atienden en el cierre. Comparten fuentes con sus compañeros por WhatsApp o correo electrónico.

// #pagebreak()

// == Tipos de Usuarios

// === Por rol: <nonumber>

// *Estudiantes de pregrado de la línea de cursos de investigación (PFC I–III)*, es decir, _tesistas_, en tres etapas: exploración, construcción del estado del arte y cierre y revisión. No se consideran docentes (asesores y jurados) ni estudiantes de cursos con trabajo de investigación (TIF).

// === Por tipo de importancia: <nonumber>

// #figure(
//   table(
//     columns: (auto, 1fr, 2fr),
//     align: left,
//     inset: 6pt,
//     stroke: 0.5pt + luma(180),
//     fill: (_, y) => if y == 0 { luma(230) },

//     table.header[*Tipo*][*Grupo*][*Por qué*],

//     [*Primario*],
//     [Tesistas en exploración y en construcción del estado del arte],
//     [Buscan papers relevantes y actuales durante semanas o meses para construir el estado del arte de su tesis, y deben poder justificar ante su asesor cómo los encontraron. Ejecutan el recorrido completo de búsqueda, desde definir términos hasta seleccionar papers de forma activa.],

//     [*Secundario*],
//     [Tesistas en cierre y revisión],
//     [Solamente hacen búsquedas puntuales para cubrir vacíos, actualizar algunas pocas fuentes y comprobar su vigencia y fiabilidad, recuperación de citas para su bibliografía. Algunos inclusive ya no modifican su estado del arte. En general, ya pasaron esa etapa y no necesitan regresar a menos que tengan una buena razón.],

//     [*Negativo*],
//     [Quien quiere que la IA le entregue el estado del arte ya hecho, sin buscar ni verificar las fuentes],
//     [La interfaz apoya la búsqueda y la verificación de papers reales, y no sustituye al usuario ni genera referencias sin respaldo, así que no se diseña para este uso.],
//   )
// )

= Análisis de Tareas

== Análisis de tareas sin uso de IA generativa

// === Descripción del ambiente de las tareas

// #subsub[Ambiente Físico]

// #pad(left: 1.5em)[
//   - Casa, biblioteca o laboratorio, con laptop personal e internet variable.
//   - Acceso limitado a revistas de pago; dependen de acceso abierto, repositorios institucionales o préstamos informales.
//   - Trabajan de noche o en fines de semana, en bloques cortos interrumpidos por otras responsabilidades (prácticas, trabajo, otros cursos).
//   - Materiales: PDFs, apuntes, carpetas y documentos de texto.
// ]

// #subsub[Ambiente social]

// #pad(left: 1.5em)[
//   - El asesor valida el enfoque, los términos y las fuentes clave de la búsqueda, y su aprobación condiciona el avance. Las reuniones con él son periódicas, aunque a veces está poco disponible.
//   - El jurado evalúa al final; no interviene durante la búsqueda, pero define la calidad esperada, y sus observaciones obligan a nuevas búsquedas en la etapa de cierre.
//   - Los compañeros de la línea de cursos de investigación son un apoyo informal: comparten fuentes y dudas por WhatsApp.
//   - Cada tesista trabaja generalmente por separado, en distintos lugares, y se coordina con su asesor y sus compañeros a distancia o en reuniones puntuales.
//   - Está presente la cultura académica, con normas APA/IEEE para citas y referencias, y se espera que las fuentes sean verificables y trazables.
// ]

// #subsub[Ambiente organizacional]

// #pad(left: 1.5em)[
//   - Los cursos de la línea de investigación (PFC I–III) fijan un cronograma con entregas parciales que marcan el ritmo de la búsqueda.
//   - El acceso a bases académicas es limitado o desigual; la biblioteca se consulta rara vez, y el asesor es el soporte principal.
//   - Rige el reglamento de integridad académica de la universidad.
// ]

// #pagebreak()

=== Descripción de las tareas más importantes ejecutadas por el usuario

// - *Definir términos de búsqueda:* Convertir el tema, ya delimitado con el asesor o docente, a los términos con que se nombra en la literatura académica, descomponiéndolo en conceptos, buscando sus sinónimos y equivalentes en inglés, y combinándolos en una consulta antes de buscar.

- *Buscar y obtener papers:* Fijar de antemano qué papers se aceptarán (años, idioma y tipo de publicación), buscar en más de una base de datos dejando anotada la consulta, preseleccionar los resultados por título y resumen, y conseguir el texto completo de los preseleccionados.
- *Ampliar la búsqueda desde papers clave:* Partir de los papers ya incluidos para encontrar otros relacionados, revisando sus referencias, los trabajos que los citan y los papers similares, y anotar de dónde salió cada nuevo hallazgo.
- *Evaluar y seleccionar papers:* Revisar el texto completo de cada paper preseleccionado contra los criterios fijados y su calidad, decidir si se incluye o se descarta dejando anotado el motivo, y llevar la cuenta de cuántos papers quedan en cada paso.

// - *Verificar la cobertura de la búsqueda:* Comprobar que no falte un paper importante y decidir cuándo ya se tienen suficientes fuentes, probando términos alternativos y contrastando con otras fuentes y con el asesor.
// - *Registrar y organizar la búsqueda:* Guardar de forma ordenada los términos, filtros y fuentes usados, junto con los papers encontrados y las decisiones tomadas, para poder repetir la búsqueda, citar y retomar el trabajo.

#pagebreak()

=== Análisis jerárquico de las tareas

#let hta-lista(body) = {
  set enum(
    full: true,
    numbering: (..n) => n.pos().map(str).join(".") + if n.pos().len() == 1 { "." } else { "" },
  )
  body
}

// Un plan: "Plan X: pasos" y, si hace falta, una explicación indentada debajo
#let plan(id, pasos, explicacion: none) = block(above: 0.7em, below: 0.4em)[
  #pad(left: 0em)[*Plan #id:* #pasos]
  #if explicacion != none [
    #pad(left: 2em)[#explicacion]
  ]
]

#let tarea(titulo, objetivo, precondiciones, subtareas, planes: none, excepciones: none, frecuencia: none) = block(
  breakable: true,
  width: 100%,
)[
  #subsub[#titulo]

  *Objetivo.* 
  #pad(left: 1em)[#objetivo]

  *Precondiciones*
  #pad(left: 1em)[#precondiciones]

  *Subtareas*
  #pad(left: 1em)[0. *#titulo:*]
  #pad(left: 1em)[#hta-lista(subtareas)]

  #if planes != none [
    *Planes*
    #pad(left: 1em)[#planes]
  ]

  #if excepciones != none [
    *Excepciones*
    #pad(left: 1em)[#excepciones]
  ]

  #if frecuencia != none [
    *Frecuencia y restricciones*
    #pad(left: 1em)[#frecuencia]
  ]  
]

/*#tarea(
  "Definir términos de búsqueda",
  [Identificar los términos con los que se nombra el tema en la literatura académica y combinarlos en una consulta.],
  [
    - Tema delimitado y aprobado.
    - Conocimiento general del tema.
    - Inglés básico.
  ],
  [
    + *Delimitar el tema*
      + Precisar el alcance del tema
        + Anotar lo que ya sabe sobre el tema
        + Revisar el título o la pregunta de investigación
        + Preguntar al asesor o a compañeros
      + Identificar los conceptos
        + Subrayar las palabras clave del tema
        + Listar cada concepto por separado
    + *Reunir sinónimos y términos relacionados*
      + Anotar las variantes que ya conoce
        + Anotar términos más generales (hiperónimos)
        + Anotar términos más específicos (hipónimos)
      + Consultar fuentes de apoyo
        + Consultar un diccionario de sinónimos
        + Leer las palabras clave de papers ya conocidos
    + *Adaptar los términos al vocabulario técnico*
      + Obtener el equivalente en inglés
        + Consultar un diccionario especializado o herramienta de traducción
        + Extraer el término de las palabras clave de un paper de referencia
      + Verificar la pertinencia del término en el área
        + Revisar su uso dentro del resumen (abstract) de un paper
        + Descartar el término si significa otra cosa en el área
    + *Combinar los términos en una consulta*
      + Agrupar los sinónimos de cada concepto
        + Escribir los sinónimos separados por OR (si conoce los operadores)
        + Encerrar cada grupo entre paréntesis
      + Unir los conceptos
        + Conectar los grupos con AND
        + Excluir con NOT los términos que traen resultados ajenos
    + *Validar los términos*
      + Probar la consulta
        + Ejecutarla en una base de datos académica
        + Comprobar si trae papers que ya conoce
      + Decidir la lista final
        + Aprobar la lista de forma autónoma
        + Consultar al asesor o a compañeros
          + Enviarles la lista de términos
          + Ajustar la lista según sus observaciones
  ],
  excepciones: [Cuando no encuentra el equivalente en inglés de un término, recurre a la traducción literal o a una paráfrasis, y si los términos resultan demasiado amplios o demasiado específicos, ajusta los conceptos y sus sinónimos. Si además no sabe cómo combinarlos, pide ayuda al asesor o a sus compañeros.],
)
 
#pagebreak()

*/

#tarea(
  "Buscar y obtener papers",
  [Reunir, con una búsqueda que se pueda repetir, una lista de artículos candidatos y conseguir su texto completo.],
  [
- Conceptos principales del tema identificados.
- Tema o pregunta de investigación aprobado por el asesor.
- Acceso a internet.
- Conocer al menos una base de datos académica.
  ],
  [
    + *Fijar los criterios de la búsqueda*
      + Definir qué papers se aceptarán
        + Anotar el rango de años
        + Anotar los idiomas aceptados
        + Anotar los tipos de publicación aceptados
      + Anotar los temas que quedan fuera
      + Validar los criterios con el asesor
    + *Elegir dónde buscar*
      + Identificar las fuentes disponibles
        + Listar las bases de datos que ya conoce
        + Revisar las bases suscritas en la biblioteca virtual de su universidad
      + Seleccionar al menos dos bases de datos según su área temática
    + *Acceder a la base de datos*
      + Abrir el portal web de la base de datos
      + Verificar el nivel de acceso
        + Comprobar si la plataforma solicita registro
        + Comprobar si la plataforma solicita suscripción
        + Iniciar sesión con credenciales institucionales
    + *Ejecutar la búsqueda*
      + Preparar las palabras clave
        + Escribir en inglés las palabras clave de cada concepto
        + Agregar los sinónimos de cada palabra clave
        + Unir con OR los sinónimos de un mismo concepto
        + Unir con AND los grupos de conceptos distintos
        + Encerrar entre comillas las frases exactas
      + Realizar búsqueda simple
        + Escribir las palabras clave en la barra principal
        + Presionar el botón de búsqueda
      + Realizar búsqueda avanzada
        + Abrir el formulario de búsqueda avanzada
        + Ingresar las palabras clave de cada concepto en una fila distinta
        + Elegir el operador que une cada fila con la anterior
        + Elegir el campo donde se busca cada fila (por ejemplo, título-resumen)
        + Presionar el botón de búsqueda
      + Aplicar los filtros según los criterios fijados
        + Filtrar por rango de años
        + Filtrar por idioma
        + Filtrar por tipo de publicación
        + Ordenar los resultados por relevancia
      + Repetir la misma búsqueda en cada base de datos elegida
    + *Registrar la búsqueda*
      + Copiar la consulta exacta
      + Anotar la base de datos
      + Anotar los filtros aplicados
      + Anotar la fecha de la búsqueda
      + Anotar el número de resultados obtenidos
    + *Revisar y preseleccionar resultados*
      + Evaluar la pertinencia inicial
        + Leer los títulos de la primera página de resultados
        + Comprobar si aparecen papers clave que ya conoce
      + Ajustar la consulta
        + Añadir palabras clave
        + Eliminar palabras clave
        + Reemplazar palabras clave por sinónimos
        + Relanzar la búsqueda
        + Registrar la nueva consulta
      + Reunir los resultados
        + Exportar los resultados de cada base de datos
        + Eliminar los duplicados entre bases de datos
      + Preseleccionar los resultados
        + Leer el título
        + Leer el resumen
        + Descartar los que incumplen claramente los criterios
        + Marcar los que pasan a revisión
    + *Obtener el texto completo*
      + Descargar desde la base de datos original
        + Abrir la ficha del artículo
        + Ubicar el enlace al PDF
        + Descargar el archivo PDF
        + Guardar el archivo en la carpeta del proyecto
      + Buscar una copia de acceso abierto
        + Escribir el título exacto entre comillas en un repositorio abierto
        + Abrir la versión de acceso abierto
        + Descargar el archivo PDF
      + Solicitar una copia directa al autor
      + Anotar los papers que no se pudieron obtener
  ],
  planes: [
    #plan("0", [Hacer 1, 2 y 3 en ese orden; entonces hacer 4 y 5 en cada base de datos elegida; entonces 6, entonces 7.],
      explicacion: [Los criterios se fijan antes de buscar, y cada búsqueda queda registrada antes de revisar sus resultados.])
    #plan("1", [Hacer 1.1 y 1.2 en cualquier orden, entonces 1.3.],
      explicacion: [El tesista define qué acepta y qué descarta, y luego valida esos criterios con su asesor.])
    #plan("1.1", [Hacer 1.1.1, 1.1.2 y 1.1.3 en cualquier orden.])
    #plan("2.1", [Hacer 2.1.1 y/o 2.1.2 en cualquier orden.])
    #plan("3.2", [Hacer 3.2.1 y 3.2.2; si la plataforma pide registro o suscripción, hacer 3.2.3.])
    #plan("4", [Hacer 4.1; entonces hacer 4.2 ó 4.3; entonces 4.4, entonces 4.5.],
      explicacion: [Se usa la búsqueda simple cuando la base solo ofrece una barra, y la avanzada cuando permite separar los conceptos en filas y campos.])
    #plan("4.1", [Hacer 4.1.1 y 4.1.2, entonces 4.1.3 y 4.1.4; hacer 4.1.5 si hay frases exactas.])
    #plan("4.3", [Hacer 4.3.1; repetir 4.3.2, 4.3.3 y 4.3.4 por cada concepto; entonces 4.3.5.])
    #plan("4.4", [Hacer 4.4.1, 4.4.2 y 4.4.3 en cualquier orden, entonces 4.4.4.])
    #plan("5", [Hacer 5.1, 5.2, 5.3, 5.4 y 5.5 en cualquier orden.],
      explicacion: [El registro se hace inmediatamente después de cada búsqueda, mientras los datos están a la vista.])
    #plan("6", [Hacer 6.1; si los resultados no son satisfactorios, hacer 6.2 y volver a 6.1; entonces hacer 6.3, entonces 6.4.],
      explicacion: [La consulta se ajusta hasta que los primeros resultados sean pertinentes; solo entonces se reúnen y se preseleccionan.])
    #plan("6.1", [Hacer 6.1.1 y 6.1.2 en cualquier orden.])
    #plan("6.2", [Hacer 6.2.1 y/o 6.2.2 y/o 6.2.3; entonces 6.2.4, entonces 6.2.5.])
    #plan("6.4", [Por cada resultado, hacer 6.4.1 y 6.4.2; entonces hacer 6.4.3 ó 6.4.4.])
    #plan("7", [Por cada paper preseleccionado, hacer 7.1; si está restringido, hacer 7.2; si no hay versión abierta, hacer 7.3; si aun así no se obtiene, hacer 7.4.],
      explicacion: [El tesista prueba primero la vía directa y recurre a las alternativas solo cuando el acceso está restringido.])
  ],
  excepciones: [Si el artículo está restringido por pago, se busca una copia abierta en repositorios o se solicita al autor, y si no se consigue, queda anotado como no obtenido en lugar de desaparecer del registro. Si la búsqueda arroja demasiados resultados se aplican filtros adicionales coherentes con los criterios, si arroja muy pocos se amplía la consulta, y si un paper clave conocido no aparece o persiste la baja relevancia, se redefinen las palabras clave.],
  frecuencia: [Se repite varias veces por semana, intensificándose cerca de las fechas de entrega, aunque suele verse interrumpida algunas veces por barreras de acceso en revistas de pago.],
)

#pagebreak()

#tarea(
  "Ampliar la búsqueda desde papers clave",
  [Encontrar papers relacionados a partir de los que ya fueron incluidos.],
  [
- Al menos un paper incluido como punto de partida.
- Criterios de la búsqueda fijados.
- Acceso a su lista de referencias y a los trabajos que lo citan.
  ],
  [
    + *Elegir el paper de partida*
      + Identificar el paper más útil
        + Revisar los papers ya incluidos
        + Escoger el que mejor responde a la pregunta de investigación
      + Abrir la página o ficha del paper
    + *Revisar sus referencias*
      + Ubicar la sección de referencias
      + Marcar los títulos relacionados con el tema
      + Consultar cada referencia marcada
        + Abrir la referencia desde su enlace
        + Buscar la referencia por su título
          + Copiar el título de la referencia
          + Pegarlo en el buscador académico
    + *Revisar quién(es) lo cita(n)*
      + Abrir la sección de trabajos que lo citan
      + Ordenar la lista
        + Ordenar por año de publicación
        + Ordenar por número de citas
      + Seleccionar los trabajos relevantes
        + Leer el título de cada trabajo
        + Leer el año de cada trabajo
        + Marcar los que se relacionan con el tema
    + *Explorar papers similares*
      + Abrir la sección de artículos similares
      + Revisar otros trabajos de los mismos autores
        + Abrir el perfil del autor
        + Marcar sus trabajos recientes sobre el tema
    + *Consolidar los hallazgos*
      + Descartar los papers que ya tenía
      + Registrar los papers nuevos
        + Anotar de qué paper salió
        + Anotar la vía por la que se encontró (referencia, cita o similar)
        + Anotar la fecha de la revisión
      + Pasar los papers nuevos a evaluación con los mismos criterios
      + Seleccionar un nuevo paper como punto de partida
  ],
  planes: [
    #plan("0", [Hacer 1; entonces hacer 2, 3 y 4 en cualquier orden; entonces hacer 5. Repetir desde 1 hasta que una ronda solo arroje papers ya registrados.],
      explicacion: [Cada paper incluido sirve de punto de partida para una ronda, y la ampliación termina cuando ya no aparecen papers nuevos.])
    #plan("2", [Hacer 2.1, entonces 2.2; entonces hacer 2.3 por cada título marcado.])
    #plan("2.3", [Hacer 2.3.1; si la referencia no tiene enlace, hacer 2.3.2.])
    #plan("3.2", [Hacer 3.2.1 ó 3.2.2.],
      explicacion: [Se ordena por año para ver los trabajos más recientes, o por número de citas para ver los más influyentes.])
    #plan("3.3", [Por cada trabajo, hacer 3.3.1 y 3.3.2; entonces hacer 3.3.3 si se relaciona con el tema.])
    #plan("4", [Hacer 4.1 y/o 4.2 en cualquier orden.],
      explicacion: [No todas las fuentes muestran artículos similares; en ese caso el tesista recurre solo a los trabajos de los mismos autores.])
    #plan("5", [Hacer 5.1, entonces 5.2 y 5.3; hacer 5.4 si se inicia otra ronda.])
    #plan("5.2", [Hacer 5.2.1, 5.2.2 y 5.2.3 en cualquier orden.])
  ],
  excepciones: [Si la fuente no muestra la lista de referencias o de citas, se consulta el mismo artículo en otra base de datos o índice académico. Si el paper de partida resulta poco relevante para el tema, se elige otro trabajo semilla, y si una ronda solo arroja artículos ya registrados, se da por concluida la ampliación.],
)

#pagebreak()

#tarea(
  "Evaluar y seleccionar papers",
  [Decidir con los mismos criterios para todos cuáles papers preseleccionados se incluyen, y dejar constancia de por qué se descartó cada uno.],
  [
- Texto completo de los papers preseleccionados.
- Criterios de inclusión y exclusión fijados al buscar.
  ],
  [
    + *Revisar el paper*
      + Ubicar los datos de publicación
        + Registrar el año
        + Registrar los autores
        + Registrar la revista, conferencia o medio de publicación
      + Revisar el texto completo
        + Leer la introducción
        + Leer el método
        + Leer las conclusiones
    + *Verificar los criterios*
      + Contrastar con el tema
        + Comparar el contenido con la pregunta de investigación
        + Verificar que corresponde al área temática
      + Contrastar con los criterios fijados
        + Comparar el año de publicación con el rango fijado
        + Comprobar el idioma
        + Comprobar el tipo de publicación
        + Justificar la excepción si es un trabajo fundacional pese a su antigüedad
    + *Juzgar la calidad*
      + Evaluar el medio de publicación
        + Verificar si la revista o conferencia es reconocida en el área
        + Comprobar si cuenta con revisión por pares
          + Abrir el sitio de la revista o conferencia
          + Revisar la sección de política editorial
      + Evaluar el impacto del trabajo
        + Consultar el número de citas recibidas
        + Comparar su impacto con otros artículos del mismo tema
    + *Clasificar cada paper*
      + Decidir si cumple todos los criterios
      + Marcar el paper
        + Marcarlo como incluido
        + Marcarlo como dudoso
        + Marcarlo como descartado
      + Anotar el criterio que no cumple
    + *Cerrar la selección*
      + Resolver los casos dudosos
        + Presentarlos al asesor
        + Presentarlos a un compañero
        + Reclasificarlos según la decisión acordada
      + Contabilizar el proceso
        + Contar cuántos papers se encontraron
        + Contar cuántos se preseleccionaron
        + Contar cuántos se incluyeron
        + Contar cuántos se descartaron por cada motivo
  ],
  planes: [
    #plan("0", [Por cada paper, hacer 1, entonces 2 y 3 en cualquier orden, entonces 4. Al terminar con todos los papers, hacer 5.],
      explicacion: [Cada paper se evalúa con los mismos pasos, y la selección se cierra solo cuando todos han sido clasificados.])
    #plan("1.1", [Hacer 1.1.1, 1.1.2 y 1.1.3 en cualquier orden.])
    #plan("2", [Hacer 2.1; si el paper corresponde al tema, hacer 2.2.],
      explicacion: [Si el paper no corresponde al tema, ya no se revisan los demás criterios.])
    #plan("2.1", [Hacer 2.1.1 y 2.1.2 en cualquier orden.])
    #plan("2.2", [Hacer 2.2.1, 2.2.2 y 2.2.3 en cualquier orden; hacer 2.2.4 solo si el paper es anterior al rango fijado.])
    #plan("3", [Hacer 3.1 y 3.2 en cualquier orden.])
    #plan("3.1", [Hacer 3.1.1; si no está claro que el medio sea reconocido, hacer 3.1.2.])
    #plan("4", [Hacer 4.1, entonces 4.2; si lo marca como descartado, hacer 4.3.])
    #plan("4.2", [Hacer 4.2.1 ó 4.2.2 ó 4.2.3.],
      explicacion: [Se incluye si cumple todos los criterios, queda dudoso si no se puede decidir y se descarta si incumple alguno.])
    #plan("5.1", [Hacer 5.1.1 ó 5.1.2, entonces 5.1.3.],
      explicacion: [Los casos dudosos se consultan con el asesor y, si no está disponible, con un compañero.])
    #plan("5.2", [Hacer 5.2.1, 5.2.2, 5.2.3 y 5.2.4 en cualquier orden.])
  ],
  excepciones: [Si no comprende el texto por el idioma, lo traduce con un traductor y verifica los términos clave; si aun así no puede decidir, lo marca como dudoso y lo consulta. Cuando un paper parece cumplir los criterios pero se descarta, se anota el motivo para poder justificarlo ante el asesor o el jurado. El principal riesgo es descartar por error un artículo clave y tener que recuperarlo en una etapa posterior.],
)
#pagebreak()

/*
#tarea(
  "Verificar la cobertura de la búsqueda",
  [Comprobar que no falte un paper importante y determinar cuándo ya se tienen suficientes fuentes.],
  [
- Lista de papers seleccionados.
- Términos y fuentes usados hasta el momento.
  ],
  [
    + *Probar términos alternativos*
      + Extraer palabras clave de los papers ya seleccionados
      + Recuperar los sinónimos descartados previamente
      + Relanzar la búsqueda con los términos nuevos
        + Redactar la consulta alternativa
        + Aplicar los mismos filtros de búsqueda
    + *Buscar en otra fuente*
      + Identificar las fuentes aún no consultadas
      + Comprobar el acceso a la fuente elegida
      + Ejecutar la consulta en la nueva fuente
        + Pegar la consulta utilizada anteriormente
        + Configurar los filtros equivalentes
    + *Contrastar los resultados*
      + Comparar con la lista actual de seleccionados
        + Distinguir los papers ya incluidos
        + Identificar los papers nuevos
      + Evaluar los papers nuevos
        + Revisar título y resumen de cada hallazgo nuevo
        + Incorporar a la lista los que resulten pertinentes
    + *Revisar con otras personas*
      + Consultar al asesor o al docente
        + Enviar la lista actual de papers
        + Consultar si falta algún trabajo fundamental
        + Registrar los papers sugeridos
      + Contrastar la lista con compañeros
        + Solicitar sus listas de referencias o papers
        + Registrar los papers no incluidos previamente
    + *Evaluar la suficiencia de la búsqueda*
      + Comprobar la saturación de fuentes
        + Verificar si las nuevas búsquedas solo arrojan trabajos ya conocidos
        + Comprobar que cada subtema cuente con respaldo bibliográfico
      + Cerrar la búsqueda
        + Confirmar la lista vigente de papers
        + Registrar la fecha de cierre de la búsqueda
  ],
  excepciones: [Si no dispone de otra fuente accesible, se apoya únicamente en la prueba con términos alternativos en las fuentes ya usadas. Si el asesor o los compañeros no están disponibles, se avanza con criterio propio y se corrige en una revisión posterior; y si se detecta tardíamente la ausencia de un paper clave, se regresa a ampliar la búsqueda desde él.],
  frecuencia: [Se repite al cerrar cada bloque de la tesis (introducción, trabajos relacionados, propuesta), cuando el asesor revisa el avance, y se intensifica antes de las entregas.],
)

#pagebreak()
*/

/*
#tarea(
  "Registrar y organizar la búsqueda",
  [Mantener un registro ordenado de términos, filtros, fuentes y hallazgos para repetir búsquedas y recuperar papers con facilidad.],
  [
- Papers encontrados o seleccionados.
- Un medio de registro o almacenamiento (carpeta, hoja o gestor).
- Criterio básico de identificación o citación.
  ],
  [
    + *Registrar la estrategia de búsqueda*
      + Copiar los términos y operadores empleados
      + Anotar la fuente o base de datos consultada
      + Anotar los filtros aplicados (año, tipo de publicación, idioma)
      + Anotar la fecha y el número de resultados obtenidos
    + *Guardar los papers y sus datos*
      + Registrar los datos bibliográficos básicos
        + Copiar la referencia o cita desde la fuente
        + Completar autores, año, título y enlace o DOI
      + Almacenar el archivo del paper
        + Nombrar el archivo con un criterio fijo (por ejemplo, autor, año y título corto)
        + Ubicarlo en la carpeta correspondiente al tema o proyecto
    + *Registrar la trazabilidad del hallazgo*
      + Anotar el estado de selección y el motivo
      + Registrar la procedencia del paper
        + Anotar la consulta, fuente o paper semilla de origen
        + Guardar el enlace a su ficha o versión accesible
    + *Organizar el material recopilado*
      + Clasificar los papers
        + Etiquetar por tema o subtema del proyecto
        + Ordenar según pertinencia o prioridad de revisión
      + Depurar y mantener el registro
        + Eliminar registros o archivos duplicados
        + Actualizar el registro tras cada ronda de búsqueda
    + *Recuperar lo registrado*
      + Localizar un paper ya registrado
        + Buscar por título, autor, etiqueta o palabra clave
        + Abrir el archivo guardado o su enlace de origen
      + Reutilizar una búsqueda previa
        + Consultar el historial de estrategias registradas
        + Relanzar la consulta con los términos y filtros anotados
  ],
  excepciones: [Si se desconoce el origen de un paper o faltan datos bibliográficos, se localiza nuevamente en la fuente o en un índice académico. Si no se registra de forma continua, se acumulan archivos dispersos y se dificulta repetir búsquedas o rastrear fuentes.],
  frecuencia: [Se realiza de forma continua durante las sesiones de búsqueda y cobra mayor peso antes de redactar o entregar avances del proyecto.],
)

#pagebreak()

*/

// ==  Rediseñando la búsqueda de papers para proyectos de investigación con IA generativa

// === Experiencia

// #smallcaps[Usuarios Objetivo:] Estudiantes universitarios de pregrado de la línea de cursos de investigación que necesitan encontrar papers relevantes para sus proyectos de investigación.

// #smallcaps[Experiencia:] Cómo buscan y seleccionan papers para sus proyectos de investigación con apoyo de IA generativa.

// === Observaciones & Entrevistas

// Se entrevistó a cinco estudiantes de distintos años (1.º a 5.º) para conocer cómo buscan y seleccionan papers, con y sin apoyo de IA.

// // *TODO*: Entrevistar al menos a (4) nuevas personas bajo este nuevo enfoque (2 cada uno).

// #let participante(letra, nombre, perfil, entrevistador, motivo) = block(breakable: false)[
//   *#letra. #nombre* (#perfil)
//   #pad(left: 1em)[
//     - *Entrevistador:* #entrevistador
//     - *Motivo de selección:* #motivo
//   ]
// ]

// #participante(
//   "A",
//   "Mathías Cárdenas Caso",
//   "estudiante de 1.º año",
//   "Alex Cañapataña Vargas",
//   [Un usuario novato que usa la IA como principal motor de búsqueda para dudas con enfoque académico, prefiere su inmediatez frente a las bases de datos y no verifica las fuentes por su cuenta.],
// )

// #participante(
//   "B",
//   "Jhonatan Bilbao Uscca Giraldo",
//   "estudiante de 5.º año",
//   "Owen Haziel Roque Sosa",
//   [Un usuario avanzado, tesista, que combinó la búsqueda en bases de datos científicas con la herramienta _Antigravity_, lo que permitió contrastar ambos recursos. Se encuentra en las etapas finales de su tesis.],
// )

// #participante(
//   "C",
//   "Fernando Llosa Manchego",
//   "estudiante de 3.º año",
//   "David Espinoza Barrios",
//   [Un usuario que usa la IA para buscar papers y aplica criterios propios para evaluar su relevancia.],
// )

// #participante(
//   "D",
//   "Daniel Quiñones",
//   "estudiante de 5.º año",
//   "Iván Alexander López Zegarra",
//   [Se encuentra desarrollando su tesis de pregrado, usa ocasionalmente herramientas de IA generativa y le importa mucho la credibilidad y fiabilidad de sus fuentes.],
// )

// #participante(
//   "E",
//   "Jesús Salvador Quinteros Condori",
//   "estudiante de 4.º año",
//   "José Rodrigo Cari Almiron",
//   [Desarrolló una investigación sobre World Models y usó _ChatGPT_ para organizar y consultar los papers de su investigación, trabajando con una conversación principal y varios chats auxiliares.],
// )

// === Preguntas para la entrevista

// #text(size: 10.5pt)[Durante la entrevista, el participante muestra cómo busca papers para su propio proyecto de investigación, con la herramienta que suele usar (una IA generativa como _ChatGPT_, un buscador académico u otra). Si no suele usar IA, se le pide que la pruebe para esta tarea. Las preguntas de la sección "Durante y después de la búsqueda" se hacen cuando ocurre algo, o al terminar, y no en orden.]

// *Antes de empezar*

// #pad(left: 1em)[
//   1. ¿Cómo te sientes buscando información académica?
//   2. ¿Cómo buscabas fuentes antes de usar la IA?
//   3. ¿Con qué palabras o frases empiezas a buscar y cómo decides cuáles usar?
//   4. ¿Qué criterios usas para determinar si una fuente es confiable o sirve para tu trabajo?
//   5. ¿Cuándo determinas que ya tienes suficientes fuentes?
//   6. ¿Prefieres hacer la búsqueda manualmente o delegarla a la IA? ¿Por qué?
// ]

// *Durante y después de la búsqueda*

// #pad(left: 1em)[
//   7. ¿En qué momento te sentiste más seguro y en cuál más perdido?
//   8. ¿Qué haces cuando los resultados son pocos o no te sirven?
//   9. Cuando encuentras un paper útil, ¿cómo llegas a otros parecidos?
//   10. ¿Cómo guardas lo que encuentras y cómo recuerdas de dónde salió cada paper?
//   11. ¿Cómo decides si confías en lo que te dice la IA?
//   12. ¿Descubriste algo que no sabías que la IA podía hacer o algo que te hizo desconfiar, como un paper que no existía?
//   13. Si tuvieras que cambiar la interfaz de la IA, ¿qué le cambiarías y por qué?
// ]
// === Momentos interesantes

// - *Participante A (entrevistador: Alex).* 
//   - _Confianza ciega:_ Mathías preguntó a la IA si una fuente era confiable; la IA respondió que tenía "100 años de estudios" y él comentó "terminé confiándole", sin verificar la fuente por su cuenta. Esto evidencia una dependencia total y el riesgo de las alucinaciones.
//   - _El dolor del scroll:_ Para verificar algo que la IA le había dicho 10 mensajes atrás, Mathías tuvo que subir por la conversación, leer y volver a preguntar. Comentó: "Todo ese proceso toma bastante tiempo. Incluso te desconcentra un poco".
// - *Participante B (entrevistador: Owen).* 
//   - _De la tabla comparativa al resumen individual:_ Jhonatan mostró cómo procesa los artículos de la carpeta de su tesis con la IA para organizarlos en una tabla (artículo, autor, revista, año, técnicas, propuesta y base de datos), para decidir cuáles son relevantes para su trabajo. Después, para comprender mejor el contexto de cada artículo, pidió resúmenes individuales más sencillos, y reconoció que para obtener resultados precisos debe escribir instrucciones específicas, con límite de palabras y formato.
  
//   #grid(
//     columns: (1fr, 1fr),
//     gutter: 8pt,
//     figure(
//       image("Images/momentos/owen_mi_1.png", width: 100%),
//       caption: [Tabla de clasificación de artículos generada en Antigrativy.],
//     ),
//     figure(
//       image("Images/momentos/owen_mi_2.png", width: 50%),
//       caption: [Según Jhonatan, resúmenes más detallados requieren instrucciones mas precisas.],
//     ),
//   )
  
// - *Participante C (entrevistador: David).* 
//   - _Criterios repetidos:_ Al revisar distintos papers, Fernando seguía el mismo orden: verificaba el título, leía el abstract y solo consultaba la introducción cuando necesitaba más información. Antes de cada consulta a la IA escribía primero un contexto: "Siempre pongo primer contexto para los prompts de la IA" y explicó que lo más complicado era redactar un contexto preciso para evitar respuestas equivocadas.
// - *Participante D (entrevistador: Iván).* 
//   - Daniel añadió papers nuevos de forma manual, sin limitarse a lo que sugería la IA, y pidió poder ver con claridad la calidad de las revistas o conferencias de cada fuente.
// - *Participante E (entrevistador: José Rodrigo).* 
//   - _Hilo principal y chats auxiliares:_ Jesús trabajaba con una conversación principal y unos cuatro chats auxiliares para resolver dudas sin interrumpir su investigación, y regresaba a mensajes anteriores para comprobar citas, estructura y coherencia. Propuso dividir la conversación en ramificaciones temporales, similares a Git, para resolver dudas y volver al hilo principal.
//   - _Conectar papers:_ Durante la demostración, Jesús destacó que los diagramas de flujo y las explicaciones organizadas le permitían comprender mejor los conceptos de un paper, pero le resultaba complicado conectar papers que abordaban un mismo tema desde enfoques distintos, como propuestas e implementaciones.

// === Necesidades

// + Necesitan poder ubicar y retomar lo que ya revisó sin recorrer una conversación larga (_scroll_ infinito). _Evidencia: A, E._
// + Necesitan poder comprobar la calidad y confiabilidad de una fuente sin salir de lo que está haciendo. _Evidencia: A, D._
// + Necesitan poder aplicar los mismos criterios de análisis a diferentes papers sin repetirlos cada vez. _Evidencia: B, C._
// + Necesitan saber en qué medida puede confiar en lo que le dice la IA. _Evidencia: A._
// + Necesitan poder resolver dudas puntuales sin perder la continuidad de su investigación principal. _Evidencia: B, E._
// + Necesitan poder identificar y comprender cómo se relacionan los conceptos y aportes de diferentes papers para construir una visión general de su investigación. _Evidencia: B, E._

// === Insights

// - *El usuario confía más en la IA cuando esta respalda sus respuestas con explicaciones o validaciones que cuando debe ir a Google Scholar a comprobarlas.* Importa porque, si verificar cuesta esfuerzo, el usuario termina confiando sin comprobar; la validación debe estar al alcance de lo que ya está haciendo. _(Entrevistado A.)_
// - *El usuario sigue criterios similares al analizar distintos papers.* Esto permite identificar procedimientos que podrían conservarse y reutilizarse, y evita que repita el mismo contexto y los mismos pasos con cada paper. _(Entrevistado C.)_
// - *El usuario desarrolla sus conclusiones de manera progresiva a medida que revisa nuevos papers.* Incorporar nueva evidencia puede entrar en conflicto con sus análisis anteriores y dificultar la trazabilidad de sus fuentes, esto importa porque sin saber qué fuente sustenta cada conclusión no puede revisarlas ni corregirlas. _(Entrevistado D.)_
// - *El usuario separa sus dudas del trabajo principal y divide tareas extensas en varios chats.* Lo hace para mantener organizado el contexto, y valora que los chats se etiqueten automáticamente para ubicarlos. Esto muestra la necesidad de explorar temas secundarios sin fragmentar por completo la investigación. _(Entrevistados B y E.)_

// = Storyboard (Bosquejo)

= Anexos 

== Diapositivas: _Rediseñando la búsqueda de papers para proyectos de investigación con IA generativa _ <nonumber>

#let file-pill(path, label, icon) = link(path)[
  #box(
    fill: luma(240),
    stroke: 0.5pt + luma(180),
    radius: 4pt,
    inset: (x: 6pt, y: 3pt),
  )[#icon *#label*]
]

Enlace a las #file-pill("https://docs.google.com/presentation/d/1Pc3WRPolx8A1vfytxk7RRjEiy0Tm_8e5aV5hPIvfatw/edit?usp=sharing", "Diapositivas - Needfinding", emoji.page)

== Entrevistas <nonumber>

Enlace a las #file-pill("https://drive.google.com/drive/u/4/folders/14tOi5RELa2s8CjsxlIcWCDlMDrK-g2Qh", "Evidencias de Entrevistas", emoji.camera.video)

// == Lecturas Individuales


