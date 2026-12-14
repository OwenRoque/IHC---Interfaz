// Ingeniería de Software · predicción de defectos.
// Autor principal, año, título y medio aproximados de papers reales; citas aproximadas. Los textos de las secciones,
// las respuestas de la IA, las conexiones y los conteos son SIMULADOS. La tesis (LMDefect) es un ejemplo ficticio.
const OFF = (t) => ['x', t];
const JIT = { taskEn: 'just-in-time defect prediction', taskEs: 'la predicción de defectos justo a tiempo' };
const CPDP = { taskEn: 'cross-project defect prediction', taskEs: 'la predicción de defectos entre proyectos' };
const REV = { dataset: '—', verbEn: 'reviews', verbEs: 'revisa' };
const CMP = { verbEn: 'compares', verbEs: 'compara' };

export default {
  id: 'se-defectos',
  area: 'Ingeniería de Software',
  name: 'Predicción de defectos de software',
  question: '¿Qué técnicas de aprendizaje automático predicen mejor los defectos de software?',
  defaults: { taskEn: 'software defect prediction', taskEs: 'la predicción de defectos de software', metric: 'AUC' },
  text: {
    introEn: 'Software defect prediction aims to flag the modules, commits or lines most likely to contain bugs, so that testing and review effort goes where it is needed.',
    introEs: 'La predicción de defectos de software busca señalar los módulos, commits o líneas con más probabilidad de contener errores, para concentrar ahí el esfuerzo de prueba y revisión.',
    bgEn: 'Recent predictors learn from code metrics, change history and the source code itself.',
    bgEs: 'Los predictores recientes aprenden de métricas del código, del historial de cambios y del propio código fuente.',
    ioEn: 'Inputs are files or commits described by metrics or tokens; outputs are defect-proneness scores.',
    ioEs: 'La entrada son archivos o commits descritos por métricas o tokens; la salida, una probabilidad de contener defectos.',
    tableEn: 'A table compares the predictor with previous approaches on each project.',
    tableEs: 'Una tabla compara el predictor con enfoques anteriores en cada proyecto.'
  },
  q: {
    resp: 'Responde Sí si propone, evalúa o compara técnicas de aprendizaje automático para predecir defectos (a nivel de archivo, commit o línea) y reporta resultados cuantitativos.\nResponde Dudoso si se centra en otro aspecto de los modelos (validación, interpretación, datos) o evalúa un solo proyecto o lenguaje.\nResponde No si trata otra tarea (vulnerabilidades, estimación de esfuerzo, olores de código) o no predice defectos.',
    cat: { name: 'Técnica', what: 'la familia de la técnica principal', opts: [
      ['Aprendizaje profundo', 'DBN, CNN, LSTM, atención y modelos de código preentrenados.'],
      ['Ensambles / árboles', 'random forest, boosting y árboles de decisión.'],
      ['Clásico (LR, NB, SVM)', 'regresión logística, Naive Bayes, SVM y similares.'],
      ['Entre proyectos (CPDP)', 'transferencia o adaptación de modelos entre proyectos.'],
      ['Otra', 'revisiones, validación de modelos u otras técnicas.']
    ] },
    datasets: 'PROMISE, NASA MDP, AEEEM, commits de QT y OpenStack', metrics: 'AUC, F1, MCC, Recall@20%LOC', datosNote: 'Si hay varios proyectos, reporta el promedio.',
    calArea: 'ingeniería de software', venues: 'ICSE, ESEC/FSE, ASE, MSR, IEEE TSE, ACM TOSEM, EMSE, JSS',
    metric: { name: '¿Reporta AUC?', what: 'la métrica AUC (área bajo la curva ROC) para al menos un proyecto', label: 'AUC' },
    limEx: 'un solo proyecto o lenguaje, sin validación fuera de la muestra, sin comparar con líneas base simples'
  },
  out: { vulnerabilidades: 'vulnerability detection', esfuerzo: 'effort estimation' },
  outOn: ['vulnerabilidades'],
  rules: [
    { re: /predicci[oó]n de (defectos|fallos|errores)|defect prediction|fault prediction/i, c: 0, t: 'software defect prediction' },
    { re: /justo a tiempo|just[- ]in[- ]time|\bjit\b/i, c: 0, t: 'just-in-time defect prediction' },
    { re: /nivel de l[ií]nea|line[- ]level/i, c: 0, t: 'line-level defect prediction' },
    { re: /aprendizaje autom[aá]tico|machine learning/i, c: 1, t: 'machine learning' },
    { re: /aprendizaje profundo|deep learning|modelos? profundos?/i, c: 1, t: 'deep learning' },
    { re: /cl[aá]sicos?|regresi[oó]n log[ií]stica|logistic regression/i, c: 1, t: 'logistic regression' },
    { re: /random forest|bosques? aleatorios?|ensambles?/i, c: 1, t: 'random forest' }
  ],
  evalTerms: ['AUC', 'MCC', 'PROMISE'],
  keyTerms: [
    [/\b(software defect prediction|defect prediction|fault prediction|defect-prone\w*|just-in-time|line-level|predicci[oó]n de defectos|defectos de software|justo a tiempo)\b/gi, 'c1'],
    [/\b(machine learning|deep learning|deep belief network|neural networks?|CNN|BiLSTM|LSTM|Transformer|random forest|logistic regression|Naive Bayes|SVM|aprendizaje (autom[aá]tico|profundo)|regresi[oó]n log[ií]stica|red(es)? (neuronal(es)?|de creencia profunda))\b/gi, 'c2'],
    [/\b(vulnerabilit(y|ies)|vulnerabilidades|effort estimation|estimaci[oó]n de esfuerzo|story points)\b/gi, 'ex']
  ],
  papers: [
    ['wang16', 'Wang', 2016, 'Automatically Learning Semantic Features for Defect Prediction', 'ICSE', 'conf', 1000, 'PDF', 'Aprendizaje profundo',
      { authors: 'Song Wang, Taiyue Liu, Lin Tan', archEn: 'a deep belief network that learns semantic features from source code tokens', archEs: 'una red de creencia profunda que aprende rasgos semánticos a partir de los tokens del código', dataset: 'PROMISE (10 proyectos Java)', datasetEn: 'PROMISE (10 Java projects)', metric: 'F1' }],
    ['licnn', 'Li', 2017, 'Software Defect Prediction via Convolutional Neural Network', 'IEEE QRS', 'conf', 450, 'PDF', 'Aprendizaje profundo',
      { archEn: 'a CNN over abstract syntax tree token sequences (DP-CNN)', archEs: 'una CNN sobre secuencias de tokens del árbol sintáctico (DP-CNN)', dataset: 'PROMISE', metric: 'F1' }],
    ['hall12', 'Hall', 2012, 'A Systematic Literature Review on Fault Prediction Performance in Software Engineering', 'IEEE TSE', 'journal', 1500, 'PDF', 'Otra',
      Object.assign({ archEn: 'a systematic review of 208 fault prediction studies', archEs: 'una revisión sistemática de 208 estudios de predicción de fallos', resp: ['q', 'Revisión anterior al rango; útil como marco, no compara técnicas recientes.'] }, REV)],
    ['lessmann', 'Lessmann', 2008, 'Benchmarking Classification Models for Software Defect Prediction: A Proposed Framework and Novel Findings', 'IEEE TSE', 'journal', 1400, 'PDF', 'Clásico (LR, NB, SVM)',
      Object.assign({ archEn: 'a benchmark of 22 classifiers on NASA data', archEs: 'una comparación de 22 clasificadores con datos de la NASA', dataset: 'NASA MDP' }, CMP)],
    ['menzies07', 'Menzies', 2007, 'Data Mining Static Code Attributes to Learn Defect Predictors', 'IEEE TSE', 'journal', 1800, 'PDF', 'Clásico (LR, NB, SVM)',
      { authors: 'Tim Menzies, Jeremy Greenwald, Art Frank', archEn: 'Naive Bayes predictors trained on static code attributes', archEs: 'predictores Naive Bayes entrenados con atributos estáticos del código', dataset: 'NASA MDP', metric: 'pd / pf' }],
    ['nam13', 'Nam', 2013, 'Transfer Defect Learning', 'ICSE', 'conf', 550, 'PDF', 'Entre proyectos (CPDP)',
      Object.assign({ archEn: 'transfer component analysis that aligns metrics across projects (TCA+)', archEs: 'análisis de componentes de transferencia que alinea las métricas entre proyectos (TCA+)', dataset: 'AEEEM y ReLink', datasetEn: 'AEEEM and ReLink', metric: 'F1' }, CPDP)],
    ['kamei13', 'Kamei', 2013, 'A Large-Scale Empirical Study of Just-in-Time Quality Assurance', 'IEEE TSE', 'journal', 900, 'PDF', 'Clásico (LR, NB, SVM)',
      Object.assign({ archEn: 'logistic regression models that flag risky commits from change metrics', archEs: 'modelos de regresión logística que señalan commits riesgosos a partir de métricas de cambio', dataset: '6 proyectos', datasetEn: '6 projects' }, JIT)],
    ['tanti16', 'Tantithamthavorn', 2016, 'Automated Parameter Optimization of Classification Techniques for Defect Prediction Models', 'ICSE', 'conf', 450, 'PDF', 'Ensambles / árboles',
      { archEn: 'automated hyperparameter tuning of defect classifiers', archEs: 'el ajuste automático de hiperparámetros de los clasificadores de defectos', dataset: '18 sistemas (NASA, PROMISE y otros)', datasetEn: '18 systems (NASA, PROMISE and others)' }],
    ['tanti17', 'Tantithamthavorn', 2017, 'An Empirical Comparison of Model Validation Techniques for Defect Prediction Models', 'IEEE TSE', 'journal', 550, 'PDF', 'Otra',
      Object.assign({ archEn: 'a comparison of 12 model validation techniques', archEs: 'una comparación de 12 técnicas de validación de modelos', dataset: '101 conjuntos públicos', datasetEn: '101 public datasets', resp: ['q', 'Compara técnicas de validación, no de predicción.'] }, CMP)],
    ['fu17', 'Fu', 2017, 'Easy over Hard: A Case Study on Deep Learning', 'ESEC/FSE', 'conf', 350, 'arXiv', 'Otra',
      Object.assign({ authors: 'Wei Fu, Tim Menzies', archEn: 'a tuned SVM against a deep learning baseline', archEs: 'una SVM ajustada frente a una línea base de aprendizaje profundo', dataset: 'Stack Overflow', metric: 'F1', taskEn: 'linkable question prediction', taskEs: 'la predicción de preguntas enlazadas', resp: ['q', 'Cuestiona el aprendizaje profundo en ingeniería de software, pero en otra tarea.'] }, CMP)],
    ['deepjit', 'Hoang', 2019, 'DeepJIT: An End-to-End Deep Learning Framework for Just-in-Time Defect Prediction', 'IEEE/ACM MSR', 'conf', 300, 'arXiv', 'Aprendizaje profundo',
      Object.assign({ archEn: 'a CNN that reads commit messages and code changes end to end', archEs: 'una CNN que lee los mensajes de commit y los cambios de código de punta a punta', dataset: 'QT y OpenStack', datasetEn: 'QT and OpenStack' }, JIT)],
    ['jitline', 'Pornprasit', 2021, 'JITLine: A Simpler, Better, Faster, Finer-grained Just-In-Time Defect Prediction', 'IEEE/ACM MSR', 'conf', 170, 'arXiv', 'Ensambles / árboles',
      Object.assign({ authors: 'Chanathip Pornprasit, Chakkrit Tantithamthavorn', archEn: 'a random forest on bag-of-tokens features with line-level explanations', archEs: 'un random forest sobre bolsas de tokens con explicaciones por línea', dataset: 'QT y OpenStack', datasetEn: 'QT and OpenStack' }, JIT)],
    ['zeng21', 'Zeng', 2021, 'Deep Just-in-Time Defect Prediction: How Far Are We?', 'ISSTA', 'conf', 120, 'PDF', 'Clásico (LR, NB, SVM)',
      Object.assign({ archEn: 'a replication showing that a simple logistic model on added lines rivals deep JIT models (LApredict)', archEs: 'una replicación que muestra que un modelo logístico simple sobre líneas añadidas compite con los modelos profundos (LApredict)', dataset: 'QT, OpenStack y otros', datasetEn: 'QT, OpenStack and others' }, JIT, CMP)],
    ['deeplinedp', 'Pornprasit', 2023, 'DeepLineDP: Towards a Deep Learning Approach for Line-Level Defect Prediction', 'IEEE TSE', 'journal', 90, 'arXiv', 'Aprendizaje profundo',
      { authors: 'Chanathip Pornprasit, Chakkrit Tantithamthavorn', archEn: 'a hierarchical attention network that ranks defective files and lines', archEs: 'una red de atención jerárquica que ordena archivos y líneas defectuosas', dataset: '32 versiones de 9 proyectos', datasetEn: '32 releases of 9 projects' }],
    ['linedp', 'Wattanakriengkrai', 2022, 'Predicting Defective Lines Using a Model-Agnostic Technique', 'IEEE TSE', 'journal', 130, 'arXiv', 'Ensambles / árboles',
      { archEn: 'a file-level model explained with LIME to locate defective lines (LineDP)', archEs: 'un modelo a nivel de archivo explicado con LIME para ubicar líneas defectuosas (LineDP)', dataset: '32 versiones de 9 proyectos', datasetEn: '32 releases of 9 projects', metric: 'Recall@20%LOC' }],
    ['herbold', 'Herbold', 2018, 'A Comparative Study to Benchmark Cross-project Defect Prediction Approaches', 'IEEE TSE', 'journal', 280, 'PDF', 'Entre proyectos (CPDP)',
      Object.assign({ archEn: 'a benchmark of 24 cross-project defect prediction approaches', archEs: 'una comparación de 24 enfoques de predicción entre proyectos', dataset: '5 conjuntos públicos', datasetEn: '5 public datasets' }, CPDP, CMP)],
    ['zhou18', 'Zhou', 2018, 'How Far We Have Progressed in the Journey? Examining Cross-Project Defect Prediction Approaches', 'ACM TOSEM', 'journal', 230, 'PDF', 'Entre proyectos (CPDP)',
      Object.assign({ archEn: 'a re-evaluation of cross-project approaches against simple size-based baselines', archEs: 'una reevaluación de los enfoques entre proyectos frente a líneas base simples por tamaño', dataset: 'AEEEM, ReLink y PROMISE', datasetEn: 'AEEEM, ReLink and PROMISE', metric: 'F1' }, CPDP, CMP)],
    ['giray', 'Giray', 2023, 'On the use of deep learning in software defect prediction', 'Journal of Systems and Software', 'journal', 120, 'PDF', 'Aprendizaje profundo',
      Object.assign({ archEn: 'a systematic review of 102 deep learning defect prediction studies', archEs: 'una revisión sistemática de 102 estudios de predicción de defectos con aprendizaje profundo', resp: ['ok', 'Revisión reciente de técnicas de aprendizaje profundo para predecir defectos.'] }, REV)],
    ['zhao23', 'Zhao', 2023, 'A Systematic Survey of Just-in-Time Software Defect Prediction', 'ACM Computing Surveys', 'journal', 80, 'arXiv', 'Otra',
      Object.assign({ archEn: 'a survey of 67 just-in-time defect prediction studies', archEs: 'una revisión de 67 estudios de predicción de defectos justo a tiempo', resp: ['ok', 'Revisión de la predicción justo a tiempo; resume qué técnicas rinden mejor.'] }, REV, JIT)],
    ['akimova', 'Akimova', 2021, 'A Survey on Software Defect Prediction Using Deep Learning', 'Mathematics (MDPI)', 'journal', 90, 'PDF', 'Aprendizaje profundo',
      Object.assign({ archEn: 'a survey of deep learning models for defect prediction', archEs: 'una revisión de modelos de aprendizaje profundo para predecir defectos', resp: ['ok', 'Revisión de modelos profundos aplicados a defectos.'] }, REV)],
    ['jiarp', 'Jiarpakdee', 2021, 'The Impact of Correlated Metrics on the Interpretation of Defect Models', 'IEEE TSE', 'journal', 110, 'PDF', 'Clásico (LR, NB, SVM)',
      { archEn: 'an analysis of how correlated metrics distort the interpretation of defect models', archEs: 'un análisis de cómo las métricas correlacionadas distorsionan la interpretación de los modelos', dataset: '101 conjuntos públicos', datasetEn: '101 public datasets', resp: ['q', 'Estudia la interpretación de los modelos más que su capacidad predictiva.'] }],
    ['ni22', 'Ni', 2022, 'Just-In-Time Defect Prediction on JavaScript Projects: A Replication Study', 'ACM TOSEM', 'journal', 40, 'PDF', 'Ensambles / árboles',
      Object.assign({ archEn: 'a replication of JIT models, including random forests and DeepJIT, on JavaScript projects', archEs: 'una replicación de modelos justo a tiempo, como random forest y DeepJIT, en proyectos JavaScript', dataset: '20 proyectos JavaScript', datasetEn: '20 JavaScript projects', resp: ['q', 'Replica modelos conocidos en un solo lenguaje (JavaScript).'], lim: ['Solo proyectos JavaScript.', 'JavaScript projects only.'] }, JIT, CMP)],
    ['pandey', 'Pandey', 2021, 'Machine learning based methods for software fault prediction: A survey', 'Expert Systems with Applications', 'journal', 250, 'locked', 'Otra',
      Object.assign({ archEn: 'a survey of machine learning methods for software fault prediction', archEs: 'una revisión de métodos de aprendizaje automático para predecir fallos', resp: ['ok', 'Revisión de técnicas de aprendizaje automático para predecir fallos.'] }, REV)],
    ['lmdefect', 'LMDefect', 2024, 'Defect prediction with pre-trained code language models in open-source projects', 'Repositorio institucional', 'thesis', 0, 'PDF', 'Aprendizaje profundo',
      { authors: 'Tesis de maestría (ejemplo ficticio)', archEn: 'a CodeBERT model fine-tuned to classify defective files', archEs: 'un modelo CodeBERT ajustado para clasificar archivos defectuosos', dataset: 'PROMISE', resp: ['ok', 'Ajusta un modelo de código preentrenado para predecir defectos.'], lim: ['Pocos proyectos y sin prueba estadística.', 'Few projects and no statistical test.'] }],
    ['codebert', 'Feng', 2020, 'CodeBERT: A Pre-Trained Model for Programming and Natural Languages', 'Findings of EMNLP', 'conf', 3000, 'arXiv', 'Aprendizaje profundo',
      { archEn: 'a bimodal Transformer pre-trained on code and natural language', archEs: 'un Transformer bimodal preentrenado con código y lenguaje natural', dataset: 'CodeSearchNet', metric: 'MRR', taskEn: 'code search and documentation', taskEs: 'la búsqueda y documentación de código', resp: OFF('Modelo base de código; no trata defectos.') }],
    ['vuldee', 'Li', 2018, 'VulDeePecker: A Deep Learning-Based System for Vulnerability Detection', 'NDSS', 'conf', 1400, 'arXiv', 'Aprendizaje profundo',
      { short: 'Li 2018', archEn: 'a BiLSTM over code gadgets for vulnerability detection', archEs: 'una BiLSTM sobre fragmentos de código para detectar vulnerabilidades', dataset: 'NVD y SARD', datasetEn: 'NVD and SARD', metric: 'F1', taskEn: 'vulnerability detection', taskEs: 'la detección de vulnerabilidades', resp: OFF('Trata vulnerabilidades, fuera del alcance.') }],
    ['devign', 'Zhou', 2019, 'Devign: Effective Vulnerability Identification by Learning Comprehensive Program Semantics via Graph Neural Networks', 'NeurIPS', 'conf', 1000, 'arXiv', 'Aprendizaje profundo',
      { archEn: 'a graph neural network over program graphs', archEs: 'una red neuronal de grafos sobre grafos del programa', dataset: 'FFmpeg y QEMU', datasetEn: 'FFmpeg and QEMU', metric: 'F1', taskEn: 'vulnerability detection', taskEs: 'la detección de vulnerabilidades', resp: OFF('Trata vulnerabilidades, fuera del alcance.') }],
    ['storyp', 'Choetkiertikul', 2019, 'A Deep Learning Model for Estimating Story Points', 'IEEE TSE', 'journal', 250, 'arXiv', 'Aprendizaje profundo',
      { archEn: 'an LSTM with recurrent highway networks that estimates story points', archEs: 'una LSTM con redes recurrentes de autopista que estima puntos de historia', dataset: '16 proyectos de código abierto', datasetEn: '16 open-source projects', metric: 'MAE', taskEn: 'effort estimation', taskEs: 'la estimación de esfuerzo', resp: OFF('Trata estimación de esfuerzo, fuera del alcance.') }],
    ['uddin22', 'Uddin', 2022, 'Software defect prediction employing BiLSTM and BERT-based semantic features', 'Soft Computing', 'journal', 90, 'PDF', 'Aprendizaje profundo',
      { archEn: 'a BiLSTM over BERT-based semantic features of the source code', archEs: 'una BiLSTM sobre rasgos semánticos del código obtenidos con BERT', dataset: 'PROMISE', metric: 'F1' }],
    ['linevul', 'Fu', 2022, 'LineVul: A Transformer-based Line-Level Vulnerability Prediction', 'MSR', 'conf', 400, 'arXiv', 'Aprendizaje profundo',
      { archEn: 'a Transformer (CodeBERT) that locates vulnerable lines', archEs: 'un Transformer (CodeBERT) que localiza las líneas vulnerables', dataset: 'Big-Vul', metric: 'F1', taskEn: 'vulnerability detection', taskEs: 'la detección de vulnerabilidades', resp: OFF('Trata vulnerabilidades, fuera del alcance.') }]
  ],
  authorLinks: [['jitline', 'deeplinedp'], ['jitline', 'linedp'], ['deeplinedp', 'linedp'], ['tanti16', 'tanti17'], ['tanti17', 'jiarp'], ['jiarp', 'jitline'], ['menzies07', 'fu17'], ['kamei13', 'deepjit'], ['zhou18', 'devign']],
  notes: {
    wang16: 'Incluir: ◆ fundacional (DBN sobre tokens del código); aceptado por el asesor.',
    jiarp: 'Dudoso · Tema: estudia la interpretación de los modelos, no su desempeño.',
    ni22: 'Dudoso · Tema: replica modelos solo en proyectos JavaScript.',
    lmdefect: 'Dudoso · Calidad: tesis de maestría; consultar al asesor si se acepta.',
    fu17: 'Descartar · Tema: compara SVM y aprendizaje profundo en otra tarea.',
    vuldee: 'Descartar · Tema: detección de vulnerabilidades.',
    tanti17: 'Descartar · Año: 2017 fuera del alcance.'
  },
  rel: {
    deeplinedp: { ref: ['linedp', 'jitline', 'wang16', 'licnn', 'deepjit', 'tanti16'], cit: ['giray', 'zhao23', 'lmdefect'], sim: ['akimova'], aut: ['jiarp'] },
    jitline: { ref: ['deepjit', 'kamei13', 'tanti16', 'jiarp'], cit: ['zeng21', 'ni22', 'zhao23'], sim: ['fu17'], aut: ['linedp'] },
    zeng21: { ref: ['deepjit', 'jitline'], cit: ['ni22', 'zhao23'], sim: [], aut: [] }
  },
  col: {
    deeplinedp: 'inc', jitline: 'inc', zeng21: 'inc', linedp: 'inc', wang16: 'inc', giray: 'inc', akimova: 'inc', zhao23: 'inc',
    jiarp: 'dud', ni22: 'dud', lmdefect: 'dud',
    fu17: 'des', vuldee: 'des', tanti17: 'des',
    deepjit: 'pre', herbold: 'pre', licnn: 'pre'
  },
  base: ['giray', 'akimova', 'vuldee', 'herbold', 'tanti17'],
  seeds: [
    { id: 'deeplinedp', parent: 'root', date: '21 nov' },
    { id: 'jitline', parent: 'deeplinedp', date: '22 nov' },
    { id: 'zeng21', parent: 'jitline', date: '22 nov' }
  ],
  results: [
    { id: 'deeplinedp', src: 'SIG' }, { id: 'jitline', src: 'SI' }, { id: 'giray', src: 'SG' },
    { id: 'pandey', src: 'S' }, { id: 'kamei13', src: 'IG' }, { id: 'uddin22', src: 'I' },
    { id: 'vuldee', src: 'S', out: 'vulnerabilidades' }, { id: 'linevul', src: 'S', out: 'vulnerabilidades' }
  ],
  initialResults: { deeplinedp: 'pre', jitline: 'pre', giray: 'pre', pandey: 'sin', kamei13: 'sin', uddin22: 'sin', vuldee: 'des:Tema', linevul: 'des:Tema' },
  duplicates: [['SIG', 'deeplinedp'], ['SI', 'jitline'], ['SG', 'giray']],
  areaTerms: ['fault prediction', 'bug prediction', 'defect-proneness', 'defect model*'],
  termGain: { 'bug prediction': 7, 'defect-proneness': 3, 'defect model*': 5 },
  keyPapers: ['deeplinedp', 'jitline', 'wang16', 'kamei13'],
  examples: [
    {
      q: '¿Qué técnicas de aprendizaje automático predicen mejor los defectos de software?',
      concepts: [
        { terms: ['software defect prediction', 'fault prediction'] },
        { terms: ['machine learning', 'deep learning', 'classifier*'], op: 'AND' }
      ],
      extraNot: [],
      suggest: [
        ['bug prediction', '0'], ['defect-proneness', '0'], ['just-in-time', '0'],
        ['random forest', '1'], ['CodeBERT', '1'], ['LSTM', '1'], ['logistic regression', '1'],
        ['vulnerability detection', 'not'], ['effort estimation', 'not'], ['code smell', 'not']
      ]
    },
    {
      q: '¿Cómo se comparan los modelos profundos y los clásicos en la predicción de defectos justo a tiempo, sin vulnerabilidades?',
      concepts: [
        { terms: ['just-in-time defect prediction', 'software defect prediction'] },
        { terms: ['deep learning', 'logistic regression'], op: 'AND' }
      ],
      extraNot: ['code review'],
      suggest: [
        ['change-level', '0'], ['commit', '0'], ['fault prediction', '0'],
        ['DeepJIT', '1'], ['CC2Vec', '1'], ['random forest', '1'],
        ['AUC', 'own'], ['effort-aware', 'own'],
        ['effort estimation', 'not']
      ]
    },
    {
      q: '¿Qué técnicas de predicción de defectos a nivel de línea se publicaron en los últimos 3 años?',
      concepts: [
        { terms: ['line-level defect prediction', 'software defect prediction'] },
        { terms: [], op: 'AND' }
      ],
      extraNot: [],
      suggest: [
        ['defect localization', '0'], ['bug prediction', '0'], ['fault prediction', '0'],
        ['attention', '1'], ['explainable AI', '1'], ['LIME', '1'],
        ['survey', 'own'],
        ['vulnerability detection', 'not']
      ]
    }
  ],
  state: { locked: 'pandey', advDud: 'lmdefect', foundational: 'wang16', lecCur: 'deepjit' }
};
