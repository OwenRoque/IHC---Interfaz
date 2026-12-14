// Ciencia de datos · imputación de datos faltantes en conjuntos tabulares.
// Autor principal, año, título y medio aproximados de papers reales; citas aproximadas. Los textos de las secciones,
// las respuestas de la IA, las conexiones y los conteos son SIMULADOS. La tesis (ImputaSalud) es un ejemplo ficticio.
const OFF = (t) => ['x', t];
const REV = { dataset: '—', verbEn: 'reviews', verbEs: 'revisa' };

export default {
  id: 'ds-imputacion',
  area: 'Ciencia de datos',
  name: 'Imputación de datos faltantes',
  question: '¿Qué métodos de imputación recuperan mejor los datos faltantes en conjuntos de datos tabulares?',
  defaults: { taskEn: 'missing data imputation in tabular data', taskEs: 'la imputación de datos faltantes en tablas', metric: 'RMSE' },
  text: {
    introEn: 'Real tabular datasets often have missing values, and most analysis and learning methods need complete data.',
    introEs: 'Los conjuntos de datos tabulares reales suelen tener valores faltantes, y la mayoría de los métodos de análisis y aprendizaje necesitan datos completos.',
    bgEn: 'How values go missing (MCAR, MAR or MNAR) changes which imputation methods give unbiased results.',
    bgEs: 'La forma en que faltan los valores (MCAR, MAR o MNAR) cambia qué métodos de imputación dan resultados sin sesgo.',
    ioEn: 'Inputs are tables with a mask of missing cells; outputs are the completed tables.',
    ioEs: 'La entrada es una tabla con una máscara de celdas faltantes; la salida, la tabla completada.',
    tableEn: 'A table compares RMSE with mean imputation, MICE and missForest at several missing rates.',
    tableEs: 'Una tabla compara el RMSE con la imputación por media, MICE y missForest en varias tasas de faltantes.'
  },
  q: {
    resp: 'Responde Sí si propone, evalúa o compara métodos de imputación para datos tabulares y reporta el error de imputación (RMSE u otra) frente a otros métodos.\nResponde Dudoso si es una revisión general, trata solo el efecto en un modelo posterior o usa datos con estructura temporal.\nResponde No si trata otro tipo de datos (series de tiempo, imágenes) u otra tarea.',
    cat: { name: 'Familia', what: 'la familia del método de imputación', opts: [
      ['Estadístico', 'media, regresión, máxima verosimilitud o EM.'],
      ['Imputación múltiple', 'varias imputaciones encadenadas (MICE).'],
      ['Árboles / ensambles', 'bosques aleatorios u otros ensambles (missForest).'],
      ['Vecinos (kNN)', 'valores de los registros más parecidos.'],
      ['Generativo profundo', 'GAN, autoencoders, VAE, difusión o transporte óptimo.'],
      ['Otra', 'revisiones, comparaciones, teoría u otras.']
    ] },
    datasets: 'repositorio UCI, OpenML, registros clínicos', metrics: 'RMSE, MAE y el desempeño del modelo posterior', datosNote: 'Si hay varias tasas de faltantes, reporta la de 20 % o la más cercana.',
    calArea: 'ciencia de datos y estadística', venues: 'JSS, Bioinformatics, NeurIPS, ICML, JMLR, JASA',
    metric: { name: '¿Reporta el error de imputación?', what: 'el RMSE u otro error de imputación frente a métodos de referencia', label: ['RMSE', 'MAE', 'NRMSE'] },
    limEx: 'faltantes simulados solo MCAR, pocos conjuntos de datos, sin medir el sesgo en el análisis posterior'
  },
  out: { 'series de tiempo': 'time series', imágenes: 'image inpainting' },
  outOn: ['series de tiempo', 'imágenes'],
  outRe: { 'series de tiempo': /\b(sin|excepto|salvo)\s+(las |los )?series( de tiempo| temporales)?/i },
  rules: [
    { re: /imputa\w*/i, c: 0, t: 'imputation' },
    { re: /faltantes?|perdidos|incomplet\w*|missing/i, c: 0, t: 'missing data' },
    { re: /tabular\w*|tablas?/i, c: 1, t: 'tabular data' },
    { re: /\bmice\b|m[uú]ltiple/i, c: 0, t: 'multiple imputation' },
    { re: /\bmnar\b|\bmar\b|\bmcar\b|mecanismo/i, c: 1, t: 'missing not at random' }
  ],
  evalTerms: ['RMSE', 'benchmark', 'UCI'],
  keyTerms: [
    [/\b(imputation|imputaci[oó]n|impute\w*|imputa\w*|missing (data|values)|datos faltantes|valores faltantes|incomplete data|datos incompletos)\b/gi, 'c1'],
    [/\b(tabular|tablas?|MICE|missForest|MCAR|MAR|MNAR|multiple imputation|imputaci[oó]n m[uú]ltiple|nearest neighbou?rs?|kNN|autoencoders?|GAN|VAE|optimal transport|transporte [oó]ptimo|diffusion|difusi[oó]n)\b/gi, 'c2'],
    [/\b(time series|series de tiempo|series temporales|inpainting|images?|im[aá]genes)\b/gi, 'ex']
  ],
  papers: [
    ['rubin', 'Rubin', 1976, 'Inference and Missing Data', 'Biometrika', 'journal', 13000, 'locked', 'Otra',
      { archEn: 'the MCAR, MAR and MNAR framework for missing data', archEs: 'el marco MCAR, MAR y MNAR para los datos faltantes', dataset: '—', metric: '—', verbEn: 'defines', verbEs: 'define', resp: ['q', 'Base teórica; no evalúa métodos de imputación.'] }],
    ['little88', 'Little', 1988, 'A Test of Missing Completely at Random for Multivariate Data with Missing Values', 'JASA', 'journal', 7000, 'PDF', 'Estadístico',
      { archEn: 'a statistical test of whether data are missing completely at random', archEs: 'una prueba estadística de si los datos faltan completamente al azar', dataset: '—', metric: '—', verbEn: 'proposes', verbEs: 'propone', resp: ['q', 'Prueba del mecanismo MCAR; no imputa.'] }],
    ['knn', 'Troyanskaya', 2001, 'Missing value estimation methods for DNA microarrays', 'Bioinformatics', 'journal', 5500, 'PDF', 'Vecinos (kNN)',
      { archEn: 'k-nearest-neighbour and SVD imputation (KNNimpute)', archEs: 'la imputación por k vecinos más cercanos y SVD (KNNimpute)', dataset: 'microarreglos de levadura', datasetEn: 'yeast microarrays', metric: 'error normalizado (NRMSE)', metricEn: 'normalised error (NRMSE)' }],
    ['mice', 'van Buuren', 2011, 'mice: Multivariate Imputation by Chained Equations in R', 'Journal of Statistical Software', 'journal', 14000, 'PDF', 'Imputación múltiple',
      { archEn: 'multiple imputation by chained equations (MICE)', archEs: 'la imputación múltiple por ecuaciones encadenadas (MICE)', dataset: 'datos clínicos de ejemplo', datasetEn: 'example clinical data', metric: 'sesgo y cobertura', metricEn: 'bias and coverage' }],
    ['missforest', 'Stekhoven', 2012, 'MissForest—non-parametric missing value imputation for mixed-type data', 'Bioinformatics', 'journal', 4000, 'PDF', 'Árboles / ensambles',
      { archEn: 'iterative random-forest imputation for mixed-type data (missForest)', archEs: 'la imputación iterativa con bosques aleatorios para datos mixtos (missForest)', dataset: '10 conjuntos biológicos', datasetEn: '10 biological datasets', metric: 'NRMSE y PFC', metricEn: 'NRMSE and PFC' }],
    ['gain', 'Yoon', 2018, 'GAIN: Missing Data Imputation using Generative Adversarial Nets', 'ICML', 'conf', 1500, 'arXiv', 'Generativo profundo',
      { archEn: 'a generative adversarial network with a hint mechanism (GAIN)', archEs: 'una red generativa adversaria con un mecanismo de pistas (GAIN)', dataset: 'UCI (5 conjuntos)', datasetEn: 'UCI (5 datasets)' }],
    ['mida', 'Gondara', 2018, 'MIDA: Multiple Imputation Using Denoising Autoencoders', 'PAKDD', 'conf', 350, 'arXiv', 'Generativo profundo',
      { archEn: 'multiple imputation with denoising autoencoders (MIDA)', archEs: 'la imputación múltiple con autoencoders de eliminación de ruido (MIDA)', dataset: 'UCI', datasetEn: 'UCI' }],
    ['miwae', 'Mattei', 2019, 'MIWAE: Deep Generative Modelling and Imputation of Incomplete Data Sets', 'ICML', 'conf', 300, 'arXiv', 'Generativo profundo',
      { archEn: 'an importance-weighted autoencoder trained on incomplete data (MIWAE)', archEs: 'un autoencoder ponderado por importancia entrenado con datos incompletos (MIWAE)', dataset: 'UCI', datasetEn: 'UCI' }],
    ['josse', 'Josse', 2019, 'On the consistency of supervised learning with missing values', 'arXiv', 'preprint', 200, 'arXiv', 'Otra',
      { archEn: 'a theoretical analysis of imputation before supervised learning', archEs: 'un análisis teórico de la imputación antes del aprendizaje supervisado', dataset: 'datos simulados', datasetEn: 'simulated data', metric: 'error de predicción', metricEn: 'prediction error', verbEn: 'analyses', verbEs: 'analiza', resp: ['q', 'Estudia la predicción con faltantes, no la calidad de la imputación.'] }],
    ['muzellec', 'Muzellec', 2020, 'Missing Data Imputation using Optimal Transport', 'ICML', 'conf', 250, 'arXiv', 'Generativo profundo',
      { archEn: 'imputation by matching batches with optimal transport (Sinkhorn)', archEs: 'la imputación que empareja lotes con transporte óptimo (Sinkhorn)', dataset: 'UCI (23 conjuntos)', datasetEn: 'UCI (23 datasets)', metric: 'MAE y RMSE', metricEn: 'MAE and RMSE' }],
    ['hivae', 'Nazábal', 2020, 'Handling incomplete heterogeneous data using VAEs', 'Pattern Recognition', 'journal', 400, 'arXiv', 'Generativo profundo',
      { archEn: 'a variational autoencoder for heterogeneous incomplete data (HI-VAE)', archEs: 'un autoencoder variacional para datos heterogéneos incompletos (HI-VAE)', dataset: 'UCI', datasetEn: 'UCI', metric: 'error de imputación', metricEn: 'imputation error', resp: ['q', 'Reporta un error de imputación propio, no RMSE directo.'] }],
    ['lin20', 'Lin', 2020, 'Missing value imputation: a review and analysis of the literature (2006–2017)', 'Artificial Intelligence Review', 'journal', 700, 'locked', 'Otra',
      Object.assign({ archEn: 'a review of imputation studies from 2006 to 2017', archEs: 'una revisión de los estudios de imputación entre 2006 y 2017' }, REV)],
    ['emmanuel', 'Emmanuel', 2021, 'A survey on missing data in machine learning', 'Journal of Big Data', 'journal', 600, 'PDF', 'Otra',
      Object.assign({ archEn: 'a survey of missing data handling in machine learning', archEs: 'una revisión del manejo de datos faltantes en aprendizaje automático', resp: ['ok', 'Revisión que compara métodos de imputación en aprendizaje automático.'] }, REV)],
    ['jager', 'Jäger', 2021, 'A Benchmark for Data Imputation Methods', 'Frontiers in Big Data', 'journal', 250, 'PDF', 'Otra',
      { archEn: 'a benchmark of six imputation methods on 69 datasets', archEs: 'una comparación de seis métodos de imputación en 69 conjuntos de datos', dataset: 'OpenML (69 conjuntos)', datasetEn: 'OpenML (69 datasets)', verbEn: 'compares', verbEs: 'compara', resp: ['ok', 'Compara métodos clásicos y profundos en muchos conjuntos tabulares.'] }],
    ['lemorvan', 'Le Morvan', 2021, 'What’s a good imputation to predict with missing values?', 'NeurIPS', 'conf', 100, 'arXiv', 'Otra',
      { archEn: 'an analysis of which imputations lead to good downstream predictions', archEs: 'un análisis de qué imputaciones llevan a buenas predicciones posteriores', dataset: 'datos simulados y reales', datasetEn: 'simulated and real data', metric: 'R²', resp: ['q', 'Evalúa la predicción posterior, no el error de imputación.'] }],
    ['hyperimpute', 'Jarrett', 2022, 'HyperImpute: Generalized Iterative Imputation with Automatic Model Selection', 'ICML', 'conf', 100, 'arXiv', 'Imputación múltiple',
      { archEn: 'iterative imputation with automatic per-column model selection (HyperImpute)', archEs: 'la imputación iterativa con selección automática de modelo por columna (HyperImpute)', dataset: 'UCI (12 conjuntos)', datasetEn: 'UCI (12 datasets)', metric: 'RMSE y distancia de Wasserstein', metricEn: 'RMSE and Wasserstein distance' }],
    ['perezlebel', 'Perez-Lebel', 2022, 'Benchmarking missing-values approaches for predictive models on health databases', 'GigaScience', 'journal', 120, 'PDF', 'Otra',
      { archEn: 'a benchmark of imputation versus native missing-value support in health databases', archEs: 'una comparación entre imputar y usar modelos que aceptan faltantes en bases de salud', dataset: 'bases de datos de salud', datasetEn: 'health databases', metric: 'AUC', verbEn: 'compares', verbEs: 'compara', resp: ['q', 'Compara la predicción posterior, no el error de imputación.'] }],
    ['tabcsdi', 'Zheng', 2022, 'Diffusion models for missing value imputation in tabular data', 'NeurIPS Table Representation Learning Workshop', 'workshop', 60, 'arXiv', 'Generativo profundo',
      { archEn: 'a conditional score-based diffusion model for tabular imputation (TabCSDI)', archEs: 'un modelo de difusión condicional para imputar tablas (TabCSDI)', dataset: 'UCI', datasetEn: 'UCI' }],
    ['remasker', 'Du', 2024, 'ReMasker: Imputing Tabular Data with Masked Autoencoding', 'ICLR', 'conf', 50, 'arXiv', 'Generativo profundo',
      { archEn: 'masked autoencoding with re-masking for tabular imputation (ReMasker)', archEs: 'un autoencoder enmascarado con re-enmascaramiento para imputar tablas (ReMasker)', dataset: 'UCI (12 conjuntos)', datasetEn: 'UCI (12 datasets)', metric: 'RMSE y distancia de Wasserstein', metricEn: 'RMSE and Wasserstein distance' }],
    ['sun23', 'Sun', 2023, 'Deep learning versus conventional methods for missing data imputation: A review and comparative study', 'Expert Systems with Applications', 'journal', 120, 'locked', 'Otra',
      { archEn: 'a review and comparison of deep and conventional imputation methods', archEs: 'una revisión y comparación de métodos de imputación profundos y convencionales', dataset: 'UCI', datasetEn: 'UCI', verbEn: 'compares', verbEs: 'compara', resp: ['ok', 'Compara métodos profundos y clásicos en datos tabulares.'] }],
    ['imputasalud', 'ImputaSalud', 2025, 'Comparison of imputation methods for incomplete electronic health records', 'Repositorio institucional', 'thesis', 0, 'PDF', 'Imputación múltiple',
      { authors: 'Tesis de maestría (ejemplo ficticio)', archEn: 'MICE, missForest and GAIN on hospital records', archEs: 'MICE, missForest y GAIN en registros hospitalarios', dataset: 'registros hospitalarios', datasetEn: 'hospital records', verbEn: 'compares', verbEs: 'compara', resp: ['ok', 'Compara métodos de imputación en registros clínicos.'], lim: ['Un solo hospital y faltantes simulados MCAR.', 'A single hospital and simulated MCAR missingness.'] }],
    ['csdi', 'Tashiro', 2021, 'CSDI: Conditional Score-based Diffusion Models for Probabilistic Time Series Imputation', 'NeurIPS', 'conf', 700, 'arXiv', 'Generativo profundo',
      { archEn: 'conditional score-based diffusion for time-series imputation (CSDI)', archEs: 'la difusión condicional para imputar series de tiempo (CSDI)', dataset: 'PhysioNet y calidad del aire', datasetEn: 'PhysioNet and air quality', metric: 'MAE y CRPS', metricEn: 'MAE and CRPS', taskEn: 'time-series imputation', taskEs: 'la imputación de series de tiempo', resp: ['q', 'Imputa series de tiempo, no tablas; útil por el método.'] }],
    ['brits', 'Cao', 2018, 'BRITS: Bidirectional Recurrent Imputation for Time Series', 'NeurIPS', 'conf', 900, 'arXiv', 'Generativo profundo',
      { archEn: 'bidirectional recurrent networks for time-series imputation (BRITS)', archEs: 'redes recurrentes bidireccionales para imputar series de tiempo (BRITS)', dataset: 'PhysioNet y calidad del aire', datasetEn: 'PhysioNet and air quality', metric: 'MAE', taskEn: 'time-series imputation', taskEs: 'la imputación de series de tiempo', resp: OFF('Trata series de tiempo, fuera del alcance.') }],
    ['lama', 'Suvorov', 2022, 'Resolution-robust Large Mask Inpainting with Fourier Convolutions', 'WACV', 'conf', 900, 'arXiv', 'Otra',
      { archEn: 'a network with fast Fourier convolutions that fills large missing image regions (LaMa)', archEs: 'una red con convoluciones de Fourier que rellena regiones grandes faltantes en imágenes (LaMa)', dataset: 'Places y CelebA-HQ', datasetEn: 'Places and CelebA-HQ', metric: 'FID', taskEn: 'image inpainting', taskEs: 'el relleno de imágenes', resp: OFF('Trata imágenes, fuera del alcance.') }],
    ['saits', 'Du', 2023, 'SAITS: Self-Attention-based Imputation for Time Series', 'Expert Systems with Applications', 'journal', 250, 'arXiv', 'Generativo profundo',
      { short: 'Du 2023', archEn: 'self-attention for time-series imputation (SAITS)', archEs: 'la autoatención para imputar series de tiempo (SAITS)', dataset: 'PhysioNet y calidad del aire', datasetEn: 'PhysioNet and air quality', metric: 'MAE', taskEn: 'time-series imputation', taskEs: 'la imputación de series de tiempo', resp: OFF('Trata series de tiempo, fuera del alcance.') }],
    ['miracle', 'Kyono', 2021, 'MIRACLE: Causally-Aware Imputation via Learning Missing Data Mechanisms', 'NeurIPS', 'conf', 60, 'arXiv', 'Otra',
      { archEn: 'a causally-aware regulariser that learns the missingness mechanism (MIRACLE)', archEs: 'un regularizador causal que aprende el mecanismo de los faltantes (MIRACLE)', dataset: 'UCI y datos sintéticos MNAR', datasetEn: 'UCI and synthetic MNAR data' }],
    ['tdm', 'Zhao', 2023, 'Transformed Distribution Matching for Missing Value Imputation', 'ICML', 'conf', 30, 'arXiv', 'Generativo profundo',
      { archEn: 'distribution matching of data batches in a learned transformed space (TDM)', archEs: 'el emparejamiento de distribuciones de lotes en un espacio transformado aprendido (TDM)', dataset: 'UCI', datasetEn: 'UCI', metric: 'MAE y RMSE', metricEn: 'MAE and RMSE' }],
    ['lin22', 'Lin', 2022, 'Deep learning for missing value imputation of continuous data and the effect of data discretization', 'Knowledge-Based Systems', 'journal', 120, 'locked', 'Generativo profundo',
      { archEn: 'a comparison of MLP and deep belief network imputation, with and without discretisation', archEs: 'una comparación de la imputación con MLP y redes de creencia profunda, con y sin discretización', dataset: 'UCI (varios conjuntos)', datasetEn: 'UCI (several datasets)', verbEn: 'compares', verbEs: 'compara' }]
  ],
  authorLinks: [['muzellec', 'josse'], ['josse', 'lemorvan'], ['lemorvan', 'perezlebel'], ['gain', 'hyperimpute'], ['miwae', 'josse'], ['csdi', 'tabcsdi']],
  notes: {
    mice: 'Incluir: ◆ fundacional (MICE); línea base de casi todos los estudios; aceptado por el asesor.',
    missforest: 'Incluir: ◆ fundacional (missForest); referencia en datos mixtos.',
    lemorvan: 'Dudoso · Tema: evalúa la predicción posterior, no la imputación.',
    csdi: 'Dudoso · Tema: series de tiempo; útil por el método de difusión.',
    imputasalud: 'Dudoso · Calidad: tesis de maestría; consultar al asesor si se acepta.',
    josse: 'Descartar · Tipo: preprint sin revisión por pares.',
    knn: 'Descartar · Año: 2001 fuera del alcance; se cita a través de las revisiones.',
    brits: 'Descartar · Tema: series de tiempo.'
  },
  rel: {
    jager: { ref: ['mice', 'missforest', 'gain', 'knn', 'rubin', 'mida'], cit: ['hyperimpute', 'sun23', 'imputasalud', 'remasker'], sim: ['emmanuel'], aut: [] },
    hyperimpute: { ref: ['mice', 'missforest', 'gain', 'miwae', 'muzellec', 'jager', 'hivae'], cit: ['remasker', 'imputasalud'], sim: ['tabcsdi'], aut: [] },
    missforest: { ref: ['mice', 'knn', 'rubin'], cit: ['jager', 'hyperimpute', 'sun23'], sim: [], aut: [] }
  },
  col: {
    jager: 'inc', hyperimpute: 'inc', gain: 'inc', muzellec: 'inc', emmanuel: 'inc', sun23: 'inc', remasker: 'inc', missforest: 'inc', mice: 'inc',
    lemorvan: 'dud', csdi: 'dud', imputasalud: 'dud',
    josse: 'des', knn: 'des', brits: 'des',
    miwae: 'pre', tabcsdi: 'pre', perezlebel: 'pre'
  },
  base: ['gain', 'muzellec', 'emmanuel', 'lemorvan', 'csdi', 'josse', 'brits'],
  seeds: [
    { id: 'jager', parent: 'root', date: '21 nov' },
    { id: 'hyperimpute', parent: 'jager', date: '22 nov' },
    { id: 'missforest', parent: 'hyperimpute', date: '22 nov' }
  ],
  results: [
    { id: 'jager', src: 'SIG' }, { id: 'hyperimpute', src: 'SI' }, { id: 'remasker', src: 'SG' },
    { id: 'lin22', src: 'S' }, { id: 'miracle', src: 'IG' }, { id: 'tdm', src: 'I' },
    { id: 'saits', src: 'S', out: 'series de tiempo' }, { id: 'lama', src: 'I', out: 'imágenes' }
  ],
  initialResults: { jager: 'pre', hyperimpute: 'pre', remasker: 'pre', lin22: 'sin', miracle: 'sin', tdm: 'sin', saits: 'des:Tema', lama: 'des:Tema' },
  duplicates: [['SIG', 'jager'], ['SI', 'hyperimpute'], ['SG', 'remasker']],
  areaTerms: ['missing values', 'incomplete data', 'data completion', 'missingness'],
  termGain: { 'incomplete data': 8, 'data completion': 5, missingness: 11 },
  keyPapers: ['mice', 'missforest', 'gain', 'jager'],
  examples: [
    {
      q: '¿Qué métodos de imputación recuperan mejor los datos faltantes en conjuntos de datos tabulares?',
      concepts: [
        { terms: ['imputation', 'missing data'] },
        { name: 'Datos', terms: ['tabular data', 'mixed-type data'], op: 'AND' }
      ],
      extraNot: [],
      suggest: [
        ['missing values', '0'], ['incomplete data', '0'], ['missingness', '0'],
        ['structured data', '1'], ['electronic health records', '1'],
        ['MICE', 'own'], ['missForest', 'own'], ['benchmark', 'own'],
        ['time series', 'not'], ['image inpainting', 'not'], ['matrix completion', 'not']
      ]
    },
    {
      q: '¿Cómo se comparan MICE y los métodos generativos profundos para imputar tablas, sin series de tiempo?',
      concepts: [
        { terms: ['imputation', 'multiple imputation'] },
        { name: 'Datos', terms: ['tabular data'], op: 'AND' }
      ],
      extraNot: ['matrix completion'],
      suggest: [
        ['missing data', '0'],
        ['mixed-type data', '1'],
        ['GAIN', 'own'], ['autoencoder*', 'own'], ['diffusion', 'own'], ['RMSE', 'own'],
        ['image inpainting', 'not']
      ]
    },
    {
      q: '¿Qué métodos de imputación para datos que faltan no al azar (MNAR) se publicaron en los últimos 3 años?',
      concepts: [
        { terms: ['imputation', 'missing data'] },
        { name: 'Mecanismo', terms: ['missing not at random', 'MNAR'], op: 'AND' }
      ],
      extraNot: [],
      suggest: [
        ['missing values', '0'], ['incomplete data', '0'],
        ['tabular data', '1'], ['informative missingness', '1'],
        ['survey', 'own'],
        ['time series', 'not']
      ]
    }
  ],
  state: { locked: 'lin22', advDud: 'imputasalud', foundational: 'mice', lecCur: 'miwae' }
};
