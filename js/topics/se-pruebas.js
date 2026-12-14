// Ingeniería de Software · generación de pruebas unitarias con modelos de lenguaje.
// Autor principal, año, título y medio aproximados de papers reales; citas aproximadas. Los textos de las secciones,
// las respuestas de la IA, las conexiones y los conteos son SIMULADOS. La tesis (LLMTest) es un ejemplo ficticio.
const OFF = (t) => ['x', t];
const APR = { taskEn: 'automated program repair', taskEs: 'la reparación automática de programas' };
const CMP = { verbEn: 'compares', verbEs: 'compara' };

export default {
  id: 'se-pruebas',
  area: 'Ingeniería de Software',
  name: 'Generación de pruebas unitarias con LLM',
  question: '¿Qué tan eficaces son los modelos de lenguaje grandes para generar pruebas unitarias?',
  defaults: { taskEn: 'unit test generation', taskEs: 'la generación de pruebas unitarias', metric: 'cobertura de ramas', metricEn: 'branch coverage' },
  text: {
    introEn: 'Unit test generation aims to write tests that exercise a unit of code and check its behaviour, reducing the manual effort of testing.',
    introEs: 'La generación de pruebas unitarias busca escribir pruebas que ejerciten una unidad de código y verifiquen su comportamiento, reduciendo el esfuerzo manual de probar.',
    bgEn: 'Recent tools prompt or fine-tune large language models, alone or combined with search-based testing.',
    bgEs: 'Las herramientas recientes usan modelos de lenguaje grandes con prompts o ajustados, solos o combinados con pruebas basadas en búsqueda.',
    ioEn: 'Inputs are the method or class under test and its context; outputs are compilable test cases with assertions.',
    ioEs: 'La entrada es el método o la clase bajo prueba y su contexto; la salida, casos de prueba compilables con aserciones.',
    tableEn: 'A table compares coverage and passing tests with previous tools.',
    tableEs: 'Una tabla compara la cobertura y las pruebas que pasan con herramientas anteriores.'
  },
  q: {
    resp: 'Responde Sí si propone, evalúa o compara el uso de modelos de lenguaje (con prompts o ajustados) para generar pruebas unitarias y reporta resultados cuantitativos (cobertura, pruebas que compilan o pasan, mutación).\nResponde Dudoso si completa pruebas existentes, mejora suites ya escritas o evalúa un solo proyecto o lenguaje.\nResponde No si trata otra tarea (generación de código, reparación de programas, fuzzing) o no usa modelos de lenguaje ni se compara con ellos.',
    cat: { name: 'Enfoque', what: 'el enfoque principal de generación', opts: [
      ['LLM con prompts', 'modelos de lenguaje sin reentrenar, guiados por prompts o ciclos de corrección.'],
      ['LLM ajustado', 'modelos entrenados o ajustados con pares de código y pruebas.'],
      ['Búsqueda (SBST)', 'algoritmos genéticos y otras búsquedas (EvoSuite, Pynguin).'],
      ['Aleatoria / feedback', 'generación aleatoria guiada por retroalimentación (Randoop).'],
      ['Híbrida (LLM + búsqueda)', 'combina un LLM con búsqueda o con mutación.'],
      ['Otra', 'revisiones, conjuntos de datos u otras técnicas.']
    ] },
    datasets: 'Defects4J, SF110, HumanEval, Methods2Test', metrics: 'cobertura de ramas o líneas, % de pruebas que compilan y pasan, puntaje de mutación', datosNote: 'Si hay varios proyectos, reporta el promedio.',
    calArea: 'ingeniería de software', venues: 'ICSE, ESEC/FSE, ASE, ISSTA, IEEE TSE, ACM TOSEM, IST',
    metric: { name: '¿Reporta cobertura?', what: 'la cobertura de código (ramas, líneas o sentencias) que alcanzan las pruebas generadas', label: 'cobertura' },
    limEx: 'pocos proyectos, un solo lenguaje, posible contaminación de los datos de entrenamiento del LLM'
  },
  out: { 'reparación': 'program repair', 'generación de código': 'code generation' },
  outOn: ['reparación'],
  rules: [
    { re: /pruebas unitarias|unit tests?|generar pruebas|generaci[oó]n de pruebas|test generation/i, c: 0, t: 'unit test generation' },
    { re: /casos de prueba|test cases?/i, c: 0, t: 'test case generation' },
    { re: /modelos? de lenguaje( grandes?)?|\bllms?\b|large language models?/i, c: 1, t: 'large language model*' },
    { re: /chatgpt|gpt-?4/i, c: 1, t: 'ChatGPT' },
    { re: /basad[oa]s? en b[uú]squeda|search-based|evosuite/i, c: 1, t: 'search-based software testing' },
    { re: /\bprompts?\b/i, c: 1, t: 'prompt engineering' }
  ],
  evalTerms: ['branch coverage', 'mutation score', 'Defects4J'],
  keyTerms: [
    [/\b(unit tests?|unit test generation|test (case |suite )?generation|test cases?|pruebas unitarias|generaci[oó]n de pruebas|casos de prueba|suites? de prueba)\b/gi, 'c1'],
    [/\b(large language models?|LLMs?|ChatGPT|GPT-3\.5|GPT-4|Codex|StarCoder|BART|Transformer|code models?|search-based|genetic algorithm|EvoSuite|Randoop|Pynguin|modelos? de lenguaje|algoritmo gen[eé]tico)\b/gi, 'c2'],
    [/\b(program repair|reparaci[oó]n (autom[aá]tica )?de programas|code generation|generaci[oó]n de c[oó]digo)\b/gi, 'ex']
  ],
  papers: [
    ['evosuite', 'Fraser', 2011, 'EvoSuite: Automatic Test Suite Generation for Object-Oriented Software', 'ESEC/FSE', 'conf', 1600, 'PDF', 'Búsqueda (SBST)',
      { authors: 'Gordon Fraser, Andrea Arcuri', archEn: 'a search-based tool that evolves whole test suites with a genetic algorithm', archEs: 'una herramienta basada en búsqueda que evoluciona suites completas con un algoritmo genético', dataset: 'SF100' }],
    ['randoop', 'Pacheco', 2007, 'Feedback-Directed Random Test Generation', 'ICSE', 'conf', 1400, 'PDF', 'Aleatoria / feedback',
      { archEn: 'feedback-directed random generation of method call sequences (Randoop)', archEs: 'la generación aleatoria de secuencias de llamadas guiada por retroalimentación (Randoop)', dataset: 'bibliotecas Java y .NET', datasetEn: 'Java and .NET libraries', metric: 'defectos encontrados', metricEn: 'faults found' }],
    ['dynamosa', 'Panichella', 2018, 'Automated Test Case Generation as a Many-Objective Optimisation Problem with Dynamic Selection of the Targets', 'IEEE TSE', 'journal', 350, 'PDF', 'Búsqueda (SBST)',
      { archEn: 'a many-objective genetic algorithm that selects coverage targets dynamically (DynaMOSA)', archEs: 'un algoritmo genético multiobjetivo que elige los objetivos de cobertura de forma dinámica (DynaMOSA)', dataset: '346 clases Java', datasetEn: '346 Java classes' }],
    ['pynguin', 'Lukasczyk', 2022, 'Pynguin: Automated Unit Test Generation for Python', 'ICSE Companion', 'conf', 110, 'arXiv', 'Búsqueda (SBST)',
      { authors: 'Stephan Lukasczyk, Gordon Fraser', archEn: 'a search-based unit test generator for Python', archEs: 'un generador de pruebas unitarias para Python basado en búsqueda', dataset: '163 módulos Python', datasetEn: '163 Python modules' }],
    ['defects4j', 'Just', 2014, 'Defects4J: A Database of Existing Faults to Enable Controlled Testing Studies for Java Programs', 'ISSTA', 'conf', 1600, 'PDF', 'Otra',
      { archEn: 'a database of 357 real faults from Java projects', archEs: 'una base de 357 fallos reales de proyectos Java', dataset: 'Defects4J', metric: 'fallos detectados', metricEn: 'detected faults', taskEn: 'a benchmark of real faults', taskEs: 'un conjunto de fallos reales', verbEn: 'presents', verbEs: 'presenta', resp: ['q', 'Presenta un conjunto de fallos, no un generador de pruebas.'] }],
    ['m2t', 'Tufano', 2022, 'Methods2Test: A dataset of focal methods mapped to test cases', 'IEEE/ACM MSR', 'conf', 45, 'arXiv', 'Otra',
      { archEn: 'a dataset of 780,000 test cases mapped to their focal methods', archEs: 'un conjunto de 780 000 casos de prueba enlazados a su método foco', dataset: 'Methods2Test', metric: '—', taskEn: 'a dataset for test generation', taskEs: 'un conjunto de datos para generar pruebas', verbEn: 'presents', verbEs: 'presenta', resp: ['q', 'Presenta datos de entrenamiento, no evalúa un generador.'] }],
    ['athena', 'Tufano', 2020, 'Unit Test Case Generation with Transformers and Focal Context', 'arXiv', 'preprint', 220, 'arXiv', 'LLM ajustado',
      { archEn: 'a BART Transformer fine-tuned to write tests for a focal method (AthenaTest)', archEs: 'un Transformer BART ajustado para escribir pruebas de un método foco (AthenaTest)', dataset: 'Methods2Test', metric: 'cobertura', metricEn: 'coverage' }],
    ['codamosa', 'Lemieux', 2023, 'CodaMosa: Escaping Coverage Plateaus in Test Generation with Pre-trained Large Language Models', 'ICSE', 'conf', 280, 'PDF', 'Híbrida (LLM + búsqueda)',
      { authors: 'Caroline Lemieux, Jeevana Priya Inala, Shuvendu K. Lahiri, Siddhartha Sen', archEn: 'search-based testing that asks Codex for tests when coverage stalls', archEs: 'pruebas basadas en búsqueda que piden pruebas a Codex cuando la cobertura se estanca', dataset: '486 módulos Python', datasetEn: '486 Python modules' }],
    ['testpilot', 'Schäfer', 2024, 'An Empirical Evaluation of Using Large Language Models for Automated Unit Test Generation', 'IEEE TSE', 'journal', 330, 'arXiv', 'LLM con prompts',
      { authors: 'Max Schäfer, Sarah Nadi, Aryaz Eghbali, Frank Tip', archEn: 'an adaptive prompting tool that feeds failing tests back to the model (TestPilot)', archEs: 'una herramienta de prompts adaptativos que devuelve al modelo las pruebas que fallan (TestPilot)', dataset: '25 paquetes npm', datasetEn: '25 npm packages', metric: 'cobertura de sentencias', metricEn: 'statement coverage' }],
    ['siddiq', 'Siddiq', 2024, 'Using Large Language Models to Generate JUnit Tests: An Empirical Study', 'EASE', 'conf', 110, 'arXiv', 'LLM con prompts',
      Object.assign({ archEn: 'Codex, GPT-3.5 and StarCoder generating JUnit tests', archEs: 'Codex, GPT-3.5 y StarCoder al generar pruebas JUnit', dataset: 'HumanEval y SF110', datasetEn: 'HumanEval and SF110' }, CMP)],
    ['chattester', 'Yuan', 2024, 'No More Manual Tests? Evaluating and Improving ChatGPT for Unit Test Generation', 'ACM FSE', 'conf', 170, 'arXiv', 'LLM con prompts',
      { archEn: 'an evaluation of ChatGPT tests and an iterative repair loop (ChatTester)', archEs: 'una evaluación de las pruebas de ChatGPT y un ciclo iterativo de corrección (ChatTester)', dataset: '1 000 métodos Java', datasetEn: '1,000 Java methods', metric: 'tasa de compilación y cobertura', metricEn: 'compilation rate and coverage' }],
    ['chatunitest', 'Chen', 2024, 'ChatUniTest: A Framework for LLM-Based Test Generation', 'FSE Companion', 'conf', 110, 'arXiv', 'LLM con prompts',
      { archEn: 'a generate, validate and repair framework for LLM-written unit tests', archEs: 'un marco para generar, validar y reparar pruebas escritas por un LLM', dataset: 'proyectos de Defects4J', datasetEn: 'Defects4J projects' }],
    ['testgenllm', 'Alshahwan', 2024, 'Automated Unit Test Improvement using Large Language Models at Meta', 'FSE Companion', 'conf', 160, 'arXiv', 'LLM con prompts',
      { archEn: 'an industrial pipeline that keeps only LLM tests that build, pass and add coverage (TestGen-LLM)', archEs: 'un flujo industrial que solo conserva las pruebas del LLM que compilan, pasan y suman cobertura (TestGen-LLM)', dataset: 'Instagram y Facebook (Kotlin)', datasetEn: 'Instagram and Facebook (Kotlin)', metric: '% de pruebas aceptadas', metricEn: '% accepted tests', resp: ['q', 'Caso industrial: mejora suites existentes más que generarlas.'], lim: ['Un solo entorno industrial; difícil de reproducir.', 'A single industrial setting; hard to reproduce.'] }],
    ['survey', 'Wang', 2024, 'Software Testing with Large Language Models: Survey, Landscape, and Vision', 'IEEE TSE', 'journal', 550, 'arXiv', 'Otra',
      { archEn: 'a survey of 102 studies that use LLMs for software testing', archEs: 'una revisión de 102 estudios que usan LLM para probar software', dataset: '—', verbEn: 'reviews', verbEs: 'revisa', resp: ['ok', 'Revisión amplia: ubica la generación de pruebas unitarias entre otras tareas.'] }],
    ['mutap', 'Dakhel', 2024, 'Effective test generation using pre-trained Large Language Models and mutation testing', 'Information and Software Technology', 'journal', 90, 'arXiv', 'Híbrida (LLM + búsqueda)',
      { archEn: 'prompts augmented with surviving mutants to strengthen generated tests (MuTAP)', archEs: 'prompts aumentados con mutantes sobrevivientes para fortalecer las pruebas (MuTAP)', dataset: 'HumanEval y Refactory', datasetEn: 'HumanEval and Refactory', metric: 'puntaje de mutación', metricEn: 'mutation score' }],
    ['symprompt', 'Ryan', 2024, 'Code-Aware Prompting: A Study of Coverage-Guided Test Generation in Regression Setting using LLM', 'ACM FSE', 'conf', 70, 'arXiv', 'LLM con prompts',
      { archEn: 'path-constraint prompts that guide the LLM towards uncovered branches (SymPrompt)', archEs: 'prompts con restricciones de camino que guían al LLM hacia ramas sin cubrir (SymPrompt)', dataset: '897 métodos Python', datasetEn: '897 Python methods' }],
    ['coverup', 'Pizzorno', 2024, 'CoverUp: Coverage-Guided LLM-Based Test Generation', 'arXiv', 'preprint', 40, 'arXiv', 'LLM con prompts',
      { authors: 'Juan Altmayer Pizzorno, Emery D. Berger', archEn: 'an iterative loop that shows the LLM the lines still uncovered', archEs: 'un ciclo iterativo que muestra al LLM las líneas aún sin cubrir', dataset: 'módulos Python', datasetEn: 'Python modules' }],
    ['teco', 'Nie', 2023, 'Learning Deep Semantics for Test Completion', 'ICSE', 'conf', 60, 'arXiv', 'LLM ajustado',
      { archEn: 'a code model fine-tuned with execution semantics to complete test statements (TeCo)', archEs: 'un modelo de código ajustado con semántica de ejecución para completar sentencias de prueba (TeCo)', dataset: '1 270 proyectos Java', datasetEn: '1,270 Java projects', metric: 'coincidencia exacta', metricEn: 'exact match', taskEn: 'test completion', taskEs: 'el completado de pruebas', resp: ['q', 'Completa sentencias de prueba; no genera la prueba completa.'] }],
    ['catlm', 'Rao', 2023, 'CAT-LM: Training Language Models on Aligned Code And Tests', 'IEEE/ACM ASE', 'conf', 50, 'arXiv', 'LLM ajustado',
      { archEn: 'a 2.7B-parameter model pretrained on aligned code and test files', archEs: 'un modelo de 2 700 millones de parámetros preentrenado con archivos de código y de prueba alineados', dataset: 'proyectos Python y Java', datasetEn: 'Python and Java projects' }],
    ['tang', 'Tang', 2024, 'ChatGPT vs SBST: A Comparative Assessment of Unit Test Suite Generation', 'IEEE TSE', 'journal', 120, 'locked', 'LLM con prompts',
      Object.assign({ archEn: 'ChatGPT and EvoSuite test suites on correctness, readability and coverage', archEs: 'las suites de ChatGPT y de EvoSuite en corrección, legibilidad y cobertura', dataset: 'SF110' }, CMP)],
    ['llmtest', 'LLMTest', 2025, 'Unit test generation with open-source language models for student programming assignments', 'Repositorio institucional', 'thesis', 0, 'PDF', 'LLM con prompts',
      { authors: 'Tesis de maestría (ejemplo ficticio)', archEn: 'prompting open-source models to write tests for student assignments', archEs: 'prompts a modelos abiertos para escribir pruebas de tareas de estudiantes', dataset: 'tareas de un curso de Java', datasetEn: 'assignments from a Java course', resp: ['ok', 'Genera pruebas con modelos abiertos en un contexto educativo.'], lim: ['Un solo curso y pocos ejercicios.', 'A single course and few exercises.'] }],
    ['codex', 'Chen', 2021, 'Evaluating Large Language Models Trained on Code', 'arXiv', 'preprint', 5000, 'arXiv', 'Otra',
      { short: 'Chen 2021', archEn: 'Codex and the HumanEval benchmark', archEs: 'Codex y el conjunto HumanEval', dataset: 'HumanEval', metric: 'pass@k', taskEn: 'code generation', taskEs: 'la generación de código', resp: OFF('Trata generación de código, fuera del alcance.') }],
    ['swebench', 'Jimenez', 2024, 'SWE-bench: Can Language Models Resolve Real-World GitHub Issues?', 'ICLR', 'conf', 600, 'arXiv', 'Otra',
      Object.assign({ archEn: 'a benchmark of real GitHub issues to be fixed by language models', archEs: 'un conjunto de incidencias reales de GitHub que deben resolver los modelos', dataset: 'SWE-bench', metric: '% resuelto', metricEn: '% resolved', resp: OFF('Trata reparación de programas, fuera del alcance.') }, APR)],
    ['alpharepair', 'Xia', 2022, 'Less Training, More Repairing Please: Revisiting Automated Program Repair via Zero-Shot Learning', 'ESEC/FSE', 'conf', 230, 'arXiv', 'LLM con prompts',
      Object.assign({ archEn: 'zero-shot program repair with a masked code model (AlphaRepair)', archEs: 'la reparación de programas sin entrenamiento específico con un modelo de código enmascarado (AlphaRepair)', dataset: 'Defects4J', metric: 'parches correctos', metricEn: 'correct patches', resp: OFF('Trata reparación de programas, fuera del alcance.') }, APR)]
  ],
  authorLinks: [['evosuite', 'pynguin'], ['athena', 'm2t'], ['codex', 'codamosa'], ['dynamosa', 'evosuite'], ['chatunitest', 'chattester'], ['symprompt', 'codamosa']],
  notes: {
    evosuite: 'Incluir: ◆ fundacional (EvoSuite), línea base de casi todos los estudios; aceptado por el asesor.',
    teco: 'Dudoso · Tema: completa sentencias de prueba, no genera pruebas completas.',
    testgenllm: 'Dudoso · Tema: mejora suites existentes en un caso industrial.',
    llmtest: 'Dudoso · Calidad: tesis de maestría; consultar al asesor si se acepta.',
    athena: 'Descartar · Tipo: preprint sin revisión por pares.',
    coverup: 'Descartar · Tipo: preprint sin revisión por pares.',
    codex: 'Descartar · Tema: generación de código, no de pruebas.',
    randoop: 'Descartar · Año: 2007 fuera del alcance.'
  },
  rel: {
    codamosa: { ref: ['evosuite', 'dynamosa', 'pynguin', 'codex', 'athena', 'randoop'], cit: ['testpilot', 'symprompt', 'coverup', 'survey', 'mutap'], sim: ['chattester'], aut: [] },
    testpilot: { ref: ['codamosa', 'athena', 'codex', 'evosuite'], cit: ['chatunitest', 'survey', 'testgenllm'], sim: ['siddiq', 'chattester'], aut: [] },
    chattester: { ref: ['testpilot', 'codex', 'evosuite'], cit: ['chatunitest', 'survey'], sim: ['siddiq'], aut: [] }
  },
  col: {
    codamosa: 'inc', testpilot: 'inc', chattester: 'inc', siddiq: 'inc', mutap: 'inc', symprompt: 'inc', survey: 'inc', chatunitest: 'inc', evosuite: 'inc',
    teco: 'dud', testgenllm: 'dud', llmtest: 'dud',
    athena: 'des', coverup: 'des', codex: 'des', randoop: 'des',
    catlm: 'pre', pynguin: 'pre', dynamosa: 'pre'
  },
  base: ['teco', 'catlm', 'llmtest'],
  seeds: [
    { id: 'codamosa', parent: 'root', date: '21 nov' },
    { id: 'testpilot', parent: 'codamosa', date: '22 nov' },
    { id: 'chattester', parent: 'testpilot', date: '22 nov' }
  ],
  results: [
    { id: 'codamosa', src: 'SIG' }, { id: 'testpilot', src: 'SI' }, { id: 'survey', src: 'SG' },
    { id: 'tang', src: 'S' }, { id: 'defects4j', src: 'IG' }, { id: 'm2t', src: 'I' },
    { id: 'swebench', src: 'S', out: 'reparación' }, { id: 'alpharepair', src: 'S', out: 'reparación' }
  ],
  initialResults: { codamosa: 'pre', testpilot: 'pre', survey: 'pre', tang: 'sin', defects4j: 'sin', m2t: 'sin', swebench: 'des:Tema', alpharepair: 'des:Tema' },
  duplicates: [['SIG', 'codamosa'], ['SI', 'testpilot'], ['SG', 'survey']],
  areaTerms: ['test case generation', 'test generation', 'automated testing', 'test suite generation'],
  termGain: { 'test generation': 8, 'automated testing': 11, 'test suite generation': 3 },
  keyPapers: ['codamosa', 'testpilot', 'evosuite', 'chattester'],
  examples: [
    {
      q: '¿Qué tan eficaces son los modelos de lenguaje grandes para generar pruebas unitarias?',
      concepts: [
        { terms: ['unit test generation', 'test case generation'] },
        { terms: ['large language model*', 'LLM', 'ChatGPT'], op: 'AND' }
      ],
      extraNot: [],
      suggest: [
        ['test generation', '0'], ['automated testing', '0'], ['JUnit', '0'],
        ['Codex', '1'], ['GPT-4', '1'], ['code model*', '1'], ['prompt engineering', '1'],
        ['program repair', 'not'], ['code generation', 'not'], ['fuzzing', 'not']
      ]
    },
    {
      q: '¿Cómo se comparan los LLM y las herramientas basadas en búsqueda al generar pruebas unitarias, sin reparación de programas?',
      concepts: [
        { terms: ['unit test generation', 'test suite generation'] },
        { terms: ['large language model*', 'search-based software testing'], op: 'AND' }
      ],
      extraNot: ['fuzzing'],
      suggest: [
        ['test generation', '0'], ['regression test', '0'],
        ['EvoSuite', '1'], ['Pynguin', '1'], ['ChatGPT', '1'],
        ['branch coverage', 'own'], ['mutation score', 'own'],
        ['code generation', 'not']
      ]
    },
    {
      q: '¿Qué técnicas de prompts para generar pruebas con LLM se publicaron en los últimos 2 años?',
      concepts: [
        { terms: ['unit test generation', 'test generation'] },
        { terms: ['prompt engineering'], op: 'AND' }
      ],
      extraNot: [],
      suggest: [
        ['test case generation', '0'], ['automated testing', '0'],
        ['chain-of-thought', '1'], ['few-shot', '1'], ['coverage-guided', '1'],
        ['survey', 'own'],
        ['program repair', 'not']
      ]
    }
  ],
  state: { locked: 'tang', advDud: 'llmtest', foundational: 'evosuite', lecCur: 'catlm' }
};
