// Consulta de búsqueda: modelo único para la vista inicial (#/inicio) y la de resultados (#/busqueda).
// · Conceptos (filas AND/OR) con sinónimos OR. El concepto 1 suma los «Términos del área» marcados en st.terms.
// · NOT = criterio «Excluir» (alcance.out) + exclusiones propias (query.extraNot): editar uno edita el otro.
// · Interpretación IA (simulada, por reglas): qué se entendió de la pregunta y qué propone, pendiente de confirmar.
// · Estimación de resultados y diagnóstico de criterios demasiado restrictivos.
import { S, initial } from './store.js';
import { AREA_TERMS, QUESTION_EXAMPLES } from './data.js';
import { esc } from './ui.js';

export const OUT_TERM = { voz: 'speech', 'restauración': 'restoration', 'generación': 'music generation' };
export const conceptName = (i, c) => (c && c.name) || ['Tema', 'Método'][i] || `Concepto ${i + 1}`;

// ---------- preguntas de ejemplo: cada una trae su consulta generada y sus sugerencias ----------
export const exampleIndex = (q) => QUESTION_EXAMPLES.findIndex((e) => e.q === String(q || '').trim());
// Ejemplo activo: el último aplicado; si no hay, el que coincide con la pregunta; si no, el primero
export function presetOf(st = S()) {
  const i = st.query.preset;
  return QUESTION_EXAMPLES[i != null && QUESTION_EXAMPLES[i] ? i : Math.max(0, exampleIndex(st.question))];
}
// Bloque sugerido para un término de la bandeja ('0', '1', 'not' u 'own')
export function hintOf(t, st = S()) { const s = presetOf(st).suggest.find(([x]) => x === t); return s ? s[1] : null; }
// Regenera la consulta a partir de lo que la IA entendió de la pregunta de ejemplo (muta st dentro de store.update).
// Los criterios (años, idiomas…) no se tocan: si la pregunta los menciona, quedan como propuesta por confirmar.
export function applyExample(st, i) {
  const ex = QUESTION_EXAMPLES[i]; if (!ex) return;
  const area = new Set();
  st.question = ex.q;
  st.query.concepts = ex.concepts.map((c, k) => Object.assign({}, c, {
    terms: c.terms.filter((t) => { if (k === 0 && AREA_TERMS.includes(t)) { area.add(t); return false; } return true; })
  }));
  AREA_TERMS.forEach((t) => { st.terms[t] = area.has(t); });
  st.query.extraNot = ex.extraNot.slice();
  st.query.dismissed = {};
  st.query.preset = i;
}

// ---------- conceptos y exclusiones ----------
export function conceptsOf(st = S()) {
  return st.query.concepts.map((c, i) => {
    const own = c.terms.slice(), area = [];
    if (i === 0) AREA_TERMS.forEach((t) => { if (st.terms[t] && !own.includes(t)) area.push(t); });
    return { i, id: c.id, name: conceptName(i, c), own, area, terms: own.concat(area), op: i ? (c.op || 'AND') : null };
  });
}
export function notsOf(st = S()) {
  return Object.keys(OUT_TERM).filter((k) => st.alcance.out[k]).map((k) => ({ t: OUT_TERM[k], out: k }))
    .concat(st.query.extraNot.map((t) => ({ t })));
}
export function hasTerm(st, i, t) { const c = conceptsOf(st)[i]; return !!c && c.terms.some((x) => x.toLowerCase() === t.toLowerCase()); }

// Cadena booleana exacta (la que se copia y se envía a las fuentes)
const quote = (t) => (/[\s-]/.test(t) && !t.endsWith('*') ? `"${t}"` : t);
export function queryString(st = S()) {
  let s = '', prev = null;
  conceptsOf(st).filter((c) => c.terms.length).forEach((c, k) => {
    const part = `(${c.terms.map(quote).join(' OR ')})`;
    if (!k) { s = part; return; }
    // agrupa lo anterior cuando cambia el operador: ((A AND B) OR C), sin depender de la precedencia de cada base
    if (prev && c.op !== prev) s = `(${s})`;
    s += ` ${c.op} ${part}`; prev = c.op;
  });
  const n = notsOf(st);
  if (n.length) s += ` NOT (${n.map((x) => quote(x.t)).join(' OR ')})`;
  return s;
}

// Pills de solo lectura (barra de la vista de resultados): mismo aspecto que antes
export function pillsReadonly(st = S()) {
  const cls = (i) => (i === 0 ? 'p1' : i === 1 ? 'p2' : 'p3');
  const cs = conceptsOf(st).filter((c) => c.terms.length);
  const html = cs.map((c, k) => `${k ? `<span class="op">${c.op}</span>` : ''}<span class="qpill ${cls(c.i)}">${esc(c.terms[0])} <span style="opacity:.75">${c.terms.slice(1).map((t) => '| ' + esc(t)).join(' ')}</span></span>`).join('');
  const n = notsOf(st);
  return html + (n.length ? `<span class="op">NOT</span><span class="qpill pn">${n.map((x) => esc(x.t)).join(' | ')}</span>` : '');
}

// ---------- interpretación IA de la pregunta (simulada) ----------
// Cada regla dice qué frase de la pregunta se reconoce y en qué se traduce dentro de la consulta.
const RULES = [
  { re: /fuentes musicales|separaci[oó]n de (fuentes|m[uú]sica)|source separation/i, kind: 'term', c: 0, t: 'music source separation' },
  { re: /desmezcl\w*|demix\w*/i, kind: 'term', c: 0, t: 'music demixing' },
  { re: /\bstems?\b|\bpistas\b/i, kind: 'term', c: 0, t: 'stem separation' },
  { re: /aprendizaje profundo|deep learning/i, kind: 'term', c: 1, t: 'deep learning' },
  { re: /redes? neuronal(es)?|neural networks?/i, kind: 'term', c: 1, t: 'neural network' },
  { re: /transformers?/i, kind: 'term', c: 1, t: 'transformer*' },
  { re: /u-?nets?/i, kind: 'term', c: 1, t: 'U-Net' },
  { re: /convolucional(es)?|\bcnn\b/i, kind: 'term', c: 1, t: 'convolutional' },
  { re: /difusi[oó]n|diffusion/i, kind: 'term', c: 1, t: 'diffusion model' },
  { re: /\bmejor(es)?\b|compar\w*|rendimiento|desempe[nñ]o/i, kind: 'concept', id: 'eval', name: 'Evaluación', terms: ['SDR', 'MUSDB18', 'benchmark'] },
  { re: /\b(sin|excepto|salvo)\s+(la\s+)?voz|voz hablada/i, kind: 'not', out: 'voz' },
  { re: /\b(sin|excepto|salvo)\s+(la\s+)?restauraci[oó]n/i, kind: 'not', out: 'restauración' },
  { re: /[uú]ltimos?\s+(\d{1,2})\s+a[nñ]os/i, kind: 'yr', yr: (m) => String(+m[1]) },
  { re: /desde\s+(?:el\s+)?(20\d\d)/i, kind: 'yr', yr: (m) => String(Math.max(1, 2026 - +m[1])) }
];

export function interpret(st = S()) {
  const q = st.question || '', out = [];
  RULES.forEach((r) => {
    const m = r.re.exec(q); if (!m) return;
    let key, label, target, ok;
    if (r.kind === 'term') { key = `term:${r.c}:${r.t}`; label = r.t; target = conceptName(r.c, st.query.concepts[r.c]); ok = hasTerm(st, r.c, r.t); }
    else if (r.kind === 'concept') { key = `concept:${r.id}`; label = r.terms.join(' | '); target = `nuevo concepto «${r.name}» (AND)`; ok = st.query.concepts.some((c) => c.id === r.id); }
    else if (r.kind === 'not') { key = `not:${r.out}`; label = 'NOT ' + OUT_TERM[r.out]; target = 'Excluir'; ok = !!st.alcance.out[r.out]; }
    else { const yr = r.yr(m); key = `yr:${yr}`; label = `${2026 - +yr}–2026`; target = 'Años'; ok = st.alcance.yr === yr; }
    out.push({ key, phrase: m[0], label, target, kind: r.kind, rule: r, m, ok, dismissed: !!st.query.dismissed[key] });
  });
  return out;
}
export const pendingOf = (st = S()) => interpret(st).filter((x) => !x.ok && !x.dismissed);

// Aplica una propuesta de la IA (muta st dentro de store.update)
export function applyProposal(st, key) {
  const p = interpret(st).find((x) => x.key === key); if (!p || p.ok) return null;
  const r = p.rule;
  if (r.kind === 'term') {
    if (r.c === 0 && AREA_TERMS.includes(r.t)) st.terms[r.t] = true;
    else { while (st.query.concepts.length <= r.c) st.query.concepts.push({ terms: [], op: 'AND' }); st.query.concepts[r.c].terms.push(r.t); }
  } else if (r.kind === 'concept') st.query.concepts.push({ id: r.id, name: r.name, terms: r.terms.slice(), op: 'AND' });
  else if (r.kind === 'not') { st.alcance.out[r.out] = true; markAlc(st); }
  else { st.alcance.yr = r.yr(p.m); markAlc(st); }
  return p;
}

// ---------- alcance frente a lo revisado por el asesor ----------
const ALC_KEYS = [['Años', ['yr', 'found']], ['Idiomas', ['lang']], ['Tipo', ['type']], ['Excluir', ['out']], ['Calidad', ['qual']]];
const norm = (v) => (v && typeof v === 'object' ? JSON.stringify(Object.keys(v).filter((k) => v[k]).sort()) : String(v));
export function alcDiff(st = S()) {
  const a = st.alcance, b = st.alcBase || initial().alcance;
  return ALC_KEYS.filter(([, ks]) => ks.some((k) => norm(a[k]) !== norm(b[k]))).map(([name]) => name);
}
export function critChanged(st, name) { return alcDiff(st).includes(name); }
// Tras editar el alcance: «cambios sin revisar» si difiere de lo aprobado; si se deshace todo, vuelve a «revisado»
export function markAlc(st) { st.alcRev = alcDiff(st).length ? 'changed' : 'ok'; }

// ---------- estimación de resultados (modelo simulado, calibrado a los 206 del ejemplo) ----------
export const LANG_SHARE = { EN: 0.86, ES: 0.08, PT: 0.06 };
export const TYPE_SHARE = { Revista: 0.38, Conferencia: 0.5, Tesis: 0.07, Preprint: 0.22 };
const SRC_COVER = { S: 0.55, I: 0.3, G: 0.6, C: 0.35, A: 0.25 };
function factor(st) {
  const a = st.alcance, yrs = Math.max(1, parseInt(a.yr, 10) || 5), cs = conceptsOf(st);
  if (!cs.length || !cs[0].terms.length) return 0;
  let f = Math.pow(yrs / 5, 0.85) * (a.found ? 1.03 : 1);
  f *= Object.keys(LANG_SHARE).reduce((s, k) => s + (a.lang[k] ? LANG_SHARE[k] : 0), 0);
  f *= Math.min(1.1, Object.keys(TYPE_SHARE).reduce((s, k) => s + (a.type[k] ? TYPE_SHARE[k] : 0), 0));
  f *= Math.pow(0.94, notsOf(st).length);
  if (a.qual.pares) f *= 0.8;
  if (a.qual.cit) f *= 0.5;
  f *= 1 - Object.keys(SRC_COVER).reduce((p, k) => p * (st.fuentes[k] ? 1 - SRC_COVER[k] : 1), 1);
  cs.forEach((c) => {
    const syn = 1 + 0.05 * Math.max(0, c.terms.length - 1);
    if (c.i < 2) f *= syn;
    else if (c.terms.length) f *= c.op === 'OR' ? 1.25 * syn : 0.3 * syn;
  });
  return f;
}
let BASE = 0;
export function estimate(st = S()) { if (!BASE) BASE = factor(initial()); return Math.round(206 * factor(st) / BASE); }

// Diagnóstico: bloqueos, criterios muy restrictivos (con arreglos rápidos) y propuestas pendientes
const clone = (o) => JSON.parse(JSON.stringify(o));
const FIXES = [
  { id: 'cit', label: 'Quitar «Citas ≥ mediana»', when: (a) => a.qual.cit, apply: (s) => { s.alcance.qual.cit = false; } },
  { id: 'yr10', label: 'Ampliar a 10 años', when: (a) => parseInt(a.yr, 10) < 10, apply: (s) => { s.alcance.yr = '10'; } },
  { id: 'en', label: 'Añadir inglés', when: (a) => !a.lang.EN, apply: (s) => { s.alcance.lang.EN = true; } },
  { id: 'conf', label: 'Incluir conferencias', when: (a) => !a.type.Conferencia, apply: (s) => { s.alcance.type.Conferencia = true; } },
  { id: 'pares', label: 'Quitar «Revisión por pares»', when: (a) => a.qual.pares, apply: (s) => { s.alcance.qual.pares = false; } },
  { id: 'and', label: 'Quitar los conceptos extra (AND)', when: (a, s) => s.query.concepts.slice(2).some((c) => (c.op || 'AND') === 'AND'), apply: (s) => { s.query.concepts = s.query.concepts.filter((c, i) => i < 2 || c.op === 'OR'); } }
];
export function applyFix(st, id) { const f = FIXES.find((x) => x.id === id); if (f) { f.apply(st); markAlc(st); } }
export function diagnose(st = S()) {
  const a = st.alcance, n = estimate(st), srcN = Object.values(st.fuentes).filter(Boolean).length;
  const block = [];
  if (srcN < 2) block.push('Elige al menos 2 fuentes');
  if (!Object.values(a.lang).some(Boolean)) block.push('Elige al menos un idioma');
  if (!Object.values(a.type).some(Boolean)) block.push('Elige al menos un tipo de documento');
  if (!conceptsOf(st)[0] || !conceptsOf(st)[0].terms.length) block.push('El tema no tiene términos');
  const level = block.length ? 'block' : n < 30 ? 'tight' : n < 80 ? 'narrow' : n > 900 ? 'broad' : 'ok';
  let fixes = [];
  if (level === 'tight' || level === 'narrow') {
    fixes = FIXES.filter((f) => f.when(a, st)).map((f) => { const s2 = clone(st); f.apply(s2); return { id: f.id, label: f.label, gain: estimate(s2) - n }; })
      .filter((f) => f.gain > 0).sort((x, y) => y.gain - x.gain).slice(0, 2);
  }
  return { n, level, block, fixes, pending: pendingOf(st), srcN };
}
