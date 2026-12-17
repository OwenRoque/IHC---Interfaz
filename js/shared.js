// Componentes compartidos de la v4 (se ven y se comportan igual en las tres vistas)
//   E3 · Control de decisión: mismos estados, glifos, atajos y «Deshacer» en Buscar, Explorar y Evaluar
//   E2 · Ficha resumida del paper (Buscar y Explorar); la ficha completa vive en Evaluar
//   E4 · Avance: embudo + bitácora (barra superior)
//   E7 · Asesor: alcance y dudosos por enviar, respuestas y resueltos (barra superior)
import { store, S, P, analyze, alcanceOf, isFoundational, counts, idsWith, discardReasons, sinTexto, readable, relOf, advResponses, advToSend, advWaiting, colOf } from './store.js';
import { documentFor } from './data.js';
import { icon, esc, glyph, toast, download, STATE_LABEL, dbBadge, flyTo, bump } from './ui.js';
import { alcDiff } from './query.js';

// ======================================================================
// E8 · Botones de paso: pasar a la etapa siguiente o volver a la anterior (Buscar y Explorar).
// Sin número de paso (la interfaz no nombra ni numera las etapas); la flecha y el estilo los distinguen de
// las acciones de la lista. Lo guardado no se explica con texto: el botón de Evaluar muestra el mismo distintivo
// que la etiqueta «Guardado» de cada fila (glifo de por leer + número), el paper vuela hasta él al guardarlo
// (main.js › avisarGuardado) y, al pasar el puntero por una etiqueta «Guardado», el botón se ilumina.
// ======================================================================
const STEP = { 1: ['buscar', 'Buscar'], 2: ['explorar', 'Explorar'], 3: ['evaluar', 'Evaluar'] };
export function stepBtn(n, o = {}) {
  const [k, name] = STEP[n], label = o.label || name;
  const what = `${o.back ? 'Volver a ' : ''}${label}${o.count ? ` (${o.count} por leer)` : ''}`;
  return `<a class="step-btn${o.primary ? ' is-primary' : ''}${o.back ? ' is-back' : ''}" href="#/${k}"${n === 3 ? ' data-fly-to="evaluar"' : ''} title="${esc(what)}" aria-label="${esc(what)}">
    ${o.back ? icon('left', 16, 2.4) : ''}<span class="step-name">${esc(label)}</span>
    ${o.count ? `<span class="step-count" data-bump="pre">${glyph('pre', 13)}${o.count}</span>` : ''}
    ${o.back ? '' : icon('right', 18, 2.4)}</a>`;
}

// ======================================================================
// Dónde queda lo guardado. Si ya estaba en la colección no cambia de pestaña (sigue en Incluidos, Dudosos…);
// si es nuevo va a Evaluar › Por leer, salvo que no tenga texto abierto: entonces queda en Avance (pedir al autor).
const TAB = { pre: 'Por leer', inc: 'Incluidos', dud: 'Dudosos', des: 'Descartados' };
const destOf = (id) => { const k = colOf(id); return k && (k !== 'pre' || readable(id)) ? 'evaluar' : 'avance'; };
export function savedWhere(id) {
  const k = colOf(id);
  if (k && k !== 'pre') return `ya está en <b>Evaluar › ${TAB[k]}</b>`;
  return readable(id) ? 'guardado en <b>Evaluar › Por leer</b>' : 'guardado sin texto abierto: pídelo al autor en <b>Avance</b>';
}

// Vuelo de «guardado»: lo lanza cada acción de guardar (también al volver a guardar algo que ya estaba en la
// colección), desde el control pulsado hasta donde quedó, y hace latir los contadores de ese destino.
let lastSave = null;
document.addEventListener('click', (ev) => {
  const t = ev.target.closest && ev.target.closest('[data-act="dec"][data-v="pre"], [data-act="saveAll"], [data-act="saveOne"]');
  if (t) lastSave = { r: t.getBoundingClientRect(), at: Date.now() };
}, true);
document.addEventListener('keydown', (ev) => {   // G en la lista de resultados
  if (ev.key.toLowerCase() !== 'g' || ev.ctrlKey || ev.metaKey || ev.altKey) return;
  const row = document.querySelector('.res.cur .res-dec');
  if (row) lastSave = { r: row.getBoundingClientRect(), at: Date.now() };
}, true);
const visible = (el) => !!el && el.getClientRects().length > 0 && el.getBoundingClientRect().width > 0;
export function avisarGuardado(ids) {
  const dest = ids.some((id) => destOf(id) === 'evaluar') ? 'evaluar' : 'avance';
  const from = lastSave && Date.now() - lastSave.at < 1500 ? lastSave.r : null;
  lastSave = null;
  requestAnimationFrame(() => {
    const top = document.getElementById('topbar');
    const target = dest === 'avance' ? top.querySelector('[data-v="avance"]')
      : [...document.querySelectorAll('[data-fly-to="evaluar"]')].find(visible) || top.querySelector('.nav a[href="#/evaluar"]');
    flyTo(from, target).then(() => {
      const sel = dest === 'avance' ? '[data-v="avance"], [data-bump="saved"]' : '[data-fly-to="evaluar"], [data-bump="pre"], [data-bump="saved"]';
      document.querySelectorAll(sel).forEach((el) => { if (visible(el)) bump(el); });
    });
  });
}

// ======================================================================
// E3 · Control de decisión
// ======================================================================
export const dc = { menu: null };          // id con el menú de motivos abierto
const MOTIVES = ['Tema', 'Año', 'Idioma', 'Tipo', 'Calidad'];
const VERB = { pre: 'Por leer', inc: 'Incluir', dud: 'Dudoso', des: 'Descartar' };
const DONE = { pre: 'Por leer', inc: 'Incluido', dud: 'Dudoso', des: 'Descartado' };
const KEY = { pre: 'G', inc: 'I', dud: 'D', des: 'X' };

// Motivo sugerido: el primer criterio que falla (o «Tema» si viene de un tema fuera del alcance)
export function motiveHint(id, extra) {
  if (extra) return extra;
  const f = alcanceOf(id).find((a) => !a.ok && !(a.k === 'anio' && S().exc[id]));
  return f ? f.label : 'Tema';
}
const resState = (id) => (S().results[id] || 'sin');

function menuHtml(id, hint, down) {
  return `<div class="dc-menu${down ? ' down' : ''}" role="menu" aria-label="Motivo del descarte">
    ${MOTIVES.map((m) => `<button type="button" role="menuitem" class="${m === hint ? 'hint' : ''}" data-act="dec" data-id="${id}" data-v="des" data-m="${m}" data-focus="dcm-${id}-${m}">${icon('x', 11, 3)} ${m}</button>`).join('')}
  </div>`;
}

/**
 * opts.mode: 'res' (resultado de búsqueda: Guardar / Descartar) | 'col' (paper de la colección)
 * opts.states: estados visibles · opts.big · opts.wide · opts.kbd · opts.hint (motivo sugerido) · opts.down (menú hacia abajo)
 */
export function decisionHtml(id, opts = {}) {
  const mode = opts.mode || 'col';
  if (mode === 'res') {
    const cur = resState(id), k = cur.split(':')[0];
    if (k !== 'sin') {
      const label = k === 'pre' ? `${glyph('pre', 12)}Guardado` : `${glyph('des', 12)}${esc(cur.split(':')[1] || 'Descartado')}`;
      return `<span class="dc-done"><span class="tag ${k === 'pre' ? 't-pre' : 't-des'}">${label}</span>
        <button type="button" class="btn btn-sm" style="border-color:transparent;color:var(--v700)" data-act="dec" data-id="${id}" data-v="sin">${icon('undo', 13)}Deshacer</button></span>`;
    }
    const hint = opts.hint || motiveHint(id);
    return `<span class="dc" role="group" aria-label="Decisión">
      <button type="button" data-act="dec" data-id="${id}" data-v="pre">${icon('bookmark', 13, 2.4)}Guardar${opts.kbd ? ' <span class="kbd">G</span>' : ''}</button>
      <button type="button" data-act="dec" data-id="${id}" data-v="des" aria-haspopup="menu" aria-expanded="${dc.menu === id}">${icon('x', 12, 2.8)}Descartar${opts.kbd ? ' <span class="kbd">X</span>' : ''}</button>
      ${dc.menu === id ? menuHtml(id, hint, opts.down) : ''}</span>`;
  }
  const states = opts.states || ['inc', 'dud', 'des'];
  const cur = colOf(id), an = analyze(id), undecided = !cur || cur === 'pre';
  const hint = opts.hint || motiveHint(id);
  const why = an.excOn && !S().just[id] ? 'Falta justificar la excepción' : 'Fuera del alcance: revisa los criterios';
  return `<span class="dc${opts.wide ? ' wide' : ''}${opts.big ? ' big' : ''}" role="radiogroup" aria-label="Estado del paper">
    ${states.map((k) => {
      const on = cur === k, blocked = k === 'inc' && an.incBlocked && !on;
      const sugg = undecided && an.sugg === k && !blocked;
      return `<button type="button" role="radio" aria-checked="${on}" class="${sugg ? 'sugg' : ''}" data-act="dec" data-id="${id}" data-v="${k}"
        ${blocked ? `aria-disabled="true" title="${why}"` : `title="${k === 'des' && on && motiveOfNote(id) ? esc(motiveOfNote(id)) : VERB[k] + (sugg ? ' · sugerido' : '')}"`}
        ${k === 'des' ? `aria-haspopup="menu" aria-expanded="${dc.menu === id}"` : ''}>${glyph(k, 12)}<span class="dc-l">${on ? DONE[k] : VERB[k]}</span>${opts.kbd ? ` <span class="kbd">${KEY[k]}</span>` : ''}</button>`;
    }).join('')}
    ${dc.menu === id ? menuHtml(id, hint, opts.down) : ''}</span>`;
}
function motiveOfNote(id) { const m = /·\s*([^:]+):/.exec(S().notes[id] || ''); return m ? 'Descartado · ' + m[1].trim() : ''; }

// Aplica una decisión (con «Deshacer»). Devuelve true si cambió algo.
export function decide(id, v, o = {}) {
  dc.menu = null;
  const st = S(), mode = o.mode || 'col';
  if (mode === 'res') {
    const prev = st.results[id] || 'sin', prevCol = st.col[id];
    const setRes = (x) => store.update((s) => {
      s.results[id] = x;
      if (x === 'pre') { if (!s.col[id]) { s.col[id] = 'pre'; s.origin[id] = 'base'; } }
      else if (s.col[id] === 'pre' && s.origin[id] === 'base') delete s.col[id];
    });
    if (v === 'sin') { setRes('sin'); return true; }
    setRes(v === 'des' ? 'des:' + (o.m || 'Tema') : 'pre');
    if (v === 'pre') avisarGuardado([id]);
    toast(v === 'pre' ? `«${esc(P[id].short)}» ${savedWhere(id)}` : `«${esc(P[id].short)}» descartado · ${esc(o.m || 'Tema')}`,
      { icon: v === 'pre' ? 'bookmark' : 'x', ms: 4000, undo: () => store.update((s) => { s.results[id] = prev; if (prevCol) s.col[id] = prevCol; else if (s.col[id] && s.origin[id] === 'base') delete s.col[id]; }) });
    return true;
  }
  const an = analyze(id);
  if (v === 'inc' && an.incBlocked) {
    toast(an.excOn && !st.just[id] ? 'Para incluirlo, elige una justificación de la excepción' : `No se puede incluir: ${esc(an.failA.map((a) => a.label + ' ' + a.t).join(', '))} fuera del alcance`, { icon: 'alert', ms: 4500 });
    return false;
  }
  const prev = { col: st.col[id], origin: st.origin[id], note: st.notes[id], dud: st.duds[id] };
  if (prev.col === v && v !== 'des') { if (v === 'pre') avisarGuardado([id]); return false; }   // ya estaba: igual muestra dónde
  let note = '';
  if (v === 'des') { const n = an.noteFor('des'), m = o.m || motiveHint(id); note = n.includes(`· ${m}:`) ? n : `Descartar · ${m}: decisión del tesista.`; }
  else if (v !== 'pre') note = an.noteFor(v);
  store.update((s) => {
    if (!s.col[id]) s.origin[id] = o.origin || 'base';
    s.col[id] = v;
    if (note) s.notes[id] = note; else delete s.notes[id];
    delete s.noteMine[id];
    if (v !== 'dud') delete s.duds[id];
  });
  if (v === 'pre') avisarGuardado([id]);
  toast(v === 'pre' ? `«${esc(P[id].short)}» ${savedWhere(id)}` : `«${esc(P[id].short)}» · ${STATE_LABEL[v]}`, { icon: v === 'des' ? 'x' : 'check', ms: 4000, undo: () => store.update((s) => {
    if (prev.col) s.col[id] = prev.col; else { delete s.col[id]; delete s.origin[id]; }
    if (prev.note) s.notes[id] = prev.note; else delete s.notes[id];
    if (prev.dud) s.duds[id] = prev.dud;
  }) });
  return true;
}

// Acción común «dec»: el clic en Descartar sin motivo abre el menú de motivos
export function onDecision(d, repaint, o = {}) {
  if (d.v === 'des' && !d.m) {
    if (o.mode !== 'res' && colOf(d.id) === 'des') return;   // ya descartado: el motivo se cambia desde el menú
    dc.menu = dc.menu === d.id ? null : d.id; repaint(); return;
  }
  const blocked = d.v === 'inc' && o.mode !== 'res' && analyze(d.id).incBlocked;
  decide(d.id, d.v, Object.assign({}, o, { m: d.m }));
  if (blocked) repaint();
}
export function closeDecisionMenu() { if (dc.menu) { dc.menu = null; return true; } return false; }

// ======================================================================
// E2 · Ficha resumida
// ======================================================================
export function abstractOf(id, lang = 'en') {
  const abs = documentFor(P[id], lang)[0];
  return abs.paras[0].map((s) => s.t).join(' ');
}
export function fichaMini(id, o = {}) {
  const p = P[id], k = o.state || colOf(id) || 'new', alc = alcanceOf(id), found = isFoundational(id);
  const acc = p.acc === 'locked' && !readable(id) ? `<span class="chip">${icon('lock', 12, 2.4)}Pago</span>` : `<span class="chip crit-ok">${icon('file', 12)}${esc(p.acc === 'locked' ? 'arXiv' : p.acc)}</span>`;
  return `<div class="fmini">
    <div class="fmini-top">${glyph(k, 12)}<strong style="color:var(--ink)">${STATE_LABEL[k] || ''}</strong>${o.route ? `· ${esc(o.route)}` : ''}${found ? '<span class="chip" title="Fundacional: anterior al rango y muy citado">◆ Fundacional</span>' : ''}</div>
    <div class="fmini-title">${esc(p.title)}</div>
    <div class="fmini-by">${esc(p.authors)} · ${esc(p.venue)} · ${p.year}</div>
    <div style="display:flex;gap:6px;flex-wrap:wrap">
      <span class="chip">${icon('quote', 12)}${p.cit} citas</span>
      ${alc.map((a) => `<span class="chip ${a.ok ? 'crit-ok' : 'crit-bad'}" title="${a.label}">${a.ok ? '✓' : '✕'} ${esc(a.t)}</span>`).join('')}
      ${acc}
    </div>
    <p class="fmini-abs">${esc(abstractOf(id))}</p>
    ${colOf(id) ? `<a href="#/evaluar?id=${id}" style="font-size:13px;font-weight:600;align-self:flex-start">${icon('doc', 13)} Leer completo en Evaluar</a>` : ''}
  </div>`;
}

// ======================================================================
// E4 · Avance (embudo + bitácora)
// ======================================================================
export function funnel() {
  const st = S(), c = counts();
  // Todo sale de lo que hizo el tesista: lo encontrado en sus búsquedas y mapas, lo guardado, leído e incluido
  const mapsFound = st.seeds.reduce((n, s) => n + [...new Set([].concat(...Object.values(relOf(s.id))))].length, 0);
  const expanded = Object.keys(st.origin).filter((id) => st.origin[id] !== 'base').length;
  const searched = st.searchLog.length ? st.qN : 0;
  return { found: searched + mapsFound, unique: searched + expanded, saved: c.total + sinTexto().length, read: c.read, inc: c.inc, c };
}
export function avanceHtml() {
  const st = S(), f = funnel(), r = discardReasons();
  const rows = [['Encontrados', f.found, 'var(--line2)'], ['Únicos', f.unique, 'var(--line2)'], ['Guardados', f.saved, 'var(--ink4)'], ['Leídos', f.read, 'var(--ink4)'], ['Incluidos', f.inc, 'var(--v700)']];
  const versions = st.searchLog;
  const seeds = st.seeds.map((s) => {
    const gain = Object.keys(st.origin).filter((id) => st.origin[id] === s.id).length;
    const fresh = [...new Set([].concat(...Object.values(relOf(s.id))))].filter((x) => x !== s.id && !st.col[x]).length;
    return { id: s.id, when: s.date || 'hoy', gain, done: !gain && !fresh };
  });
  return `<div class="pan-h">${icon('prisma', 17)}<strong>Avance</strong><span class="grow"></span>
      <button type="button" class="btn btn-sm" data-tact="csv" title="Conteos, motivos y decisiones">${icon('download', 13)}CSV</button>
      <button type="button" class="icon-btn ghost" data-tact="close" aria-label="Cerrar">${icon('x', 15, 2.4)}</button></div>
    <div class="pan-b">
      ${!versions.length && !st.seeds.length && !f.saved ? `<p class="muted" style="margin:0;font-size:13px">Aún no hay búsquedas. Aquí verás cuántos papers encontraste, guardaste, leíste e incluiste, y la bitácora de lo que hiciste.</p>` : `
      ${rows.map(([l, n, col]) => `<div class="fun"><span>${l}</span><span class="fun-t"><span style="width:${Math.max(3, n / Math.max(1, ...rows.map((x) => x[1])) * 100).toFixed(1)}%;background:${col}"></span></span><strong>${n}</strong></div>`).join('')}
      <div style="display:flex;gap:6px;flex-wrap:wrap;font-size:12px;color:var(--ink2);padding-top:4px">${glyph('des', 11)}Descartes:
        ${Object.keys(r).length ? Object.keys(r).sort((a, b) => r[b] - r[a]).map((k) => `<strong>${esc(k)} ${r[k]}</strong>`).join(' · ') : 'ninguno'}</div>
      <div class="pan-k">Bitácora</div>
      <div>
        ${versions.map((v) => `<div class="log-li"><span class="d"></span><span class="when">${v.when}</span><span class="grow">${esc(v.t)}</span>${v.n ? `<strong>${v.n}</strong>` : ''}
          <button type="button" class="icon-btn ghost" style="width:28px;height:28px" data-tact="copyQ" title="Copiar consulta" aria-label="Copiar consulta">${icon('copy', 13)}</button></div>`).join('')}
        ${seeds.map((s) => `<div class="log-li"><span class="d" style="background:var(--ink)"></span><span class="when">${esc(s.when)}</span><a class="grow" href="#/explorar?seed=${s.id}" data-tact="close">Semilla ${esc(P[s.id].short)}</a>${s.done ? '<strong style="color:var(--ok)">0 ✓</strong>' : `<strong>+${s.gain}</strong>`}</div>`).join('')}
        ${sinTexto().map((id) => `<div class="log-li"><span class="d" style="background:var(--amber)"></span><span class="when">hoy</span><span class="grow">Sin texto · ${esc(P[id].short)}</span>
          ${st.access[id] === 'asked' ? `<span class="muted" style="font-size:12px">${icon('mail', 12)} pedido</span>` : `<button type="button" class="btn btn-sm" data-tact="ask" data-id="${id}">Pedir al autor</button><button type="button" class="btn btn-sm" data-tact="find" data-id="${id}">Título exacto</button>`}</div>`).join('')}
      </div>`}
      <button type="button" class="btn btn-sm" style="align-self:flex-start;margin-top:4px;${st.watch ? 'background:var(--v100);border-color:var(--v300);color:var(--v700)' : ''}" data-tact="watch" aria-pressed="${st.watch}">${icon('alert', 13)}${st.watch ? 'Aviso de trabajos nuevos · activo' : 'Avisar de trabajos nuevos'}</button>
    </div>`;
}

// ======================================================================
// E7 · Asesor
// ======================================================================
export function advBadge() { return advResponses().length; }
export function asesorHtml() {
  const st = S(), resp = advResponses(), send = advToSend(), wait = advWaiting(), diff = alcDiff(st);
  const why = (id) => (/·\s*([^:]+):/.exec(st.notes[id] || '') || [])[1] || 'Tema';
  const nSend = send.length + (st.alcRev === 'changed' ? 1 : 0);
  return `<div class="pan-h"><span class="av" style="width:28px;height:28px">AS</span><strong>Asesor</strong><span class="grow"></span>
      <button type="button" class="icon-btn ghost" data-tact="close" aria-label="Cerrar">${icon('x', 15, 2.4)}</button></div>
    <div class="pan-b">
      ${resp.length ? `<div class="pan-k">${resp.length > 1 ? 'Respuestas nuevas' : 'Respuesta nueva'}</div>
        ${resp.map((id) => { const k = st.duds[id].split(':')[1]; return `<div class="adv-card">${glyph('dud', 13)}<span class="grow"><strong>${esc(P[id].short)}</strong> → ${STATE_LABEL[k]}</span>
          <button type="button" class="btn btn-sm" data-tact="advIgnore" data-id="${id}">Ignorar</button><button type="button" class="btn btn-sm btn-primary" data-tact="advApply" data-id="${id}">Aplicar</button></div>`; }).join('')}` : ''}
      <div class="pan-k">Por enviar</div>
      ${st.alcRev === 'changed' ? `<div class="log-li"><span class="d" style="background:var(--amber)"></span><span class="grow"><strong>Alcance</strong> · ${esc(diff.join(' · ') || 'cambios')}</span><button type="button" class="btn btn-sm" data-tact="alcUndo" title="Volver al alcance aprobado">${icon('undo', 12)}Deshacer</button></div>` : ''}
      ${send.map((id) => `<div class="log-li">${glyph('dud', 12)}<a class="grow" href="#/evaluar?id=${id}" data-tact="close">${esc(P[id].short)}</a><span class="muted" style="font-size:12px">${esc(why(id))}</span></div>`).join('')}
      ${nSend ? `<button type="button" class="btn btn-primary" style="align-self:flex-end" data-tact="advSend">${icon('send', 14)}Enviar ${nSend} al asesor</button>` : '<span class="muted" style="font-size:12px">Nada por enviar. Los papers que marques como Dudosos en Evaluar y los cambios de alcance aparecerán aquí.</span>'}
      ${wait.length || st.alcRev === 'sent' ? `<div class="pan-k">Esperando respuesta</div>
        ${st.alcRev === 'sent' ? `<div class="log-li"><span class="d" style="background:var(--slate)"></span><span class="grow">Alcance</span>${icon('clock', 13, 2.4)}</div>` : ''}
        ${wait.map((id) => `<div class="log-li">${glyph('dud', 12)}<span class="grow">${esc(P[id].short)}</span>${icon('clock', 13, 2.4)}</div>`).join('')}` : ''}
      ${st.advLog.length ? '<div class="pan-k">Resueltos</div>' : ''}
      ${st.advLog.slice().reverse().map((x) => `<div class="log-li" style="color:var(--ink3)"><span class="d" style="background:var(--ok)"></span><span class="grow">${esc(x.t)}</span><span style="font-size:12px">${esc(x.d)}</span></div>`).join('')}
    </div>`;
}

// Acciones de los paneles de la barra superior
export function topAction(act, d) {
  const st = S();
  if (act === 'advApply') {
    const k = st.duds[d.id].split(':')[1];
    store.update((s) => {
      s.col[d.id] = k; s.notes[d.id] = k === 'inc' ? 'Incluir: aprobado por el asesor.' : `Descartar · ${(/·\s*([^:]+):/.exec(s.notes[d.id] || '') || [])[1] || 'Tema'}: decidido con el asesor.`;
      s.noteMine[d.id] = true; delete s.duds[d.id]; s.advLog.push({ t: `${P[d.id].short} → ${STATE_LABEL[k]}`, d: 'hoy' });
    });
    toast(`«${esc(P[d.id].short)}» · ${STATE_LABEL[k]} (asesor)`, { icon: 'usercheck', ms: 3500 });
  } else if (act === 'advIgnore') store.update((s) => { delete s.duds[d.id]; });
  else if (act === 'alcUndo') store.update((s) => { s.alcance = JSON.parse(JSON.stringify(s.alcBase)); s.alcRev = 'ok'; });
  else if (act === 'advSend') sendToAdvisor();
  else if (act === 'ask') { store.update((s) => { s.access[d.id] = 'asked'; }); toast('Correo enviado al autor', { icon: 'mail', ms: 3000 }); }
  else if (act === 'find') { store.update((s) => { s.access[d.id] = 'found'; }); toast('Versión abierta encontrada · arXiv', { icon: 'unlock', ms: 3000 }); }
  else if (act === 'watch') store.update((s) => { s.watch = !s.watch; });
  else if (act === 'copyQ') toast('Consulta copiada', { icon: 'copy', ms: 2500 });
  else if (act === 'csv') exportSummary();
}

// Envío simulado: a los pocos segundos llega la respuesta del asesor
export function sendToAdvisor(ids) {
  const st = S(), list = ids || advToSend(st), alc = st.alcRev === 'changed' && !ids;
  if (!list.length && !alc) return;
  store.update((s) => { list.forEach((id) => { s.duds[id] = 'sent'; }); if (alc) s.alcRev = 'sent'; });
  toast(`Enviado al asesor${list.length ? ` · ${list.length} dudoso${list.length > 1 ? 's' : ''}` : ''}${alc ? ' · alcance' : ''}`, { icon: 'send', ms: 3000 });
  setTimeout(() => {
    store.update((s) => {
      list.forEach((id, i) => { if (s.duds[id] === 'sent' && s.col[id] === 'dud') s.duds[id] = 'resp:' + (i % 2 ? 'des' : 'inc'); });
      if (alc && s.alcRev === 'sent') { s.alcRev = 'ok'; s.alcBase = JSON.parse(JSON.stringify(s.alcance)); s.advLog.push({ t: 'Alcance actualizado · aprobado', d: 'hoy' }); }
    });
    toast('El asesor respondió', { icon: 'usercheck', ms: 3500 });
  }, 5000);
}

export function exportSummary() {
  const st = S(), c = counts(), rows = [['paper', 'año', 'estado', 'por qué']];
  Object.keys(st.col).forEach((id) => rows.push([P[id].title, P[id].year, STATE_LABEL[st.col[id]], st.notes[id] || '']));
  const head = `"Incluidos",${c.inc}\n"Dudosos",${c.dud}\n"Descartados",${c.des}\n"Por leer",${c.pre}\n\n`;
  download('wayfinder-resumen.csv', head + rows.map((r) => r.map((x) => `"${String(x).replace(/"/g, '""')}"`).join(',')).join('\n'), 'text/csv');
}
export function exportBib() {
  const ids = idsWith('inc');
  const bib = ids.map((id) => { const p = P[id], key = (p.short.split(' ')[0] + p.year).normalize('NFD').replace(/[^\w]/g, '').toLowerCase();
    return `@${p.kind === 'journal' ? 'article' : p.kind === 'thesis' ? 'mastersthesis' : 'inproceedings'}{${key},\n  title = {${p.title}},\n  author = {${p.authors.replace(/, /g, ' and ')}},\n  year = {${p.year}},\n  ${p.kind === 'journal' ? 'journal' : 'booktitle'} = {${p.venue}}\n}`; }).join('\n\n');
  download('wayfinder-incluidos.bib', bib, 'text/plain');
  const ris = ids.map((id) => { const p = P[id]; return `TY  - ${p.kind === 'journal' ? 'JOUR' : 'CONF'}\nTI  - ${p.title}\nAU  - ${p.authors}\nPY  - ${p.year}\nT2  - ${p.venue}\nER  - `; }).join('\n');
  download('wayfinder-incluidos.ris', ris, 'application/x-research-info-systems');
  toast(`${ids.length} referencias exportadas (BibTeX y RIS)`, { icon: 'download', ms: 3000 });
}

// ¿El foco está en un campo de texto? (los atajos de teclado no deben dispararse ahí)
export const typing = (ev) => { const t = ev.target; return !!(t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))); };
export { dbBadge };
