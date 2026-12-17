// Datos simulados del prototipo: motor común + un paquete por tema de investigación (js/topics/).
// Los títulos, años, medios y citas son aproximados de papers reales; los textos de las secciones, las respuestas
// de la IA, las conexiones y los conteos son SIMULADOS y no deben citarse.
//
// Tema activo: ?tema=<id> en la URL › el último elegido (localStorage) › el tema por defecto.
// Cambiar de tema recarga la app; cada tema guarda su propio avance (store.js usa una clave por tema).
//
// Formato de un paper (fila de `papers` en cada paquete):
//   [id, autor principal, año, título, medio, kind, citas, acceso, categoría, { extras }]
//   kind: conf | journal | workshop | thesis | preprint · acceso: arXiv | PDF | locked
//   categoría: una de las opciones de la pregunta de lectura «categoría» del tema (q.cat.opts)
//   extras: archEn/archEs (qué propone), dataset/datasetEn, metric, taskEn/taskEs (si no es la tarea del tema),
//           metric/metricEn, verbEn/verbEs (proposes, reviews, compares…), resp [ok|q|x, por qué], lim [es, en],
//           authors, short, who
import { TOPICS, DEFAULT_TOPIC } from './topics/index.js';

const TKEY = 'wayfinder-tema';
function pickTopic() {
  let id = null;
  try { id = new URLSearchParams(location.search).get('tema'); } catch (e) { /* sin URL */ }
  if (!TOPICS[id]) { try { id = localStorage.getItem(TKEY); } catch (e) { /* sin almacenamiento */ } }
  return TOPICS[id] ? id : DEFAULT_TOPIC;
}
export const TOPIC_ID = pickTopic();
try { localStorage.setItem(TKEY, TOPIC_ID); } catch (e) { /* ignorar */ }
const T = TOPICS[TOPIC_ID];

export const TOPIC = T.name;
export const TOPIC_AREA = T.area;
export const QUESTION = T.question;
// v5: la demo empieza vacía (sin pregunta, papers ni bitácora) y se llena con lo que hace el tesista
export const STORE_KEY = `wayfinder-v5:${T.id}`;
export const TOPIC_LIST = Object.values(TOPICS).map((t) => ({ id: t.id, area: t.area, name: t.name, question: t.question }));

// Cambia de tema: lo recuerda, actualiza ?tema= si la URL lo trae (sesiones de eye tracking) y recarga en Buscar
export function setTopic(id) {
  if (!TOPICS[id] || id === TOPIC_ID) return;
  try { localStorage.setItem(TKEY, id); } catch (e) { /* ignorar */ }
  const u = new URL(location.href);
  if (u.searchParams.has('tema')) u.searchParams.set('tema', id);
  u.hash = '#/buscar';
  history.replaceState(null, '', u.href);
  location.reload();
}

const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const noEval = (p) => p.dataset === '—' || p.metric === '—';   // revisiones, conjuntos de datos sin métrica

// ---------- Papers ----------
const TYPE = { conf: 'Conferencia', journal: 'Revista', workshop: 'Conferencia', thesis: 'Tesis', preprint: 'Preprint' };
const D0 = T.defaults;
export const PAPERS = {};
T.papers.forEach(([id, au, year, title, venue, kind, cit, acc, arch, x]) => {
  PAPERS[id] = Object.assign({
    id, who: `${au}, ${year}`, short: `${au} ${year}`, title, year, venue, kind, type: TYPE[kind], lang: 'EN', cit, acc, arch,
    authors: au.includes('et al') ? au : `${au} et al.`, taskEn: D0.taskEn, taskEs: D0.taskEs,
    verbEn: 'proposes', verbEs: 'propone', metric: D0.metric
  }, x);
  const p = PAPERS[id];
  if (!p.datasetEn) p.datasetEn = p.dataset;
  if (!(x && x.metricEn)) p.metricEn = x && x.metric ? x.metric : (D0.metricEn || D0.metric);   // nombre de la métrica en el texto original
  if (!p.lim) p.lim = ['No declara una limitación clara; se infiere una evaluación en un solo conjunto.', 'No explicit limitation; evaluation on a single dataset is inferred.'];
  if (!p.resp) p.resp = ['ok', noEval(p) ? `${cap(p.verbEs)} ${p.archEs}.` : `${cap(p.verbEs)} ${p.archEs}; se evalúa con ${p.metric} en ${p.dataset}.`];
});

// Conteos de papers que existen en la colección pero no se modelan uno a uno
export const EXTRA = Object.assign({ inc: 6, des: 20, screenedDes: 166, saved: 32, found: 264, dups: 58 }, T.extra || {});

// Relaciones por semilla (vías): ← referencias, → lo citan, ≈ similares, · mismo autor
export const REL = T.rel;
export const ROUTES = { ref: ['←', 'Referencias'], cit: ['→', 'Lo citan'], sim: ['≈', 'Similares'], aut: ['·', 'Mismo autor'] };

// ---------- Búsqueda en fuentes ----------
export const SOURCES = [
  { id: 'S', name: 'Semantic Scholar', access: 'free', n: 120, of: 'de 1 240' },
  { id: 'I', name: 'IEEE Xplore', access: 'inst', n: 64, of: 'de 312' },
  { id: 'G', name: 'Google Scholar', access: 'free', n: 80, of: 'de ~3 400' },
  { id: 'C', name: 'Scopus', access: 'login', n: 0, of: '' },
  { id: 'A', name: 'arXiv', access: 'free', n: 0, of: '' }
];
export const RESULTS = T.results;                 // { id, src, out? } · out: clave de «Excluir» que lo deja fuera
export const INITIAL_RESULTS = T.initialResults;
export const DUPLICATES = T.duplicates;
export const AREA_TERMS = T.areaTerms;
export const TERM_GAIN = T.termGain;
export const KEY_PAPERS = T.keyPapers;

// Preguntas de ejemplo de la búsqueda inicial y la consulta que la IA (simulada) genera para cada una.
// concepts: bloques unidos con AND (sinónimos OR); los términos de AREA_TERMS del Tema se guardan en st.terms.
// extraNot: exclusiones propias, además de las del criterio Excluir. suggest: bandeja de sugerencias, con el bloque
// al que suele ir cada término ('0' Tema, '1' Método, 'not' Excluir, 'own' sin bloque sugerido).
// Lo que la pregunta pide sobre los criterios (p. ej., «últimos 3 años») no va aquí: la IA lo propone y el tesista confirma.
export const QUESTION_EXAMPLES = T.examples;

// Término del área que se sumó en la versión 2 de la búsqueda (bitácora de Avance)
const V2_TERM = T.v2Term || AREA_TERMS[0];
export const SEARCH_LOG = T.searchLog || [
  { src: 'S', v: 'v1', n: '120', of: 'de 1 240', diff: '' },
  { src: 'I', v: 'v1', n: '52', of: 'de 312', diff: '' },
  { src: 'G', v: 'v1', n: '80', of: 'de ~3 400', diff: '' },
  { src: 'I', v: 'v2', n: '+12', of: 'de 41', diff: `+ ${V2_TERM}` }
];
export const LOG_VERSIONS = [{ when: '21 nov', t: 'Búsqueda v1 · S I G', n: '206' }, { when: '22 nov', t: `v2 · + ${V2_TERM}`, n: '+12' }];

// ---------- Consulta: exclusiones e interpretación de la pregunta ----------
// OUT_TERM: clave del criterio «Excluir» → término NOT. OUT_ON: las activas al empezar.
export const OUT_TERM = T.out;
const OUT_ON = T.outOn || Object.keys(T.out);
const reEsc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
// Reglas de la IA simulada: términos del tema, concepto «Evaluación» y exclusiones («sin …»)
export const TOPIC_RULES = T.rules.map((r) => Object.assign({ kind: 'term' }, r))
  .concat([{ re: /\bmejor(es)?\b|compar\w*|rendimiento|desempe[nñ]o|eficac\w*|precisi[oó]n/i, kind: 'concept', id: 'eval', name: 'Evaluación', terms: T.evalTerms }])
  .concat(Object.keys(OUT_TERM).map((k) => ({ re: (T.outRe || {})[k] || new RegExp(`\\b(sin|excepto|salvo)\\s+(la\\s+|las\\s+|el\\s+|los\\s+)?${reEsc(k)}`, 'i'), kind: 'not', out: k })));

// ---------- Estado inicial de la colección (simulado) ----------
export const INITIAL_COL = T.col;
export const INITIAL_SEEDS = T.seeds;

// Notas de decisión ya tomadas: las del paquete; las que falten se redactan desde la respuesta simulada
export const PRESET_NOTES = Object.assign({}, T.notes || {});
Object.keys(T.col).forEach((id) => {
  if (PRESET_NOTES[id] || !PAPERS[id]) return;
  const k = T.col[id], why = PAPERS[id].resp[1];
  if (k === 'inc') PRESET_NOTES[id] = `Incluir: ${why}`;
  else if (k === 'dud') PRESET_NOTES[id] = `Dudoso · Tema: ${why}`;
  else if (k === 'des') PRESET_NOTES[id] = `Descartar · Tema: ${why}`;
});

// Consulta inicial = la de la primera pregunta de ejemplo (los términos del área van a st.terms)
const EX0 = QUESTION_EXAMPLES[0];
export const INITIAL = {
  outOn: OUT_ON,
  concepts: EX0.concepts.map((c, k) => Object.assign({}, c, { terms: c.terms.filter((t) => !(k === 0 && AREA_TERMS.includes(t))) })),
  terms: Object.fromEntries(EX0.concepts[0].terms.filter((t) => AREA_TERMS.includes(t)).map((t) => [t, true])),
  extraNot: EX0.extraNot.slice(),
  access: T.state.locked ? { [T.state.locked]: 'locked' } : {},
  duds: T.state.advDud ? { [T.state.advDud]: 'resp:inc' } : {},
  advLog: T.state.advLog || [{ t: 'Alcance v1 · aprobado', d: '20 nov' }].concat(T.state.foundational ? [{ t: `${PAPERS[T.state.foundational].short} ◆ · aceptado como fundacional`, d: '22 nov' }] : []),
  lecCur: T.state.lecCur || Object.keys(T.col).find((id) => T.col[id] === 'pre'),
  mapSeed: T.seeds[0].id
};

// Ajustes finos del mapa (opcionales): semillas con eje comprimido, desplazamientos y avisos de fuente
export const MAP = Object.assign({ original: [], jitter: {}, srcNote: {}, suggest: [] }, T.map || {});   // suggest: semilla sugerida fija del guion

// ---------- Preguntas de lectura (columnas): tipos texto | juicio | lista ----------
const Q = T.q;
export const QUESTIONS = {
  resp: { name: 'Responde a la pregunta', type: 'juicio', prompt: `Lee el resumen, la introducción y las conclusiones. Indica si el paper aporta evidencia para responder la pregunta del tema: «${QUESTION}».\n\n${Q.resp}\n\nJustifica en una oración y cita la frase del paper que respalda la respuesta.` },
  arq: { name: Q.cat.name, type: 'lista', opts: Q.cat.opts.map((o) => o[0]), prompt: `Identifica ${Q.cat.what} que el paper propone o evalúa. Elige una opción de la lista:\n${Q.cat.opts.map(([o, d]) => `- ${o}: ${d}`).join('\n')}\n\nSi el paper compara varias, elige la del mejor resultado reportado. Describe la variante en pocas palabras y cita la sección del método.` },
  datos: { name: 'Datos y métrica', type: 'texto', prompt: `Extrae el conjunto de datos usado para evaluar (p. ej. ${Q.datasets}) y la métrica principal (p. ej. ${Q.metrics}).\n\n${Q.datosNote ? Q.datosNote + ' ' : ''}Formato: «conjunto · métrica». Si el paper no reporta métricas, escribe «Sin métrica» y explica por qué. Cita la tabla o sección de resultados.` },
  cal: { name: 'Calidad del medio', type: 'juicio', prompt: `Evalúa la calidad del medio de publicación.\n\nResponde Sí si se publicó en una revista o conferencia con revisión por pares reconocida en ${Q.calArea} (p. ej. ${Q.venues}).\nResponde Dudoso si es un taller, una tesis o un medio poco conocido en el área.\nResponde No si es un preprint sin revisión (arXiv, bioRxiv) o una fuente sin proceso editorial.\n\nIndica en una oración el medio y el criterio aplicado.` },
  lim: { name: 'Limitación', type: 'texto', prompt: `Resume en una oración la principal limitación del trabajo según los propios autores (discusión, conclusiones o trabajo futuro).\n\nSi los autores no la declaran, indica la más evidente del diseño experimental (p. ej. ${Q.limEx}) y marca que es una inferencia.` },
  sdr: { name: Q.metric.name, type: 'juicio', prompt: `Indica si el paper reporta ${Q.metric.what}.\n\nResponde Sí si la reporta, Dudoso si usa una métrica equivalente sin nombrarla y No si no la reporta. Cita la tabla o la sección donde aparece.` },
  code: { name: '¿Código disponible?', type: 'juicio', prompt: 'Indica si los autores publican el código o los modelos entrenados (enlace a GitHub, Zenodo u otro repositorio).\n\nResponde Sí si hay un enlace público, Dudoso si dice que lo publicará y No si no lo menciona. Copia el enlace si existe.' },
  aporte: { name: 'Aporte principal', type: 'texto', prompt: 'Resume en una oración el aporte principal del paper frente a trabajos anteriores, usando los términos del propio paper. Cita la frase de la introducción o las conclusiones donde los autores lo declaran.' }
};
export const DEFAULT_COLS = ['resp', 'arq', 'datos', 'cal', 'lim'];
export const TEMPLATES = ['sdr', 'code', 'aporte'];
export const TYPE_LABEL = { texto: 'Texto libre', juicio: 'Sí / Dudoso / No', lista: 'Elegir de una lista' };

// Documento simulado por secciones (EN y ES). Cada oración puede ser evidencia de una pregunta.
const TX = T.text;
export function documentFor(p, lang) {
  const en = lang === 'en';
  const S = (t, q) => ({ t, q: q || null });
  const ds = en ? p.datasetEn : p.dataset;
  const venueSentence = en ? `It was published in ${p.venue} (${p.year}).` : `Se publicó en ${p.venue} (${p.year}).`;
  // La introducción describe la tarea del tema; si el paper trata otra, lo dice
  const ownTask = p.taskEn === D0.taskEn;
  const intro = ownTask ? (en ? TX.introEn : TX.introEs)
    : (en ? `${cap(p.taskEn)} is the problem studied here, related to ${D0.taskEn}.` : `${cap(p.taskEs)} es el problema que se estudia, relacionado con ${D0.taskEs}.`);
  const evalSentence = noEval(p)
    ? (en ? 'The work does not report a quantitative evaluation on a dataset.' : 'El trabajo no reporta una evaluación cuantitativa sobre un conjunto de datos.')
    : (en ? `The approach is evaluated on ${p.datasetEn} using ${p.metricEn}.` : `El enfoque se evalúa en ${ds} con ${p.metric}.`);
  return [
    { id: 'abs', title: en ? 'Abstract' : 'Resumen', paras: [[
      S(en ? `This paper ${p.verbEn} ${p.archEn} for ${p.taskEn}.` : `Este trabajo ${p.verbEs} ${p.archEs} para ${p.taskEs}.`, 'resp'),
      S(evalSentence),
      S(venueSentence, 'cal')
    ]] },
    { id: 'intro', title: en ? 'Introduction' : 'Introducción', paras: [[
      S(intro),
      S(en ? TX.bgEn : TX.bgEs),
      S(en ? `The main contribution is ${p.archEn}.` : `El aporte principal es ${p.archEs}.`, 'aporte')
    ]] },
    { id: 'met', title: en ? 'Method' : 'Método', paras: [[
      S(en ? `The approach is ${p.archEn}.` : `El enfoque es ${p.archEs}.`, 'arq'),
      S(en ? TX.ioEn : TX.ioEs),
      S(en ? 'Code and trained models are referenced in the paper.' : 'El paper hace referencia al código y a los modelos entrenados.', 'code')
    ]] },
    { id: 'res', title: en ? 'Results' : 'Resultados', table: true, paras: [[
      S(noEval(p) ? (en ? 'Results are discussed qualitatively.' : 'Los resultados se discuten de forma cualitativa.') : (en ? `Experiments report ${p.metricEn} on ${p.datasetEn}.` : `Los experimentos reportan ${p.metric} en ${ds}.`), 'datos'),
      S(en ? TX.tableEn : TX.tableEs, 'sdr')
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
  const noMetric = noEval(p);
  // ¿la métrica del paper es la que pide la plantilla del tema? (p. ej. «¿Reporta AUC?» frente a un paper con F1)
  const mLabels = [].concat(Q.metric.label || []), mLabel = mLabels.join(' ni ');
  const mOk = !mLabels.length || mLabels.some((l) => p.metric.toLowerCase().includes(l.toLowerCase()));
  const base = {
    resp: [p.resp[0], p.resp[1], 'abs'],
    arq: [p.arch, cap(p.archEs) + '.', 'met'],
    datos: [noMetric ? 'Sin métrica' : `${p.dataset} · ${p.metric}`, '', 'res'],
    cal: [qual[0], qual[1], 'abs'],
    lim: [p.lim[0], '', 'con'],
    sdr: [noMetric ? 'x' : mOk ? 'ok' : 'q', noMetric ? 'No reporta métricas de evaluación.' : mOk ? `Reporta ${p.metric} en ${p.dataset}.` : `Reporta ${p.metric} en ${p.dataset}, no ${mLabel}.`, 'res'],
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

// Resaltado de la consulta en los textos: [expresión, clase] (c1 tema · c2 método · ex fuera del alcance)
export const KEY_TERMS = T.keyTerms;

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
(T.authorLinks || []).forEach(([a, b]) => { if (PAPERS[a] && PAPERS[b]) AUT.push([a, b]); });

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

// Origen de cada paper de la colección: 'base' (búsqueda) o la primera semilla cuyo mapa lo trajo
export const INITIAL_ORIGIN = T.origin || (() => {
  const o = {}, base = new Set(T.base || []);
  Object.keys(T.col).forEach((id) => {
    if (base.has(id) || T.seeds.some((s) => s.id === id && s.parent === 'root')) { o[id] = 'base'; return; }
    const s = T.seeds.find((sd) => { const r = relFor(sd.id); return [].concat(r.ref, r.cit, r.sim, r.aut).includes(id); });
    o[id] = s ? s.id : 'base';
  });
  return o;
})();
INITIAL_SEEDS.forEach((s) => { if (s.gain == null) s.gain = Object.keys(INITIAL_ORIGIN).filter((id) => INITIAL_ORIGIN[id] === s.id).length; });
