// Estado global del prototipo (se guarda en localStorage para que la demo sobreviva a recargas)
import * as D from './data.js';

const KEY = D.STORE_KEY;                // una clave por tema: cada tema guarda su propio avance

const ALCANCE0 = () => ({ yr: '5', found: true, lang: { EN: true, ES: true }, type: { Revista: true, Conferencia: true, Tesis: true }, out: Object.fromEntries(D.INITIAL.outOn.map((k) => [k, true])), qual: { pares: true, cit: true } });

export function initial() {
  return {
    question: '',                       // la escribe el tesista en Buscar (barra superior vacía hasta entonces)
    alcance: ALCANCE0(),
    alcBase: ALCANCE0(),                // último alcance revisado por el asesor (para listar qué cambió)
    alcRev: 'ok',                       // ok | changed | sent
    // Consulta: el concepto 1 suma además los términos del área marcados en `terms`; los NOT salen de alcance.out + extraNot
    query: {
      concepts: JSON.parse(JSON.stringify(D.INITIAL.concepts)),
      extraNot: D.INITIAL.extraNot.slice(), dismissed: {},
      tray: [],                         // sugerencias creadas por el usuario
      preset: 0                         // pregunta de ejemplo cuya consulta y sugerencias están activas
    },
    fuentes: { S: true, I: true, G: true, C: false, A: false },
    terms: Object.assign({}, D.INITIAL.terms),
    results: {},
    access: Object.assign({}, D.INITIAL.access),          // locked | asked | found | none
    // La colección empieza vacía: guardados, semillas y notas salen de las decisiones del tesista
    col: {},
    origin: {},
    seeds: [],
    notes: {},
    noteMine: {},
    ov: {}, alcOv: {}, exc: {}, just: {},
    q: { cols: D.DEFAULT_COLS.slice(), defs: {}, custom: {}, ext: {}, dirty: {}, n: 0, saved: { resp: true, arq: true, datos: true, cal: true, lim: true } },
    duds: {},                           // id → sent | resp:inc | resp:des (asesor)
    advLog: [],                         // resueltos con el asesor
    qSig: null, qHist: [], qN: 0,       // firma de la consulta buscada, versiones anteriores y resultados
    searchLog: [],                      // bitácora de Avance: una entrada por búsqueda lanzada
    sugHidden: {},
    watch: true,
    flowSaved: true,
    pos: { map: {}, tree: {}, sel: {} },
    // Evaluar: fase (saved → loading → ready), criterios en texto libre, papers evaluados por la IA y decisiones
    ev: { crit: null, phase: 'saved', ids: [], load: null, dec: {}, orig: {}, res: {}, pdf: {}, hist: [], finished: false },
    ui: { lecView: 'ficha', lecTab: 'pre', lecCur: null, mapSeed: null, asked: false, searched: false, qOpen: false }
  };
}

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) { const st = Object.assign(initial(), JSON.parse(raw)); if (!['pre', 'dud', 'inc', 'des'].includes(st.ui.lecTab)) st.ui.lecTab = 'pre'; return st; }
  } catch (e) { /* sin almacenamiento */ }
  return initial();
}

const subs = new Set();
export const store = {
  state: load(),
  update(fn) { fn(this.state); this.save(); subs.forEach((f) => f()); },
  save() { try { localStorage.setItem(KEY, JSON.stringify(this.state)); } catch (e) { /* ignorar */ } },
  subscribe(f) { subs.add(f); return () => subs.delete(f); },
  reset() { this.state = initial(); this.save(); subs.forEach((f) => f()); }
};

// ---------- Selectores ----------
export const P = D.PAPERS;
export const S = () => store.state;

export function yMin() { return 2026 - parseInt(S().alcance.yr, 10); }
export function readable(id) { const a = S().access[id]; return !a || a === 'found'; }
export function colOf(id) { return S().col[id] || null; }
export function idsWith(k) { return Object.keys(S().col).filter((id) => S().col[id] === k && (k !== 'pre' || readable(id))); }
export function counts() {
  const c = { inc: idsWith('inc').length, dud: idsWith('dud').length, des: idsWith('des').length, pre: idsWith('pre').length };
  c.read = c.inc + c.dud + c.des; c.total = c.read + c.pre;
  return c;
}
export function sinTexto() { return Object.keys(S().col).filter((id) => S().col[id] === 'pre' && !readable(id)); }

// Alcance de un paper (Sí/No automáticos, corregibles)
export function alcanceOf(id) {
  const p = P[id], a = S().alcance, o = S().alcOv[id] || {};
  const list = [
    ['anio', String(p.year), p.year >= yMin(), 'Año'],
    ['idioma', p.lang, !!a.lang[p.lang], 'Idioma'],
    ['tipo', p.type, !!a.type[p.type], 'Tipo']
  ];
  return list.map(([k, t, ok, label]) => ({ k, t, label, ok: o[k] !== undefined ? o[k] : ok }));
}
export function isFoundational(id) { return P[id].year < yMin() && P[id].cit >= 150; }

// Preguntas de lectura
export function Q(qid) { const st = S().q; return Object.assign({}, D.QUESTIONS[qid] || {}, st.custom[qid] || {}, st.defs[qid] || {}); }
export function extType(qid) { const st = S().q; return st.ext[qid] || (D.QUESTIONS[qid] ? D.QUESTIONS[qid].type : Q(qid).type); }
export function isPendingQ(qid) { return S().q.dirty[qid] === 'nueva'; }
export function cell(id, qid) {
  if (isPendingQ(qid)) return { pending: true };
  const t = extType(qid), r = D.answerFor(P[id], qid, t, Q(qid).opts);
  const o = (S().ov[id] || {})[qid];
  if (t === 'juicio' && o !== undefined) { r.v = o; r.edited = true; }
  r.type = t;
  return r;
}

// Análisis para sugerir la decisión y redactar el «por qué»
export function analyze(id) {
  const st = S(), p = P[id], alc = alcanceOf(id), excOn = !!st.exc[id];
  const failA = alc.filter((a) => !a.ok && !(a.k === 'anio' && excOn));
  const juicios = st.q.cols.filter((q) => extType(q) === 'juicio' && !isPendingQ(q));
  const no = juicios.filter((q) => cell(id, q).v === 'x');
  const dq = juicios.filter((q) => cell(id, q).v === 'q');
  const RS = { resp: 'Tema', cal: 'Calidad' };
  const why = (q) => { const c = cell(id, q); return c.text || ''; };
  const sugg = failA.length || no.length ? 'des' : dq.length ? 'dud' : 'inc';
  const noteFor = (k) => {
    if (k === 'des') {
      if (failA.length) return `Descartar · ${failA[0].label}: ${failA[0].t} fuera del alcance.`;
      if (no.length) return `Descartar · ${RS[no[0]] || Q(no[0]).name}: ${why(no[0])}`;
      return `Descartar · Tema: ${why('resp')}`;
    }
    if (k === 'dud') { const q0 = dq[0] || 'resp'; return `Dudoso · ${RS[q0] || Q(q0).name}: ${why(q0)}`; }
    let t = `Incluir: ${why('resp')}`;
    if (excOn) t += ` ◆ Fundacional${st.just[id] ? ' · ' + st.just[id].toLowerCase() : ''}.`;
    return t;
  };
  return { sugg, noteFor, failA, no, dq, excOn, incBlocked: failA.length > 0 || (excOn && !st.just[id]), alc, p };
}

// Mapa: estado de un nodo respecto a la colección
export function nodeState(id) {
  const k = colOf(id);
  if (!k) return 'new';
  if (k === 'pre' && !readable(id)) return 'pre';
  return k;
}
export function relOf(seed) { return D.relFor(seed); }
export function routeOf(seed, id) { const r = relOf(seed); return Object.keys(r).find((k) => r[k].includes(id)) || 'ref'; }
export function isSeed(id) { return S().seeds.some((s) => s.id === id); }

// Motivos de descarte (los del ejemplo + los modelados)
export function discardReasons() {
  const r = {};
  // descartes al revisar resultados (Buscar) y al leer (Evaluar)
  Object.values(S().results).forEach((v) => { const m = /^des:(.+)$/.exec(v || ''); if (m) r[m[1]] = (r[m[1]] || 0) + 1; });
  idsWith('des').forEach((id) => { const m = /·\s*([^:]+):/.exec(S().notes[id] || ''); const k = m ? m[1].trim() : 'Tema'; r[k] = (r[k] || 0) + 1; });
  return r;
}

// ---------- v4 · consulta buscada (para «Actualizar» y volver a la versión anterior) ----------
export function querySnap(st = S()) {
  return JSON.parse(JSON.stringify({ question: st.question, query: st.query, alcance: st.alcance, fuentes: st.fuentes, terms: st.terms }));
}
export function querySig(st = S()) {
  const q = querySnap(st); delete q.question; delete q.query.dismissed; delete q.query.tray; delete q.query.preset;
  return JSON.stringify(q);
}
export const queryDirty = (st = S()) => !!st.qSig && st.qSig !== querySig(st);

// ---------- v4 · asesor ----------
export const advResponses = (st = S()) => Object.keys(st.duds).filter((id) => String(st.duds[id]).startsWith('resp:') && st.col[id] === 'dud');
export const advToSend = (st = S()) => idsWith('dud').filter((id) => !st.duds[id]);
export const advWaiting = (st = S()) => idsWith('dud').filter((id) => st.duds[id] === 'sent');
