// Machine / Deep Learning · ajuste eficiente de parámetros (PEFT) en modelos de lenguaje.
// Autor principal, año, título y medio aproximados de papers reales; citas aproximadas. Los textos de las secciones,
// las respuestas de la IA, las conexiones y los conteos son SIMULADOS. La tesis (PEFT-ES) es un ejemplo ficticio.
const OFF = (t) => ['x', t];
const CMP = { verbEn: 'compares', verbEs: 'compara' };
const PRE = { taskEn: 'language model pre-training', taskEs: 'el preentrenamiento de modelos de lenguaje' };

export default {
  id: 'ml-peft',
  area: 'Machine / Deep Learning',
  name: 'Ajuste eficiente de modelos de lenguaje',
  question: '¿Qué técnicas de ajuste eficiente de parámetros igualan al ajuste completo en modelos de lenguaje?',
  defaults: { taskEn: 'parameter-efficient fine-tuning', taskEs: 'el ajuste eficiente de parámetros', metric: 'exactitud', metricEn: 'accuracy' },
  text: {
    introEn: 'Parameter-efficient fine-tuning adapts a large pre-trained model to a new task by training only a small fraction of its parameters.',
    introEs: 'El ajuste eficiente de parámetros adapta un modelo preentrenado grande a una tarea nueva entrenando solo una pequeña fracción de sus parámetros.',
    bgEn: 'Methods add adapters, low-rank updates or soft prompts while keeping the base model frozen.',
    bgEs: 'Los métodos añaden adaptadores, actualizaciones de bajo rango o prompts suaves y mantienen congelado el modelo base.',
    ioEn: 'Inputs are a frozen pre-trained model and task data; outputs are a small set of trained parameters.',
    ioEs: 'La entrada es un modelo preentrenado congelado y los datos de la tarea; la salida, un pequeño conjunto de parámetros entrenados.',
    tableEn: 'A table compares accuracy and trainable parameters with full fine-tuning and other methods.',
    tableEs: 'Una tabla compara la exactitud y los parámetros entrenables con el ajuste completo y otros métodos.'
  },
  q: {
    resp: 'Responde Sí si propone, evalúa o compara técnicas de ajuste eficiente de parámetros en modelos de lenguaje y las compara con el ajuste completo en tareas con métricas cuantitativas.\nResponde Dudoso si reduce memoria sin ser PEFT en sentido estricto, evalúa solo escenarios de pocos ejemplos o una sola tarea.\nResponde No si trata otra técnica de compresión (destilación, cuantización para inferencia, poda) o no ajusta modelos de lenguaje.',
    cat: { name: 'Técnica', what: 'la familia de la técnica principal', opts: [
      ['Bajo rango (LoRA)', 'LoRA y variantes (AdaLoRA, DoRA, VeRA, LoRA+).'],
      ['Adaptadores', 'módulos pequeños insertados entre las capas.'],
      ['Prompts / prefijos', 'prompt tuning, prefix-tuning y P-Tuning.'],
      ['Selectiva', 'ajusta solo un subconjunto de pesos (p. ej. los sesgos).'],
      ['Cuantización + bajo rango', 'QLoRA y combinaciones con modelos cuantizados.'],
      ['Otra', 'marcos unificados, revisiones, modelos base u otras.']
    ] },
    datasets: 'GLUE, SuperGLUE, MMLU, E2E, GSM8K', metrics: 'exactitud, F1, BLEU o ROUGE, y % de parámetros entrenables', datosNote: 'Si hay varias tareas, reporta el promedio.',
    calArea: 'aprendizaje automático o procesamiento del lenguaje natural', venues: 'NeurIPS, ICML, ICLR, ACL, EMNLP, NAACL, TMLR',
    metric: { name: '¿Reporta exactitud?', what: 'la exactitud (o F1) en las tareas de evaluación, junto al ajuste completo', label: ['exactitud', 'F1'] },
    limEx: 'un solo tamaño de modelo, pocas tareas, sin comparar con el ajuste completo'
  },
  out: { 'destilación': 'knowledge distillation', 'cuantización': 'post-training quantization' },
  outOn: ['destilación', 'cuantización'],
  rules: [
    { re: /ajuste eficiente|eficiente de par[aá]metros|parameter[- ]efficient|\bpeft\b/i, c: 0, t: 'parameter-efficient fine-tuning' },
    { re: /bajo rango|low[- ]rank/i, c: 0, t: 'low-rank adaptation' },
    { re: /modelos? de lenguaje|language models?|\bllms?\b/i, c: 1, t: 'large language model*' },
    { re: /\blora\b/i, c: 1, t: 'LoRA' },
    { re: /adaptador(es)?|adapters?/i, c: 1, t: 'adapter*' },
    { re: /\bprompts?\b|prefijos?|prefix/i, c: 1, t: 'prompt tuning' }
  ],
  evalTerms: ['GLUE', 'MMLU', 'full fine-tuning'],
  keyTerms: [
    [/\b(parameter-efficient fine-tuning|parameter-efficient|PEFT|fine-tun\w*|low-rank adaptation|ajuste (eficiente|completo)|bajo rango|delta-tuning)\b/gi, 'c1'],
    [/\b(LoRA|QLoRA|DoRA|AdaLoRA|VeRA|adapters?|adaptador(es)?|prefix(es)?|prefijos?|soft prompts?|prompts? suaves|prompt tuning|bias terms|language models?|modelos? de lenguaje|Transformer)\b/gi, 'c2'],
    [/\b(knowledge distillation|destilaci[oó]n|post-training quanti[sz]ation|cuantizaci[oó]n posterior)\b/gi, 'ex']
  ],
  papers: [
    ['lora', 'Hu', 2022, 'LoRA: Low-Rank Adaptation of Large Language Models', 'ICLR', 'conf', 12000, 'arXiv', 'Bajo rango (LoRA)',
      { authors: 'Edward J. Hu, Yelong Shen, Phillip Wallis, Zeyuan Allen-Zhu, Yuanzhi Li, Shean Wang, Lu Wang, Weizhu Chen', archEn: 'trainable low-rank matrices added to frozen weights', archEs: 'matrices de bajo rango entrenables sumadas a pesos congelados', dataset: 'GLUE y E2E', datasetEn: 'GLUE and E2E' }],
    ['houlsby', 'Houlsby', 2019, 'Parameter-Efficient Transfer Learning for NLP', 'ICML', 'conf', 3500, 'arXiv', 'Adaptadores',
      { archEn: 'small adapter modules inserted between Transformer layers', archEs: 'pequeños módulos adaptadores insertados entre las capas del Transformer', dataset: 'GLUE' }],
    ['prefix', 'Li', 2021, 'Prefix-Tuning: Optimizing Continuous Prompts for Generation', 'ACL', 'conf', 4000, 'arXiv', 'Prompts / prefijos',
      { authors: 'Xiang Lisa Li, Percy Liang', archEn: 'trainable continuous prefixes prepended to every layer', archEs: 'prefijos continuos entrenables antepuestos a cada capa', dataset: 'E2E y XSUM', datasetEn: 'E2E and XSUM', metric: 'BLEU y ROUGE', metricEn: 'BLEU and ROUGE' }],
    ['prompttuning', 'Lester', 2021, 'The Power of Scale for Parameter-Efficient Prompt Tuning', 'EMNLP', 'conf', 3500, 'arXiv', 'Prompts / prefijos',
      { archEn: 'soft prompts learned at the input only', archEs: 'prompts suaves aprendidos solo en la entrada', dataset: 'SuperGLUE' }],
    ['qlora', 'Dettmers', 2023, 'QLoRA: Efficient Finetuning of Quantized LLMs', 'NeurIPS', 'conf', 3000, 'arXiv', 'Cuantización + bajo rango',
      { archEn: 'LoRA adapters trained on a frozen 4-bit quantised model', archEs: 'adaptadores LoRA entrenados sobre un modelo congelado cuantizado a 4 bits', dataset: 'MMLU y Vicuna', datasetEn: 'MMLU and Vicuna' }],
    ['dora', 'Liu', 2024, 'DoRA: Weight-Decomposed Low-Rank Adaptation', 'ICML', 'conf', 500, 'arXiv', 'Bajo rango (LoRA)',
      { archEn: 'LoRA applied to the direction of weights decomposed into magnitude and direction', archEs: 'LoRA aplicado a la dirección de los pesos descompuestos en magnitud y dirección', dataset: 'razonamiento de sentido común', datasetEn: 'commonsense reasoning' }],
    ['adalora', 'Zhang', 2023, 'Adaptive Budget Allocation for Parameter-Efficient Fine-Tuning', 'ICLR', 'conf', 600, 'arXiv', 'Bajo rango (LoRA)',
      { archEn: 'an SVD-based LoRA that reallocates rank across layers (AdaLoRA)', archEs: 'un LoRA basado en SVD que redistribuye el rango entre capas (AdaLoRA)', dataset: 'GLUE y SQuAD', datasetEn: 'GLUE and SQuAD' }],
    ['bitfit', 'Ben Zaken', 2022, 'BitFit: Simple Parameter-efficient Fine-tuning for Transformer-based Masked Language-models', 'ACL', 'conf', 1100, 'arXiv', 'Selectiva',
      { archEn: 'fine-tuning only the bias terms', archEs: 'el ajuste solo de los términos de sesgo', dataset: 'GLUE' }],
    ['ia3', 'Liu', 2022, 'Few-Shot Parameter-Efficient Fine-Tuning is Better and Cheaper than In-Context Learning', 'NeurIPS', 'conf', 900, 'arXiv', 'Otra',
      { archEn: 'learned vectors that rescale inner activations ((IA)³)', archEs: 'vectores aprendidos que reescalan las activaciones internas ((IA)³)', dataset: 'RAFT y T0', datasetEn: 'RAFT and T0', resp: ['q', 'Se centra en pocos ejemplos (few-shot); compara con aprendizaje en contexto.'] }],
    ['unified', 'He', 2022, 'Towards a Unified View of Parameter-Efficient Transfer Learning', 'ICLR', 'conf', 1100, 'arXiv', 'Otra',
      Object.assign({ archEn: 'a unified framework that connects adapters, prefix tuning and LoRA', archEs: 'un marco unificado que conecta adaptadores, prefix-tuning y LoRA', dataset: 'XSum, MNLI y SST-2', datasetEn: 'XSum, MNLI and SST-2', resp: ['ok', 'Compara familias de PEFT bajo un mismo marco y frente al ajuste completo.'] }, CMP)],
    ['ptv2', 'Liu', 2022, 'P-Tuning v2: Prompt Tuning Can Be Comparable to Fine-tuning Universally Across Scales and Tasks', 'ACL', 'conf', 1300, 'arXiv', 'Prompts / prefijos',
      { short: 'Liu 2022b', who: 'Liu, 2022b', archEn: 'deep prompt tuning applied to every layer', archEs: 'prompts profundos aplicados a cada capa', dataset: 'SuperGLUE y etiquetado de secuencias', datasetEn: 'SuperGLUE and sequence labelling' }],
    ['adapterfusion', 'Pfeiffer', 2021, 'AdapterFusion: Non-Destructive Task Composition for Transfer Learning', 'EACL', 'conf', 850, 'arXiv', 'Adaptadores',
      { archEn: 'a fusion layer that combines task adapters', archEs: 'una capa de fusión que combina adaptadores de distintas tareas', dataset: '16 tareas de comprensión del lenguaje', datasetEn: '16 language understanding tasks' }],
    ['ding', 'Ding', 2023, 'Parameter-efficient fine-tuning of large-scale pre-trained language models', 'Nature Machine Intelligence', 'journal', 650, 'PDF', 'Otra',
      Object.assign({ archEn: 'a delta-tuning framework and a comparison of PEFT methods on more than 100 tasks', archEs: 'un marco de delta-tuning y una comparación de métodos eficientes en más de 100 tareas', dataset: 'más de 100 tareas de NLP', datasetEn: '100+ NLP tasks', resp: ['ok', 'Compara métodos eficientes con el ajuste completo en muchas tareas.'] }, CMP)],
    ['hansurvey', 'Han', 2024, 'Parameter-Efficient Fine-Tuning for Large Models: A Comprehensive Survey', 'arXiv', 'preprint', 350, 'arXiv', 'Otra',
      { archEn: 'a survey of PEFT methods for large models', archEs: 'una revisión de métodos de ajuste eficiente para modelos grandes', dataset: '—', verbEn: 'reviews', verbEs: 'revisa' }],
    ['vera', 'Kopiczko', 2024, 'VeRA: Vector-based Random Matrix Adaptation', 'ICLR', 'conf', 160, 'arXiv', 'Bajo rango (LoRA)',
      { archEn: 'shared frozen random matrices with small trainable scaling vectors', archEs: 'matrices aleatorias congeladas y compartidas con pequeños vectores de escala entrenables', dataset: 'GLUE y E2E', datasetEn: 'GLUE and E2E' }],
    ['loraplus', 'Hayou', 2024, 'LoRA+: Efficient Low Rank Adaptation of Large Models', 'ICML', 'conf', 120, 'arXiv', 'Bajo rango (LoRA)',
      { archEn: 'LoRA with different learning rates for its two matrices', archEs: 'LoRA con tasas de aprendizaje distintas para sus dos matrices', dataset: 'GLUE' }],
    ['forgets', 'Biderman', 2024, 'LoRA Learns Less and Forgets Less', 'TMLR', 'journal', 120, 'arXiv', 'Bajo rango (LoRA)',
      Object.assign({ archEn: 'LoRA and full fine-tuning on code and mathematics', archEs: 'LoRA y el ajuste completo en código y matemáticas', dataset: 'HumanEval y GSM8K', datasetEn: 'HumanEval and GSM8K', resp: ['ok', 'Compara directamente LoRA con el ajuste completo; útil para la pregunta.'] }, CMP)],
    ['galore', 'Zhao', 2024, 'GaLore: Memory-Efficient LLM Training by Gradient Low-Rank Projection', 'ICML', 'conf', 250, 'arXiv', 'Otra',
      { archEn: 'low-rank projection of gradients to cut optimiser memory', archEs: 'la proyección de bajo rango de los gradientes para reducir la memoria del optimizador', dataset: 'C4 y GLUE', datasetEn: 'C4 and GLUE', metric: 'perplejidad', metricEn: 'perplexity', taskEn: 'memory-efficient training', taskEs: 'el entrenamiento eficiente en memoria', resp: ['q', 'Reduce memoria en el entrenamiento completo; no es PEFT en sentido estricto.'] }],
    ['fu23', 'Fu', 2023, 'On the Effectiveness of Parameter-Efficient Fine-Tuning', 'AAAI', 'conf', 150, 'locked', 'Selectiva',
      { archEn: 'a sparsity-based analysis of PEFT and a second-order approximation method for choosing tunable parameters', archEs: 'un análisis de PEFT desde la dispersión y un método de aproximación de segundo orden para elegir qué parámetros ajustar', dataset: 'GLUE y SuperGLUE', datasetEn: 'GLUE and SuperGLUE' }],
    ['peftes', 'PEFT-ES', 2025, 'Parameter-efficient fine-tuning of open language models for Spanish text classification', 'Repositorio institucional', 'thesis', 0, 'PDF', 'Bajo rango (LoRA)',
      { authors: 'Tesis de maestría (ejemplo ficticio)', archEn: 'LoRA and QLoRA fine-tuning of open models on Spanish classification tasks', archEs: 'el ajuste con LoRA y QLoRA de modelos abiertos en tareas de clasificación en español', dataset: 'corpus en español', datasetEn: 'Spanish corpora', metric: 'F1', resp: ['ok', 'Compara LoRA, QLoRA y el ajuste completo en español.'], lim: ['Pocas tareas y un solo tamaño de modelo.', 'Few tasks and a single model size.'] }],
    ['glue', 'Wang', 2019, 'GLUE: A Multi-Task Benchmark and Analysis Platform for Natural Language Understanding', 'ICLR', 'conf', 8000, 'arXiv', 'Otra',
      { archEn: 'a multi-task benchmark for language understanding', archEs: 'un conjunto de evaluación multitarea para la comprensión del lenguaje', dataset: 'GLUE', metric: '—', taskEn: 'a language understanding benchmark', taskEs: 'un conjunto de evaluación del lenguaje', verbEn: 'presents', verbEs: 'presenta', resp: ['q', 'Conjunto de evaluación; no propone un método de ajuste.'] }],
    ['bert', 'Devlin', 2019, 'BERT: Pre-training of Deep Bidirectional Transformers for Language Understanding', 'NAACL', 'conf', 100000, 'arXiv', 'Otra',
      Object.assign({ archEn: 'a bidirectional Transformer pre-trained with masked language modelling', archEs: 'un Transformer bidireccional preentrenado con modelado de lenguaje enmascarado', dataset: 'GLUE y SQuAD', datasetEn: 'GLUE and SQuAD', resp: ['q', 'Modelo base que se ajusta por completo; referencia del ajuste completo.'] }, PRE)],
    ['llama', 'Touvron', 2023, 'LLaMA: Open and Efficient Foundation Language Models', 'arXiv', 'preprint', 12000, 'arXiv', 'Otra',
      Object.assign({ archEn: 'a family of open foundation language models (7B–65B)', archEs: 'una familia de modelos de lenguaje abiertos (7B–65B)', dataset: 'MMLU y otros', datasetEn: 'MMLU and others', resp: OFF('Modelo base; no trata el ajuste eficiente.') }, PRE)],
    ['distill', 'Hinton', 2015, 'Distilling the Knowledge in a Neural Network', 'NIPS Deep Learning Workshop', 'workshop', 22000, 'arXiv', 'Otra',
      { archEn: 'knowledge distillation from a large model into a smaller one', archEs: 'la destilación del conocimiento de un modelo grande a uno pequeño', dataset: 'MNIST y reconocimiento de voz', datasetEn: 'MNIST and speech recognition', metric: 'error', taskEn: 'knowledge distillation', taskEs: 'la destilación del conocimiento', resp: OFF('Trata destilación, fuera del alcance.') }],
    ['gptq', 'Frantar', 2023, 'GPTQ: Accurate Post-Training Quantization for Generative Pre-trained Transformers', 'ICLR', 'conf', 1300, 'arXiv', 'Otra',
      { archEn: 'one-shot post-training weight quantisation to 3–4 bits', archEs: 'la cuantización de pesos posterior al entrenamiento a 3–4 bits en un solo paso', dataset: 'WikiText-2', metric: 'perplejidad', metricEn: 'perplexity', taskEn: 'post-training quantisation', taskEs: 'la cuantización posterior al entrenamiento', resp: OFF('Trata cuantización para inferencia, fuera del alcance.') }]
  ],
  authorLinks: [['houlsby', 'adapterfusion'], ['lora', 'adalora'], ['prefix', 'prompttuning'], ['qlora', 'gptq'], ['ptv2', 'ia3'], ['unified', 'ding'], ['dora', 'loraplus']],
  notes: {
    houlsby: 'Incluir: ◆ fundacional (adaptadores, ICML 2019); aceptado por el asesor.',
    galore: 'Dudoso · Tema: reduce memoria del entrenamiento completo; no es PEFT en sentido estricto.',
    ia3: 'Dudoso · Tema: solo escenarios de pocos ejemplos.',
    peftes: 'Dudoso · Calidad: tesis de maestría; consultar al asesor si se acepta.',
    hansurvey: 'Descartar · Tipo: preprint sin revisión por pares.',
    llama: 'Descartar · Tema: modelo base, no trata el ajuste.',
    bert: 'Descartar · Año: 2019 fuera del alcance.'
  },
  rel: {
    lora: { ref: ['houlsby', 'prefix', 'prompttuning', 'bert', 'adapterfusion', 'bitfit'], cit: ['qlora', 'dora', 'adalora', 'vera', 'loraplus', 'forgets', 'peftes'], sim: ['unified'], aut: [] },
    qlora: { ref: ['lora', 'houlsby', 'gptq', 'llama', 'prefix'], cit: ['dora', 'galore', 'peftes', 'hansurvey'], sim: [], aut: [] },
    dora: { ref: ['lora', 'qlora', 'adalora', 'vera'], cit: ['hansurvey'], sim: ['loraplus'], aut: [] }
  },
  col: {
    lora: 'inc', qlora: 'inc', dora: 'inc', adalora: 'inc', ptv2: 'inc', ding: 'inc', forgets: 'inc', unified: 'inc', houlsby: 'inc',
    galore: 'dud', ia3: 'dud', peftes: 'dud',
    hansurvey: 'des', llama: 'des', bert: 'des',
    bitfit: 'pre', loraplus: 'pre', vera: 'pre'
  },
  base: ['ding', 'ia3', 'ptv2'],
  seeds: [
    { id: 'lora', parent: 'root', date: '21 nov' },
    { id: 'qlora', parent: 'lora', date: '22 nov' },
    { id: 'dora', parent: 'qlora', date: '22 nov' }
  ],
  results: [
    { id: 'lora', src: 'SIG' }, { id: 'qlora', src: 'SI' }, { id: 'adalora', src: 'SG' },
    { id: 'fu23', src: 'S' }, { id: 'prompttuning', src: 'IG' }, { id: 'prefix', src: 'I' },
    { id: 'distill', src: 'S', out: 'destilación' }, { id: 'gptq', src: 'S', out: 'cuantización' }
  ],
  initialResults: { lora: 'pre', qlora: 'pre', adalora: 'pre', fu23: 'sin', prompttuning: 'sin', prefix: 'sin', distill: 'des:Tema', gptq: 'des:Tema' },
  duplicates: [['SIG', 'lora'], ['SI', 'qlora'], ['SG', 'adalora']],
  areaTerms: ['PEFT', 'parameter-efficient tuning', 'efficient fine-tuning', 'delta tuning'],
  termGain: { 'parameter-efficient tuning': 9, 'efficient fine-tuning': 12, 'delta tuning': 2 },
  keyPapers: ['lora', 'houlsby', 'qlora', 'prefix'],
  examples: [
    {
      q: '¿Qué técnicas de ajuste eficiente de parámetros igualan al ajuste completo en modelos de lenguaje?',
      concepts: [
        { terms: ['parameter-efficient fine-tuning', 'PEFT'] },
        { name: 'Modelo', terms: ['large language model*', 'pre-trained language model*'], op: 'AND' }
      ],
      extraNot: [],
      suggest: [
        ['parameter-efficient tuning', '0'], ['efficient fine-tuning', '0'], ['delta tuning', '0'],
        ['LLaMA', '1'], ['T5', '1'], ['transformer*', '1'],
        ['LoRA', 'own'], ['adapter*', 'own'], ['full fine-tuning', 'own'],
        ['knowledge distillation', 'not'], ['pruning', 'not'], ['post-training quantization', 'not']
      ]
    },
    {
      q: '¿Cómo se comparan LoRA y los adaptadores frente al ajuste completo, sin destilación?',
      concepts: [
        { terms: ['parameter-efficient fine-tuning', 'low-rank adaptation'] },
        { name: 'Técnica', terms: ['LoRA', 'adapter*'], op: 'AND' }
      ],
      extraNot: ['pruning'],
      suggest: [
        ['PEFT', '0'],
        ['QLoRA', '1'], ['DoRA', '1'], ['prefix tuning', '1'],
        ['GLUE', 'own'], ['MMLU', 'own'],
        ['post-training quantization', 'not']
      ]
    },
    {
      q: '¿Qué variantes de adaptación de bajo rango (LoRA) se publicaron en los últimos 2 años?',
      concepts: [
        { terms: ['low-rank adaptation', 'parameter-efficient fine-tuning'] },
        { name: 'Técnica', terms: ['LoRA'], op: 'AND' }
      ],
      extraNot: [],
      suggest: [
        ['PEFT', '0'], ['efficient fine-tuning', '0'],
        ['QLoRA', '1'], ['AdaLoRA', '1'], ['DoRA', '1'],
        ['survey', 'own'],
        ['knowledge distillation', 'not']
      ]
    }
  ],
  state: { locked: 'fu23', advDud: 'peftes', foundational: 'houlsby', lecCur: 'bitfit' }
};
