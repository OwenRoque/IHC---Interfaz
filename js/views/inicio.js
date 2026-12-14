// Buscar · consulta (parte superior de la vista Buscar, v4).
// Antes de la primera búsqueda ocupa toda la vista (editor completo). Después se compacta en una barra editable
// encima de los resultados: el bucle «evaluar resultados ↔ ajustar consulta» (HTA T1, plan 6) ocurre en un solo lugar.
// Editor completo:
//   1. Pregunta (ejemplos animados en la caja cuando está vacía)
//   2. Interpretación IA: frase → término, con propuestas por confirmar
//   3. Consulta: bloques de conceptos (sinónimos OR), AND entre bloques y NOT (Excluir)
//   4. Sugerencias: términos que se arrastran (o se asignan con un clic) a cualquier bloque; se pueden crear
//   5. Criterios (chips → popover) y fuentes
//   6. Barra fija: asesor · estimación y avisos · Buscar
import { store, S, yMin, querySig, querySnap, queryDirty } from '../store.js';
import { SOURCES, AREA_TERMS, QUESTION_EXAMPLES, TOPIC_ID, TOPIC_LIST, setTopic } from '../data.js';
import { htmlView, icon, esc, dbBadge, toast } from '../ui.js';
import { reducedMotion } from '../camera.js';
import {
  OUT_TERM, conceptsOf, notsOf, hasTerm, queryString, interpret, applyProposal,
  alcDiff, critChanged, markAlc, estimate, diagnose, applyFix, LANG_SHARE, TYPE_SHARE,
  presetOf, hintOf, applyExample, exampleIndex
} from '../query.js';

// edit: editor de bloques abierto · scope: criterios y fuentes abiertos (ambos cerrados por defecto: revelado progresivo)
const local = { pop: null, popNew: false, adding: null, flash: null, sug: true, yrDraft: null, menu: null, naming: null, drag: null, ex: 0, edit: false, scope: false };
// Preguntas de ejemplo (cada una trae su consulta generada y sus sugerencias: data.js › QUESTION_EXAMPLES)
const EXAMPLES = QUESTION_EXAMPLES.map((e) => e.q);
const CONCEPT_PRESETS = ['Evaluación', 'Datos', 'Instrumento', 'Tarea', 'Aplicación'];
const SHORT = { Revista: 'Rev.', Conferencia: 'Conf.', Tesis: 'Tesis', Preprint: 'Prepr.' };
const DND = 'application/x-wayfinder-term';
const groupCls = (i) => (i === 0 ? 'qg-1' : i === 1 ? 'qg-2' : 'qg-3');
const fmt = (n) => n.toLocaleString('es');
const outKeyOf = (t) => Object.keys(OUT_TERM).find((k) => OUT_TERM[k].toLowerCase() === t.toLowerCase());

// ---------- 1 · 2 pregunta e interpretación ----------
function interpHtml() {
  const st = S();
  if (!st.question.trim()) {
    return `<div class="q-examples">${EXAMPLES.map((e, i) => `<button type="button" class="q-ex${i === local.ex ? ' is-typing' : ''}" data-act="example" data-i="${i}">${esc(e)}</button>`).join('')}</div>`;
  }
  const items = interpret(st).filter((x) => !x.dismissed);
  if (!items.length) return '';
  // Lo que la IA ya tradujo se lee como una frase; lo que propone y falta confirmar va aparte, con botones rotulados (8.6)
  const done = items.filter((x) => x.ok), pend = items.filter((x) => !x.ok);
  return `<div class="q-interp" aria-label="Interpretación de la pregunta">
    ${done.length ? `<p class="q-read"><span class="q-lead">Se busca como</span> ${done.map((x) => `<span class="q-map" title="Desde «${esc(x.phrase)}»"><strong>${esc(x.label)}</strong></span>`).join('<span class="q-and"> y </span>')}</p>` : ''}
    ${pend.map((x) => `<div class="q-prop-row" role="group" aria-label="Propuesta: ${esc(x.label)}">
        <span>«${esc(x.phrase)}» podría buscarse como <strong>${esc(x.label)}</strong> <span class="q-map-t">${esc(x.target)}</span></span>
        <button type="button" class="btn btn-sm q-yes" data-act="applyProp" data-k="${esc(x.key)}">Añadir a la consulta</button>
        <button type="button" class="btn btn-sm btn-quiet q-no" data-act="dismissProp" data-k="${esc(x.key)}">Ignorar</button></div>`).join('')}
  </div>`;
}

// ---------- consulta y alcance en una línea (revelado progresivo, guías 6.11 y 3.4) ----------
const LANG_NAME = { EN: 'inglés', ES: 'español', PT: 'portugués' };
const listEs = (xs) => (xs.length < 2 ? xs.join('') : xs.slice(0, -1).join(', ') + ' y ' + xs[xs.length - 1]);
function readableHtml() {
  const cs = conceptsOf().filter((c) => c.terms.length), n = notsOf();
  // misma forma que el alcance de abajo (etiqueta: valor, guías 3.1 y 1.2); el operador va delante del concepto que une
  const or = '<span class="rq-or">o</span>';
  const row = (op, name, terms) => `<dt>${op ? `<span class="rq-op">${op}</span>` : ''}${esc(name)}</dt><dd>${terms.map(esc).join(or)}</dd>`;
  return `<dl class="sum rq">${cs.map((c, k) => row(k ? c.op : '', c.name, c.terms)).join('')}${n.length ? row('NOT', 'Excluir', n.map((x) => x.t)) : ''}</dl>`;
}
export function scopeSummary(st = S()) {
  const a = st.alcance, on = (o) => Object.keys(o).filter((k) => o[k]);
  const qual = [a.qual.pares ? 'con revisión por pares' : '', a.qual.cit ? 'citas sobre la mediana' : ''].filter(Boolean);
  return {
    alc: [`${yMin()}–2026${a.found ? ', más fundacionales' : ''}`, listEs(on(a.lang).map((l) => LANG_NAME[l] || l)) || 'ningún idioma',
      listEs(on(a.type).map((t) => t.toLowerCase())) || 'ningún tipo'].concat(qual.length ? [qual.join(', ')] : []).join(' · '),
    src: listEs(SOURCES.filter((s) => st.fuentes[s.id]).map((s) => s.name)) || 'ninguna fuente'
  };
}
function querySec() {
  const copy = `<button type="button" class="icon-btn ghost" data-act="copyQ" title="Copiar la consulta exacta" aria-label="Copiar la consulta exacta">${icon('copy', 16)}</button>`;
  if (!local.edit) {
    return `<section class="qsec" aria-label="Consulta">
      <div class="qsec-h"><h2 class="qsec-k">Consulta</h2><span class="grow"></span>${copy}<button type="button" class="btn btn-sm" data-act="edit" data-focus="q-edit">${icon('edit', 14)}Editar consulta</button></div>
      ${readableHtml()}</section>`;
  }
  return `<section class="qsec" aria-label="Consulta">
    <div class="qsec-h"><h2 class="qsec-k">Consulta</h2><span class="qsec-hint">Sinónimos con <b>o</b>, conceptos con AND, exclusiones con NOT</span><span class="grow"></span>${copy}<button type="button" class="btn btn-sm" data-act="edit" data-focus="q-edit">Listo</button></div>
    ${pillsHtml()}
    <div class="q-sug"><span class="qsec-sub">Sugerencias · haz clic o arrastra para añadir</span>${suggestHtml()}</div>
  </section>`;
}
function scopeSec() {
  const st = S(), d = diagnose(st), sum = scopeSummary(st);
  // si algo impide buscar (menos de 2 fuentes, ningún idioma…), el alcance se abre solo para mostrar dónde está el problema (5.2)
  const open = local.scope || d.level === 'block';
  if (!open) {
    return `<section class="qsec" aria-label="Alcance y fuentes">
      <div class="qsec-h"><h2 class="qsec-k">Alcance</h2><span class="grow"></span><button type="button" class="btn btn-sm" data-act="scope" data-focus="q-scope">Cambiar</button></div>
      <dl class="sum"><dt>Se aceptan</dt><dd>${esc(sum.alc)}</dd><dt>Fuentes</dt><dd>${esc(sum.src)}</dd></dl></section>`;
  }
  return `<section class="qsec" aria-label="Alcance y fuentes">
    <div class="qsec-h"><h2 class="qsec-k">Alcance</h2><span class="grow"></span>${d.level === 'block' ? '' : '<button type="button" class="btn btn-sm" data-act="scope" data-focus="q-scope">Listo</button>'}</div>
    ${critHtml()}${sourcesHtml()}</section>`;
}

// ---------- 3 · consulta ----------
function termChip(block, t, area, isNew) {
  return `<span class="qterm${area ? ' area' : ''}${isNew ? ' is-new' : ''}" draggable="true" data-drag-t="${esc(t)}" data-drag-from="${block}">${esc(t)}<button type="button" class="qterm-x" data-act="rmTerm" data-from="${block}" data-t="${esc(t)}" aria-label="Quitar ${esc(t)}">${icon('x', 10, 3)}</button></span>`;
}
function adder(key, label, ph) {
  return local.adding === key
    ? `<input class="qterm-in" data-add="${key}" data-focus="add-${key}" placeholder="${esc(ph)}" aria-label="${esc(label)}" autocomplete="off" spellcheck="false">`
    : `<button type="button" class="qterm-add" data-act="adding" data-v="${key}" title="${esc(label)}" aria-label="${esc(label)}">${icon('plus', 12, 2.6)}</button>`;
}
const OR = '<span class="qg-or" aria-hidden="true">o</span>';
function groupHtml(c) {
  const fl = local.flash, b = String(c.i);
  const name = c.i >= 2
    ? (local.adding === 'ren' + c.i
      ? `<input class="qterm-in qg-name-in" data-add="ren${c.i}" data-focus="add-ren${c.i}" value="${esc(c.name)}" aria-label="Nombre del concepto">`
      : `<button type="button" class="qg-name btn-name" data-act="adding" data-v="ren${c.i}" title="Renombrar">${esc(c.name)}</button>`)
    : `<span class="qg-name">${esc(c.name)}</span>`;
  const chips = c.own.map((t) => termChip(b, t, false, fl === `${b}:${t}`)).concat(c.area.map((t) => termChip(b, t, true, fl === `${b}:${t}`)));
  return `<div class="qg ${groupCls(c.i)}" role="group" aria-label="${esc(c.name)}" data-drop="${b}">
    ${name}${chips.join(OR)}${chips.length ? '' : '<span class="qg-empty">vacío</span>'}
    ${adder(b, `Añadir término a ${c.name}`, 'término…')}
  </div>`;
}
function notHtml() {
  const fl = local.flash, chips = notsOf().map((x) => termChip('not', x.t, false, fl === 'not:' + x.t));
  return `<div class="qg qg-not" role="group" aria-label="Excluir" data-drop="not">
    <span class="qg-name">Excluir</span>${chips.join(OR)}${chips.length ? '' : '<span class="qg-empty">nada</span>'}
    ${adder('not', 'Añadir exclusión', 'excluir…')}
  </div>`;
}
function namingHtml() {
  return `<span class="qg-naming" role="group" aria-label="Nuevo concepto">
    ${CONCEPT_PRESETS.filter((n) => !S().query.concepts.some((c) => c.name === n)).map((n) => `<button type="button" class="sug" data-act="nameConcept" data-v="${esc(n)}">${esc(n)}</button>`).join('')}
    <input class="qterm-in" data-add="name" data-focus="add-name" placeholder="otro nombre…" aria-label="Nombre del nuevo concepto" autocomplete="off">
    <button type="button" class="qterm-x" data-act="cancelNaming" aria-label="Cancelar">${icon('x', 11, 3)}</button>
  </span>`;
}
function pillsHtml() {
  const cs = conceptsOf();
  return `<div class="qpills">
    ${cs.map((c) => `<span class="qunit">${c.i ? `<button type="button" class="qop" data-act="flipOp" data-c="${c.i}" title="AND / OR">${c.op}</button>` : ''}${groupHtml(c)}</span>`).join('')}
    <span class="qunit"><span class="qop static" aria-hidden="true">NOT</span>${notHtml()}</span>
    ${local.naming ? namingHtml() : `<button type="button" class="qg-new" data-act="addConcept" data-drop="new">${icon('plus', 12, 2.6)}concepto</button>`}
  </div>`;
}

// ---------- 4 · sugerencias ----------
function trayTerms() {
  const st = S(), inQuery = new Set(conceptsOf(st).flatMap((c) => c.terms).concat(notsOf(st).map((x) => x.t)).map((t) => t.toLowerCase()));
  // sugerencias de la pregunta activa + las creadas por el tesista; se ocultan las que ya están en la consulta
  const all = [...new Set(presetOf(st).suggest.map(([t]) => t).concat(st.query.tray || []))];
  return all.filter((t) => !inQuery.has(t.toLowerCase()));
}
function destMenu(t) {
  const hint = hintOf(t);
  const opts = conceptsOf().map((c) => [String(c.i), c.name, groupCls(c.i)]).concat([['not', 'Excluir', 'qg-not'], ['new', 'Nuevo concepto…', '']]);
  return `<div class="popover dest-menu" role="menu" aria-label="Añadir «${esc(t)}» a">
    ${opts.map(([k, n, cls]) => `<button type="button" role="menuitem" class="dest ${cls}${k === hint ? ' hint' : ''}" data-act="sendTo" data-to="${k}" data-t="${esc(t)}">${esc(n)}</button>`).join('')}
  </div>`;
}
function suggestHtml() {
  const st = S(), custom = new Set(st.query.tray || []);
  return `<div class="tray" data-drop="tray">
    ${trayTerms().map((t) => `<span class="sug-wrap"><span class="sug d-${hintOf(t) || 'own'}${local.menu === t ? ' open' : ''}" role="button" tabindex="0" draggable="true" data-drag-t="${esc(t)}" data-drag-from="tray" data-act="menu" data-t="${esc(t)}" data-focus="sug-${esc(t)}" aria-haspopup="menu" aria-expanded="${local.menu === t}">${esc(t)}${custom.has(t) ? `<button type="button" class="qterm-x" data-act="rmTray" data-t="${esc(t)}" aria-label="Borrar ${esc(t)}">${icon('x', 10, 3)}</button>` : ''}</span>${local.menu === t ? destMenu(t) : ''}</span>`).join('')}
    ${adder('tray', 'Crear sugerencia', 'nuevo término…')}
  </div>`;
}

// ---------- 5 · criterios y fuentes ----------
function critValues() {
  const a = S().alcance, on = (o) => Object.keys(o).filter((k) => o[k]);
  return {
    yr: [`${yMin()}–2026${a.found ? ' · ◆' : ''}`, 'cal', 'Años'],
    lang: [on(a.lang).join(' · ') || 'ninguno', 'globe', 'Idiomas'],
    type: [on(a.type).map((k) => SHORT[k] || k).join(' · ') || 'ninguno', 'doc', 'Tipo'],
    qual: [[a.qual.pares ? 'Pares' : '', a.qual.cit ? 'Citas ≥ med.' : ''].filter(Boolean).join(' · ') || 'sin filtro', 'shield', 'Calidad']
  };
}
// data-focus estable: tras repintar, el foco vuelve al mismo control
const fid = (act, data) => `p-${act}-${data.replace(/[^\wáéíóúñ]/gi, '')}`;
const opt = (label, on, act, data = '') =>
  `<button type="button" class="opt${on ? ' on' : ''}" aria-pressed="${on}" data-act="${act}" ${data} data-focus="${fid(act, data)}">${label}</button>`;
const sw = (label, on, act, data, fidv) =>
  `<button type="button" class="pop-sw${on ? ' on' : ''}" role="switch" aria-checked="${on}" data-act="${act}" ${data} data-focus="${fidv}"><span class="sw" aria-hidden="true"></span>${label}</button>`;
function popHtml(k) {
  const st = S(), a = st.alcance, yrs = parseInt(local.yrDraft || a.yr, 10);
  let body = '';
  if (k === 'yr') body = `<div class="pop-row">${['2', '5', '10'].map((y) => opt(`${y} años`, a.yr === y, 'yr', `data-v="${y}"`)).join('')}</div>
    <label class="pop-range"><span>Desde <strong data-yr-label>${2026 - yrs}</strong></span>
      <input type="range" min="2011" max="2025" step="1" value="${2026 - yrs}" data-input="yrLive" data-change="yrFrom" aria-label="Año inicial"></label>
    ${sw(`<span>◆ Fundacionales <span class="muted">· ≥ 150 citas</span></span>`, a.found, 'found', '', 'p-found')}`;
  else if (k === 'lang') body = `<div class="pop-row">${Object.keys(LANG_SHARE).map((l) => opt(l, !!a.lang[l], 'tog', `data-k="lang" data-v="${l}"`)).join('')}</div>`;
  else if (k === 'type') body = `<div class="pop-col">${Object.keys(TYPE_SHARE).map((t) => opt(t, !!a.type[t], 'tog', `data-k="type" data-v="${t}"`)).join('')}</div>`;
  else if (k === 'qual') body = sw('<span>Revisión por pares</span>', !!a.qual.pares, 'tog', 'data-k="qual" data-v="pares"', 'p-pares')
    + sw('<span>Citas ≥ mediana del área</span>', !!a.qual.cit, 'tog', 'data-k="qual" data-v="cit"', 'p-cit');
  return `<div class="popover crit-pop${local.popNew ? ' pop-in' : ''}" role="dialog" aria-label="${critValues()[k][2]}" id="pop-${k}">
    ${body}
    <div class="pop-foot"><span>≈ <strong>${fmt(estimate(st))}</strong> resultados</span><button type="button" class="btn btn-sm" data-act="closePop">Listo</button></div>
  </div>`;
}
function critHtml() {
  const v = critValues(), st = S();
  return `<div class="strip" aria-label="Criterios">
    <span class="strip-k">${icon('crit', 15)}Criterios</span>
    ${Object.keys(v).map((k) => { const [val, ic, name] = v[k], open = local.pop === k, empty = val === 'ninguno', mod = critChanged(st, name);
      return `<span class="crit-wrap"><button type="button" class="crit${open ? ' open' : ''}${empty ? ' bad' : ''}" data-act="pop" data-v="${k}" data-focus="crit-${k}" aria-haspopup="dialog" aria-expanded="${open}"${open ? ` aria-controls="pop-${k}"` : ''}>
        ${icon(ic, 13)}<span class="crit-k">${name}</span><span class="crit-v">${esc(val)}</span>${mod ? '<span class="crit-mod" title="Cambiado desde la revisión del asesor"></span>' : ''}${icon('chev', 12, 2.4)}</button>${open ? popHtml(k) : ''}</span>`; }).join('')}
  </div>`;
}
function sourcesHtml() {
  const st = S(), n = Object.values(st.fuentes).filter(Boolean).length, low = n < 2;
  const acc = (s) => (s.access === 'free' ? `<span class="src-acc ok" title="Acceso libre">${icon('unlock', 12, 2.2)}</span>`
    : s.access === 'inst' ? `<span class="src-acc inst" title="Acceso institucional activo">${icon('key', 12, 2.2)}UNSA</span>`
    : `<span class="src-acc lock" title="Requiere iniciar sesión">${icon('lock', 12, 2.4)}sesión</span>`);
  return `<div class="strip" aria-label="Fuentes">
    <span class="strip-k">${icon('db', 15)}Fuentes<span class="count${low ? ' low' : ''}">${low ? icon('alert', 11, 2.6) : ''}${n} · mín. 2</span></span>
    ${SOURCES.map((s) => { const on = !!st.fuentes[s.id]; return `<button type="button" class="src${on ? ' on' : ''}" role="switch" aria-checked="${on}" data-act="src" data-v="${s.id}" aria-label="${esc(s.name)}">${dbBadge(s.id)}${esc(s.name)}${acc(s)}</button>`; }).join('')}
    ${SOURCES.some((s) => s.access === 'login' && st.fuentes[s.id]) ? `<button type="button" class="btn btn-sm src-login" data-act="login">${icon('lock', 12, 2.4)}Entrar a Scopus</button>` : ''}
  </div>`;
}

// ---------- 6 · barra de acción ----------
function footHtml() {
  const st = S(), d = diagnose(st), rev = st.alcRev, diff = alcDiff(st);
  const adv = advStatus(rev, diff);
  // un solo aviso a la vez, junto al botón (5.1); las propuestas de la IA ya están bajo la pregunta, no se repiten aquí
  let msg = '';
  if (d.level === 'block') msg = `<span class="fb bad">${icon('alert', 16)}${esc(d.block[0])}</span>`;
  else if (d.level === 'tight' || d.level === 'narrow') msg = `<span class="fb warn">${icon('alert', 16)}<span class="fb-t">${d.level === 'tight' ? 'Muy restrictivo' : 'Restrictivo'}: pocos resultados.${d.fixes.length ? ' Puedes ampliar con' : ''}</span>${d.fixes.map((f) => `<button type="button" class="fb-fix" data-act="fix" data-v="${f.id}">${esc(f.label)} · +${fmt(f.gain)}</button>`).join('')}</span>`;
  else if (d.level === 'broad') msg = `<span class="fb warn">${icon('info', 16)}Muy amplio: añade un concepto o acota los años</span>`;
  return `<div class="home-foot">
    <div class="fb-slot foot-msg" aria-live="polite">${msg}</div>
    <div class="home-foot-in">
    ${adv}
    <span class="grow"></span>
    <span class="est" title="Estimación con el alcance actual">≈ ${fmt(d.n)} resultados</span>
    ${st.ui.searched ? `<button type="button" class="btn btn-lg" data-act="closeQ">Volver a los resultados</button>` : ''}
    <button type="button" class="btn btn-primary btn-lg" data-act="search" ${d.level === 'block' ? 'aria-disabled="true" disabled' : ''}>${icon('search', 18)}${st.ui.searched ? 'Actualizar resultados' : `Buscar en ${d.srcN} fuentes`}</button>
  </div></div>`;
}

// Estado del alcance frente al asesor: una línea de texto; el envío se hace en el panel Asesor (barra superior)
function advStatus(rev, diff) {
  if (rev === 'changed') return `<button type="button" class="advs changed" data-act="openAdv">${icon('alert', 16)}<span>Cambiaste el alcance (${esc(diff.join(', ') || 'criterios')}) · <strong>enviar al asesor</strong></span></button>`;
  if (rev === 'sent') return `<span class="advs sent" role="status">${icon('clock', 16)}Alcance enviado al asesor</span>`;
  return `<span class="advs ok" role="status">${icon('check', 16)}Alcance aprobado por el asesor</span>`;
}

// ---------- barra compacta (después de buscar) ----------
// La consulta sigue editable encima de los resultados (bucle del Plan 6, guía 7.5). El alcance y las fuentes, que se fijan
// una vez (Plan 0), quedan como una línea de texto que lleva al editor.
function compactHtml() {
  const st = S(), d = diagnose(st), dirty = queryDirty(st), sum = scopeSummary(st);
  return `<section class="qbar" aria-label="Consulta" data-aoi="Consulta">
    <div class="qbar-row">
      ${pillsHtml()}
    </div>
    <div class="qbar-row qbar-sub">
      <span class="qbar-sum" title="Se aceptan: ${esc(sum.alc)} · Fuentes: ${esc(sum.src)}">${esc(sum.alc)} · ${esc(sum.src)}</span>
      <button type="button" class="lnk" data-act="openScope">Cambiar alcance</button>
      <button type="button" class="lnk" data-act="openQ">Ver pregunta y sugerencias</button>
      <span class="grow"></span>
      ${d.level === 'block' ? `<span class="fb bad">${icon('alert', 16)}${esc(d.block[0])}</span>` : dirty ? `<span class="q-dirty">${icon('edit', 14)}Consulta cambiada · ≈ ${fmt(d.n)}</span>` : ''}
      ${st.qHist.length ? `<button type="button" class="btn btn-sm" data-act="qBack" title="Volver a la consulta anterior (queda en Avance)">${icon('undo', 14)}Anterior</button>` : ''}
      <button type="button" class="btn btn-sm ${dirty && d.level !== 'block' ? 'btn-primary' : ''}" data-act="search" ${!dirty || d.level === 'block' ? 'aria-disabled="true"' : ''} title="${dirty ? 'Buscar con la consulta cambiada' : 'La consulta no ha cambiado'}">${icon('replay', 14)}Actualizar</button>
    </div>
  </section>`;
}

// Tema de ejemplo: cada uno trae sus papers y su propio avance; cambiarlo recarga la app (data.js › setTopic)
function topicPicker() {
  const areas = [...new Set(TOPIC_LIST.map((t) => t.area))];
  return `<label class="sel topic-pick" title="Cada tema tiene sus propios papers y guarda su avance por separado">
    <span class="topic-pick-k">Tema de ejemplo</span>
    <select data-input="topic" data-focus="topic" aria-label="Tema de ejemplo">${areas.map((a) => `<optgroup label="${esc(a)}">${TOPIC_LIST.filter((t) => t.area === a).map((t) => `<option value="${t.id}"${t.id === TOPIC_ID ? ' selected' : ''}>${esc(t.name)}</option>`).join('')}</optgroup>`).join('')}</select>${icon('chev', 14)}</label>`;
}

function render() {
  const st = S();
  if (st.ui.searched && !st.ui.qOpen) return compactHtml();
  return `<div class="home qwrap" data-scroll="home"><div class="home-in qhome">
    <section class="qcard" aria-label="Pregunta, consulta y alcance">
      <div class="qhead">
        <div class="qhead-row">
          <label class="qcard-k" for="q-box">Pregunta de investigación</label>
          ${topicPicker()}
        </div>
        <textarea id="q-box" class="qbox" rows="1" data-input="question" data-focus="question" placeholder="${esc(EXAMPLES[0])}">${esc(st.question)}</textarea>
        <div id="q-interp" class="q-slot">${interpHtml()}</div>
      </div>
      ${querySec()}
      ${scopeSec()}
      ${footHtml()}
    </section>
  </div></div>`;
}

// ---------- mover términos entre bloques ('0','1',… | 'not' | 'tray') ----------
function takeFrom(st, from, t) {
  if (from === 'tray') return;
  if (from === 'not') {
    const k = outKeyOf(t);
    if (k && st.alcance.out[k]) { st.alcance.out[k] = false; markAlc(st); } else st.query.extraNot = st.query.extraNot.filter((x) => x !== t);
    return;
  }
  const i = +from, c = st.query.concepts[i]; if (!c) return;
  if (i === 0 && AREA_TERMS.includes(t) && !c.terms.includes(t)) st.terms[t] = false; else c.terms = c.terms.filter((x) => x !== t);
}
function putInto(st, to, t) {
  if (to === 'tray') { if (!hintOf(t, st) && !(st.query.tray || []).includes(t)) (st.query.tray = st.query.tray || []).push(t); return; }
  if (to === 'not') {
    const k = outKeyOf(t);
    if (k) { st.alcance.out[k] = true; markAlc(st); } else if (!st.query.extraNot.includes(t)) st.query.extraNot.push(t);
    return;
  }
  const i = +to; if (!st.query.concepts[i] || hasTerm(st, i, t)) return;
  if (i === 0 && AREA_TERMS.includes(t)) st.terms[t] = true; else st.query.concepts[i].terms.push(t);
}
// Tema y Método se conservan aunque queden vacíos; los conceptos extra vacíos desaparecen
const prune = (st) => { st.query.concepts = st.query.concepts.filter((c, i) => i < 2 || c.terms.length); };
function moveTerm(from, to, t) {
  if (from === to || !t) return;
  local.flash = to + ':' + t;
  store.update((st) => { takeFrom(st, from, t); putInto(st, to, t); prune(st); });
}
function createConcept(name, view) {
  const n = name.trim(); if (!n) return;
  const pend = local.naming; local.naming = null;
  const idx = S().query.concepts.length;
  if (pend && pend.t) local.flash = idx + ':' + pend.t;
  else local.adding = String(idx);   // concepto nuevo sin términos: se abre su campo de alta
  store.update((st) => {
    st.query.concepts.push({ name: n, terms: [], op: 'AND' });
    if (pend && pend.t) { takeFrom(st, pend.from, pend.t); st.query.concepts[idx].terms.push(pend.t); prune(st); }
  });
}
function addTerm(key, raw) {
  const t = raw.trim().replace(/\s+/g, ' ');
  if (!t) return;
  if (key !== 'tray') local.flash = key + ':' + t;
  store.update((st) => { putInto(st, key, t); });
}
// Cierra un campo de alta: confirma si hay texto; si no, descarta el concepto extra vacío
function finishAdd(view, key, value) {
  local.adding = null;
  const v = (value || '').trim();
  if (key === 'name') { if (v) createConcept(v, view); else view.paint(); return; }
  if (key.startsWith('ren')) { const i = +key.slice(3); if (v) store.update((st) => { st.query.concepts[i].name = v; }); else view.paint(); return; }
  if (v) { addTerm(key, v); return; }
  const i = +key, c = S().query.concepts[i];
  if (i >= 2 && c && !c.terms.length) store.update(prune); else view.paint();
}
const copyQuery = () => { try { navigator.clipboard.writeText(queryString(S())); } catch (e) { /* sin portapapeles */ } toast('Consulta copiada', { icon: 'copy', ms: 2500 }); };

// ---------- ejemplos animados en la caja vacía: se escriben, esperan y se borran ----------
function startTyper(view) {
  if (reducedMotion()) return () => {};
  let i = local.ex, pos = 0, dir = 1, hold = 6;
  const t = setInterval(() => {
    const box = view.el && view.el.querySelector('#q-box');
    if (!box || box.value) return;
    if (hold > 0) { hold--; return; }
    const s = EXAMPLES[i];
    pos += dir > 0 ? 1 : -3;
    if (pos >= s.length) { pos = s.length; dir = -1; hold = 45; }
    else if (pos <= 0) {
      pos = 0; dir = 1; hold = 6; i = (i + 1) % EXAMPLES.length; local.ex = i;
      view.el.querySelectorAll('.q-ex').forEach((b) => b.classList.toggle('is-typing', +b.dataset.i === i));
    }
    box.placeholder = s.slice(0, pos) + (dir > 0 && hold === 0 ? '│' : '');
  }, 42);
  return () => clearInterval(t);
}

let offAll = null;
export default htmlView({
  render,
  after(el) {
    const box = el.querySelector('#q-box');
    if (box) { box.style.height = 'auto'; box.style.height = box.scrollHeight + 'px'; }
    const add = el.querySelector('[data-add]');
    if (add && document.activeElement !== add) { add.focus(); if (add.value) add.select(); }
    if (local.popNew) { const p = el.querySelector('.crit-pop'); const f = p && p.querySelector('button, input'); if (f) f.focus({ preventScroll: true }); }
    if (local.menu) { const m = el.querySelector('.dest-menu .dest'); if (m && !m.closest('.dest-menu').contains(document.activeElement)) m.focus({ preventScroll: true }); }
    local.popNew = false; local.flash = null;
  },
  actions: {
    // pregunta e IA
    // elegir un ejemplo regenera la consulta y las sugerencias a partir de lo que entendió la IA
    example: (d) => { local.menu = null; local.naming = null; local.adding = null; store.update((st) => applyExample(st, +d.i)); },
    applyProp: (d) => {
      const p = interpret(S()).find((x) => x.key === d.k);
      if (p && p.rule.kind === 'term') local.flash = `${p.rule.c}:${p.rule.t}`;
      store.update((st) => { applyProposal(st, d.k); });
    },
    dismissProp: (d) => store.update((st) => { st.query.dismissed[d.k] = true; }),
    goInterp: (d, ev, t, view) => { const s = view.el.querySelector('#q-interp'); if (s) { s.scrollIntoView({ block: 'center', behavior: reducedMotion() ? 'auto' : 'smooth' }); const b = s.querySelector('.q-yes'); if (b) b.focus({ preventScroll: true }); } },
    // consulta
    adding: (d, ev, t, view) => { local.adding = d.v; local.menu = null; view.paint(); },
    rmTerm: (d) => moveTerm(d.from, 'tray', d.t),
    flipOp: (d) => store.update((st) => { const c = st.query.concepts[+d.c]; c.op = c.op === 'OR' ? 'AND' : 'OR'; }),
    addConcept: (d, ev, t, view) => { local.naming = {}; local.menu = null; local.adding = 'name'; view.paint(); },
    nameConcept: (d, ev, t, view) => { local.adding = null; createConcept(d.v, view); },
    cancelNaming: (d, ev, t, view) => { local.naming = null; local.adding = null; view.paint(); },
    copyQ: copyQuery,
    // sugerencias
    sugToggle: (d, ev, t, view) => { local.sug = !local.sug; view.paint(); },
    menu: (d, ev, t, view) => { if (ev.target.closest('.qterm-x')) return; local.menu = local.menu === d.t ? null : d.t; local.adding = null; view.paint(); },
    sendTo: (d, ev, t, view) => {
      local.menu = null;
      if (d.to === 'new') { local.naming = { t: d.t, from: 'tray' }; local.adding = 'name'; view.paint(); return; }
      moveTerm('tray', d.to, d.t);
    },
    rmTray: (d) => store.update((st) => { st.query.tray = (st.query.tray || []).filter((x) => x !== d.t); }),
    // criterios
    pop: (d, ev, t, view) => { local.pop = local.pop === d.v ? null : d.v; local.popNew = !!local.pop; local.adding = null; local.menu = null; local.yrDraft = null; view.paint(); },
    closePop: (d, ev, t, view) => { const k = local.pop; local.pop = null; view.paint(); const c = view.el.querySelector(`[data-focus="crit-${k}"]`); if (c) c.focus(); },
    yr: (d) => store.update((st) => { st.alcance.yr = d.v; markAlc(st); }),
    found: () => store.update((st) => { st.alcance.found = !st.alcance.found; markAlc(st); }),
    tog: (d) => store.update((st) => { const o = st.alcance[d.k]; o[d.v] = !o[d.v]; markAlc(st); }),
    fix: (d) => store.update((st) => applyFix(st, d.v)),
    // fuentes y asesor
    src: (d) => store.update((st) => { st.fuentes[d.v] = !st.fuentes[d.v]; }),
    login: () => toast('Inicio de sesión institucional (simulado)', { icon: 'lock', ms: 3000 }),
    send: () => store.update((st) => { st.alcRev = 'sent'; }),
    // Buscar / Actualizar: guarda la versión anterior (para volver a ella) y muestra los resultados debajo
    search: () => {
      const st0 = S(), d = diagnose(st0);
      if (d.level === 'block') return;
      if (st0.ui.searched && !queryDirty(st0)) { store.update((st) => { st.ui.qOpen = false; }); return; }
      store.update((st) => {
        if (st.ui.searched && st.qLast) st.qHist.push(st.qLast);
        st.qLast = querySnap(st); st.qSig = querySig(st); st.qN = d.n;
        st.ui.searched = true; st.ui.qOpen = false;
      });
      toast(`Búsqueda · ≈ ${fmt(d.n)} resultados`, { icon: 'search', ms: 2500 });
    },
    qBack: () => {
      const snap = S().qHist[S().qHist.length - 1]; if (!snap) return;
      store.update((st) => {
        st.qHist.pop();
        Object.assign(st, JSON.parse(JSON.stringify({ question: snap.question, query: snap.query, alcance: snap.alcance, fuentes: snap.fuentes, terms: snap.terms })));
        markAlc(st); st.qLast = snap; st.qSig = querySig(st);
      });
      toast('Consulta anterior restaurada', { icon: 'undo', ms: 2500 });
    },
    areaAdd: (d) => { local.flash = '0:' + d.v; store.update((st) => { st.terms[d.v] = true; }); },
    edit: (d, ev, t, view) => { local.edit = !local.edit; local.adding = null; local.menu = null; local.naming = null; view.paint(); },
    scope: (d, ev, t, view) => { local.scope = !local.scope; local.pop = null; view.paint(); },
    openScope: () => { local.scope = true; store.update((st) => { st.ui.qOpen = true; }); },
    openQ: () => store.update((st) => { st.ui.qOpen = true; }),
    closeQ: () => store.update((st) => { st.ui.qOpen = false; }),
    openAdv: () => { setTimeout(() => { const b = document.querySelector('[data-tact="pop"][data-v="asesor"]'); if (b) b.click(); }, 0); }
  },
  inputs: {
    // escribir no repinta la vista: solo la interpretación (con pausa) y el tema de la barra superior
    question: (v, d, ev, view) => {
      const wasEmpty = !store.state.question.trim();
      store.state.question = v; store.save();
      const q = document.querySelector('.topic-q'); if (q) q.textContent = v;
      const box = ev.target; box.style.height = 'auto'; box.style.height = box.scrollHeight + 'px';
      clearTimeout(local.qT);
      local.qT = setTimeout(() => {
        if (!view.el) return;
        // si lo escrito o pegado es una de las preguntas de ejemplo, la IA regenera la consulta completa
        const i = exampleIndex(v);
        if (i >= 0 && S().query.preset !== i) { store.update((st) => applyExample(st, i)); return; }
        const s = view.el.querySelector('#q-interp'); if (s) s.innerHTML = interpHtml();
      }, wasEmpty || !v.trim() ? 0 : 280);
    },
    topic: (v) => setTopic(v),
    yrLive: (v, d, ev, view) => { local.yrDraft = String(2026 - +v); const l = view.el.querySelector('[data-yr-label]'); if (l) l.textContent = v; }
  },
  mount(view) {
    const el = view.el, offs = [];
    const on = (t, type, fn) => { t.addEventListener(type, fn); offs.push(() => t.removeEventListener(type, fn)); };
    const closeFloating = () => { if (local.pop || local.menu || local.naming) { local.pop = null; local.menu = null; if (local.naming) { local.naming = null; local.adding = null; } view.paint(); return true; } return false; };
    on(el, 'keydown', (ev) => {
      const inp = ev.target.closest && ev.target.closest('[data-add]');
      if (inp && ev.key === 'Enter') { ev.preventDefault(); finishAdd(view, inp.dataset.add, inp.value); return; }
      const chip = ev.target.closest && ev.target.closest('.sug[data-act="menu"]');
      if (chip && (ev.key === 'Enter' || ev.key === ' ') && ev.target === chip) { ev.preventDefault(); chip.click(); return; }
      if (ev.key === 'Escape') {
        if (local.adding != null && local.adding !== 'name') { finishAdd(view, local.adding, ''); return; }
        const k = local.pop, m = local.menu;
        if (closeFloating()) { const c = el.querySelector(k ? `[data-focus="crit-${k}"]` : m ? `[data-focus="sug-${m}"]` : '.qg-new'); if (c) c.focus(); }
      }
    });
    on(el, 'focusout', (ev) => {
      const inp = ev.target.closest && ev.target.closest('[data-add]');
      if (!inp || inp.dataset.add === 'name') return;
      setTimeout(() => { if (inp.isConnected && local.adding === inp.dataset.add && document.activeElement !== inp) finishAdd(view, inp.dataset.add, inp.value); }, 150);
    });
    // deslizador de años: se confirma al soltar, sin repintar mientras se arrastra
    on(el, 'change', (ev) => {
      const t = ev.target.closest && ev.target.closest('[data-change="yrFrom"]'); if (!t) return;
      store.update((st) => { st.alcance.yr = String(Math.max(1, 2026 - +t.value)); markAlc(st); local.yrDraft = null; });
    });

    // arrastrar y soltar: sugerencias y términos de la consulta van a cualquier bloque (o vuelven a sugerencias)
    const zoneOf = (t) => t.closest && t.closest('[data-drop]');
    on(el, 'dragstart', (ev) => {
      const src = ev.target.closest && ev.target.closest('[data-drag-t]'); if (!src) return;
      local.drag = { t: src.dataset.dragT, from: src.dataset.dragFrom };
      ev.dataTransfer.setData(DND, local.drag.t); ev.dataTransfer.effectAllowed = 'move';
      src.classList.add('is-dragged');
      requestAnimationFrame(() => el.querySelector('.qhome') && el.querySelector('.qhome').classList.add('dnd'));
    });
    on(el, 'dragover', (ev) => {
      const z = local.drag && zoneOf(ev.target); if (!z) return;
      ev.preventDefault(); ev.dataTransfer.dropEffect = 'move';
      if (!z.classList.contains('drop-on')) { el.querySelectorAll('.drop-on').forEach((x) => x.classList.remove('drop-on')); z.classList.add('drop-on'); }
    });
    on(el, 'dragleave', (ev) => { const z = zoneOf(ev.target); if (z && !z.contains(ev.relatedTarget)) z.classList.remove('drop-on'); });
    on(el, 'drop', (ev) => {
      const z = local.drag && zoneOf(ev.target); if (!z) return;
      ev.preventDefault();
      const { t, from } = local.drag, to = z.dataset.drop;
      local.drag = null;
      if (to === 'new') { local.naming = { t, from }; local.adding = 'name'; view.paint(); return; }
      moveTerm(from, to, t);
    });
    on(el, 'dragend', () => {
      local.drag = null;
      el.querySelectorAll('.drop-on, .is-dragged').forEach((x) => x.classList.remove('drop-on', 'is-dragged'));
      const h = el.querySelector('.qhome.dnd'); if (h) h.classList.remove('dnd');
    });

    // clic fuera cierra popover, menú de destino y alta de concepto; Escape también si el foco quedó fuera
    on(document, 'click', (ev) => {
      if (!view.el || !(local.pop || local.menu || local.naming)) return;
      const t = ev.target;
      if (t.closest && t.closest('.crit-wrap, .sug-wrap, .qg-naming, .qg-new')) return;
      closeFloating();
    });
    on(document, 'keydown', (ev) => { if (ev.key === 'Escape' && view.el && !view.el.contains(ev.target)) closeFloating(); });
    offs.push(startTyper(view));
    offAll = () => offs.forEach((f) => f());
  },
  unmount() {
    if (offAll) offAll(); offAll = null;
    clearTimeout(local.qT);
    Object.assign(local, { pop: null, adding: null, yrDraft: null, menu: null, naming: null, drag: null });
  }
});
