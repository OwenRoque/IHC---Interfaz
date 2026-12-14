// Tema original del prototipo: separación de fuentes musicales.
// Títulos, años, medios y citas aproximadas de papers reales; los textos de las secciones, las respuestas
// de la IA, las conexiones y los conteos son SIMULADOS. Formato de cada fila: ver el encabezado de js/data.js.
const OFF = (t) => ['x', t];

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
    { short: 'Lu 2023b', who: 'Lu, 2023b', archEn: 'a time–frequency Perceiver for multitrack transcription', archEs: 'un Perceiver tiempo–frecuencia para transcripción multipista', dataset: '—', taskEn: 'music transcription', taskEs: 'la transcripción musical' }],
  ['musfa', 'Wang', 2022, 'MuSFA: Improving Music Structural Function Analysis with Partially Labeled Data', 'arXiv', 'preprint', 10, 'arXiv', 'Otra',
    { archEn: 'a model for music structure analysis', archEs: 'un modelo de análisis de estructura musical', dataset: '—', taskEn: 'music structure analysis', taskEs: 'el análisis de estructura musical' }]
];

// Papers adicionales (precursores, revisiones, conjuntos de datos, arquitecturas base y voz hablada)
const RAW_EXTRA = [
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

export default {
  id: 'mss',
  area: 'Procesamiento de audio',
  name: 'Separación de fuentes musicales',
  question: '¿Qué arquitecturas de aprendizaje profundo separan mejor las fuentes musicales?',
  storeKey: 'wayfinder-v4-demo-1',          // clave de la v4 original: conserva el avance ya guardado
  defaults: { taskEn: 'music source separation', taskEs: 'la separación de fuentes musicales', metric: 'SDR' },
  text: {
    introEn: 'Music source separation aims to recover individual sources, such as vocals, drums or bass, from a mixture.',
    introEs: 'La separación de fuentes musicales busca recuperar fuentes individuales, como voz, batería o bajo, a partir de una mezcla.',
    bgEn: 'Recent systems rely on deep learning models trained on multitrack datasets.',
    bgEs: 'Los sistemas recientes se basan en modelos de aprendizaje profundo entrenados con conjuntos multipista.',
    ioEn: 'Inputs are short excerpts of the mixture; outputs are estimates of each source.',
    ioEs: 'La entrada son fragmentos de la mezcla; la salida, una estimación de cada fuente.',
    tableEn: 'A table compares the model with previous systems for each source.',
    tableEs: 'Una tabla compara el modelo con sistemas anteriores para cada fuente.'
  },
  // Preguntas de lectura propias del tema (las demás son comunes a todos los temas)
  q: {
    resp: 'Responde Sí si propone, evalúa o compara arquitecturas de aprendizaje profundo para separar fuentes en música (voz, batería, bajo u otros instrumentos) y reporta resultados cuantitativos.\nResponde Dudoso si trata la separación de fuentes de forma general, se centra en otro objetivo (latencia, transcripción, restauración) o evalúa una sola fuente.\nResponde No si trata solo voz hablada u otro tipo de audio, o si no usa aprendizaje profundo.',
    cat: { name: 'Arquitectura', what: 'la familia de la arquitectura principal', opts: [
      ['Transformer', 'incluye RoFormer y variantes con atención.'],
      ['RNN', 'LSTM, GRU, BSRNN.'],
      ['CNN / U-Net', 'incluye Demucs, ResUNet y TasNet convolucional.'],
      ['Mamba', 'modelos de espacio de estados.'],
      ['Híbrida', 'combina dominios o familias (p. ej. espectrograma y forma de onda).'],
      ['Otra', 'redes densas u otras.']
    ] },
    datasets: 'MUSDB18, MUSDB18-HQ, MoisesDB, MDXDB21', metrics: 'SDR, cSDR, uSDR en dB', datosNote: 'Si hay varias fuentes, reporta el promedio.',
    calArea: 'audio o procesamiento de señales', venues: 'IEEE ICASSP, IEEE/ACM TASLP, ISMIR, WASPAA, EURASIP, TISMIR',
    metric: { name: '¿Reporta SDR?', what: 'la métrica SDR (o sus variantes cSDR o uSDR) para al menos una fuente musical', label: 'SDR' },
    limEx: 'una sola fuente, un conjunto pequeño, sin comparación con el estado del arte'
  },
  // Excluir: clave del criterio → término NOT de la consulta (outOn: activas al empezar)
  out: { voz: 'speech', 'restauración': 'restoration', 'generación': 'music generation' },
  outOn: ['voz', 'restauración'],
  outRe: { voz: /\b(sin|excepto|salvo)\s+(la\s+)?voz|voz hablada/i },
  // Interpretación simulada de la pregunta: frase reconocida → término del concepto 0 (Tema) o 1 (Método)
  rules: [
    { re: /fuentes musicales|separaci[oó]n de (fuentes|m[uú]sica)|source separation/i, c: 0, t: 'music source separation' },
    { re: /desmezcl\w*|demix\w*/i, c: 0, t: 'music demixing' },
    { re: /\bstems?\b|\bpistas\b/i, c: 0, t: 'stem separation' },
    { re: /aprendizaje profundo|deep learning/i, c: 1, t: 'deep learning' },
    { re: /redes? neuronal(es)?|neural networks?/i, c: 1, t: 'neural network' },
    { re: /transformers?/i, c: 1, t: 'transformer*' },
    { re: /u-?nets?/i, c: 1, t: 'U-Net' },
    { re: /convolucional(es)?|\bcnn\b/i, c: 1, t: 'convolutional' },
    { re: /difusi[oó]n|diffusion/i, c: 1, t: 'diffusion model' }
  ],
  evalTerms: ['SDR', 'MUSDB18', 'benchmark'],
  // Resaltado en el texto: c1 tema · c2 método · ex fuera del alcance
  keyTerms: [
  [/\b(music(al)? source separation|source separation|music demixing|demixing|separación de fuentes musicales|separación de fuentes|separación musical)\b/gi, 'c1'],
  [/\b(deep learning|deep neural networks?|neural networks?|transformers?|RoFormer|BS-RoFormer|BSRNN|U-Nets?|ResUNet|Demucs|Mamba(-2)?|LSTM|aprendizaje profundo|redes? neuronales?( profundas?)?)\b/gi, 'c2'],
  [/\b(speech|voz hablada|speech enhancement|realce de voz)\b/gi, 'ex']
  ],
  papers: RAW.concat(RAW_EXTRA),
  // Pares de «mismo autor / mismo grupo» (simétricos)
  authorLinks: [
  ['lu', 'lu23b'], ['lu', 'hung'], ['lu23b', 'hung'], ['defossez', 'hybrid21'], ['defossez', 'rouard'], ['hybrid21', 'rouard'],
  ['wang23', 'wang24'], ['wang24', 'musfa'], ['mmdense', 'mmlstm'], ['kong', 'kongres'], ['stoter', 'sisec'], ['rafii18', 'musdb'],
  ['convtas', 'dprnn'], ['hershey', 'kolbaek'], ['kimmdx', 'choi20'], ['lasaft', 'choi20'], ['moises', 'lu'], ['jansson', 'cohen']
  ],
  // Notas de decisión ya tomadas (incluidos y descartados del ejemplo)
  notes: {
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
  },
  // Relaciones por semilla (vías): ← referencias, → lo citan, ≈ similares, · mismo autor
  rel: {
  lu: { ref: ['luo', 'defossez', 'rouard', 'grais', 'kimmdx', 'kong'], cit: ['wang23', 'bai', 'zang', 'wu', 'yao'], sim: ['moises', 'scnet'], aut: ['wang24'] },
  luo: { ref: ['defossez', 'stoter', 'hybrid21'], cit: ['fabbro', 'uhlich'], sim: ['mitsu'], aut: [] },
  bai: { ref: ['luo'], cit: [], sim: [], aut: [] },
  rouard: { ref: ['defossez', 'hybrid21', 'stoter', 'henn', 'cano'], cit: ['lu', 'scnet', 'dttnet', 'moises'], sim: ['kimmdx'], aut: [] }
  },
  col: {
  lu: 'inc', luo: 'inc', rouard: 'inc', defossez: 'inc', wang23: 'inc', bai: 'inc', kimmdx: 'inc', yao: 'inc', moises: 'inc', scnet: 'inc', hybrid21: 'inc', fabbro: 'inc',
  drum: 'dud', rt: 'dud', wang24: 'dud',
  zang: 'des', wu: 'des', stoter: 'des', uhlich: 'des',
  grais: 'pre', kong: 'pre', mitsu: 'pre'
  },
  origin: {
  lu: 'base', luo: 'base', rouard: 'base', defossez: 'base', wang23: 'base', bai: 'base', drum: 'base', rt: 'base',
  grais: 'lu', kimmdx: 'lu', kong: 'lu', zang: 'lu', wu: 'lu', yao: 'lu', moises: 'lu', scnet: 'lu', wang24: 'lu',
  stoter: 'luo', hybrid21: 'luo', fabbro: 'luo', uhlich: 'luo', mitsu: 'luo'
  },
  seeds: [
  { id: 'lu', parent: 'root', date: '21 nov', gain: 9 },
  { id: 'luo', parent: 'lu', date: '22 nov', gain: 5 },
  { id: 'bai', parent: 'luo', date: '22 nov', gain: 0 }
  ],
  results: [
  { id: 'lu', src: 'SIG' }, { id: 'luo', src: 'SI' }, { id: 'rouard', src: 'SG' },
  { id: 'cmp', src: 'S' }, { id: 'lasaft', src: 'IG' }, { id: 'flow', src: 'I' },
  { id: 'liu', src: 'S', out: 'voz' }, { id: 'cheng', src: 'S', out: 'voz' }
  ],
  initialResults: { lu: 'pre', luo: 'pre', rouard: 'pre', cmp: 'sin', lasaft: 'sin', flow: 'sin', liu: 'des:Tema', cheng: 'des:Tema' },
  duplicates: [['SIG', 'lu'], ['SI', 'luo'], ['SG', 'rouard']],
  areaTerms: ['music demixing', 'stem separation', 'MSS', 'source unmixing'],
  termGain: { 'stem separation': 6, 'MSS': 9, 'source unmixing': 2 },
  keyPapers: ['lu', 'luo', 'defossez', 'kimmdx'],
  examples: [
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
  ],
  state: { locked: 'cmp', advDud: 'drum', lecCur: 'grais', advLog: [{ t: 'Alcance v1 · aprobado', d: '20 nov' }, { t: 'Défossez 2019 ◆ · aceptado como fundacional', d: '22 nov' }] },
  // Ajustes finos del mapa (solo este tema): eje comprimido y desplazamientos a mano para las semillas originales
  map: {
    original: ['lu', 'luo', 'bai', 'rouard'],
    suggest: ['rouard'],
    jitter: { kong: [-40, 10], wang23: [36, 18], luo: [26, 0], lu: [-20, 0], kimmdx: [-20, 0], hybrid21: [24, 0], wang24: [-40, 0], scnet: [30, 0], fabbro: [-34, -10], uhlich: [30, 14], moises: [-44, 6], yao: [36, -6], zang: [20, 0], wu: [0, 0], dttnet: [-48, 8], henn: [10, 0], cano: [-30, -14], stoter: [28, 16], mitsu: [-10, 0], bai: [-10, 0] },
    srcNote: { bai: 'IEEE Xplore no tiene sus referencias' }
  }
};
