// Machine / Deep Learning · aprendizaje federado con datos no IID.
// Autor principal, año, título y medio aproximados de papers reales; citas aproximadas. Los textos de las secciones,
// las respuestas de la IA, las conexiones y los conteos son SIMULADOS. La tesis (FedClin) es un ejemplo ficticio.
const OFF = (t) => ['x', t];
const REV = { dataset: '—', verbEn: 'reviews', verbEs: 'revisa' };

export default {
  id: 'ml-federado',
  area: 'Machine / Deep Learning',
  name: 'Aprendizaje federado con datos no IID',
  question: '¿Qué técnicas de aprendizaje federado reducen el efecto de los datos no IID entre clientes?',
  defaults: { taskEn: 'federated learning with non-IID data', taskEs: 'el aprendizaje federado con datos no IID', metric: 'exactitud', metricEn: 'accuracy' },
  text: {
    introEn: 'Federated learning trains a shared model across many clients without moving their data, but clients rarely hold identically distributed (IID) data.',
    introEs: 'El aprendizaje federado entrena un modelo compartido entre muchos clientes sin mover sus datos, pero los clientes rara vez tienen datos con la misma distribución (IID).',
    bgEn: 'Non-IID data makes local models drift apart, slowing convergence and lowering accuracy.',
    bgEs: 'Los datos no IID hacen que los modelos locales se alejen entre sí, lo que frena la convergencia y baja la exactitud.',
    ioEn: 'Inputs are client datasets partitioned with label or feature skew; outputs are a global or personalised model.',
    ioEs: 'La entrada son los datos de cada cliente, particionados con sesgo de etiquetas o de rasgos; la salida, un modelo global o personalizado.',
    tableEn: 'A table compares accuracy with FedAvg and other baselines under several levels of heterogeneity.',
    tableEs: 'Una tabla compara la exactitud con FedAvg y otras líneas base en varios niveles de heterogeneidad.'
  },
  q: {
    resp: 'Responde Sí si propone, evalúa o compara técnicas de aprendizaje federado para datos no IID (sesgo de etiquetas, de rasgos o de cantidad) y reporta resultados frente a FedAvg u otras líneas base.\nResponde Dudoso si es una revisión general, trata modelos heterogéneos entre clientes o usa datos que no se describen como no IID.\nResponde No si trata otra tarea (privacidad, ataques, comunicación) o no aborda la heterogeneidad de los datos.',
    cat: { name: 'Técnica', what: 'la familia de la técnica principal', opts: [
      ['Regularización local', 'términos proximales, contrastivos o de calibración en el cliente (FedProx, MOON).'],
      ['Corrección de deriva', 'variables de control o correcciones de la actualización (SCAFFOLD).'],
      ['Personalización', 'partes del modelo propias de cada cliente (FedRep, FedBN).'],
      ['Agregación / optimización del servidor', 'promedios normalizados u optimizadores adaptativos (FedNova, FedAdam).'],
      ['Destilación / datos compartidos', 'destilación o datos públicos o sintéticos (FedDF, FedGen).'],
      ['Otra', 'revisiones, conjuntos de datos, ataques u otras.']
    ] },
    datasets: 'CIFAR-10/100 con partición de Dirichlet, FEMNIST, LEAF, Shakespeare', metrics: 'exactitud de prueba y rondas de comunicación', datosNote: 'Si hay varios niveles de heterogeneidad, reporta el más fuerte.',
    calArea: 'aprendizaje automático', venues: 'NeurIPS, ICML, ICLR, AISTATS, CVPR, AAAI, IEEE TNNLS',
    metric: { name: '¿Reporta exactitud bajo no IID?', what: 'la exactitud de prueba en particiones no IID, frente a FedAvg', label: 'exactitud' },
    limEx: 'particiones sintéticas, pocos clientes, sin medir el costo de comunicación'
  },
  out: { ataques: 'backdoor attack', privacidad: 'differential privacy' },
  outOn: ['ataques', 'privacidad'],
  rules: [
    { re: /aprendizaje federado|federated learning|federad[oa]/i, c: 0, t: 'federated learning' },
    { re: /personaliza\w*|personali[sz]ed/i, c: 0, t: 'personalized federated learning' },
    { re: /no[- ]?iid|non[- ]?iid|heterog[eé]ne\w*/i, c: 1, t: 'non-IID' },
    { re: /\bderiva\b|client drift/i, c: 1, t: 'client drift' },
    { re: /desbalance\w*|label skew|sesgo de etiquetas/i, c: 1, t: 'label skew' }
  ],
  evalTerms: ['accuracy', 'CIFAR-10', 'FEMNIST'],
  keyTerms: [
    [/\b(federated learning|federated optimi[sz]ation|federated|aprendizaje federado|federad[oa]s?)\b/gi, 'c1'],
    [/\b(non-IID|no IID|heterogene\w*|heterog[eé]ne\w*|client drift|deriva|label skew|feature shift|personali[sz]\w*|regulari[sz]\w*|distillation|destilaci[oó]n|control variates|proximal)\b/gi, 'c2'],
    [/\b(backdoor|attacks?|ataques?|privacy|privacidad|secure aggregation|agregaci[oó]n segura|gradient inversion|inversi[oó]n de gradientes)\b/gi, 'ex']
  ],
  papers: [
    ['fedavg', 'McMahan', 2017, 'Communication-Efficient Learning of Deep Networks from Decentralized Data', 'AISTATS', 'conf', 18000, 'arXiv', 'Agregación / optimización del servidor',
      { archEn: 'federated averaging of locally trained models (FedAvg)', archEs: 'el promedio federado de modelos entrenados localmente (FedAvg)', dataset: 'MNIST y Shakespeare', datasetEn: 'MNIST and Shakespeare' }],
    ['fedprox', 'Li', 2020, 'Federated Optimization in Heterogeneous Networks', 'MLSys', 'conf', 6000, 'arXiv', 'Regularización local',
      { archEn: 'a proximal term that keeps local models close to the global one (FedProx)', archEs: 'un término proximal que mantiene los modelos locales cerca del global (FedProx)', dataset: 'LEAF (FEMNIST y Sent140)', datasetEn: 'LEAF (FEMNIST and Sent140)' }],
    ['scaffold', 'Karimireddy', 2020, 'SCAFFOLD: Stochastic Controlled Averaging for Federated Learning', 'ICML', 'conf', 3500, 'arXiv', 'Corrección de deriva',
      { archEn: 'control variates that correct client drift (SCAFFOLD)', archEs: 'variables de control que corrigen la deriva de los clientes (SCAFFOLD)', dataset: 'EMNIST' }],
    ['zhao18', 'Zhao', 2018, 'Federated Learning with Non-IID Data', 'arXiv', 'preprint', 3500, 'arXiv', 'Destilación / datos compartidos',
      { archEn: 'a small globally shared dataset that reduces weight divergence', archEs: 'un pequeño conjunto de datos compartido globalmente que reduce la divergencia de pesos', dataset: 'CIFAR-10 y KWS', datasetEn: 'CIFAR-10 and KWS' }],
    ['fedavgm', 'Hsu', 2019, 'Measuring the Effects of Non-Identical Data Distribution for Federated Visual Classification', 'arXiv', 'preprint', 1100, 'arXiv', 'Agregación / optimización del servidor',
      { archEn: 'server momentum (FedAvgM) and a Dirichlet protocol to simulate non-IID clients', archEs: 'el momento en el servidor (FedAvgM) y un protocolo de Dirichlet para simular clientes no IID', dataset: 'CIFAR-10' }],
    ['fednova', 'Wang', 2020, 'Tackling the Objective Inconsistency Problem in Heterogeneous Federated Optimization', 'NeurIPS', 'conf', 1100, 'arXiv', 'Agregación / optimización del servidor',
      { archEn: 'normalised averaging of local updates (FedNova)', archEs: 'el promedio normalizado de las actualizaciones locales (FedNova)', dataset: 'CIFAR-10 no IID', datasetEn: 'non-IID CIFAR-10' }],
    ['pfedme', 'T. Dinh', 2020, 'Personalized Federated Learning with Moreau Envelopes', 'NeurIPS', 'conf', 900, 'arXiv', 'Personalización',
      { archEn: 'personalised models regularised with Moreau envelopes (pFedMe)', archEs: 'modelos personalizados regularizados con envolventes de Moreau (pFedMe)', dataset: 'MNIST y datos sintéticos', datasetEn: 'MNIST and synthetic data' }],
    ['feddf', 'Lin', 2020, 'Ensemble Distillation for Robust Model Fusion in Federated Learning', 'NeurIPS', 'conf', 900, 'arXiv', 'Destilación / datos compartidos',
      { archEn: 'server-side ensemble distillation on unlabelled data (FedDF)', archEs: 'la destilación de conjuntos en el servidor con datos sin etiquetar (FedDF)', dataset: 'CIFAR-10/100' }],
    ['moon', 'Li', 2021, 'Model-Contrastive Federated Learning', 'CVPR', 'conf', 1400, 'arXiv', 'Regularización local',
      { authors: 'Qinbin Li, Bingsheng He, Dawn Song', archEn: 'a model-level contrastive loss between local and global representations (MOON)', archEs: 'una pérdida contrastiva entre las representaciones local y global (MOON)', dataset: 'CIFAR-10/100 y Tiny-ImageNet (Dirichlet)', datasetEn: 'CIFAR-10/100 and Tiny-ImageNet (Dirichlet)' }],
    ['fedbn', 'Li', 2021, 'FedBN: Federated Learning on Non-IID Features via Local Batch Normalization', 'ICLR', 'conf', 800, 'arXiv', 'Personalización',
      { short: 'Li 2021b', who: 'Li, 2021b', archEn: 'local batch normalisation layers kept out of averaging (FedBN)', archEs: 'capas de normalización por lotes locales que no se promedian (FedBN)', dataset: 'Digits-Five y Office-Caltech', datasetEn: 'Digits-Five and Office-Caltech', resp: ['ok', 'Aborda el sesgo de rasgos (feature shift), un tipo de dato no IID.'] }],
    ['feddyn', 'Acar', 2021, 'Federated Learning Based on Dynamic Regularization', 'ICLR', 'conf', 700, 'arXiv', 'Regularización local',
      { archEn: 'a dynamic regulariser that aligns local and global optima (FedDyn)', archEs: 'un regularizador dinámico que alinea los óptimos locales con el global (FedDyn)', dataset: 'CIFAR-10/100 y Shakespeare', datasetEn: 'CIFAR-10/100 and Shakespeare' }],
    ['fedrep', 'Collins', 2021, 'Exploiting Shared Representations for Personalized Federated Learning', 'ICML', 'conf', 700, 'arXiv', 'Personalización',
      { archEn: 'a shared representation with personalised local heads (FedRep)', archEs: 'una representación compartida con cabezales locales personalizados (FedRep)', dataset: 'CIFAR-10/100 y FEMNIST', datasetEn: 'CIFAR-10/100 and FEMNIST' }],
    ['fedopt', 'Reddi', 2021, 'Adaptive Federated Optimization', 'ICLR', 'conf', 1500, 'arXiv', 'Agregación / optimización del servidor',
      { archEn: 'adaptive server optimisers (FedAdam, FedYogi, FedAdagrad)', archEs: 'optimizadores adaptativos en el servidor (FedAdam, FedYogi, FedAdagrad)', dataset: 'CIFAR-10/100, EMNIST y Stack Overflow', datasetEn: 'CIFAR-10/100, EMNIST and Stack Overflow' }],
    ['fedgen', 'Zhu', 2021, 'Data-Free Knowledge Distillation for Heterogeneous Federated Learning', 'ICML', 'conf', 650, 'arXiv', 'Destilación / datos compartidos',
      { archEn: 'a server-side generator that distils knowledge without data (FedGen)', archEs: 'un generador en el servidor que destila conocimiento sin datos (FedGen)', dataset: 'MNIST, EMNIST y CelebA', datasetEn: 'MNIST, EMNIST and CelebA' }],
    ['zhu21', 'Zhu', 2021, 'Federated learning on non-IID data: A survey', 'Neurocomputing', 'journal', 700, 'arXiv', 'Otra',
      Object.assign({ short: 'Zhu 2021b', who: 'Zhu, 2021b', archEn: 'a survey of federated learning on non-IID data', archEs: 'una revisión del aprendizaje federado con datos no IID', resp: ['ok', 'Revisión centrada en los datos no IID y sus remedios.'] }, REV)],
    ['kairouz', 'Kairouz', 2021, 'Advances and Open Problems in Federated Learning', 'Foundations and Trends in Machine Learning', 'journal', 6000, 'arXiv', 'Otra',
      Object.assign({ archEn: 'a broad survey of open problems in federated learning', archEs: 'una revisión amplia de los problemas abiertos del aprendizaje federado', resp: ['q', 'Revisión general; los datos no IID son una de muchas secciones.'] }, REV)],
    ['silos', 'Li', 2022, 'Federated Learning on Non-IID Data Silos: An Experimental Study', 'IEEE ICDE', 'conf', 900, 'arXiv', 'Otra',
      { authors: 'Qinbin Li, Yiqun Diao, Quan Chen, Bingsheng He', archEn: 'a benchmark of FedAvg, FedProx, SCAFFOLD and FedNova under several non-IID settings', archEs: 'una comparación de FedAvg, FedProx, SCAFFOLD y FedNova en varios escenarios no IID', dataset: '9 conjuntos (NIID-Bench)', datasetEn: '9 datasets (NIID-Bench)', verbEn: 'compares', verbEs: 'compara', resp: ['ok', 'Compara las técnicas principales en los mismos escenarios no IID.'] }],
    ['fedlc', 'Zhang', 2022, 'Federated Learning with Label Distribution Skew via Logits Calibration', 'ICML', 'conf', 200, 'arXiv', 'Regularización local',
      { archEn: 'logit calibration for label distribution skew (FedLC)', archEs: 'la calibración de logits ante el sesgo en la distribución de etiquetas (FedLC)', dataset: 'CIFAR-10/100 y SVHN', datasetEn: 'CIFAR-10/100 and SVHN' }],
    ['fedproto', 'Tan', 2022, 'FedProto: Federated Prototype Learning across Heterogeneous Clients', 'AAAI', 'conf', 400, 'arXiv', 'Personalización',
      { archEn: 'class prototypes exchanged instead of gradients (FedProto)', archEs: 'prototipos de clase intercambiados en lugar de gradientes (FedProto)', dataset: 'MNIST, FEMNIST y CIFAR-10', datasetEn: 'MNIST, FEMNIST and CIFAR-10', resp: ['q', 'Se centra en clientes con modelos distintos, además de datos no IID.'] }],
    ['feddecorr', 'Shi', 2023, 'Towards Understanding and Mitigating Dimensional Collapse in Heterogeneous Federated Learning', 'ICLR', 'conf', 110, 'arXiv', 'Regularización local',
      { archEn: 'a decorrelation regulariser that prevents dimensional collapse (FedDecorr)', archEs: 'un regularizador de decorrelación que evita el colapso dimensional (FedDecorr)', dataset: 'CIFAR-10/100 y Tiny-ImageNet', datasetEn: 'CIFAR-10/100 and Tiny-ImageNet' }],
    ['fedala', 'Zhang', 2023, 'FedALA: Adaptive Local Aggregation for Personalized Federated Learning', 'AAAI', 'conf', 150, 'locked', 'Personalización',
      { archEn: 'adaptive local aggregation of the global model in each client (FedALA)', archEs: 'la agregación local adaptativa del modelo global en cada cliente (FedALA)', dataset: 'CIFAR-10/100 y Tiny-ImageNet', datasetEn: 'CIFAR-10/100 and Tiny-ImageNet' }],
    ['ye23', 'Ye', 2023, 'Heterogeneous Federated Learning: State-of-the-art and Research Challenges', 'ACM Computing Surveys', 'journal', 250, 'arXiv', 'Otra',
      Object.assign({ archEn: 'a survey of heterogeneous federated learning', archEs: 'una revisión del aprendizaje federado heterogéneo', resp: ['ok', 'Revisión reciente de la heterogeneidad de datos y de modelos.'] }, REV)],
    ['leaf', 'Caldas', 2018, 'LEAF: A Benchmark for Federated Settings', 'arXiv', 'preprint', 1100, 'arXiv', 'Otra',
      { archEn: 'a benchmark of naturally partitioned federated datasets', archEs: 'un conjunto de datos federados con particiones naturales', dataset: 'LEAF', metric: '—', taskEn: 'federated benchmarking', taskEs: 'la evaluación del aprendizaje federado', verbEn: 'presents', verbEs: 'presenta', resp: ['q', 'Presenta datos de evaluación, no una técnica.'] }],
    ['fedclin', 'FedClin', 2025, 'Federated learning across hospitals with non-IID clinical data', 'Repositorio institucional', 'thesis', 0, 'PDF', 'Personalización',
      { authors: 'Tesis de maestría (ejemplo ficticio)', archEn: 'FedProx and FedBN across simulated hospital silos', archEs: 'FedProx y FedBN entre hospitales simulados', dataset: 'registros clínicos simulados', datasetEn: 'simulated clinical records', metric: 'AUC', verbEn: 'compares', verbEs: 'compara', resp: ['ok', 'Compara técnicas para datos no IID entre hospitales.'], lim: ['Datos simulados y solo cuatro clientes.', 'Simulated data and only four clients.'] }],
    ['dlg', 'Zhu', 2019, 'Deep Leakage from Gradients', 'NeurIPS', 'conf', 1700, 'arXiv', 'Otra',
      { archEn: 'a gradient inversion attack that reconstructs training data', archEs: 'un ataque de inversión de gradientes que reconstruye los datos de entrenamiento', dataset: 'CIFAR-100 y LFW', datasetEn: 'CIFAR-100 and LFW', metric: 'MSE', taskEn: 'privacy attacks', taskEs: 'los ataques a la privacidad', resp: OFF('Trata ataques a la privacidad, fuera del alcance.') }],
    ['backdoor', 'Bagdasaryan', 2020, 'How To Backdoor Federated Learning', 'AISTATS', 'conf', 1700, 'arXiv', 'Otra',
      { archEn: 'a model-replacement backdoor attack', archEs: 'un ataque de puerta trasera por reemplazo del modelo', dataset: 'CIFAR-10 y Reddit', datasetEn: 'CIFAR-10 and Reddit', metric: 'éxito del ataque', metricEn: 'attack success rate', taskEn: 'backdoor attacks', taskEs: 'los ataques de puerta trasera', resp: OFF('Trata ataques, fuera del alcance.') }],
    ['secagg', 'Bonawitz', 2017, 'Practical Secure Aggregation for Privacy-Preserving Machine Learning', 'ACM CCS', 'conf', 3200, 'PDF', 'Otra',
      { archEn: 'a secure aggregation protocol for federated updates', archEs: 'un protocolo de agregación segura para las actualizaciones federadas', dataset: 'simulación', datasetEn: 'simulation', metric: 'costo de comunicación', metricEn: 'communication cost', taskEn: 'secure aggregation', taskEs: 'la agregación segura', resp: OFF('Trata privacidad y seguridad, fuera del alcance.') }],
    ['fedbabu', 'Oh', 2022, 'FedBABU: Toward Enhanced Representation for Federated Image Classification', 'ICLR', 'conf', 250, 'arXiv', 'Personalización',
      { archEn: 'training only the body with a fixed random head, then fine-tuning the head per client (FedBABU)', archEs: 'entrenar solo el cuerpo con un cabezal aleatorio fijo y luego ajustar el cabezal en cada cliente (FedBABU)', dataset: 'CIFAR-100 no IID', datasetEn: 'non-IID CIFAR-100' }],
    ['fedexp', 'Jhunjhunwala', 2023, 'FedExP: Speeding Up Federated Averaging via Extrapolation', 'ICLR', 'conf', 60, 'arXiv', 'Agregación / optimización del servidor',
      { archEn: 'an adaptive server step size based on extrapolation (FedExP)', archEs: 'un paso adaptativo en el servidor basado en extrapolación (FedExP)', dataset: 'EMNIST y CIFAR-10', datasetEn: 'EMNIST and CIFAR-10' }],
    ['lyu22', 'Lyu', 2022, 'Privacy and Robustness in Federated Learning: Attacks and Defenses', 'IEEE Transactions on Neural Networks and Learning Systems', 'journal', 500, 'arXiv', 'Otra',
      Object.assign({ archEn: 'a survey of attacks and defenses in federated learning', archEs: 'una revisión de ataques y defensas en aprendizaje federado', taskEn: 'attacks on federated learning', taskEs: 'los ataques al aprendizaje federado', resp: OFF('Trata ataques y defensas, fuera del alcance.') }, REV)],
    ['soteria', 'Sun', 2021, 'Soteria: Provable Defense Against Privacy Leakage in Federated Learning from Representation Perspective', 'CVPR', 'conf', 250, 'arXiv', 'Otra',
      { archEn: 'perturbing data representations to defend against gradient inversion (Soteria)', archEs: 'la perturbación de las representaciones para defenderse de la inversión de gradientes (Soteria)', dataset: 'MNIST y CIFAR-10', datasetEn: 'MNIST and CIFAR-10', metric: 'calidad de la reconstrucción', metricEn: 'reconstruction quality', taskEn: 'privacy defenses', taskEs: 'la defensa de la privacidad', resp: OFF('Trata privacidad, fuera del alcance.') }]
  ],
  authorLinks: [['moon', 'silos'], ['fedavg', 'secagg'], ['fedavg', 'kairouz'], ['fedprox', 'scaffold'], ['fedgen', 'feddf'], ['fedala', 'fedlc'], ['zhu21', 'fedgen']],
  notes: {
    fedavg: 'Incluir: ◆ fundacional (FedAvg), línea base de todos los estudios; aceptado por el asesor.',
    fedprox: 'Incluir: ◆ fundacional (FedProx); primera respuesta directa a la heterogeneidad.',
    kairouz: 'Dudoso · Tema: revisión general; los datos no IID son una sección.',
    fedproto: 'Dudoso · Tema: clientes con modelos distintos, no solo datos no IID.',
    fedclin: 'Dudoso · Calidad: tesis de maestría; consultar al asesor si se acepta.',
    zhao18: 'Descartar · Tipo: preprint sin revisión por pares.',
    fedavgm: 'Descartar · Tipo: preprint sin revisión por pares.',
    dlg: 'Descartar · Tema: ataques a la privacidad.'
  },
  rel: {
    moon: { ref: ['fedavg', 'fedprox', 'scaffold', 'fednova', 'zhao18', 'fedavgm'], cit: ['silos', 'fedlc', 'feddecorr', 'fedclin'], sim: ['feddyn'], aut: [] },
    silos: { ref: ['moon', 'fedavg', 'fedprox', 'scaffold', 'fednova', 'leaf'], cit: ['ye23', 'fedclin'], sim: ['zhu21'], aut: [] },
    fedprox: { ref: ['fedavg'], cit: ['moon', 'silos', 'feddyn'], sim: [], aut: [] }
  },
  col: {
    moon: 'inc', silos: 'inc', fedbn: 'inc', feddyn: 'inc', fedrep: 'inc', fedopt: 'inc', fedlc: 'inc', feddecorr: 'inc', fedprox: 'inc', fedavg: 'inc',
    kairouz: 'dud', fedproto: 'dud', fedclin: 'dud',
    zhao18: 'des', fedavgm: 'des', dlg: 'des',
    zhu21: 'pre', fedgen: 'pre', ye23: 'pre'
  },
  base: ['fedbn', 'fedrep', 'fedopt', 'kairouz', 'fedproto', 'dlg'],
  seeds: [
    { id: 'moon', parent: 'root', date: '21 nov' },
    { id: 'silos', parent: 'moon', date: '22 nov' },
    { id: 'fedprox', parent: 'silos', date: '22 nov' }
  ],
  results: [
    { id: 'moon', src: 'SIG' }, { id: 'silos', src: 'SI' }, { id: 'fedbn', src: 'SG' },
    { id: 'fedala', src: 'S' }, { id: 'fedbabu', src: 'IG' }, { id: 'fedexp', src: 'I' },
    { id: 'lyu22', src: 'S', out: 'ataques' }, { id: 'soteria', src: 'I', out: 'privacidad' }
  ],
  initialResults: { moon: 'pre', silos: 'pre', fedbn: 'pre', fedala: 'sin', fedbabu: 'sin', fedexp: 'sin', lyu22: 'des:Tema', soteria: 'des:Tema' },
  duplicates: [['SIG', 'moon'], ['SI', 'silos'], ['SG', 'fedbn']],
  areaTerms: ['federated optimization', 'collaborative learning', 'decentralized learning', 'FL'],
  termGain: { 'collaborative learning': 6, 'decentralized learning': 8, 'FL': 10 },
  keyPapers: ['fedavg', 'fedprox', 'scaffold', 'moon'],
  examples: [
    {
      q: '¿Qué técnicas de aprendizaje federado reducen el efecto de los datos no IID entre clientes?',
      concepts: [
        { terms: ['federated learning', 'federated optimization'] },
        { name: 'Datos', terms: ['non-IID', 'data heterogeneity', 'client drift'], op: 'AND' }
      ],
      extraNot: [],
      suggest: [
        ['collaborative learning', '0'], ['decentralized learning', '0'],
        ['label skew', '1'], ['feature shift', '1'], ['statistical heterogeneity', '1'],
        ['personalization', 'own'], ['regularization', 'own'],
        ['differential privacy', 'not'], ['backdoor attack', 'not'], ['blockchain', 'not']
      ]
    },
    {
      q: '¿Cómo se comparan la personalización y la corrección de deriva en aprendizaje federado no IID, sin ataques?',
      concepts: [
        { terms: ['federated learning', 'personalized federated learning'] },
        { name: 'Datos', terms: ['non-IID', 'client drift'], op: 'AND' }
      ],
      extraNot: ['blockchain'],
      suggest: [
        ['federated optimization', '0'],
        ['label skew', '1'], ['feature shift', '1'],
        ['SCAFFOLD', 'own'], ['FedProx', 'own'], ['FedRep', 'own'], ['Dirichlet', 'own'],
        ['differential privacy', 'not']
      ]
    },
    {
      q: '¿Qué métodos de aprendizaje federado con datos no IID se publicaron en los últimos 3 años?',
      concepts: [
        { terms: ['federated learning', 'federated optimization'] },
        { name: 'Datos', terms: ['non-IID'], op: 'AND' }
      ],
      extraNot: [],
      suggest: [
        ['decentralized learning', '0'],
        ['label skew', '1'], ['feature shift', '1'], ['client drift', '1'],
        ['survey', 'own'],
        ['backdoor attack', 'not']
      ]
    }
  ],
  state: { locked: 'fedala', advDud: 'fedclin', foundational: 'fedavg', lecCur: 'zhu21' }
};
