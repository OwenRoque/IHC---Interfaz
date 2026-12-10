// Papers adicionales del prototipo (aprox. reales: autor principal, año, título y medio; las citas son aproximadas
// y los textos de las secciones, las respuestas de la IA y las conexiones son SIMULADOS).
// Mismo formato que RAW en data.js.
const OFF = (t) => ['x', t];

export const RAW_EXTRA = [
  // --- Precursores de la separación musical con redes profundas ---
  ['huang14', 'Huang', 2014, 'Singing-Voice Separation from Monaural Recordings using Deep Recurrent Neural Networks', 'ISMIR', 'conf', 400, 'PDF', 'RNN',
    { archEn: 'deep recurrent networks with a time–frequency masking layer', archEs: 'redes recurrentes profundas con una capa de enmascaramiento tiempo–frecuencia', dataset: 'MIR-1K', taskEn: 'singing voice separation', taskEs: 'la separación de la voz cantada',
      resp: ['q', 'Separa voz y acompañamiento; es un antecedente de las redes recurrentes.'], lim: ['Solo dos fuentes (voz y acompañamiento).', 'Only two sources (vocals and accompaniment).'] }],
  ['nugraha', 'Nugraha', 2016, 'Multichannel Audio Source Separation With Deep Neural Networks', 'IEEE/ACM TASLP', 'journal', 400, 'PDF', 'Otra',
    { archEn: 'deep neural networks that estimate spectra for multichannel Wiener filtering', archEs: 'redes profundas que estiman espectros para un filtro de Wiener multicanal', dataset: 'SiSEC 2015', taskEn: 'multichannel source separation', taskEs: 'la separación de fuentes multicanal' }],
  ['uhlich17', 'Uhlich', 2017, 'Improving music source separation based on deep neural networks through data augmentation and network blending', 'IEEE ICASSP', 'conf', 190, 'PDF', 'Híbrida',
    { archEn: 'blended DNN and LSTM models trained with data augmentation', archEs: 'modelos DNN y LSTM combinados y entrenados con aumento de datos', dataset: 'DSD100' }],
  ['mmdense', 'Takahashi', 2017, 'Multi-scale Multi-band DenseNets for Audio Source Separation', 'IEEE WASPAA', 'conf', 250, 'arXiv', 'CNN / U-Net',
    { archEn: 'multi-scale, multi-band DenseNets (MMDenseNet)', archEs: 'DenseNets multiescala y multibanda (MMDenseNet)', dataset: 'DSD100' }],
  ['mmlstm', 'Takahashi', 2018, 'MMDenseLSTM: An efficient combination of convolutional and recurrent neural networks for audio source separation', 'IWAENC', 'conf', 150, 'arXiv', 'Híbrida',
    { archEn: 'a DenseNet combined with LSTM layers (MMDenseLSTM)', archEs: 'una DenseNet combinada con capas LSTM (MMDenseLSTM)', dataset: 'DSD100' }],
  ['jansson', 'Jansson', 2017, 'Singing Voice Separation with Deep U-Net Convolutional Networks', 'ISMIR', 'conf', 700, 'PDF', 'CNN / U-Net',
    { authors: 'Andreas Jansson, Eric Humphrey, Nicola Montecchio, Rachel Bittner, Aparna Kumar, Tillman Weyde', archEn: 'a U-Net applied to the magnitude spectrogram', archEs: 'una U-Net aplicada al espectrograma de magnitud', dataset: 'MUSDB18', taskEn: 'singing voice separation', taskEs: 'la separación de la voz cantada',
      resp: ['q', 'Separa la voz con una U-Net; no cubre todos los instrumentos.'], lim: ['Solo voz y acompañamiento.', 'Vocals and accompaniment only.'] }],
  ['wavunet', 'Stoller', 2018, 'Wave-U-Net: A Multi-Scale Neural Network for End-to-End Audio Source Separation', 'ISMIR', 'conf', 700, 'arXiv', 'CNN / U-Net',
    { authors: 'Daniel Stoller, Sebastian Ewert, Simon Dixon', archEn: 'a one-dimensional U-Net that works directly on the waveform', archEs: 'una U-Net unidimensional que trabaja directamente sobre la onda', dataset: 'MUSDB18' }],
  ['park', 'Park', 2018, 'Music Source Separation Using Stacked Hourglass Networks', 'ISMIR', 'conf', 50, 'arXiv', 'CNN / U-Net',
    { archEn: 'stacked hourglass networks over the spectrogram', archEs: 'redes de reloj de arena apiladas sobre el espectrograma', dataset: 'DSD100' }],
  ['cohen', 'Cohen-Hadria', 2019, 'Improving singing voice separation using Deep U-Net and Wave-U-Net with data augmentation', 'EUSIPCO', 'conf', 70, 'arXiv', 'CNN / U-Net',
    { archEn: 'U-Net and Wave-U-Net models trained with data augmentation', archEs: 'modelos U-Net y Wave-U-Net entrenados con aumento de datos', dataset: 'MUSDB18', taskEn: 'singing voice separation', taskEs: 'la separación de la voz cantada' }],
  ['lluis', 'Lluís', 2019, 'End-to-end music source separation: is it possible in the waveform domain?', 'Interspeech', 'conf', 100, 'arXiv', 'CNN / U-Net',
    { archEn: 'waveform-domain models compared with spectrogram-domain ones', archEs: 'modelos en el dominio de la onda comparados con los de espectrograma', dataset: 'MUSDB18', verbEn: 'compares', verbEs: 'compara' }],
  ['kavalerov', 'Kavalerov', 2019, 'Universal Sound Separation', 'IEEE WASPAA', 'conf', 300, 'arXiv', 'CNN / U-Net',
    { archEn: 'a TDCN-based model that separates arbitrary sounds', archEs: 'un modelo basado en TDCN que separa sonidos arbitrarios', dataset: 'FUSS', taskEn: 'universal sound separation', taskEs: 'la separación universal de sonidos', resp: ['q', 'Trata sonidos en general; la música es solo un caso.'] }],
  ['samuel', 'Samuel', 2020, 'Meta-learning extractors for music source separation', 'IEEE ICASSP', 'conf', 40, 'arXiv', 'Otra',
    { archEn: 'a meta-learned extractor for each instrument', archEs: 'un extractor por instrumento obtenido con meta-aprendizaje', dataset: 'MUSDB18' }],
  ['choi20', 'Choi', 2020, 'Investigating U-Nets with various intermediate blocks for spectrogram-based singing voice separation', 'ISMIR', 'conf', 60, 'arXiv', 'CNN / U-Net',
    { archEn: 'U-Nets with different intermediate blocks', archEs: 'U-Nets con distintos bloques intermedios', dataset: 'MUSDB18', taskEn: 'singing voice separation', taskEs: 'la separación de la voz cantada', verbEn: 'compares', verbEs: 'compara' }],
  ['kongres', 'Kong', 2021, 'Decoupling Magnitude and Phase Estimation with Deep ResUNet for Music Source Separation', 'ISMIR', 'conf', 120, 'arXiv', 'CNN / U-Net',
    { archEn: 'a ResUNet that estimates magnitude and phase separately', archEs: 'una ResUNet que estima por separado la magnitud y la fase', dataset: 'MUSDB18' }],
  ['xumx', 'Sawata', 2021, 'All for One and One for All: Improving Music Separation by Bridging Networks', 'IEEE ICASSP', 'conf', 50, 'arXiv', 'RNN',
    { archEn: 'a cross-instrument network that shares information across sources (X-UMX)', archEs: 'una red entre instrumentos que comparte información entre fuentes (X-UMX)', dataset: 'MUSDB18' }],
  ['schulze', 'Schulze-Forster', 2023, 'Unsupervised Music Source Separation Using Differentiable Parametric Source Models', 'IEEE/ACM TASLP', 'journal', 20, 'arXiv', 'Otra',
    { archEn: 'an unsupervised model built on differentiable parametric sources', archEs: 'un modelo no supervisado basado en fuentes paramétricas diferenciables', dataset: 'URMP', resp: ['q', 'Aborda el caso no supervisado; compara poco con modelos actuales.'] }],
  ['mariani', 'Mariani', 2024, 'Multi-Source Diffusion Models for Simultaneous Music Generation and Separation', 'ICLR', 'conf', 40, 'arXiv', 'Otra',
    { archEn: 'a diffusion model that generates and separates sources jointly', archEs: 'un modelo de difusión que genera y separa fuentes a la vez', dataset: 'Slakh2100', taskEn: 'music generation and separation', taskEs: 'la generación y separación de música',
      resp: ['q', 'Combina generación y separación; la separación no es el foco único.'] }],
  ['liu22', 'Liu', 2022, 'Separate What You Describe: Language-Queried Audio Source Separation', 'Interspeech', 'conf', 60, 'arXiv', 'Otra',
    { archEn: 'a model that separates the source described by a text query', archEs: 'un modelo que separa la fuente descrita por una consulta de texto', dataset: 'AudioCaps', taskEn: 'language-queried audio separation', taskEs: 'la separación de audio guiada por texto', resp: ['q', 'Separa sonidos en general mediante texto; la música es un caso.'] }],
  ['sdrhalf', 'Le Roux', 2019, 'SDR – half-baked or well done?', 'IEEE ICASSP', 'conf', 600, 'arXiv', 'Otra',
    { archEn: 'a critique of the SDR metric and a scale-invariant alternative', archEs: 'una crítica a la métrica SDR y una alternativa invariante a la escala', dataset: '—', taskEn: 'evaluation metrics for source separation', taskEs: 'las métricas de evaluación de separación de fuentes', resp: ['q', 'Trata la métrica de evaluación, no una arquitectura.'] }],
  ['bsseval', 'Vincent', 2006, 'Performance measurement in blind audio source separation', 'IEEE TASLP', 'journal', 2800, 'PDF', 'Otra',
    { archEn: 'the BSS Eval metrics (SDR, SIR, SAR)', archEs: 'las métricas BSS Eval (SDR, SIR, SAR)', dataset: '—', taskEn: 'evaluation of source separation', taskEs: 'la evaluación de la separación de fuentes', resp: ['q', 'Origen de la métrica SDR; fundacional, pero no propone una arquitectura.'] }],

  // --- Revisiones, retos y conjuntos de datos ---
  ['rafii18', 'Rafii', 2018, 'An Overview of Lead and Accompaniment Separation in Music', 'IEEE/ACM TASLP', 'journal', 300, 'arXiv', 'Otra',
    { archEn: 'an overview of lead and accompaniment separation methods', archEs: 'una revisión de métodos de separación de voz principal y acompañamiento', dataset: '—', verbEn: 'reviews', verbEs: 'revisa' }],
  ['sisec', 'Stöter', 2018, 'The 2018 Signal Separation Evaluation Campaign', 'LVA/ICA', 'conf', 150, 'arXiv', 'Otra',
    { archEn: 'the results of the 2018 separation campaign', archEs: 'los resultados de la campaña de separación de 2018', dataset: 'MUSDB18', verbEn: 'reports', verbEs: 'reporta' }],
  ['musdb', 'Rafii', 2017, 'The MUSDB18 corpus for music separation', 'Zenodo', 'preprint', 400, 'PDF', 'Otra',
    { archEn: 'a dataset of 150 full-length tracks with separated stems', archEs: 'un conjunto de 150 canciones completas con pistas separadas', dataset: 'MUSDB18', taskEn: 'a dataset for music separation', taskEs: 'un conjunto de datos para separación musical', resp: ['q', 'Presenta un conjunto de datos, no una arquitectura.'] }],
  ['slakh', 'Manilow', 2019, 'Cutting Music Source Separation Some Slakh: A Dataset to Study the Impact of Training Data Quality and Quantity', 'IEEE WASPAA', 'conf', 70, 'arXiv', 'Otra',
    { archEn: 'a synthesized multitrack dataset, Slakh2100', archEs: 'un conjunto multipista sintetizado, Slakh2100', dataset: 'Slakh2100', taskEn: 'a dataset for music separation', taskEs: 'un conjunto de datos para separación musical', resp: ['q', 'Presenta un conjunto de datos y estudia el efecto de los datos de entrenamiento.'] }],
  ['moisesdb', 'Pereira', 2023, 'Moisesdb: A dataset for source separation beyond 4-stems', 'ISMIR', 'conf', 25, 'arXiv', 'Otra',
    { archEn: 'a dataset with more than four stems per song', archEs: 'un conjunto con más de cuatro pistas por canción', dataset: 'MoisesDB', taskEn: 'a dataset for music separation', taskEs: 'un conjunto de datos para separación musical', resp: ['q', 'Presenta un conjunto de datos con más pistas, no una arquitectura.'] }],

  // --- Arquitecturas base fuera de la música (aparecen como referencias lejanas) ---
  ['unet', 'Ronneberger', 2015, 'U-Net: Convolutional Networks for Biomedical Image Segmentation', 'MICCAI', 'conf', 60000, 'arXiv', 'CNN / U-Net',
    { archEn: 'an encoder–decoder network with skip connections', archEs: 'una red codificador–decodificador con conexiones de salto', dataset: 'imágenes biomédicas', datasetEn: 'biomedical images', taskEn: 'biomedical image segmentation', taskEs: 'la segmentación de imágenes biomédicas', resp: OFF('Trata imágenes biomédicas, fuera del alcance.') }],
  ['attn', 'Vaswani', 2017, 'Attention Is All You Need', 'NeurIPS', 'conf', 100000, 'arXiv', 'Transformer',
    { archEn: 'the Transformer architecture based on self-attention', archEs: 'la arquitectura Transformer basada en autoatención', dataset: 'WMT 2014', taskEn: 'machine translation', taskEs: 'la traducción automática', resp: OFF('Trata traducción automática, fuera del alcance.') }],
  ['roformer', 'Su', 2024, 'RoFormer: Enhanced Transformer with Rotary Position Embedding', 'Neurocomputing', 'journal', 3000, 'arXiv', 'Transformer',
    { archEn: 'a Transformer with rotary position embedding', archEs: 'un Transformer con codificación de posición rotatoria', dataset: 'CAIL2019', taskEn: 'language modelling', taskEs: 'el modelado del lenguaje', resp: OFF('Trata modelado del lenguaje, fuera del alcance.') }],
  ['mamba', 'Gu', 2023, 'Mamba: Linear-Time Sequence Modeling with Selective State Spaces', 'arXiv', 'preprint', 2500, 'arXiv', 'Mamba',
    { archEn: 'a selective state-space sequence model', archEs: 'un modelo de secuencias de espacio de estados selectivo', dataset: 'The Pile', taskEn: 'sequence modelling', taskEs: 'el modelado de secuencias', resp: OFF('Trata modelado de secuencias en general, fuera del alcance.') }],

  // --- Separación de voz hablada (fuera del alcance, pero muy citados) ---
  ['hershey', 'Hershey', 2016, 'Deep clustering: Discriminative embeddings for segmentation and separation', 'IEEE ICASSP', 'conf', 1500, 'arXiv', 'RNN',
    { archEn: 'deep clustering embeddings for source separation', archEs: 'representaciones de agrupamiento profundo para separar fuentes', dataset: 'WSJ0-2mix', taskEn: 'speech separation', taskEs: 'la separación de voz hablada', resp: OFF('Trata voz hablada, fuera del alcance.') }],
  ['kolbaek', 'Kolbæk', 2017, 'Multitalker speech separation with utterance-level permutation invariant training of deep recurrent neural networks', 'IEEE/ACM TASLP', 'journal', 1200, 'arXiv', 'RNN',
    { archEn: 'permutation invariant training of recurrent networks', archEs: 'entrenamiento invariante a permutaciones de redes recurrentes', dataset: 'WSJ0-2mix', taskEn: 'speech separation', taskEs: 'la separación de voz hablada', resp: OFF('Trata voz hablada, fuera del alcance.') }],
  ['convtas', 'Luo', 2019, 'Conv-TasNet: Surpassing Ideal Time–Frequency Magnitude Masking for Speech Separation', 'IEEE/ACM TASLP', 'journal', 3000, 'arXiv', 'CNN / U-Net',
    { archEn: 'a convolutional time-domain network (Conv-TasNet)', archEs: 'una red convolucional en el dominio del tiempo (Conv-TasNet)', dataset: 'WSJ0-2mix', taskEn: 'speech separation', taskEs: 'la separación de voz hablada', resp: OFF('Trata voz hablada, fuera del alcance.') }],
  ['dprnn', 'Luo', 2020, 'Dual-Path RNN: Efficient Long Sequence Modeling for Time-Domain Single-Channel Speech Separation', 'IEEE ICASSP', 'conf', 800, 'arXiv', 'RNN',
    { archEn: 'a dual-path recurrent network for long sequences', archEs: 'una red recurrente de doble ruta para secuencias largas', dataset: 'WSJ0-2mix', taskEn: 'speech separation', taskEs: 'la separación de voz hablada', resp: OFF('Trata voz hablada, fuera del alcance.') }],
  ['sepformer', 'Subakan', 2021, 'Attention Is All You Need In Speech Separation', 'IEEE ICASSP', 'conf', 700, 'arXiv', 'Transformer',
    { archEn: 'a Transformer-based speech separator (SepFormer)', archEs: 'un separador de voz basado en Transformer (SepFormer)', dataset: 'WSJ0-2mix', taskEn: 'speech separation', taskEs: 'la separación de voz hablada', resp: OFF('Trata voz hablada, fuera del alcance.') }]
];

// Pares de «mismo autor / mismo grupo» (simétricos), para la vía 👤 de los mapas
export const AUTHOR_LINKS = [
  ['lu', 'lu23b'], ['lu', 'hung'], ['lu23b', 'hung'], ['defossez', 'hybrid21'], ['defossez', 'rouard'], ['hybrid21', 'rouard'],
  ['wang23', 'wang24'], ['wang24', 'musfa'], ['mmdense', 'mmlstm'], ['kong', 'kongres'], ['stoter', 'sisec'], ['rafii18', 'musdb'],
  ['convtas', 'dprnn'], ['hershey', 'kolbaek'], ['kimmdx', 'choi20'], ['lasaft', 'choi20'], ['moises', 'lu'], ['jansson', 'cohen']
];
