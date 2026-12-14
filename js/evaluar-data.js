// Evaluar · datos simulados de la revisión con IA (criterios del tesista + evaluación por paper).
// La IA no existe: cada paper recibe una evaluación fija, derivada de sus datos (data.js) o escrita a mano
// para el tema de ejemplo (separación de fuentes musicales). Los textos son SIMULADOS y no deben citarse.
//
// Evaluación de un paper (evalOf):
//   cr    5 caracteres, uno por criterio: y cumple · n no cumple · ? no está claro
//   ai    sugerencia de la IA (inc | exc | dud), sale de cr: algún n → exc, algún ? → dud, si no → inc
//   q     5 citas en inglés (la frase del PDF que respalda cada criterio; '' = sin cita)
//   w     { índice: por qué } solo para los criterios que no se cumplen o no están claros
//   sum   resumen en una línea · lead  primera frase del resumen (para el PDF simulado)
//   np    motivo por el que no hay PDF (sin np = hay PDF)
//   me    decisión del tesista que usa «Completar el resto (demo)»
import { TOPICS } from './topics/index.js';
import { TOPIC_ID, PAPERS, INITIAL_COL } from './data.js';
import { answerFor } from './data.js';

const T = TOPICS[TOPIC_ID];
const D0 = T.defaults, Q = T.q;
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const join = (a) => (a.length > 1 ? a.slice(0, -1).join(', ') + ' o ' + a[a.length - 1] : a[0] || '');

// Página del PDF simulado donde aparece la cita de cada criterio
export const PG = [1, 1, 4, 3, 3];

// ---------------------------------------------------------------- tema de ejemplo (mss)
const MSS = {
  crit: ['Varias fuentes', 'Aprendizaje profundo', 'Comparación', 'Métrica', 'Benchmark público'],
  text: 'Incluir papers que:\n- separen música con varias fuentes (voz, batería, bajo y otros);\n- propongan o evalúen una arquitectura de aprendizaje profundo;\n- la comparen con otra arquitectura o una línea base;\n- midan la calidad con SDR u otra métrica de separación;\n- usen un benchmark público, como MUSDB18, MUSDB18-HQ o MDX.\nExcluir los que solo separan voz y acompañamiento, o tratan voz hablada.\nSi un paper no se compara con otro método, déjalo como dudoso.',
  rules: [['x', 'Solo voz o voz hablada'], ['q', 'Sin comparación: dudoso']],
  papers: {
    lu: { cr: 'yyyyy', me: 'inc', sum: 'Transformer por bandas con RoPE; supera a HT Demucs en MUSDB18-HQ.', lead: 'Music source separation aims to recover the stems of a song from its mixture.',
      q: ['We separate a mixture into four stems: vocals, bass, drums and other.', 'We propose BS-RoFormer, a band-split Transformer with rotary position embedding.', 'BS-RoFormer outperforms HT Demucs and BSRNN by a clear margin.', 'We report the chunk-level SDR (cSDR) for every stem.', 'All models are trained and tested on MUSDB18-HQ.'] },
    wang24: { cr: 'nyyyy', me: 'exc', sum: 'Separa solo la voz para luego transcribir la melodía.', lead: 'The singing voice is the most salient element of popular music.',
      q: ['We focus on separating the singing voice from its accompaniment.', 'The separator is a Mel-band RoFormer pre-trained on vocal data.', 'It improves vocal SDR over BS-RoFormer.', 'We report SDR on the vocal stem only.', 'Separation is evaluated on the MUSDB18-HQ test set.'], w: { 0: 'Solo voz y acompañamiento: tus criterios lo excluyen.' } },
    hung: { cr: 'nyyny', me: 'exc', np: 'IEEE Xplore pide suscripción y no hay versión abierta.', sum: 'Detecta pulsos y compases; no separa fuentes.', lead: 'Beat tracking is a core task in music information retrieval.',
      q: ['We track beats and downbeats directly from the full mix.', 'We propose SpecTNT, a time-frequency Transformer for rhythm.', 'SpecTNT outperforms TCN-based trackers on four datasets.', 'We report the F-measure for beats and downbeats.', 'Models are evaluated on GTZAN and Ballroom.'], w: { 0: 'No separa fuentes: detecta el pulso.', 3: 'Mide F1, no SDR.' } },
    luo: { cr: 'yyyyy', me: 'inc', sum: 'Divide el espectro en bandas y las modela con RNN; referencia muy citada.', lead: 'Most separation models treat all frequency bins in the same way.',
      q: ['BSRNN separates vocals, bass, drums and other from a music mixture.', 'We propose a band-split RNN that models each sub-band explicitly.', 'BSRNN outperforms Demucs v3 and KUIELab-MDX-Net on every stem.', 'We report the cSDR and uSDR of each target.', 'Experiments use the MUSDB18-HQ dataset.'] },
    drum: { cr: '?yyyy', me: 'dud', sum: 'Añade bloques Mamba a Demucs, pero separa solo la batería.', lead: 'Drums carry much of the rhythmic structure of a song.',
      q: ['We restrict the task to extracting the drum stem from the mix.', 'We extend Demucs with Mamba blocks in the waveform domain.', 'Drumamba is compared with HT Demucs on the drum stem.', 'We report SDR on the drum stem.', 'Training and test data come from MUSDB18.'], w: { 0: 'Separa solo batería: ¿cuenta como varias fuentes?' } },
    rouard: { cr: 'yyyyy', me: 'inc', sum: 'HT Demucs: añade un Transformer entre las ramas de onda y espectrograma.', lead: 'Hybrid models combine waveform and spectrogram processing.',
      q: ['Each song is separated into drums, bass, vocals and other.', 'We propose Hybrid Transformer Demucs, with a cross-domain Transformer encoder.', 'HT Demucs improves on Hybrid Demucs by 0.45 dB of SDR.', 'We report the SDR averaged over the four stems.', 'Models are evaluated on the MUSDB18-HQ test set.'] },
    sepformer: { cr: 'nyyyy', me: 'exc', sum: 'Separa voces habladas superpuestas; no trata música.', lead: 'Speech separation recovers each speaker from an overlapped recording.',
      q: ['SepFormer separates overlapping speakers in a speech mixture.', 'We propose SepFormer, an RNN-free Transformer network.', 'SepFormer outperforms Conv-TasNet and DPRNN.', 'We report the SI-SNR improvement.', 'Results are given on the WSJ0-2mix benchmark.'], w: { 0: 'Voz hablada: tus criterios lo excluyen.' } },
    kimmdx: { cr: 'yyyy?', me: 'exc', sum: 'Une una U-Net TFC-TDF con Demucs; evaluado en el reto MDX 2021.', lead: 'Music demixing separates a song into its instrument stems.',
      q: ['The model demixes songs into vocals, drums, bass and other.', 'We propose a two-stream network that blends a TFC-TDF U-Net with Demucs.', 'It ranks above Demucs and Open-Unmix in the challenge.', 'We report the SDR of each stem.', 'Results are reported on the hidden MDXDB21 test set.'], w: { 4: 'MDXDB21 es el test oculto del reto: no es público.' } },
    defossez: { cr: 'yyyyy', me: 'inc', sum: 'Demucs: U-Net en forma de onda con LSTM; compite con los modelos espectrales.', lead: 'Most separation systems work on the magnitude spectrogram.',
      q: ['We separate songs into drums, bass, vocals and other accompaniment.', 'We propose Demucs, a U-Net in the waveform domain with a BiLSTM.', 'Demucs surpasses Open-Unmix and Conv-Tasnet in human ratings.', 'We report the median SDR over all tracks.', 'We train and evaluate on the MUSDB18 dataset.'] },
    zang: { cr: 'ynyyy', me: 'exc', sum: 'Presenta un dataset de restauración; no propone una arquitectura.', lead: 'Real recordings are mixed, compressed and degraded.',
      q: ['Each mixture contains vocals, guitars, bass, drums and keys.', 'We introduce MSRBench, a dataset for music source restoration.', 'We benchmark several baseline restoration models.', 'Baselines are scored with SI-SNR and FAD.', 'MSRBench is released under a public license.'], w: { 1: 'Es un dataset: no propone ni evalúa una arquitectura.' } },
    liu22: { cr: 'nyyyy', me: 'exc', np: 'El enlace al PDF devolvió error 404.', sum: 'Separa cualquier sonido descrito con una frase; no es música.', lead: 'Users often describe in words the sound they want to keep.',
      q: ['LASS separates a target sound described by a natural language query.', 'We propose LASS-Net, a query-conditioned ResUNet.', 'LASS-Net outperforms a label-queried baseline.', 'We report the SDR improvement.', 'We build the task from the public AudioCaps dataset.'], w: { 0: 'Sonidos generales, no música con varias fuentes.' } },
    wang23: { cr: 'yyyyy', me: 'dud', sum: 'Cambia las bandas fijas de BS-RoFormer por bandas Mel; mejora voz y batería.', lead: 'Band-split models depend on how the spectrum is divided.',
      q: ['We separate vocals, drums, bass and other from the mixture.', 'Mel-RoFormer splits the spectrogram into overlapping Mel bands.', 'It outperforms BS-RoFormer on vocals, drums and other.', 'We report the median SDR per stem.', 'All models are trained on MUSDB18-HQ.'] },
    uhlich: { cr: 'nyyyy', me: 'exc', sum: 'Separa diálogo, música y efectos de películas.', lead: 'Film soundtracks mix speech, music and sound effects.',
      q: ['The task is to separate a movie soundtrack into dialogue, music and effects.', 'We analyse the deep learning systems submitted to the challenge.', 'Every system is compared with the official baseline.', 'Systems are ranked by global SDR.', 'Training data come from Divide and Remaster (DnR).'], w: { 0: 'Audio de cine, no música con varias fuentes.' } },
    bai: { cr: 'yyyyy', me: 'inc', sum: 'Mamba-2 por bandas en dos etapas; buen SDR con menos cómputo.', lead: 'State space models scale linearly with sequence length.',
      q: ['The network separates vocals, drums, bass and other.', 'We propose a two-stage band-split network built on Mamba-2.', 'It outperforms BS-RoFormer and Mel-RoFormer at a lower cost.', 'We report cSDR and uSDR for each stem.', 'Experiments are run on MUSDB18-HQ.'] },
    stoter: { cr: 'yy?yy', me: 'exc', sum: 'Implementación de referencia con LSTM; no se compara con otros métodos.', lead: 'Open-Unmix provides an open reference for music separation research.',
      q: ['Open-Unmix separates vocals, drums, bass and other.', 'The model is a three-layer BiLSTM on magnitude spectrograms.', '', 'Results are computed with the museval SDR toolkit.', 'Pre-trained models are trained on MUSDB18.'], w: { 2: 'No encontré una comparación con otros métodos.' } },
    hybrid21: { cr: 'yyyyy', me: 'inc', sum: 'Hybrid Demucs: une ramas de espectrograma y onda; ganó el reto MDX 2021.', lead: 'Waveform and spectrogram models make different kinds of errors.',
      q: ['We separate drums, bass, other and vocals.', 'We propose Hybrid Demucs, with parallel spectrogram and waveform branches.', 'Hybrid Demucs beats Demucs v2 and KUIELab-MDX-Net.', 'We report the SDR on each stem.', 'Models are trained on MUSDB18-HQ.'] },
    moisesdb: { cr: 'ynyyy', me: 'exc', sum: 'Presenta un dataset con más de 4 fuentes; no propone una arquitectura.', lead: 'Public separation datasets are limited to four stems.',
      q: ['Each track is split into a hierarchy of stems beyond vocals, drums and bass.', 'We present MoisesDB, a dataset of 240 tracks with a stem taxonomy.', 'We compare HT Demucs and Open-Unmix as baselines.', 'Baselines are scored with SDR.', 'MoisesDB is released for research use.'], w: { 1: 'Es un dataset: no propone ni evalúa una arquitectura nueva.' } },
    lu23b: { cr: 'nyyny', me: 'exc', np: 'Solo hay resumen: el PDF no está en abierto.', sum: 'Transcribe las notas de varios instrumentos; no separa audio.', lead: 'Transcription turns audio into symbolic notes.',
      q: ['We transcribe the notes of every instrument in a multitrack recording.', 'We propose Perceiver TF, a time-frequency Perceiver.', 'It outperforms MT3 on several datasets.', 'We report note-level F1 scores.', 'Models are evaluated on Slakh2100.'], w: { 0: 'Transcribe, no separa fuentes.', 3: 'Mide F1 de notas, no SDR.' } },
    moises: { cr: 'yyyyy', me: 'inc', sum: 'U-Net por bandas ligera; SDR cercano a BS-RoFormer con 13 veces menos parámetros.', lead: 'Recent models reach high quality at the cost of many parameters.',
      q: ['We separate a music mixture into four stems: vocals, drums, bass and other.', 'We present a resource-efficient band-split U-Net that extends DTTNet.', 'It reaches an SDR above BS-RoFormer with 13× fewer parameters.', 'We report the median SDR per stem computed with museval.', 'All models are trained and evaluated on MUSDB18-HQ.'] },
    liu: { cr: 'nyyyn', me: 'exc', sum: 'Mejora la voz grabada desde drones; no trata música.', lead: 'Drone noise makes onboard speech hard to understand.',
      q: ['We enhance speech captured by microphones on a UAV.', 'We adapt a band-split RoPE Transformer to edge devices.', 'It outperforms DCCRN and FullSubNet.', 'We report PESQ and SI-SDR.', 'We record a new UAV speech corpus.'], w: { 0: 'Voz hablada: tus criterios lo excluyen.', 4: 'Usa datos propios, no un benchmark público.' } },
    scnet: { cr: 'yyyyy', me: 'inc', sum: 'Comprime las bandas altas del espectro; rápido y con buen SDR.', lead: 'High frequencies carry less information than low ones.',
      q: ['SCNet separates vocals, drums, bass and other.', 'We propose SCNet, a sparse compression network over frequency sub-bands.', 'SCNet outperforms HT Demucs with less computation.', 'We report the SDR of each stem.', 'Results are given on MUSDB18-HQ.'] },
    cano: { cr: 'ynnyy', me: 'exc', sum: 'Tutorial del área; no propone ni compara arquitecturas.', lead: 'This article introduces musical source separation to a broad audience.',
      q: ['We discuss separating vocals, drums, bass and other instruments.', 'This article is a tutorial overview of the field.', '', 'We explain the SDR family of metrics.', 'We describe MUSDB18 and the SiSEC campaigns.'], w: { 1: 'Es un tutorial: no propone ni evalúa una arquitectura.', 2: 'No compara métodos en experimentos propios.' } },
    kavalerov: { cr: 'nyyyy', me: 'exc', np: 'Solo se encontró un póster de una página.', sum: 'Separa sonidos de cualquier tipo; no se centra en música.', lead: 'Most separation work targets speech or music alone.',
      q: ['We separate mixtures of arbitrary sounds, not only speech or music.', 'We propose a TDCN++ masking network.', 'It outperforms STFT-based baselines.', 'We report the SI-SDR improvement.', 'We release a public set of sound mixtures.'], w: { 0: 'Sonidos generales, no música con varias fuentes.' } },
    musfa: { cr: 'nyyny', me: 'exc', sum: 'Analiza la estructura de las canciones; no separa fuentes.', lead: 'Songs are organised in sections such as verse and chorus.',
      q: ['We label sections such as verse and chorus in full songs.', 'We train SpecTNT with partially labeled data.', 'It outperforms previous structure analysis models.', 'We report the accuracy of section labels.', 'Experiments use the Harmonix Set.'], w: { 0: 'Analiza estructura, no separa fuentes.', 3: 'Mide exactitud, no SDR.' } },
    // guardados del tema que no estaban en el lienzo
    yao: { cr: 'yyyyy', me: 'inc', sum: 'ResUNet con atención por ventanas desplazadas; mejora la voz frente a BSRNN.', lead: 'Time and frequency patterns of music are long and structured.',
      q: ['We separate vocals, drums, bass and other from the mixture.', 'We propose TFSWA-ResUNet, a ResUNet with shifted window attention.', 'It outperforms BSRNN and HT Demucs on the vocal stem.', 'We report the SDR of each stem.', 'Experiments are run on MUSDB18-HQ.'] },
    fabbro: { cr: 'yyyy?', me: 'dud', sum: 'Resume los sistemas del reto SDX 2023 y compara sus resultados.', lead: 'Challenges let many teams compare their systems on the same data.',
      q: ['Systems separate songs into vocals, drums, bass and other.', 'We analyse the deep learning systems submitted to the music track.', 'The top systems are compared with HT Demucs and BSRNN.', 'Systems are ranked by global SDR.', 'Final results are computed on a hidden test set.'], w: { 4: 'El test final del reto es oculto: no es público.' } },
    wu: { cr: 'yyyyy', me: 'inc', sum: 'RoFormer sobre subbandas en el dominio del tiempo; preprint reciente.', lead: 'Spectrogram models lose phase information.',
      q: ['We separate vocals, drums, bass and other.', 'We propose SubRoformer, a RoFormer over subband time-domain features.', 'It outperforms BS-RoFormer with fewer parameters.', 'We report the cSDR of each stem.', 'All models are trained on MUSDB18-HQ.'] },
    rt: { cr: 'yyyyy', me: 'inc', np: 'El enlace al PDF devolvió error 404.', sum: 'Modelo híbrido de baja latencia; separa en tiempo real con poca pérdida de SDR.', lead: 'Live applications need separation with very low latency.',
      q: ['We separate vocals, drums, bass and other in real time.', 'We propose a hybrid spectrogram and TasNet model with 23 ms latency.', 'It is compared with Open-Unmix and HT Demucs under the same latency.', 'We report SDR for every stem.', 'Models are trained and evaluated on MUSDB18.'] },
    grais: { cr: '?yyyn', me: 'exc', np: 'IEEE Xplore pide suscripción y no hay versión abierta.', sum: 'Redes densas para separar voz y música en un solo canal; trabajo precursor.', lead: 'Single channel separation is an ill-posed problem.',
      q: ['We separate speech from music in single channel mixtures.', 'We use deep neural networks on spectrogram frames.', 'The DNN outperforms NMF-based separation.', 'We report SDR, SIR and SAR.', 'Mixtures are created from our own recordings.'], w: { 0: 'Separa voz de música: solo dos fuentes.', 4: 'Usa mezclas propias, no un benchmark público.' } },
    kong: { cr: '?yyyy', me: 'dud', sum: 'Separa cualquier sonido con etiquetas débiles; evalúa también música.', lead: 'Labelled data for every sound class is hard to obtain.',
      q: ['We separate arbitrary sound classes, including musical instruments.', 'We propose a query-conditioned ResUNet trained with weakly labelled data.', 'It is compared with source-specific models.', 'We report the SDR improvement for each class.', 'Music results are given on MUSDB18.'], w: { 0: 'Separación universal: ¿cuenta como música con varias fuentes?' } },
    mitsu: { cr: 'yyyy?', me: 'dud', sum: 'Presenta el reto MDX 2021 y compara a los mejores sistemas.', lead: 'The Music Demixing Challenge invited teams to separate songs into stems.',
      q: ['Participants separate songs into vocals, drums, bass and other.', 'We analyse the deep learning systems of the top teams.', 'The winning systems are compared with Open-Unmix and Demucs.', 'Systems are ranked by the mean SDR.', 'Systems are evaluated on the hidden MDXDB21 test set.'], w: { 4: 'MDXDB21 es el test oculto del reto: no es público.' } }
  }
};

// ---------------------------------------------------------------- criterios del tema activo
const MINE = T.id === 'mss' ? MSS : null;
const outKeys = (T.outOn && T.outOn.length ? T.outOn : Object.keys(T.out || {}));

export const CRIT = MINE ? MINE.crit : ['Tema', Q.cat.name, 'Comparación', 'Métrica', 'Datos públicos'];
export const RULES = MINE ? MINE.rules : [['x', cap(join(outKeys))], ['q', 'Sin comparación: dudoso']];
export const CRIT_TEXT = MINE ? MINE.text
  : `Incluir papers que:\n- traten ${D0.taskEs};\n- propongan o evalúen un enfoque concreto (${Q.cat.name.toLowerCase()});\n- lo comparen con otro método o una línea base;\n- reporten ${Q.metric.what};\n- usen datos públicos, como ${Q.datasets}.\nExcluir los que traten ${join(outKeys)}.\nSi un paper no se compara con otro método, déjalo como dudoso.`;

// ---------------------------------------------------------------- evaluación por paper
const noEval = (p) => p.dataset === '—' || p.metric === '—';
const ME = { inc: 'inc', des: 'exc', dud: 'dud' };
export const aiFrom = (cr) => (cr.includes('n') ? 'exc' : cr.includes('?') ? 'dud' : 'inc');

function generic(p) {
  const own = p.taskEn === D0.taskEn, noM = noEval(p);
  const notMethod = /\b(dataset|benchmark|survey|review|tutorial|overview)\b/i.test(p.archEn);
  const m = answerFor(p, 'sdr', 'juicio');
  const c = [
    p.resp[0] === 'x' ? 'n' : p.resp[0] === 'q' ? '?' : 'y',
    notMethod ? 'n' : 'y',
    noM ? '?' : 'y',
    m.v === 'ok' ? 'y' : m.v === 'q' ? '?' : 'n',
    noM ? 'n' : /propi|privad|oculto|interno/i.test(p.dataset) ? '?' : 'y'
  ];
  const w = {};
  if (c[0] !== 'y') w[0] = p.resp[1];
  if (c[1] !== 'y') w[1] = 'No propone ni evalúa un enfoque: presenta datos o una revisión.';
  if (c[2] !== 'y') w[2] = 'No encontré una comparación con otros métodos.';
  if (c[3] !== 'y') w[3] = m.text;
  if (c[4] !== 'y') w[4] = noM ? 'No reporta una evaluación sobre datos.' : `${p.dataset}: no está claro que sea público.`;
  return {
    cr: c.join(''), w, sum: p.resp[1], lead: own ? T.text.introEn : `${cap(p.taskEn)} is the problem studied here.`,
    q: [
      `This paper ${p.verbEn} ${p.archEn} for ${p.taskEn}.`,
      `The approach is ${p.archEn}.`,
      noM ? '' : `We compare it with previous systems on ${p.datasetEn}.`,
      noM ? '' : `We report ${p.metricEn} on the test set.`,
      noM ? '' : `Experiments are run on ${p.datasetEn}.`
    ]
  };
}

const cache = {};
export function evalOf(id) {
  if (cache[id]) return cache[id];
  const p = PAPERS[id];
  if (!p) return null;
  const x = Object.assign({ w: {} }, generic(p), (MINE && MINE.papers[id]) || {});
  x.ai = aiFrom(x.cr);
  if (!x.me) x.me = ME[INITIAL_COL[id]] || x.ai;
  if (!x.np && p.acc === 'locked') x.np = 'La editorial pide suscripción y no hay versión abierta.';
  cache[id] = x;
  return x;
}

// Criterio por el que se excluye: el primero que no se cumple; si no hay, el primero que no está claro;
// -1 si la IA no encontró ninguno (la exclusión es decisión del tesista)
export function excCrit(id) {
  const cr = evalOf(id).cr;
  const i = cr.indexOf('n');
  return i >= 0 ? i : cr.indexOf('?');
}
