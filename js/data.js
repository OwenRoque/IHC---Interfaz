import { RAW_EXTRA, AUTHOR_LINKS } from './data_extra.js';

// Datos simulados del prototipo.
// Títulos, años, medios y citas aproximadas de papers reales sobre separación de fuentes musicales;
// los textos de las secciones, las respuestas de la IA, las conexiones y los conteos son SIMULADOS.

export const QUESTION = '¿Qué arquitecturas de aprendizaje profundo separan mejor las fuentes musicales?';
export const TOPIC = 'Separación de fuentes musicales';

// kind: conf | journal | workshop | thesis | preprint
const RAW = [
  ['lu', 'Lu', 2023, 'Music Source Separation with Band-Split RoPE Transformer', 'IEEE ICASSP', 'conf', 149, 'arXiv', 'Transformer',
    { authors: 'Wei-Tsung Lu, Ju-Chiang Wang, Qiuqiang Kong, Yun-Ning Hung', archEn: 'a band-split Transformer with rotary position embedding (BS-RoFormer)', archEs: 'un Transformer por bandas con codificación de posición rotatoria (BS-RoFormer)', dataset: 'MUSDB18-HQ' }],
  ['luo', 'Luo', 2023, 'Music Source Separation With Band-Split RNN', 'IEEE/ACM TASLP', 'journal', 333, 'arXiv', 'RNN',
    { authors: 'Yi Luo, Jianwei Yu', archEn: 'a band-split recurrent network (BSRNN)', archEs: 'una red recurrente por bandas (BSRNN)', dataset: 'MUSDB18-HQ' }],
  ['rouard', 'Rouard', 2022, 'Hybrid Transformers for Music Source Separation', 'IEEE ICASSP', 'conf', 424, 'PDF', 'Híbrida',
    { authors: 'Simon Rouard, Francisco Massa, Alexandre Défossez', archEn: 'a hybrid Transformer Demucs that combines spectrogram and waveform branches', archEs: 'un Demucs híbrido con Transformer que combina ramas de espectrograma y de onda', dataset: 'MUSDB18-HQ' }],
  ['defossez', 'Défossez', 2019, 'Music Source Separation in the Waveform Domain', 'arXiv', 'preprint', 440, 'arXiv', 'CNN / U-Net',
    { authors: 'Alexandre Défossez, Nicolas Usunier, Léon Bottou, Francis Bach', archEn: 'a convolutional encoder–decoder in the waveform domain (Demucs)', archEs: 'un codificador–decodificador convolucional en el dominio de la onda (Demucs)', dataset: 'MUSDB18' }],
  ['wang23', 'Wang', 2023, 'Mel-Band RoFormer for Music Source Separation', 'arXiv', 'preprint', 60, 'arXiv', 'Transformer',
    { archEn: 'a RoFormer that splits the spectrum into Mel bands', archEs: 'un RoFormer que divide el espectro en bandas Mel', dataset: 'MUSDB18-HQ' }],
  ['bai', 'Bai', 2024, 'A Two-Stage Band-Split Mamba-2 Network For Music Separation', 'arXiv', 'preprint', 7, 'arXiv', 'Mamba',
    { authors: 'Jinglin Bai, Yuan Fang, Jiajie Wang, Xueliang Zhang', archEn: 'a two-stage band-split network built on Mamba-2 blocks', archEs: 'una red por bandas en dos etapas con bloques Mamba-2', dataset: 'MUSDB18-HQ' }],
  ['grais', 'Grais', 2014, 'Deep neural networks for single channel source separation', 'IEEE ICASSP', 'conf', 180, 'PDF', 'Otra',
    { authors: 'Emad M. Grais, Mehmet Umut Sen, Hakan Erdogan', archEn: 'fully connected deep neural networks applied to spectrogram frames', archEs: 'redes neuronales profundas densas aplicadas a tramas del espectrograma', dataset: 'mezclas de voz y música', datasetEn: 'speech and music mixtures',
      resp: ['q', 'Precursor: aplica redes densas a la separación monocanal; no compara arquitecturas actuales.'], lim: ['Solo dos fuentes y una red pequeña (inferencia).', 'Only two sources and a small network.'] }],
  ['kimmdx', 'Kim', 2021, 'KUIELab-MDX-Net: A Two-Stream Neural Network for Music Demixing', 'MDX Workshop', 'workshop', 60, 'arXiv', 'CNN / U-Net',
    { archEn: 'a two-stream network that combines TFC-TDF U-Nets with a waveform model', archEs: 'una red de dos flujos que combina U-Nets TFC-TDF con un modelo de onda', dataset: 'MDXDB21' }],
  ['kong', 'Kong', 2023, 'Universal Source Separation with Weakly Labelled Data', 'arXiv', 'preprint', 68, 'arXiv', 'CNN / U-Net',
    { archEn: 'a query-conditioned ResUNet trained with weakly labelled data', archEs: 'una ResUNet condicionada por consulta y entrenada con datos débilmente etiquetados', dataset: 'MUSDB18', taskEn: 'universal sound separation', taskEs: 'la separación universal de sonidos',
      resp: ['ok', 'Evalúa la separación musical además de otros sonidos.'], lim: ['Etiquetas débiles: menos precisa que modelos dedicados a música (inferencia).', 'Weak labels make it less precise than music-specific models.'] }],
  ['wang24', 'Wang', 2024, 'Mel-RoFormer for Vocal Separation and Vocal Melody Transcription', 'ISMIR', 'conf', 23, 'arXiv', 'Transformer',
    { archEn: 'a Mel-band RoFormer trained for vocal separation and melody transcription', archEs: 'un RoFormer por bandas Mel entrenado para separar la voz y transcribir la melodía', dataset: 'voz', datasetEn: 'vocal stems', taskEn: 'vocal separation and vocal melody transcription', taskEs: 'la separación de voz y la transcripción de melodía',
      resp: ['q', 'Centrado en separar la voz y transcribir la melodía.'], lim: ['Solo voz.', 'Vocals only.'] }],
  ['zang', 'Zang', 2025, 'MSRBench: A Benchmarking Dataset for Music Source Restoration', 'arXiv', 'preprint', 13, 'arXiv', 'Otra',
    { archEn: 'a benchmark dataset for music source restoration', archEs: 'un conjunto de referencia para restaurar fuentes musicales', dataset: 'MSRBench', taskEn: 'music source restoration', taskEs: 'la restauración de fuentes musicales', resp: ['x', 'Trata la restauración, que está fuera del alcance.'] }],
  ['wu', 'Wu', 2026, 'SubRoformer: Subband Time-Domain Representation for Music Source Separation', 'arXiv', 'preprint', 0, 'arXiv', 'Transformer',
    { archEn: 'a RoFormer operating on subband time-domain representations', archEs: 'un RoFormer sobre representaciones por subbandas en el tiempo', dataset: 'MUSDB18-HQ' }],
  ['yao', 'Yao', 2025, 'TFSWA-ResUNet: music source separation with time–frequency sequence and shifted window attention-based ResUNet', 'EURASIP JASP', 'journal', 1, 'PDF', 'CNN / U-Net',
    { archEn: 'a ResUNet with time–frequency sequence modelling and shifted-window attention', archEs: 'una ResUNet con modelado de secuencias tiempo–frecuencia y atención por ventanas desplazadas', dataset: 'MUSDB18-HQ' }],
  ['moises', 'Moises-Light', 2025, 'Moises-Light: Resource-efficient Band-split U-Net for Music Source Separation', 'IEEE WASPAA', 'conf', 1, 'arXiv', 'CNN / U-Net',
    { authors: 'Yun-Ning Hung, Igor Gadelha Pereira, +1', archEn: 'a resource-efficient band-split U-Net', archEs: 'una U-Net por bandas eficiente en recursos', dataset: 'MUSDB18-HQ' }],
  ['scnet', 'Tong', 2024, 'SCNet: Sparse Compression Network for Music Source Separation', 'IEEE ICASSP', 'conf', 30, 'arXiv', 'CNN / U-Net',
    { archEn: 'a sparse compression encoder–decoder network', archEs: 'una red codificador–decodificador de compresión dispersa', dataset: 'MUSDB18-HQ' }],
  ['stoter', 'Stöter', 2019, 'Open-Unmix – A Reference Implementation for Music Source Separation', 'JOSS', 'journal', 120, 'PDF', 'RNN',
    { archEn: 'an LSTM-based reference implementation', archEs: 'una implementación de referencia basada en LSTM', dataset: 'MUSDB18' }],
  ['hybrid21', 'Défossez', 2021, 'Hybrid Spectrogram and Waveform Source Separation', 'MDX Workshop', 'workshop', 150, 'arXiv', 'Híbrida',
    { archEn: 'a hybrid Demucs with spectrogram and waveform branches', archEs: 'un Demucs híbrido con ramas de espectrograma y de onda', dataset: 'MUSDB18-HQ' }],
  ['fabbro', 'Fabbro', 2024, 'The Sound Demixing Challenge 2023 – Music Demixing Track', 'TISMIR', 'journal', 40, 'PDF', 'Híbrida',
    { archEn: 'the systems submitted to a music demixing challenge', archEs: 'los sistemas presentados a un reto de separación musical', dataset: 'MDXDB21', verbEn: 'reviews', verbEs: 'revisa' }],
  ['uhlich', 'Uhlich', 2024, 'The Sound Demixing Challenge 2023 – Cinematic Demixing Track', 'TISMIR', 'journal', 12, 'PDF', 'Otra',
    { archEn: 'the systems submitted to a cinematic demixing challenge', archEs: 'los sistemas presentados a un reto de separación cinematográfica', dataset: 'DnR', taskEn: 'cinematic audio separation (dialogue, music, effects)', taskEs: 'la separación de audio cinematográfico (diálogo, música, efectos)', verbEn: 'reviews', verbEs: 'revisa', resp: ['x', 'Separa diálogo, música y efectos: fuera de la pregunta.'] }],
  ['mitsu', 'Mitsufuji', 2022, 'Music Demixing Challenge 2021', 'Frontiers in Signal Processing', 'journal', 70, 'PDF', 'Híbrida',
    { archEn: 'the top systems of a music demixing challenge evaluated on a common hidden test set', archEs: 'los mejores sistemas de un reto de separación musical evaluados sobre un mismo conjunto oculto', dataset: 'MDXDB21', verbEn: 'compares', verbEs: 'compara',
      resp: ['ok', 'Compara los sistemas ganadores del reto sobre un mismo conjunto.'], lim: ['Conjunto de prueba oculto: difícil de reproducir.', 'The hidden test set is hard to reproduce.'] }],
  ['drum', 'Drumamba', 2024, 'Drumamba: extending Demucs with Mamba blocks for drum music source separation in the waveform domain', 'FH JOANNEUM', 'thesis', 0, 'PDF', 'Mamba',
    { authors: 'Tesis de maestría', archEn: 'Demucs extended with Mamba blocks', archEs: 'Demucs extendido con bloques Mamba', dataset: 'MUSDB18', taskEn: 'drum source separation', taskEs: 'la separación de batería',
      resp: ['ok', 'Separa batería con bloques Mamba sobre Demucs.'], lim: ['Solo evalúa batería.', 'Only drums are evaluated.'] }],
  ['rt', 'Venkatesh', 2024, 'Real-Time Low-Latency Music Source Separation Using Hybrid Spectrogram-TasNet', 'IEEE ICASSP', 'conf', 5, 'PDF', 'Híbrida',
    { archEn: 'a hybrid spectrogram and TasNet model designed for low latency', archEs: 'un modelo híbrido de espectrograma y TasNet diseñado para baja latencia', dataset: 'MUSDB18', taskEn: 'real-time music source separation', taskEs: 'la separación de fuentes musicales en tiempo real',
      resp: ['q', 'Prioriza la latencia sobre la calidad de separación.'], lim: ['Compromiso entre calidad y latencia.', 'Trade-off between quality and latency.'] }],
  ['cmp', 'Ahmadi et al.', 2024, 'Comparative Evaluation of Fine-Tuned Hybrid Transformer and Band-Split Recurrent Neural Networks for Music Source Separation', 'APSIPA ASC', 'conf', 1, 'locked', 'Híbrida',
    { archEn: 'fine-tuned HT Demucs and BSRNN models', archEs: 'modelos HT Demucs y BSRNN ajustados', dataset: 'MoisesDB', verbEn: 'compares', verbEs: 'compara' }],
  ['lasaft', 'Choi', 2021, 'LaSAFT: Latent Source Attentive Frequency Transformation for Conditioned Source Separation', 'IEEE ICASSP', 'conf', 60, 'arXiv', 'CNN / U-Net',
    { archEn: 'a conditioned U-Net with latent source attentive frequency transformations', archEs: 'una U-Net condicionada con transformaciones de frecuencia atentas a la fuente', dataset: 'MUSDB18', taskEn: 'conditioned source separation', taskEs: 'la separación de fuentes condicionada' }],
  ['flow', 'Zhu', 2022, 'Music Source Separation with Generative Flow', 'IEEE Signal Processing Letters', 'journal', 20, 'arXiv', 'Otra',
    { archEn: 'source-specific generative flow models used as priors', archEs: 'modelos de flujo generativo por fuente usados como prior', dataset: 'MUSDB18' }],
  ['liu', 'Liu', 2025, 'Edge-Deployed Band-Split Rotary Position Encoding Transformer for Ultra-Low-SNR UAV Speech Enhancement', 'Drones', 'journal', 3, 'PDF', 'Transformer',
    { archEn: 'a band-split RoPE Transformer for speech enhancement', archEs: 'un Transformer por bandas para realzar voz', dataset: 'UAV speech', taskEn: 'speech enhancement', taskEs: 'el realce de voz', resp: ['x', 'Trata voz hablada, fuera del alcance.'] }],
  ['cheng', 'Cheng', 2026, 'STEB: A Speech-to-Speech Translation Expressiveness Benchmark for Evaluating Beyond Translation Fidelity', 'arXiv', 'preprint', 2, 'arXiv', 'Otra',
    { archEn: 'a benchmark for speech-to-speech translation', archEs: 'un conjunto de referencia para traducción de voz', dataset: 'STEB', taskEn: 'speech translation', taskEs: 'la traducción de voz', resp: ['x', 'Trata traducción de voz, fuera del alcance.'] }],
  ['henn', 'Hennequin', 2020, 'Spleeter: a fast and efficient music source separation tool with pre-trained models', 'JOSS', 'journal', 250, 'PDF', 'CNN / U-Net',
    { archEn: 'a U-Net based tool with pre-trained models', archEs: 'una herramienta basada en U-Net con modelos preentrenados', dataset: 'MUSDB18' }],
  ['cano', 'Cano', 2019, 'Musical Source Separation: An Introduction', 'IEEE Signal Processing Magazine', 'journal', 133, 'PDF', 'Otra',
    { archEn: 'an overview of musical source separation methods', archEs: 'una revisión de métodos de separación musical', dataset: '—', verbEn: 'reviews', verbEs: 'revisa' }],
  ['dttnet', 'Chen', 2024, 'DTTNet: Dual-Path TFC-TDF UNet for Music Source Separation', 'IEEE ICASSP', 'conf', 15, 'arXiv', 'CNN / U-Net',
    { archEn: 'a dual-path TFC-TDF U-Net', archEs: 'una U-Net TFC-TDF de doble ruta', dataset: 'MUSDB18-HQ' }],
  ['hung', 'Hung', 2022, 'Modeling Beats and Downbeats with a Time-Frequency Transformer', 'IEEE ICASSP', 'conf', 40, 'arXiv', 'Transformer',
    { archEn: 'a time–frequency Transformer for beat tracking', archEs: 'un Transformer tiempo–frecuencia para seguir pulsos', dataset: '—', taskEn: 'beat tracking', taskEs: 'el seguimiento de pulsos' }],
  ['lu23b', 'Lu', 2023, 'Multitrack Music Transcription with a Time-Frequency Perceiver', 'IEEE ICASSP', 'conf', 30, 'arXiv', 'Transformer',
    { archEn: 'a time–frequency Perceiver for multitrack transcription', archEs: 'un Perceiver tiempo–frecuencia para transcripción multipista', dataset: '—', taskEn: 'music transcription', taskEs: 'la transcripción musical' }],
  ['musfa', 'Wang', 2022, 'MuSFA: Improving Music Structural Function Analysis with Partially Labeled Data', 'arXiv', 'preprint', 10, 'arXiv', 'Otra',
    { archEn: 'a model for music structure analysis', archEs: 'un modelo de análisis de estructura musical', dataset: '—', taskEn: 'music structure analysis', taskEs: 'el análisis de estructura musical' }]
];

const TYPE = { conf: 'Conferencia', journal: 'Revista', workshop: 'Conferencia', thesis: 'Tesis', preprint: 'Preprint' };
export const PAPERS = {};
RAW.concat(RAW_EXTRA).forEach(([id, au, year, title, venue, kind, cit, acc, arch, x]) => {
  PAPERS[id] = Object.assign({
    id, who: `${au}, ${year}`, short: `${au} ${year}`, title, year, venue, kind, type: TYPE[kind], lang: 'EN', cit, acc, arch,
    authors: au.includes('et al') ? au : `${au} et al.`, taskEn: 'music source separation', taskEs: 'la separación de fuentes musicales',
    verbEn: 'proposes', verbEs: 'propone', metric: 'SDR'
  }, x);
  const p = PAPERS[id];
  if (id === 'lu23b') { p.short = 'Lu 2023b'; p.who = 'Lu, 2023b'; }
  if (!p.datasetEn) p.datasetEn = p.dataset;
  if (!p.lim) p.lim = ['No declara una limitación clara; se infiere una evaluación en un solo conjunto.', 'No explicit limitation; evaluation on a single dataset is inferred.'];
  if (!p.resp) p.resp = ['ok', `Propone ${p.archEs}; se evalúa con ${p.metric} en ${p.dataset}.`];
});
// Notas de decisión ya tomadas (incluidos y descartados del ejemplo)
export const PRESET_NOTES = {
  lu: 'Incluir: arquitectura Transformer por bandas evaluada en MUSDB18-HQ.',
  luo: 'Incluir: referencia de las redes por bandas (BSRNN).',
  rouard: 'Incluir: modelo híbrido de referencia (HT Demucs).',
  defossez: 'Incluir: ◆ fundacional (Demucs); preprint aceptado por el asesor.',
  wang23: 'Incluir: variante Mel de BS-RoFormer; preprint aceptado por el asesor.',
  bai: 'Incluir: única propuesta con Mamba-2; preprint aceptado por el asesor.',
  kimmdx: 'Incluir: sistema destacado del reto MDX 2021.',
  yao: 'Incluir: ResUNet con atención por ventanas, revista con revisión.',
  moises: 'Incluir: U-Net por bandas eficiente; compara con BS-RoFormer.',
  scnet: 'Incluir: arquitectura de compresión dispersa (ICASSP).',
  hybrid21: 'Incluir: origen del Demucs híbrido.',
  fabbro: 'Incluir: compara sistemas del reto SDX 2023.',
  zang: 'Descartar · Tema: trata la restauración, no la separación.',
  wu: 'Descartar · Tipo: preprint sin revisión por pares.',
  stoter: 'Descartar · Año: 2019 fuera del alcance.',
  uhlich: 'Descartar · Tema: audio cinematográfico (diálogo y efectos).',
  drum: 'Dudoso · Calidad: tesis de maestría; consultar al asesor si se acepta.',
  rt: 'Dudoso · Tema: aporta a la latencia más que a la calidad de separación.',
  wang24: 'Dudoso · Tema: solo voz; útil si el capítulo incluye separación de voz.'
};

// Conteos de papers que existen en la colección pero no se modelan uno a uno
export const EXTRA = { inc: 6, des: 20, screenedDes: 166, saved: 32, found: 264, dups: 58 };

// Relaciones por semilla (vías): ← referencias, → lo citan, ≈ similares, 👤 mismo autor
export const REL = {
  lu: { ref: ['luo', 'defossez', 'rouard', 'grais', 'kimmdx', 'kong'], cit: ['wang23', 'bai', 'zang', 'wu', 'yao'], sim: ['moises', 'scnet'], aut: ['wang24'] },
  luo: { ref: ['defossez', 'stoter', 'hybrid21'], cit: ['fabbro', 'uhlich'], sim: ['mitsu'], aut: [] },
  bai: { ref: ['luo'], cit: [], sim: [], aut: [] },
  rouard: { ref: ['defossez', 'hybrid21', 'stoter', 'henn', 'cano'], cit: ['lu', 'scnet', 'dttnet', 'moises'], sim: ['kimmdx'], aut: [] }
};
export const ROUTES = { ref: ['←', 'Referencias'], cit: ['→', 'Lo citan'], sim: ['≈', 'Similares'], aut: ['·', 'Mismo autor'] };

// Estado inicial de la colección (simulado)
export const INITIAL_COL = {
  lu: 'inc', luo: 'inc', rouard: 'inc', defossez: 'inc', wang23: 'inc', bai: 'inc', kimmdx: 'inc', yao: 'inc', moises: 'inc', scnet: 'inc', hybrid21: 'inc', fabbro: 'inc',
  drum: 'dud', rt: 'dud', wang24: 'dud',
  zang: 'des', wu: 'des', stoter: 'des', uhlich: 'des',
  grais: 'pre', kong: 'pre', mitsu: 'pre'
};
export const INITIAL_ORIGIN = {
  lu: 'base', luo: 'base', rouard: 'base', defossez: 'base', wang23: 'base', bai: 'base', drum: 'base', rt: 'base',
  grais: 'lu', kimmdx: 'lu', kong: 'lu', zang: 'lu', wu: 'lu', yao: 'lu', moises: 'lu', scnet: 'lu', wang24: 'lu',
  stoter: 'luo', hybrid21: 'luo', fabbro: 'luo', uhlich: 'luo', mitsu: 'luo'
};
export const INITIAL_SEEDS = [
  { id: 'lu', parent: 'root', date: '21 nov', gain: 9 },
  { id: 'luo', parent: 'lu', date: '22 nov', gain: 5 },
  { id: 'bai', parent: 'luo', date: '22 nov', gain: 0 }
];

// Búsqueda en fuentes
export const SOURCES = [
  { id: 'S', name: 'Semantic Scholar', access: 'free', n: 120, of: 'de 1 240' },
  { id: 'I', name: 'IEEE Xplore', access: 'inst', n: 64, of: 'de 312' },
  { id: 'G', name: 'Google Scholar', access: 'free', n: 80, of: 'de ~3 400' },
  { id: 'C', name: 'Scopus', access: 'login', n: 0, of: '' },
  { id: 'A', name: 'arXiv', access: 'free', n: 0, of: '' }
];
export const RESULTS = [
  { id: 'lu', src: 'SIG' }, { id: 'luo', src: 'SI' }, { id: 'rouard', src: 'SG' },
  { id: 'cmp', src: 'S' }, { id: 'lasaft', src: 'IG' }, { id: 'flow', src: 'I' },
  { id: 'liu', src: 'S', topic: 'voz' }, { id: 'cheng', src: 'S', topic: 'voz' }
];
export const INITIAL_RESULTS = { lu: 'pre', luo: 'pre', rouard: 'pre', cmp: 'sin', lasaft: 'sin', flow: 'sin', liu: 'des:Tema', cheng: 'des:Tema' };
export const DUPLICATES = [['SIG', 'lu'], ['SI', 'luo'], ['SG', 'rouard']];
export const AREA_TERMS = ['music demixing', 'stem separation', 'MSS', 'source unmixing'];
export const TERM_GAIN = { 'stem separation': 6, 'MSS': 9, 'source unmixing': 2 };

// Preguntas de ejemplo de la búsqueda inicial y la consulta que la IA (simulada) genera para cada una.
// concepts: bloques unidos con AND (sinónimos OR); los términos de AREA_TERMS del Tema se guardan en st.terms.
// extraNot: exclusiones propias, además de las del criterio Excluir. suggest: bandeja de sugerencias, con el bloque
// al que suele ir cada término ('0' Tema, '1' Método, 'not' Excluir, 'own' sin bloque sugerido).
// Lo que la pregunta pide sobre los criterios (p. ej., «últimos 3 años») no va aquí: la IA lo propone y el tesista confirma.
export const QUESTION_EXAMPLES = [
  {
    q: '¿Qué arquitecturas de aprendizaje profundo separan mejor las fuentes musicales?',
    concepts: [
      { terms: ['music source separation', 'music demixing'] },
      { terms: ['deep learning', 'neural network', 'transformer*'], op: 'AND' }
    ],
    extraNot: [],
    suggest: [
      ['stem separation', '0'], ['MSS', '0'], ['source unmixing', '0'],
      ['U-Net', '1'], ['Demucs', '1'], ['RoFormer', '1'], ['convolutional', '1'],
      ['music generation', 'not'], ['speech enhancement', 'not'], ['singing voice synthesis', 'not']
    ]
  },
  {
    q: '¿Cómo se comparan los modelos U-Net y Transformer en la separación de stems, sin voz hablada?',
    concepts: [
      { terms: ['stem separation', 'music source separation'] },
      { terms: ['U-Net', 'transformer*'], op: 'AND' }
    ],
    extraNot: ['speech separation'],
    suggest: [
      ['vocal separation', '0'], ['drum separation', '0'], ['music demixing', '0'],
      ['Wave-U-Net', '1'], ['BS-RoFormer', '1'], ['Demucs', '1'], ['Conv-TasNet', '1'],
      ['MUSDB18', 'own'], ['SDR', 'own'],
      ['speech enhancement', 'not'], ['singing voice synthesis', 'not']
    ]
  },
  {
    q: '¿Qué métodos de desmezcla musical se publicaron en los últimos 3 años?',
    concepts: [
      { terms: ['music demixing', 'music source separation'] },
      { terms: [], op: 'AND' }
    ],
    extraNot: [],
    suggest: [
      ['Music Demixing Challenge', '0'], ['Sound Demixing Challenge', '0'], ['MSS', '0'],
      ['deep learning', '1'], ['neural network', '1'], ['transformer*', '1'], ['real-time', '1'], ['lightweight model', '1'],
      ['survey', 'own'],
      ['music generation', 'not'], ['restoration', 'not']
    ]
  }
];
export const KEY_PAPERS = ['lu', 'luo', 'defossez', 'kimmdx'];
export const SEARCH_LOG = [
  { src: 'S', v: 'v1', n: '120', of: 'de 1 240', diff: '' },
  { src: 'I', v: 'v1', n: '52', of: 'de 312', diff: '' },
  { src: 'G', v: 'v1', n: '80', of: 'de ~3 400', diff: '' },
  { src: 'I', v: 'v2', n: '+12', of: 'de 41', diff: '+ music demixing' }
];

// Preguntas de lectura (columnas): tipos texto | juicio | lista
export const QUESTIONS = {
  resp: { name: 'Responde a la pregunta', type: 'juicio', prompt: 'Lee el resumen, la introducción y las conclusiones. Indica si el paper aporta evidencia para responder la pregunta del tema: «¿Qué arquitecturas de aprendizaje profundo separan mejor las fuentes musicales?».\n\nResponde Sí si propone, evalúa o compara arquitecturas de aprendizaje profundo para separar fuentes en música (voz, batería, bajo u otros instrumentos) y reporta resultados cuantitativos.\nResponde Dudoso si trata la separación de fuentes de forma general, se centra en otro objetivo (latencia, transcripción, restauración) o evalúa una sola fuente.\nResponde No si trata solo voz hablada u otro tipo de audio, o si no usa aprendizaje profundo.\n\nJustifica en una oración y cita la frase del paper que respalda la respuesta.' },
  arq: { name: 'Arquitectura', type: 'lista', opts: ['Transformer', 'RNN', 'CNN / U-Net', 'Mamba', 'Híbrida', 'Otra'], prompt: 'Identifica la familia de la arquitectura principal que el paper propone o evalúa. Elige una opción de la lista:\n- Transformer: incluye RoFormer y variantes con atención.\n- RNN: LSTM, GRU, BSRNN.\n- CNN / U-Net: incluye Demucs, ResUNet y TasNet convolucional.\n- Mamba: modelos de espacio de estados.\n- Híbrida: combina dominios o familias (p. ej. espectrograma y forma de onda).\n- Otra: redes densas u otras.\n\nSi el paper compara varias, elige la del mejor resultado reportado. Describe la variante en pocas palabras y cita la sección del método.' },
  datos: { name: 'Datos y métrica', type: 'texto', prompt: 'Extrae el conjunto de datos usado para evaluar (p. ej. MUSDB18, MUSDB18-HQ, MoisesDB, MDXDB21) y la métrica principal (p. ej. SDR, cSDR, uSDR en dB).\n\nSi hay varias fuentes, reporta el promedio. Formato: «conjunto · métrica». Si el paper no reporta métricas, escribe «Sin métrica» y explica por qué. Cita la tabla o sección de resultados.' },
  cal: { name: 'Calidad del medio', type: 'juicio', prompt: 'Evalúa la calidad del medio de publicación.\n\nResponde Sí si se publicó en una revista o conferencia con revisión por pares reconocida en audio o procesamiento de señales (p. ej. IEEE ICASSP, IEEE/ACM TASLP, ISMIR, WASPAA, EURASIP, TISMIR).\nResponde Dudoso si es un taller, una tesis o un medio poco conocido en el área.\nResponde No si es un preprint sin revisión (arXiv) o una fuente sin proceso editorial.\n\nIndica en una oración el medio y el criterio aplicado.' },
  lim: { name: 'Limitación', type: 'texto', prompt: 'Resume en una oración la principal limitación del trabajo según los propios autores (discusión, conclusiones o trabajo futuro).\n\nSi los autores no la declaran, indica la más evidente del diseño experimental (p. ej. una sola fuente, un conjunto pequeño, sin comparación con el estado del arte) y marca que es una inferencia.' },
  sdr: { name: '¿Reporta SDR?', type: 'juicio', prompt: 'Indica si el paper reporta la métrica SDR (o sus variantes cSDR o uSDR) para al menos una fuente musical.\n\nResponde Sí si la reporta, Dudoso si usa una métrica equivalente sin nombrarla y No si no la reporta. Cita la tabla o la sección donde aparece.' },
  code: { name: '¿Código disponible?', type: 'juicio', prompt: 'Indica si los autores publican el código o los modelos entrenados (enlace a GitHub, Zenodo u otro repositorio).\n\nResponde Sí si hay un enlace público, Dudoso si dice que lo publicará y No si no lo menciona. Copia el enlace si existe.' },
  aporte: { name: 'Aporte principal', type: 'texto', prompt: 'Resume en una oración el aporte principal del paper frente a trabajos anteriores, usando los términos del propio paper. Cita la frase de la introducción o las conclusiones donde los autores lo declaran.' }
};
export const DEFAULT_COLS = ['resp', 'arq', 'datos', 'cal', 'lim'];
export const TEMPLATES = ['sdr', 'code', 'aporte'];
export const TYPE_LABEL = { texto: 'Texto libre', juicio: 'Sí / Dudoso / No', lista: 'Elegir de una lista' };

// Documento simulado por secciones (EN y ES). Cada oración puede ser evidencia de una pregunta.
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
export function documentFor(p, lang) {
  const en = lang === 'en';
  const S = (t, q) => ({ t, q: q || null });
  const ds = en ? p.datasetEn : p.dataset;
  const venueSentence = en ? `It was published in ${p.venue} (${p.year}).` : `Se publicó en ${p.venue} (${p.year}).`;
  return [
    { id: 'abs', title: en ? 'Abstract' : 'Resumen', paras: [[
      S(en ? `This paper ${p.verbEn} ${p.archEn} for ${p.taskEn}.` : `Este trabajo ${p.verbEs} ${p.archEs} para ${p.taskEs}.`, 'resp'),
      S(en ? `The approach is evaluated on ${p.datasetEn} using ${p.metric}.` : `El enfoque se evalúa en ${ds} con ${p.metric}.`),
      S(venueSentence, 'cal')
    ]] },
    { id: 'intro', title: en ? 'Introduction' : 'Introducción', paras: [[
      S(en ? `${cap(p.taskEn)} aims to recover individual sources, such as vocals, drums or bass, from a mixture.` : `${cap(p.taskEs)} busca recuperar fuentes individuales, como voz, batería o bajo, a partir de una mezcla.`),
      S(en ? 'Recent systems rely on deep learning models trained on multitrack datasets.' : 'Los sistemas recientes se basan en modelos de aprendizaje profundo entrenados con conjuntos multipista.'),
      S(en ? `The main contribution is ${p.archEn}.` : `El aporte principal es ${p.archEs}.`, 'aporte')
    ]] },
    { id: 'met', title: en ? 'Method' : 'Método', paras: [[
      S(en ? `The model is ${p.archEn}.` : `El modelo es ${p.archEs}.`, 'arq'),
      S(en ? 'Inputs are short excerpts of the mixture; outputs are estimates of each source.' : 'La entrada son fragmentos de la mezcla; la salida, una estimación de cada fuente.'),
      S(en ? 'Code and checkpoints are referenced in the paper.' : 'El paper hace referencia al código y a los modelos entrenados.', 'code')
    ]] },
    { id: 'res', title: en ? 'Results' : 'Resultados', table: true, paras: [[
      S(en ? `Experiments report ${p.metric} on ${p.datasetEn}.` : `Los experimentos reportan ${p.metric} en ${ds}.`, 'datos'),
      S(en ? 'A table compares the model with previous systems for each source.' : 'Una tabla compara el modelo con sistemas anteriores para cada fuente.', 'sdr')
    ]] },
    { id: 'con', title: en ? 'Conclusions' : 'Conclusiones', paras: [[
      S(en ? `The authors present ${p.archEn} as an option for ${p.taskEn}.` : `Los autores presentan ${p.archEs} como una opción para ${p.taskEs}.`),
      S(en ? `Limitation: ${p.lim[1]}` : `Limitación: ${p.lim[0]}`, 'lim')
    ]] }
  ];
}

// Respuestas simuladas de la IA para cada pregunta: [valor, justificación, sección citada]
export function answerFor(p, q, type, opts) {
  const qual = p.kind === 'preprint' ? ['x', `${p.venue}: preprint sin revisión por pares.`] : (p.kind === 'workshop' || p.kind === 'thesis') ? ['q', `${p.venue}: ${p.kind === 'thesis' ? 'tesis' : 'taller'}, sin revisión por pares externa.`] : ['ok', `${p.venue}, con revisión por pares.`];
  const base = {
    resp: [p.resp[0], p.resp[1], 'abs'],
    arq: [p.arch, cap(p.archEs) + '.', 'met'],
    datos: [`${p.dataset} · ${p.metric}`, '', 'res'],
    cal: [qual[0], qual[1], 'abs'],
    lim: [p.lim[0], '', 'con'],
    sdr: [p.dataset === '—' ? 'x' : 'ok', p.dataset === '—' ? 'No reporta métricas de separación.' : `Reporta SDR en ${p.dataset}.`, 'res'],
    code: [p.acc === 'arXiv' ? 'ok' : 'q', p.acc === 'arXiv' ? 'Enlaza un repositorio público.' : 'No se encontró un enlace explícito.', 'met'],
    aporte: [cap(p.archEs) + '.', '', 'intro']
  }[q];
  const nat = QUESTIONS[q] ? QUESTIONS[q].type : null;
  if (!base) { // pregunta creada por el tesista
    if (type === 'texto') return { v: null, text: 'Respuesta extraída del paper (simulada).', sec: 'res' };
    if (type === 'juicio') return { v: 'q', text: 'Revisar la respuesta extraída (simulada).', sec: 'res' };
    return { v: (opts || [])[0] || '—', text: '', sec: 'res' };
  }
  if (type === nat) return nat === 'texto' ? { v: null, text: base[0], sec: base[2] } : { v: base[0], text: base[1], sec: base[2] };
  if (type === 'texto') return { v: null, text: nat === 'lista' ? `${base[0]} · ${base[1]}` : base[1], sec: base[2] };
  if (type === 'juicio') return { v: nat === 'lista' ? (base[0] === 'Otra' ? 'q' : 'ok') : 'q', text: nat === 'texto' ? base[0] : base[1], sec: base[2] };
  const op = (opts || []).filter(Boolean);
  return { v: op.includes(base[0]) ? base[0] : (op[0] || '—'), text: nat === 'texto' ? base[0] : base[1], sec: base[2] };
}

export const KEY_TERMS = [
  [/\b(music(al)? source separation|source separation|music demixing|demixing|separación de fuentes musicales|separación de fuentes|separación musical)\b/gi, 'c1'],
  [/\b(deep learning|deep neural networks?|neural networks?|transformers?|RoFormer|BS-RoFormer|BSRNN|U-Nets?|ResUNet|Demucs|Mamba(-2)?|LSTM|aprendizaje profundo|redes? neuronales?( profundas?)?)\b/gi, 'c2'],
  [/\b(speech|voz hablada|speech enhancement|realce de voz)\b/gi, 'ex']
];

// ---------- Grafo de relaciones de TODOS los papers ----------
// Las semillas de REL se conservan tal cual; el resto se deriva de forma determinista (simulada):
// cada paper cita a 3–5 papers anteriores (más parecidos y más citados) y las demás vías salen de esos pares.
const EXPLICIT = Object.keys(REL);
const hash = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return ((h >>> 0) % 10000) / 10000; };
const IDS = Object.keys(PAPERS);
const PAIRS = [], SIM = [], AUT = [], seenPair = new Set();
const addPair = (a, b) => { const k = a + '>' + b; if (!seenPair.has(k) && PAPERS[a] && PAPERS[b]) { seenPair.add(k); PAIRS.push([a, b]); } };
EXPLICIT.forEach((s) => {
  (REL[s].ref || []).forEach((r) => addPair(s, r)); (REL[s].cit || []).forEach((c) => addPair(c, s));
  (REL[s].sim || []).forEach((x) => SIM.push([s, x])); (REL[s].aut || []).forEach((x) => AUT.push([s, x]));
});
const score = (a, b) => { const pa = PAPERS[a], pb = PAPERS[b]; return (pa.arch === pb.arch ? 1 : 0) + (pa.taskEn === pb.taskEn ? 0.8 : 0) + Math.log10(Math.min(pb.cit, 1000) + 1) / 3 + hash(a + b); };
IDS.forEach((a) => {
  if (EXPLICIT.includes(a)) return;
  const cand = IDS.filter((b) => b !== a && !EXPLICIT.includes(b) && PAPERS[b].year < PAPERS[a].year).map((b) => [b, score(a, b)]).sort((x, y) => y[1] - x[1]);
  cand.slice(0, 3 + Math.floor(hash(a) * 3)).forEach(([b]) => addPair(a, b));
});
// papers que nadie cita: los más parecidos y posteriores los citan, para que todos tengan un mapa útil
IDS.forEach((b) => {
  if (EXPLICIT.includes(b) || PAIRS.some((p) => p[1] === b)) return;
  IDS.filter((a) => !EXPLICIT.includes(a) && PAPERS[a].year > PAPERS[b].year).map((a) => [a, score(a, b)]).sort((x, y) => y[1] - x[1]).slice(0, 2).forEach(([a]) => addPair(a, b));
});
IDS.forEach((a) => IDS.forEach((b) => {
  if (a < b && !EXPLICIT.includes(a) && !EXPLICIT.includes(b) && PAPERS[a].arch === PAPERS[b].arch && PAPERS[a].arch !== 'Otra' && PAPERS[a].taskEn === PAPERS[b].taskEn && Math.abs(PAPERS[a].year - PAPERS[b].year) <= 2 && hash(a + '~' + b) < 0.3) SIM.push([a, b]);
}));
AUTHOR_LINKS.forEach(([a, b]) => { if (PAPERS[a] && PAPERS[b]) AUT.push([a, b]); });

const relCache = {};
export function relFor(id) {
  if (REL[id]) return REL[id];
  if (relCache[id]) return relCache[id];
  if (!PAPERS[id]) return { ref: [], cit: [], sim: [], aut: [] };
  const byCit = (x, y) => PAPERS[y].cit - PAPERS[x].cit;
  const ref = PAIRS.filter((p) => p[0] === id).map((p) => p[1]).sort(byCit).slice(0, 7);
  const cit = PAIRS.filter((p) => p[1] === id).map((p) => p[0]).sort(byCit).slice(0, 8);
  const taken = new Set([id, ...ref, ...cit]);
  const other = (list) => list.filter((p) => p.includes(id)).map((p) => (p[0] === id ? p[1] : p[0])).filter((x) => !taken.has(x) && PAPERS[x]).sort(byCit);
  const sim = other(SIM).slice(0, 3); sim.forEach((x) => taken.add(x));
  const aut = other(AUT).slice(0, 2);
  return (relCache[id] = { ref, cit, sim, aut });
}
