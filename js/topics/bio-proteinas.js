// Bioinformática · predicción de la estructura de proteínas con aprendizaje profundo.
// Autor principal, año, título y medio aproximados de papers reales; citas aproximadas. Los textos de las secciones,
// las respuestas de la IA, las conexiones y los conteos son SIMULADOS. La tesis (FoldBench) es un ejemplo ficticio.
const OFF = (t) => ['x', t];
const DESIGN = { taskEn: 'protein design', taskEs: 'el diseño de proteínas' };
const METRICQ = { taskEn: 'structure comparison metrics', taskEs: 'las métricas de comparación de estructuras', dataset: '—', resp: ['q', 'Métrica de evaluación; no predice estructuras.'] };
const TM = { metric: 'TM-score y lDDT', metricEn: 'TM-score and lDDT' };

export default {
  id: 'bio-proteinas',
  area: 'Bioinformática',
  name: 'Predicción de estructura de proteínas',
  question: '¿Qué modelos de aprendizaje profundo predicen con mayor precisión la estructura de las proteínas?',
  defaults: { taskEn: 'protein structure prediction', taskEs: 'la predicción de la estructura de proteínas', metric: 'lDDT' },
  text: {
    introEn: 'Protein structure prediction aims to infer the three-dimensional structure of a protein from its amino-acid sequence.',
    introEs: 'La predicción de la estructura de proteínas busca inferir la estructura tridimensional de una proteína a partir de su secuencia de aminoácidos.',
    bgEn: 'Recent methods rely on deep networks trained on the Protein Data Bank, with or without multiple sequence alignments.',
    bgEs: 'Los métodos recientes se basan en redes profundas entrenadas con el Protein Data Bank, con o sin alineamientos múltiples de secuencias.',
    ioEn: 'Inputs are amino-acid sequences, often with alignments of homologous proteins; outputs are 3D atomic coordinates with a confidence score.',
    ioEs: 'La entrada son secuencias de aminoácidos, a menudo con alineamientos de proteínas homólogas; la salida, coordenadas atómicas 3D con un puntaje de confianza.',
    tableEn: 'A table compares accuracy with previous predictors on blind test targets.',
    tableEs: 'Una tabla compara la precisión con predictores anteriores en objetivos de prueba ciegos.'
  },
  q: {
    resp: 'Responde Sí si propone, evalúa o compara modelos de aprendizaje profundo que predicen la estructura 3D de proteínas y reporta su precisión en objetivos de prueba (CASP, CAMEO, PDB reciente).\nResponde Dudoso si predice solo contactos o estructura secundaria, se centra en complejos o es una herramienta o base de datos que usa modelos existentes.\nResponde No si trata otra tarea (diseño de proteínas, acoplamiento molecular) o no usa aprendizaje profundo.',
    cat: { name: 'Arquitectura', what: 'la familia de la arquitectura principal', opts: [
      ['Transformer / atención', 'Evoformer, redes de tres vías y otras basadas en atención con alineamientos.'],
      ['Modelo de lenguaje de proteínas', 'ESM, ProtTrans y predictores desde una sola secuencia.'],
      ['CNN / ResNet', 'redes residuales que predicen contactos o distancias entre residuos.'],
      ['Difusión / generativo', 'modelos de difusión o generativos de estructura.'],
      ['Otra', 'revisiones, métricas, bases de datos u otras.']
    ] },
    datasets: 'CASP14, CASP15, CAMEO, PDB reciente', metrics: 'GDT-TS, lDDT, TM-score, RMSD', datosNote: 'Si hay varios objetivos, reporta el promedio.',
    calArea: 'bioinformática o biología computacional', venues: 'Nature, Science, Nature Methods, PNAS, Bioinformatics, PLoS Computational Biology, Proteins',
    metric: { name: '¿Reporta GDT-TS o lDDT?', what: 'la métrica GDT-TS o lDDT (o TM-score) sobre objetivos de prueba', label: ['GDT-TS', 'lDDT', 'TM-score'] },
    limEx: 'pocos objetivos, posible solapamiento entre entrenamiento y prueba, sin evaluar proteínas huérfanas'
  },
  out: { 'diseño': 'protein design', docking: 'molecular docking' },
  outOn: ['diseño', 'docking'],
  rules: [
    { re: /estructuras? de (las )?prote[ií]nas|protein structure|plegamiento|protein folding/i, c: 0, t: 'protein structure prediction' },
    { re: /una sola secuencia|single[- ]sequence/i, c: 0, t: 'single-sequence' },
    { re: /aprendizaje profundo|deep learning/i, c: 1, t: 'deep learning' },
    { re: /modelos? de lenguaje|language models?/i, c: 1, t: 'protein language model' },
    { re: /alphafold/i, c: 1, t: 'AlphaFold' },
    { re: /redes? neuronal(es)?|neural networks?/i, c: 1, t: 'neural network' },
    { re: /difusi[oó]n|diffusion/i, c: 1, t: 'diffusion model' }
  ],
  evalTerms: ['lDDT', 'GDT-TS', 'CASP'],
  keyTerms: [
    [/\b(protein structure prediction|structure prediction|protein folding|protein structures?|predicci[oó]n de (la )?estructura|estructuras? (3D |tridimensional )?de (las |una )?prote[ií]nas?|plegamiento)\b/gi, 'c1'],
    [/\b(deep learning|deep (residual )?networks?|neural networks?|Transformer|attention|Evoformer|ResNet|protein language models?|language models?|diffusion|aprendizaje profundo|red(es)? (neuronal(es)?|residual(es)?|profundas?)|modelos? de lenguaje|atenci[oó]n|difusi[oó]n)\b/gi, 'c2'],
    [/\b(protein design|diseño de prote[ií]nas|docking|acoplamiento molecular)\b/gi, 'ex']
  ],
  papers: [
    ['af2', 'Jumper', 2021, 'Highly accurate protein structure prediction with AlphaFold', 'Nature', 'journal', 30000, 'PDF', 'Transformer / atención',
      { archEn: 'an attention-based network (Evoformer) with an equivariant structure module (AlphaFold2)', archEs: 'una red basada en atención (Evoformer) con un módulo de estructura equivariante (AlphaFold2)', dataset: 'CASP14', metric: 'GDT-TS y lDDT', metricEn: 'GDT-TS and lDDT' }],
    ['af1', 'Senior', 2020, 'Improved protein structure prediction using potentials from deep learning', 'Nature', 'journal', 3500, 'PDF', 'CNN / ResNet',
      { archEn: 'a deep residual network that predicts inter-residue distances used as a folding potential (AlphaFold)', archEs: 'una red residual profunda que predice distancias entre residuos usadas como potencial de plegamiento (AlphaFold)', dataset: 'CASP13', metric: 'GDT-TS' }],
    ['rosetta', 'Baek', 2021, 'Accurate prediction of protein structures and interactions using a three-track neural network', 'Science', 'journal', 4500, 'PDF', 'Transformer / atención',
      Object.assign({ archEn: 'a three-track network over sequence, distances and 3D coordinates (RoseTTAFold)', archEs: 'una red de tres vías sobre secuencia, distancias y coordenadas 3D (RoseTTAFold)', dataset: 'CASP14 y CAMEO', datasetEn: 'CASP14 and CAMEO' }, TM)],
    ['esmfold', 'Lin', 2023, 'Evolutionary-scale prediction of atomic-level protein structure with a language model', 'Science', 'journal', 3000, 'PDF', 'Modelo de lenguaje de proteínas',
      Object.assign({ archEn: 'a 15B-parameter protein language model with a folding head that needs no alignments (ESMFold)', archEs: 'un modelo de lenguaje de proteínas de 15 000 millones de parámetros con un cabezal de plegamiento que no necesita alineamientos (ESMFold)', dataset: 'CAMEO y CASP14', datasetEn: 'CAMEO and CASP14' }, TM)],
    ['af3', 'Abramson', 2024, 'Accurate structure prediction of biomolecular interactions with AlphaFold 3', 'Nature', 'journal', 3500, 'PDF', 'Difusión / generativo',
      { archEn: 'a diffusion-based architecture (Pairformer) for complexes of proteins, nucleic acids and ligands', archEs: 'una arquitectura basada en difusión (Pairformer) para complejos de proteínas, ácidos nucleicos y ligandos', dataset: 'PoseBusters y PDB reciente', datasetEn: 'PoseBusters and recent PDB', metric: 'lDDT y DockQ', metricEn: 'lDDT and DockQ', resp: ['ok', 'Amplía la predicción a complejos; reporta lDDT en proteínas.'] }],
    ['colabfold', 'Mirdita', 2022, 'ColabFold: making protein folding accessible to all', 'Nature Methods', 'journal', 6000, 'PDF', 'Transformer / atención',
      Object.assign({ archEn: 'AlphaFold2 and RoseTTAFold with fast MMseqs2 alignments', archEs: 'AlphaFold2 y RoseTTAFold con alineamientos rápidos de MMseqs2', dataset: 'CASP14 y CAMEO', datasetEn: 'CASP14 and CAMEO', resp: ['ok', 'Acelera AlphaFold2 sin perder precisión; compara tiempos y lDDT.'] }, TM)],
    ['omegafold', 'Wu', 2022, 'High-resolution de novo structure prediction from primary sequence', 'bioRxiv', 'preprint', 350, 'PDF', 'Modelo de lenguaje de proteínas',
      Object.assign({ archEn: 'a protein language model with a geometry-inspired Transformer that predicts from a single sequence (OmegaFold)', archEs: 'un modelo de lenguaje de proteínas con un Transformer de inspiración geométrica que predice desde una sola secuencia (OmegaFold)', dataset: 'CASP y CAMEO', datasetEn: 'CASP and CAMEO' }, TM)],
    ['openfold', 'Ahdritz', 2024, 'OpenFold: retraining AlphaFold2 yields new insights into its learning mechanisms and capacity for generalization', 'Nature Methods', 'journal', 250, 'PDF', 'Transformer / atención',
      { archEn: 'a trainable open reimplementation of AlphaFold2', archEs: 'una reimplementación abierta y entrenable de AlphaFold2', dataset: 'CAMEO' }],
    ['trrosetta', 'Yang', 2020, 'Improved protein structure prediction using predicted interresidue orientations', 'PNAS', 'journal', 1400, 'PDF', 'CNN / ResNet',
      { archEn: 'a deep residual network that predicts inter-residue distances and orientations (trRosetta)', archEs: 'una red residual profunda que predice distancias y orientaciones entre residuos (trRosetta)', dataset: 'CASP13 y CAMEO', datasetEn: 'CASP13 and CAMEO', metric: 'TM-score' }],
    ['raptorx', 'Xu', 2019, 'Distance-based protein folding powered by deep learning', 'PNAS', 'journal', 450, 'PDF', 'CNN / ResNet',
      { authors: 'Jinbo Xu', archEn: 'a deep ResNet that predicts inter-residue distance distributions (RaptorX)', archEs: 'una ResNet profunda que predice distribuciones de distancia entre residuos (RaptorX)', dataset: 'CASP13', metric: 'TM-score' }],
    ['contact', 'Wang', 2017, 'Accurate De Novo Prediction of Protein Contact Map by Ultra-Deep Learning Model', 'PLoS Computational Biology', 'journal', 950, 'PDF', 'CNN / ResNet',
      { archEn: 'an ultra-deep residual network that predicts contact maps', archEs: 'una red residual muy profunda que predice mapas de contacto', dataset: 'CASP11 y CAMEO', datasetEn: 'CASP11 and CAMEO', metric: 'precisión de contactos', metricEn: 'contact precision', taskEn: 'contact map prediction', taskEs: 'la predicción de mapas de contacto' }],
    ['esm1b', 'Rives', 2021, 'Biological structure and function emerge from scaling unsupervised learning to 250 million protein sequences', 'PNAS', 'journal', 2200, 'PDF', 'Modelo de lenguaje de proteínas',
      { archEn: 'a Transformer protein language model trained on 250 million sequences (ESM-1b)', archEs: 'un modelo de lenguaje de proteínas Transformer entrenado con 250 millones de secuencias (ESM-1b)', dataset: 'UniRef50', metric: 'precisión de contactos', metricEn: 'contact precision', resp: ['q', 'Modelo de lenguaje base; predice contactos, no la estructura completa.'] }],
    ['multimer', 'Evans', 2021, 'Protein complex prediction with AlphaFold-Multimer', 'bioRxiv', 'preprint', 2200, 'PDF', 'Transformer / atención',
      { archEn: 'AlphaFold2 retrained for multi-chain complexes', archEs: 'AlphaFold2 reentrenado para complejos de varias cadenas', dataset: 'complejos del PDB', datasetEn: 'PDB complexes', metric: 'DockQ', taskEn: 'protein complex prediction', taskEs: 'la predicción de complejos de proteínas', resp: ['q', 'Trata complejos de varias cadenas, no cadenas individuales.'] }],
    ['rfaa', 'Krishna', 2024, 'Generalized biomolecular modeling and design with RoseTTAFold All-Atom', 'Science', 'journal', 450, 'PDF', 'Transformer / atención',
      { archEn: 'a three-track network extended to all atoms, ligands and nucleic acids', archEs: 'una red de tres vías extendida a todos los átomos, ligandos y ácidos nucleicos', dataset: 'CAMEO y PoseBusters', datasetEn: 'CAMEO and PoseBusters' }],
    ['rgn2', 'Chowdhury', 2022, 'Single-sequence protein structure prediction using a language model and deep learning', 'Nature Biotechnology', 'journal', 350, 'PDF', 'Modelo de lenguaje de proteínas',
      { archEn: 'a protein language model combined with a recurrent geometric network (RGN2)', archEs: 'un modelo de lenguaje de proteínas combinado con una red geométrica recurrente (RGN2)', dataset: 'proteínas huérfanas y diseñadas', datasetEn: 'orphan and designed proteins', metric: 'GDT-TS' }],
    ['prottrans', 'Elnaggar', 2022, 'ProtTrans: Toward Understanding the Language of Life Through Self-Supervised Learning', 'IEEE TPAMI', 'journal', 1600, 'PDF', 'Modelo de lenguaje de proteínas',
      { archEn: 'protein language models (ProtBERT, ProtT5) trained on up to 393 billion amino acids', archEs: 'modelos de lenguaje de proteínas (ProtBERT, ProtT5) entrenados con hasta 393 000 millones de aminoácidos', dataset: 'CASP12 y NEW364', datasetEn: 'CASP12 and NEW364', metric: 'Q3 (estructura secundaria)', metricEn: 'Q3 (secondary structure)', taskEn: 'protein representation learning', taskEs: 'el aprendizaje de representaciones de proteínas', resp: ['q', 'Predice estructura secundaria, no la estructura 3D.'] }],
    ['casp14', 'Kryshtafovych', 2021, 'Critical assessment of methods of protein structure prediction (CASP)—Round XIV', 'Proteins', 'journal', 650, 'PDF', 'Otra',
      { archEn: 'the assessment of the methods submitted to CASP14', archEs: 'la evaluación de los métodos presentados a CASP14', dataset: 'CASP14', metric: 'GDT-TS', verbEn: 'assesses', verbEs: 'evalúa', resp: ['ok', 'Compara todos los métodos de CASP14 sobre los mismos objetivos.'] }],
    ['casp15', 'Kryshtafovych', 2023, 'Critical assessment of methods of protein structure prediction (CASP)—Round XV', 'Proteins', 'journal', 150, 'locked', 'Otra',
      { archEn: 'the assessment of the methods submitted to CASP15', archEs: 'la evaluación de los métodos presentados a CASP15', dataset: 'CASP15', metric: 'GDT-TS', verbEn: 'assesses', verbEs: 'evalúa', resp: ['ok', 'Compara los métodos de CASP15, incluidos los derivados de AlphaFold2.'] }],
    ['afdb', 'Varadi', 2022, 'AlphaFold Protein Structure Database: massively expanding the structural coverage of protein-sequence space with high-accuracy models', 'Nucleic Acids Research', 'journal', 4500, 'PDF', 'Otra',
      { archEn: 'a database of AlphaFold2 models for more than 360,000 proteins', archEs: 'una base de modelos de AlphaFold2 para más de 360 000 proteínas', dataset: 'AlphaFold DB', metric: 'pLDDT', taskEn: 'a structure database', taskEs: 'una base de datos de estructuras', verbEn: 'presents', verbEs: 'presenta', resp: ['q', 'Presenta una base de datos de predicciones, no un método.'] }],
    ['tmscore', 'Zhang', 2004, 'Scoring function for automated assessment of protein structure template quality', 'Proteins', 'journal', 2800, 'PDF', 'Otra',
      Object.assign({ authors: 'Yang Zhang, Jeffrey Skolnick', archEn: 'the TM-score metric for comparing protein structures', archEs: 'la métrica TM-score para comparar estructuras de proteínas' }, METRICQ)],
    ['lddt', 'Mariani', 2013, 'lDDT: a local superposition-free score for comparing protein structures and models using distance difference tests', 'Bioinformatics', 'journal', 1100, 'PDF', 'Otra',
      Object.assign({ archEn: 'the lDDT score, free of global superposition', archEs: 'la métrica lDDT, sin superposición global' }, METRICQ)],
    ['rfdiff', 'Watson', 2023, 'De novo design of protein structure and function with RFdiffusion', 'Nature', 'journal', 1200, 'PDF', 'Difusión / generativo',
      Object.assign({ archEn: 'a diffusion model fine-tuned from RoseTTAFold to generate new protein backbones', archEs: 'un modelo de difusión ajustado desde RoseTTAFold para generar esqueletos de proteínas nuevos', dataset: 'diseños validados en laboratorio', datasetEn: 'lab-validated designs', metric: 'tasa de éxito in silico', metricEn: 'in silico success rate', resp: OFF('Trata diseño de proteínas, fuera del alcance.') }, DESIGN)],
    ['mpnn', 'Dauparas', 2022, 'Robust deep learning–based protein sequence design using ProteinMPNN', 'Science', 'journal', 1400, 'PDF', 'Otra',
      Object.assign({ archEn: 'a message-passing network that designs sequences for a given backbone', archEs: 'una red de paso de mensajes que diseña secuencias para un esqueleto dado', dataset: 'PDB', metric: 'recuperación de secuencia', metricEn: 'sequence recovery', resp: OFF('Trata diseño de proteínas, fuera del alcance.') }, DESIGN)],
    ['diffdock', 'Corso', 2023, 'DiffDock: Diffusion Steps, Twists, and Turns for Molecular Docking', 'ICLR', 'conf', 600, 'arXiv', 'Difusión / generativo',
      { archEn: 'a diffusion model over ligand poses for blind docking', archEs: 'un modelo de difusión sobre poses de ligandos para acoplamiento a ciegas', dataset: 'PDBBind', metric: '% RMSD < 2 Å', taskEn: 'molecular docking', taskEs: 'el acoplamiento molecular', resp: OFF('Trata acoplamiento molecular, fuera del alcance.') }],
    ['foldbench', 'FoldBench', 2025, 'Benchmarking single-sequence structure predictors on orphan proteins', 'Repositorio institucional', 'thesis', 0, 'PDF', 'Modelo de lenguaje de proteínas',
      { authors: 'Tesis de maestría (ejemplo ficticio)', archEn: 'ESMFold, OmegaFold and AlphaFold2 on orphan proteins', archEs: 'ESMFold, OmegaFold y AlphaFold2 en proteínas huérfanas', dataset: 'proteínas huérfanas del PDB', datasetEn: 'orphan proteins from the PDB', verbEn: 'compares', verbEs: 'compara', resp: ['ok', 'Compara predictores de una sola secuencia en proteínas huérfanas.'], lim: ['Pocas proteínas y sin validación experimental.', 'Few proteins and no experimental validation.'] }],
    ['helixfold', 'Fang', 2023, 'A method for multiple-sequence-alignment-free protein structure prediction using a protein language model', 'Nature Machine Intelligence', 'journal', 100, 'PDF', 'Modelo de lenguaje de proteínas',
      { archEn: 'HelixFold-Single, which replaces the multiple sequence alignment with a large protein language model', archEs: 'HelixFold-Single, que reemplaza el alineamiento múltiple por un gran modelo de lenguaje de proteínas', dataset: 'CASP14 y CAMEO', datasetEn: 'CASP14 and CAMEO', metric: 'TM-score' }]
  ],
  authorLinks: [['af1', 'af2'], ['af2', 'af3'], ['af2', 'multimer'], ['af2', 'afdb'], ['rosetta', 'rfaa'], ['rosetta', 'rfdiff'], ['rfdiff', 'mpnn'], ['esm1b', 'esmfold'], ['trrosetta', 'rosetta'], ['casp14', 'casp15'], ['contact', 'raptorx']],
  notes: {
    af1: 'Incluir: ◆ fundacional (AlphaFold, CASP13); aceptado por el asesor.',
    multimer: 'Dudoso · Tema: trata complejos de varias cadenas.',
    esm1b: 'Dudoso · Tema: predice contactos, no la estructura completa.',
    foldbench: 'Dudoso · Calidad: tesis de maestría; consultar al asesor si se acepta.',
    omegafold: 'Descartar · Tipo: preprint sin revisión por pares.',
    raptorx: 'Descartar · Año: 2019 fuera del alcance.',
    prottrans: 'Descartar · Tema: estructura secundaria, no 3D.'
  },
  rel: {
    af2: { ref: ['af1', 'trrosetta', 'raptorx', 'contact', 'lddt', 'tmscore'], cit: ['esmfold', 'colabfold', 'openfold', 'af3', 'multimer', 'afdb', 'casp14'], sim: ['rosetta'], aut: [] },
    esmfold: { ref: ['af2', 'rosetta', 'esm1b', 'prottrans', 'omegafold', 'rgn2'], cit: ['af3', 'foldbench'], sim: [], aut: [] },
    rgn2: { ref: ['af2', 'esm1b', 'trrosetta'], cit: ['esmfold', 'foldbench'], sim: ['omegafold'], aut: [] }
  },
  col: {
    af2: 'inc', rosetta: 'inc', esmfold: 'inc', af3: 'inc', colabfold: 'inc', openfold: 'inc', rgn2: 'inc', casp14: 'inc', rfaa: 'inc', af1: 'inc',
    multimer: 'dud', esm1b: 'dud', foldbench: 'dud',
    omegafold: 'des', raptorx: 'des', prottrans: 'des',
    afdb: 'pre', trrosetta: 'pre', contact: 'pre'
  },
  base: ['rfaa'],
  seeds: [
    { id: 'af2', parent: 'root', date: '21 nov' },
    { id: 'esmfold', parent: 'af2', date: '22 nov' },
    { id: 'rgn2', parent: 'esmfold', date: '22 nov' }
  ],
  results: [
    { id: 'af2', src: 'SIG' }, { id: 'esmfold', src: 'SI' }, { id: 'rosetta', src: 'SG' },
    { id: 'casp15', src: 'S' }, { id: 'helixfold', src: 'SG' }, { id: 'lddt', src: 'G' },
    { id: 'rfdiff', src: 'S', out: 'diseño' }, { id: 'diffdock', src: 'S', out: 'docking' }
  ],
  initialResults: { af2: 'pre', esmfold: 'pre', rosetta: 'pre', casp15: 'sin', helixfold: 'sin', lddt: 'sin', rfdiff: 'des:Tema', diffdock: 'des:Tema' },
  duplicates: [['SIG', 'af2'], ['SI', 'esmfold'], ['SG', 'rosetta']],
  areaTerms: ['protein folding', 'structure prediction', 'tertiary structure', '3D structure prediction'],
  termGain: { 'structure prediction': 15, 'tertiary structure': 4, '3D structure prediction': 3 },
  keyPapers: ['af2', 'rosetta', 'esmfold', 'af1'],
  examples: [
    {
      q: '¿Qué modelos de aprendizaje profundo predicen con mayor precisión la estructura de las proteínas?',
      concepts: [
        { terms: ['protein structure prediction', 'protein folding'] },
        { terms: ['deep learning', 'neural network', 'transformer*'], op: 'AND' }
      ],
      extraNot: [],
      suggest: [
        ['structure prediction', '0'], ['tertiary structure', '0'],
        ['AlphaFold', '1'], ['protein language model', '1'], ['Evoformer', '1'], ['ResNet', '1'],
        ['protein design', 'not'], ['molecular docking', 'not'], ['secondary structure', 'not']
      ]
    },
    {
      q: '¿Cómo se comparan los modelos de lenguaje de proteínas con AlphaFold al predecir desde una sola secuencia, sin diseño de proteínas?',
      concepts: [
        { terms: ['protein structure prediction', 'single-sequence'] },
        { terms: ['protein language model', 'AlphaFold'], op: 'AND' }
      ],
      extraNot: ['protein complex'],
      suggest: [
        ['protein folding', '0'], ['orphan proteins', '0'],
        ['ESMFold', '1'], ['OmegaFold', '1'], ['ESM-2', '1'],
        ['CAMEO', 'own'], ['lDDT', 'own'],
        ['molecular docking', 'not']
      ]
    },
    {
      q: '¿Qué métodos de predicción de estructura de proteínas se publicaron en los últimos 3 años?',
      concepts: [
        { terms: ['protein structure prediction', 'protein folding'] },
        { terms: [], op: 'AND' }
      ],
      extraNot: [],
      suggest: [
        ['structure prediction', '0'], ['CASP15', '0'],
        ['deep learning', '1'], ['diffusion model', '1'], ['protein language model', '1'],
        ['review', 'own'],
        ['protein design', 'not']
      ]
    }
  ],
  state: { locked: 'casp15', advDud: 'foldbench', foundational: 'af1', lecCur: 'afdb' }
};
