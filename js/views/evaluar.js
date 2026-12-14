// Paso 3 · Evaluar — revisión de los papers guardados con la IA como segundo revisor (doble revisión).
//   1. Guardados: lista de tarjetas con los papers guardados en Buscar y Explorar; a la derecha, la caja de
//      «Criterios y preferencias» (texto libre) y el botón «Revisar N papers».
//   2. Carga (5–20 s): la misma lista, difuminada, con el progreso encima (guía 8.3: ✓ en lo terminado y un
//      círculo girando en lo que está en curso; 8.11: cuánto falta y cómo salir).
//   3. Tarjetas: cada paper con la sugerencia de la IA y sus 5 criterios; pestañas por sugerencia.
//   4. Revisión: un mazo con el PDF a la izquierda y la evaluación de la IA a la derecha (cita por criterio).
//      Incluir = Enter (sale a la izquierda, verde) · Dudoso = ↑ (sube, ámbar) · Excluir = ↓ (baja, rojo) ·
//      ← → cambian de paper · Ctrl+Z deshace. Al vaciar el mazo aparecen «Por revisar» y «Conflictos».
//   5. Cierre: borrador del estado del arte con los incluidos, flujo, motivos de exclusión y exportaciones.
// Las decisiones se guardan en S().ev y en la colección (S().col), así el resto de la app (Avance, Asesor,
// Buscar y Explorar) ve lo mismo. La evaluación de la IA es simulada (js/evaluar-data.js).
import { store, S, P, yMin } from '../store.js';
import { QUESTION, TOPIC } from '../data.js';
import { CRIT, RULES, CRIT_TEXT, PG, evalOf, excCrit } from '../evaluar-data.js';
import { htmlView, icon, esc, toast, download } from '../ui.js';
import { sendToAdvisor, typing, funnel } from '../shared.js';

// ---------------------------------------------------------------- íconos propios de esta vista
const SV = {
  fork: '<circle cx="6" cy="5" r="2.5"></circle><circle cx="18" cy="5" r="2.5"></circle><circle cx="12" cy="19" r="2.5"></circle><path d="M6 7.5v1a3 3 0 0 0 3 3h6a3 3 0 0 0 3-3v-1"></path><path d="M12 11.5v5"></path>',
  qm: '<path d="M9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3"></path><path d="M12 17h.01"></path>',
  up: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><path d="m17 8-5-5-5 5"></path><path d="M12 3v12"></path>',
  nofile: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"></path><path d="M14 3v5h5"></path><path d="m10 12 4 4m0-4-4 4"></path>',
  ff: '<path d="m13 19 9-7-9-7z"></path><path d="m2 19 9-7-9-7z"></path>',
  cl: '<path d="m15 18-6-6 6-6"></path>', cr: '<path d="m9 18 6-6-6-6"></path>',
  warn: '<path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"></path><path d="M12 9v4"></path><path d="M12 17h.01"></path>',
  spin: '<path d="M21 12a9 9 0 1 1-6.2-8.6"></path>',
  dot: '<circle cx="12" cy="12" r="8"></circle>'
};
const sv = (k, s = 16, w = 2, cls = '') => `<svg class="ic${cls ? ' ' + cls : ''}" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${SV[k]}</svg>`;
const decIc = (k, s = 13, w = 3) => (k === 'inc' ? icon('check', s, w) : k === 'exc' ? icon('x', s, w) : sv('qm', s, w));
const critIc = (c, s = 16) => (c === 'y' ? `<span class="wf-ci y">${icon('check', s, 2.8)}</span>` : c === 'n' ? `<span class="wf-ci n">${icon('x', s, 2.8)}</span>` : `<span class="wf-ci q">${sv('qm', s, 2.8)}</span>`);
const spinner = (s = 15) => sv('spin', s, 2.4, 'wf-spin');

const AI_TXT = { inc: 'Incluir', exc: 'Excluir', dud: 'Dudoso' };
const YOU_TXT = { inc: 'Incluido', exc: 'Excluido', dud: 'Dudoso' };
const STXT = { y: 'Cumple', n: 'No cumple', '?': 'No está claro' };
const COL2EV = { inc: 'inc', des: 'exc', dud: 'dud' };
const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;
const reduced = () => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } };

// ---------------------------------------------------------------- estado
// Guardado (por tema, en el store): fase, criterios, decisiones e historial
function E() {
  const st = S();
  if (!st.ev) st.ev = { crit: null, phase: 'saved', ids: [], load: null, dec: {}, orig: {}, res: {}, pdf: {}, hist: [], finished: false };
  return st.ev;
}
// Local (solo de la pantalla): mazo de revisión, pestaña, animaciones
const L = { mode: 'list', tab: 'all', q: 'rev', qids: [], cur: null, anim: '', enter: '', tick: 0, focus: 0, busy: '', live: '', edit: false, reveal: false, flash: null, upFor: null, follow: true };
let view = null, timer = null, animT = null, busyT = null;

const savedIds = () => Object.keys(S().col).filter((id) => P[id]);
const hasPdf = (id) => !evalOf(id).np || !!E().pdf[id] || (P[id].acc === 'locked' && S().access[id] === 'found');
const evaluated = (id) => E().ids.includes(id);
const hasEval = (id) => evaluated(id) && hasPdf(id);
const aiOf = (id) => (hasEval(id) ? evalOf(id).ai : '');
// Decisión vigente: la de Evaluar, salvo que después se haya cambiado en otro lado (asesor, Buscar, Explorar)
function decOf(id) {
  const d = E().dec[id];
  if (!d) return '';
  return COL2EV[S().col[id]] || d;
}
const isConf = (id) => { const d = decOf(id), a = aiOf(id); return !!d && !!a && d !== a && !E().res[id]; };
const isPend = (id, q) => (q === 'conf' ? isConf(id) : hasEval(id) && !decOf(id));
const conflicts = () => savedIds().filter(isConf);
const finished = () => E().finished;

function inTab(id, tab) {
  if (tab === 'all') return true;
  if (tab === 'todo') return !decOf(id);
  if (tab === 'conf') return isConf(id);
  return (finished() ? decOf(id) : (decOf(id) || aiOf(id))) === tab;
}

// ---------------------------------------------------------------- decisiones (se escriben también en la colección)
function noteFor(id, k) {
  const x = evalOf(id), i = excCrit(id), why = x.w[i] || x.sum;
  if (k === 'inc') return `Incluir: ${x.sum}`;
  const motive = i < 0 ? 'Decisión del tesista' : CRIT[i];
  return `${k === 'exc' ? 'Descartar' : 'Dudoso'} · ${motive}: ${why}`;
}
function writeDec(s, id, k) {
  s.col[id] = k === 'exc' ? 'des' : k;
  s.notes[id] = noteFor(id, k);
  delete s.noteMine[id];
  if (k !== 'dud') delete s.duds[id];
}
// Al vaciar el mazo: modo «después» con Conflictos o Todos
function settle() {
  const ev = E();
  const allDone = savedIds().every((id) => !hasEval(id) || decOf(id));
  if (!ev.finished && allDone) { ev.finished = true; L.tab = conflicts().length ? 'conf' : 'all'; }
  L.mode = 'list'; L.anim = ''; L.enter = '';
}

function commit(k, id) {
  const ev = E(), st = S();
  const h = { id, prev: ev.dec[id] || '', prevRes: !!ev.res[id], hadOrig: !!ev.orig[id], col: st.col[id], note: st.notes[id], dud: st.duds[id] };
  store.update((s) => {
    s.ev.dec[id] = k;
    if (!s.ev.orig[id]) s.ev.orig[id] = k;
    if (L.q === 'conf') s.ev.res[id] = true;
    s.ev.hist = s.ev.hist.concat([h]).slice(-40);
    writeDec(s, id, k);
    L.live = `${YOU_TXT[k]}: ${P[id].title}`;
    const qi = L.qids.indexOf(id);
    let next = '';
    for (let j = 1; j <= L.qids.length; j++) { const c = L.qids[(qi + j) % L.qids.length]; if (c !== id && isPend(c, L.q)) { next = c; break; } }
    if (next) { L.anim = ''; L.cur = next; L.enter = 'deck'; L.tick++; L.focus = 0; }
    else settle();
  });
}
function decide(k) {
  if (L.mode !== 'review' || L.anim) return;
  const id = L.cur;
  L.anim = k; view.paint();
  clearTimeout(animT);
  animT = setTimeout(() => commit(k, id), reduced() ? 140 : 380);
}
function nav(d) {
  if (L.mode !== 'review' || L.anim) return;
  const j = L.qids.indexOf(L.cur) + d;
  if (j < 0 || j >= L.qids.length) return;
  L.cur = L.qids[j]; L.enter = d > 0 ? 'r' : 'l'; L.tick++; L.focus = 0; view.paint();
}
function undo() {
  const ev = E();
  if (L.anim || !ev.hist.length) return;
  const h = ev.hist[ev.hist.length - 1];
  store.update((s) => {
    if (h.prev) s.ev.dec[h.id] = h.prev; else delete s.ev.dec[h.id];
    if (!h.hadOrig) delete s.ev.orig[h.id];
    if (!h.prevRes) delete s.ev.res[h.id];
    s.ev.hist = s.ev.hist.slice(0, -1);
    if (h.col) s.col[h.id] = h.col;
    if (h.note) s.notes[h.id] = h.note; else delete s.notes[h.id];
    if (h.dud) s.duds[h.id] = h.dud;
    if (!L.qids.includes(h.id)) { L.q = 'tab'; L.qids = [h.id]; }
    Object.assign(L, { mode: 'review', cur: h.id, enter: 'l', focus: 0, live: `Deshecho: ${P[h.id].title}` }); L.tick++;
  });
}
function back() { if (L.anim) return; L.mode = 'list'; L.enter = ''; view.paint(); }
function openDeck(q, ids, cur) {
  if (!ids.length) return;
  Object.assign(L, { mode: 'review', q, qids: ids, cur: cur || ids[0], enter: 'deck', focus: 0, anim: '' }); L.tick++;
  view.paint();
}
function startReview() {
  const ids = savedIds().filter((id) => hasEval(id) && (!finished() || !decOf(id)));
  openDeck('rev', ids, ids.find((id) => !decOf(id)) || ids[0]);
}
function openConf(id) { openDeck('conf', conflicts(), id); }
function openCard(id) {
  if (!hasEval(id)) return;
  if (isConf(id)) return openConf(id);
  openDeck('tab', savedIds().filter((x) => inTab(x, L.tab) && hasEval(x)), id);
}
// Demo: completa lo que falta con las decisiones previstas del tesista
function autoRest() {
  if (L.anim) return;
  store.update((s) => {
    savedIds().forEach((id) => { if (hasEval(id) && !decOf(id)) { const k = evalOf(id).me; s.ev.dec[id] = k; if (!s.ev.orig[id]) s.ev.orig[id] = k; writeDec(s, id, k); } });
    settle();
  });
}
function attach(id, how) {
  if (L.busy) return;
  const done = () => {
    L.busy = '';
    store.update((s) => { s.ev.pdf[id] = how; });
    toast(`PDF anexado · ${esc(P[id].short)}${evaluated(id) ? ' · evaluado' : ''}`, { icon: 'file', ms: 3000 });
  };
  if (how === 'find') { L.busy = id; view.paint(); clearTimeout(busyT); busyT = setTimeout(done, 900); }
  else done();
}

// ---------------------------------------------------------------- revisión con la IA (carga de 5 a 20 s)
const seed = (id) => { let h = 7; for (const ch of id) h = (h * 31 + ch.charCodeAt(0)) % 9973; return (h % 100) / 100; };
function run(ids) {
  if (!ids.length) return;
  const w = ids.map((id) => (hasPdf(id) ? 0.7 + seed(id) * 0.9 : 0.12));
  const total = w.reduce((a, b) => a + b, 0);
  let acc = 0;
  const cut = w.map((x) => (acc += x) / total);
  const dur = Math.round(Math.min(20000, Math.max(5000, ids.filter(hasPdf).length * 600)));
  L.edit = false; L.tab = 'all'; L.mode = 'list'; L.follow = true;
  store.update((s) => { s.ev.phase = 'loading'; s.ev.load = { t0: Date.now(), dur, ids, cut }; });
  window.scrollTo(0, 0);
}
function loadInfo() {
  const ld = E().load;
  const t = Date.now() - ld.t0, f = Math.min(1, t / ld.dur);
  let done = 0;
  while (done < ld.ids.length && ld.cut[done] <= f) done++;
  return { f, done, n: ld.ids.length, cur: ld.ids[done] || null, left: Math.max(1, Math.ceil((ld.dur - t) / 1000)) };
}
function finishLoad() {
  const ld = E().load;
  if (!ld) return;
  const n = ld.ids.filter(hasPdf).length, np = ld.ids.length - n;
  L.reveal = true;
  L.live = `Revisión lista: ${plural(n, 'paper evaluado', 'papers evaluados')}`;
  store.update((s) => {
    s.ev.ids = [...new Set(s.ev.ids.concat(ld.ids))];
    s.ev.phase = 'ready'; s.ev.load = null;
  });
  toast(`La IA revisó ${plural(n, 'paper', 'papers')}${np ? ` · ${np} sin PDF` : ''}`, { icon: 'spark', ms: 3500 });
}
function cancelLoad() {
  store.update((s) => { s.ev.phase = s.ev.ids.length ? 'ready' : 'saved'; s.ev.load = null; });
  toast('Revisión cancelada · tus criterios quedan guardados', { icon: 'x', ms: 3000 });
}
// Actualiza solo lo que cambia (barra, textos, estado de cada tarjeta) sin repintar la vista
function tickLoad() {
  if (!view || !view.el || E().phase !== 'loading' || !E().load) { stopTimer(); return; }
  const k = loadInfo();
  if (k.f >= 1) { stopTimer(); finishLoad(); return; }
  const el = view.el, $ = (s) => el.querySelector(s);
  const bar = $('.wf-lbar > span'); if (bar) bar.style.width = (k.f * 100).toFixed(1) + '%';
  const pb = $('.wf-lbar'); if (pb) pb.setAttribute('aria-valuenow', String(Math.round(k.f * 100)));
  const nn = $('[data-l="n"]'); if (nn) nn.textContent = `${k.done} de ${k.n}`;
  const left = $('[data-l="left"]'); if (left) left.textContent = `quedan unos ${k.left} s`;
  const cur = $('[data-l="cur"]'); if (cur && k.cur && cur.dataset.id !== k.cur) { cur.dataset.id = k.cur; cur.textContent = P[k.cur].title; }
  const ids = E().load.ids;
  el.querySelectorAll('[data-card]').forEach((c) => {
    const i = ids.indexOf(c.dataset.card), s = i < 0 || i < k.done ? 'done' : i === k.done ? 'now' : 'wait';
    if (c.dataset.ls !== s) {
      c.dataset.ls = s; const b = c.querySelector('.wf-ls'); if (b) b.innerHTML = lsHtml(s, c.dataset.card);
      if (s === 'now' && L.follow) follow(c);
    }
  });
}
// Mientras la IA lee, la lista sigue al paper en curso (salvo que el usuario la desplace a mano)
function follow(card) {
  const list = card.closest('.wf-list'), head = list && list.querySelector('.wf-load');
  if (!list) return;
  const top = card.offsetTop - (head ? head.offsetHeight + 16 : 0) - 16;
  if (card.offsetTop + card.offsetHeight > list.scrollTop + list.clientHeight || top < list.scrollTop) {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    list.scrollTo({ top: Math.max(0, top), behavior: reduce ? 'auto' : 'smooth' });
  }
}
function startTimer() { if (!timer) timer = setInterval(tickLoad, 120); }
function stopTimer() { clearInterval(timer); timer = null; }
function lsHtml(s, id) {
  if (s === 'done') return `<span class="wf-lsc done">${icon('check', 13, 3)}${hasPdf(id) ? 'Listo' : 'Sin PDF'}</span>`;
  if (s === 'now') return `<span class="wf-lsc now">${spinner(13)}Leyendo</span>`;
  return '<span class="wf-lsc wait">En cola</span>';
}

// ---------------------------------------------------------------- piezas
const shortAu = (id) => { const a = P[id].authors || ''; return a.includes(',') ? a.split(',')[0].trim() + ' et al.' : a; };
const meta = (id) => `${esc(shortAu(id))} · ${esc(P[id].venue)} ${P[id].year} · ${P[id].cit} citas`;
function pill(cls, html, title, sr) { return `<span class="wf-pill ${cls}"${title ? ` title="${esc(title)}"` : ''}>${sr ? `<span class="wf-sr">${sr}</span>` : ''}${html}</span>`; }
function noPdfBox(id) {
  const busy = L.busy === id;
  return `<div class="wf-np">
      <div class="wf-np-btns">
        <button type="button" class="btn" data-act="find" data-id="${id}"${busy ? ' aria-busy="true"' : ''}>${busy ? spinner(15) : icon('search', 15)}${busy ? 'Buscando…' : 'Buscar PDF'}</button>
        <button type="button" class="btn" data-act="upload" data-id="${id}">${sv('up', 15)}Subir PDF</button>
      </div>
      <div class="wf-drop" data-drop="${id}">o arrastra el PDF aquí</div>
    </div>`;
}

// Tarjeta de un paper guardado (antes de la revisión y durante la carga)
function savedCard(id, i, loading) {
  const x = evalOf(id), np = !hasPdf(id), st = S();
  const from = st.origin[id] && st.origin[id] !== 'base' && P[st.origin[id]] ? `Explorar · desde ${esc(P[st.origin[id]].short)}` : 'Buscar';
  const acc = np ? '' : `<span>${icon('file', 13)}${E().pdf[id] ? 'PDF anexado' : P[id].acc === 'arXiv' ? 'arXiv' : 'PDF'}</span>`;
  let ls = '';
  if (loading) {
    const ld = E().load, k = loadInfo(), j = ld.ids.indexOf(id), s = j < 0 || j < k.done ? 'done' : j === k.done ? 'now' : 'wait';
    ls = ` data-ls="${s}"`;
  }
  return `<article class="wf-pc wf-pc-saved${np ? ' is-np' : ''}${L.flash === id ? ' wf-flash' : ''}" data-card="${id}"${ls} style="--i:${Math.min(i, 12)}">
      ${loading ? `<div class="wf-ls" aria-hidden="true">${lsHtml(ls.match(/"(\w+)"/)[1], id)}</div>` : ''}
      <div class="wf-pc-main">
        <h3 class="wf-pc-t">${esc(P[id].title)}</h3>
        <div class="wf-pc-meta">${meta(id)}</div>
        <div class="wf-pc-src"><span>${icon('bookmark', 13)}${from}</span>${acc}</div>
        ${np ? `<div class="wf-pc-why">${sv('warn', 15)}<span>${esc(x.np)}</span></div>` : ''}
      </div>
      ${np && !loading ? `<div class="wf-pc-side">${noPdfBox(id)}</div>` : ''}
    </article>`;
}

// Tarjeta evaluada (vista 2 · Tarjetas)
function evalCard(id, i) {
  const x = evalOf(id), ev = hasEval(id), d = decOf(id), a = aiOf(id), cf = isConf(id);
  const np = !hasPdf(id), fresh = !evaluated(id);
  const pills = [];
  if (cf) pills.push(pill('fork', `${sv('fork', 13, 2.2)}Conflicto`, 'Tu decisión y la de la IA no coinciden'));
  if (np) pills.push(pill('nopdf', `${sv('nofile', 13, 2.2)}Sin PDF`));
  if (fresh && !np) pills.push(pill('nopdf', `${icon('clock', 13, 2.2)}Sin evaluar`, 'Guardado después de la revisión'));
  if (d) pills.push(pill(`you ${d}`, `${icon('user', 13, 2.2)}${decIc(d)}${YOU_TXT[d]}`, 'Tu decisión', 'Tu decisión: '));
  if (a) pills.push(pill(`ai ${a}`, `${icon('spark', 13)}${decIc(a)}${d && !cf ? '' : `${cf ? 'IA: ' : ''}${AI_TXT[a]}`}`, 'Sugerencia de la IA', `Sugerencia de la IA: ${d && !cf ? AI_TXT[a] : ''}`));
  const crit = ev ? x.cr.split('').map((c, k) => `<div class="wf-cr${c === 'y' ? '' : ' off'}">${critIc(c)}<span>${esc(CRIT[k])}</span><span class="wf-sr">: ${STXT[c]}</span></div>`).join('') : '';
  const cls = np ? ' is-np' : cf ? ' is-conf' : '';
  return `<article class="wf-pc${cls}${L.reveal ? ' wf-reveal' : ''}${L.flash === id ? ' wf-flash' : ''}" data-card="${id}"${ev ? ` data-act="open" data-id="${id}"` : ''} style="--i:${Math.min(i, 12)}">
      <div class="wf-pc-main">
        <div class="wf-pc-pills">${pills.join('')}</div>
        ${ev ? `<button type="button" class="wf-pc-t wf-title" data-act="open" data-id="${id}">${esc(P[id].title)}</button>` : `<h3 class="wf-pc-t">${esc(P[id].title)}</h3>`}
        <div class="wf-pc-meta">${meta(id)}</div>
        ${np ? `<div class="wf-pc-why">${sv('warn', 15)}<span>${esc(x.np)}</span></div>`
          : `<div class="wf-pc-sum">${esc(x.sum)}</div>`}
        ${E().pdf[id] && !np ? `<div class="wf-pc-ok">${icon('check', 15, 2.4)}<span>${d ? 'PDF anexado' : 'PDF anexado · listo para revisar'}</span></div>` : ''}
      </div>
      <div class="wf-pc-side">
        ${ev ? crit : np ? noPdfBox(id) : fresh ? `<button type="button" class="btn" data-act="runNew">${icon('spark', 15)}Evaluar</button>` : ''}
      </div>
    </article>`;
}

// ---------------------------------------------------------------- pantalla 1–3: lista + panel derecho
function listHtml() {
  const ev = E(), ids = savedIds(), phase = ev.phase, loading = phase === 'loading' && !!ev.load;
  const ready = phase === 'ready';
  const nPdf = ids.filter(hasPdf).length;
  let head, tabs = '', body, banner = '';
  if (!ready) {
    head = `<h1>Papers guardados</h1><span class="wf-sub">${plural(ids.length, 'paper', 'papers')} de Buscar y Explorar · ${nPdf} con PDF</span>`;
    body = ids.length ? ids.map((id, i) => savedCard(id, i, loading)).join('')
      : `<div class="wf-empty">${icon('bookmark', 20)}Aún no hay papers guardados. <a href="#/buscar">Guárdalos en Buscar</a> o en Explorar.</div>`;
    if (loading) {
      const k = loadInfo();
      banner = `<div class="wf-load" role="status">
          <div class="wf-load-h">${spinner(18)}<strong>Revisando ${plural(k.n, 'paper', 'papers')} con tus criterios</strong><span class="grow"></span>
            <button type="button" class="btn btn-sm" data-act="cancelLoad">${icon('x', 13, 2.4)}Cancelar</button></div>
          <div class="wf-lbar" role="progressbar" aria-label="Progreso de la revisión" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(k.f * 100)}"><span style="width:${(k.f * 100).toFixed(1)}%"></span></div>
          <div class="wf-load-f"><strong data-l="n">${k.done} de ${k.n}</strong><span aria-hidden="true">·</span><span data-l="left">quedan unos ${k.left} s</span></div>
          <div class="wf-load-c">${icon('doc', 14)}<span>Leyendo</span><span class="wf-load-t" data-l="cur" data-id="${k.cur || ''}">${k.cur ? esc(P[k.cur].title) : ''}</span></div>
        </div>`;
    }
  } else {
    const nEval = ids.filter(hasEval).length, nDec = ids.filter((id) => hasEval(id) && decOf(id)).length;
    head = `<h1>${finished() ? 'Revisión de papers' : 'Papers guardados'}</h1><span class="wf-sub">${finished() ? `${nDec} de ${ids.length} revisados` : `${plural(ids.length, 'guardado', 'guardados')} · ${nEval} evaluados por la IA`}</span>`;
    const defs = finished()
      ? [['all', 'Todos'], ['todo', 'Por revisar'], ['inc', 'Incluidos'], ['exc', 'Excluidos'], ['dud', 'Dudosos'], ['conf', 'Conflictos']]
      : [['all', 'Todos'], ['inc', 'Incluidos'], ['exc', 'Excluidos'], ['dud', 'Dudosos']];
    if (!defs.some((t) => t[0] === L.tab)) L.tab = 'all';
    tabs = `<div class="wf-tabs" role="tablist" aria-label="Filtrar papers">${defs.map(([k, l]) => {
      const n = ids.filter((id) => inTab(id, k)).length, on = L.tab === k, hot = k === 'conf' && n > 0;
      return `<button type="button" role="tab" aria-selected="${on}" class="wf-tab${on ? ' on' : ''}" data-act="tab" data-v="${k}">${k === 'conf' ? sv('fork', 15) : ''}<span>${l}</span><span class="wf-tn${hot ? ' hot' : ''}">${n}</span></button>`;
    }).join('')}</div>`;
    const list = ids.filter((id) => inTab(id, L.tab));
    body = list.length ? list.map((id, i) => evalCard(id, i)).join('')
      : `<div class="wf-empty">${icon('check', 20, 2.4)}${L.tab === 'conf' ? 'No quedan conflictos.' : L.tab === 'todo' ? 'No queda nada por revisar.' : 'Ningún paper en esta pestaña.'}</div>`;
  }
  return `<div class="wf-over">
      <section class="wf-main" aria-label="Papers">
        <div class="wf-head">${head}</div>
        ${tabs}
        <div class="wf-list${loading ? ' is-loading' : ''}" data-scroll="list-${E().phase}-${ready ? L.tab : ''}" ${ready ? 'role="tabpanel"' : ''}>
          ${banner}
          ${body}
        </div>
      </section>
      <aside class="wf-side" data-scroll="side" aria-label="${ready && !L.edit ? 'Revisión' : 'Criterios y preferencias'}">${ready && !L.edit ? sideReady() : sideCrit(loading)}</aside>
    </div>`;
}

const LANG = { EN: 'Inglés', ES: 'Español' };
function filtChips() {
  const a = S().alcance, langs = Object.keys(a.lang).filter((k) => a.lang[k]).map((k) => LANG[k] || k);
  const types = Object.keys(a.type).filter((k) => a.type[k]);
  return [`${yMin()}–2026`, langs.join(' o '), types.join(', ')].filter(Boolean).map((t) => `<span class="wf-fchip">${esc(t)}</span>`).join('');
}
function critList(chips) {
  const items = CRIT.map((c, i) => `<li class="${chips ? 'wf-chip' : ''}"><span class="wf-num">${i + 1}</span>${esc(c)}</li>`)
    .concat(RULES.map(([k, t]) => `<li class="${chips ? 'wf-chip rule' : 'rule'}">${k === 'x' ? `<span class="wf-ci n">${icon('x', 14, 2.6)}</span>` : `<span class="wf-ci q">${sv('qm', 14, 2.6)}</span>`}${esc(t)}</li>`));
  return `<ol class="${chips ? 'wf-chips' : 'wf-crit-ol'}">${items.join('')}</ol>`;
}
// Caja de criterios (primera pantalla; también al pulsar «Editar» después de la revisión)
function sideCrit(loading) {
  const ev = E(), ids = savedIds(), again = ev.phase === 'ready';
  const text = ev.crit == null ? CRIT_TEXT : ev.crit;
  const nNp = ids.filter((id) => !hasPdf(id)).length;
  return `<section class="wf-qbox">
      <div class="wf-row"><span class="wf-k">Pregunta</span><a href="#/buscar?q=1">Editar en Buscar</a></div>
      <p class="serif">${esc(S().question || QUESTION)}</p>
    </section>
    <section class="wf-sec">
      <label for="wf-crit" class="wf-h2">Criterios y preferencias</label>
      <textarea id="wf-crit" class="wf-ta" rows="10" data-input="crit" data-focus="crit"${loading ? ' readonly aria-readonly="true"' : ''}>${esc(text)}</textarea>
      <span class="wf-hint">Escríbelos con tus palabras. Añade lo que quieras: otros criterios, detalles o cómo prefieres revisar.</span>
    </section>
    <section class="wf-sec" aria-labelledby="wf-ai-h">
      <h2 id="wf-ai-h" class="wf-h2">${icon('spark', 15)}La IA revisará</h2>
      ${critList(true)}
    </section>
    <div class="wf-filt"><span>Ya filtrado en Buscar:</span>${filtChips()}</div>
    <div class="wf-foot">
    <div class="wf-go">
      ${loading ? `<button type="button" class="btn btn-primary btn-lg" disabled>${spinner(16)}Revisando…</button>`
        : `<button type="button" class="btn btn-primary btn-lg" data-act="run"${ids.length ? '' : ' disabled'}>${again ? 'Revisar de nuevo' : `Revisar ${plural(ids.length, 'paper', 'papers')}`}${icon('right', 16, 2.2)}</button>`}
      ${again && !loading ? '<button type="button" class="btn btn-lg" data-act="editOff">Cancelar</button>' : ''}
    </div>
    <span class="wf-hint">${loading ? 'Puedes cancelar la revisión en la lista.' : again ? 'Tus decisiones se conservan.' : `Puedes cambiarlos después.${nNp ? ` ${nNp === 1 ? '1 paper sin PDF se revisará al anexarlo' : `${nNp} papers sin PDF se revisarán al anexarlos`}.` : ''}`}</span>
    </div>`;
}

const KBD = (k) => `<kbd class="wf-kbd">${k}</kbd>`;
function sideReady() {
  const ids = savedIds(), ev = E();
  const nEval = ids.filter(hasEval).length, nDec = ids.filter((id) => hasEval(id) && decOf(id)).length;
  const nNP = ids.filter((id) => evaluated(id) && !hasPdf(id)).length;
  const nFresh = ids.filter((id) => !evaluated(id)).length;
  const crit = `<section class="wf-sec" aria-labelledby="wf-tc">
      <div class="wf-row"><h2 id="wf-tc" class="wf-h2">${icon('spark', 15)}Tus criterios</h2><button type="button" class="wf-link" data-act="editOn">${icon('edit', 14)}Editar</button></div>
      ${critList(false)}
    </section>`;
  const fresh = nFresh ? `<div class="wf-pend">${icon('clock', 16)}<span class="grow">${plural(nFresh, 'guardado nuevo sin evaluar', 'guardados nuevos sin evaluar')}</span><button type="button" class="wf-pbtn" data-act="runNew">Evaluar</button></div>` : '';
  if (!finished()) {
    const pct = nEval ? Math.round(nDec / nEval * 100) : 0;
    return `${crit}
      <section class="wf-sec">
        <div class="wf-row"><span class="wf-h2">Progreso</span><span class="wf-sub">${nDec} de ${nEval} revisados</span></div>
        <div class="wf-bar"><span style="width:${pct}%"></span></div>
        <button type="button" class="btn btn-primary btn-lg wf-start" data-act="start"${nEval ? '' : ' disabled'}>${nDec ? 'Seguir revisión' : 'Empezar revisión'}${icon('right', 16, 2.2)}</button>
        <div class="wf-note">${sv('nofile', 15)}${nNP ? `${nNP} sin PDF: súbelos desde su tarjeta` : 'Todos tienen PDF'}</div>
        ${fresh}
      </section>
      <section class="wf-sec" aria-labelledby="wf-kb">
        <h2 id="wf-kb" class="wf-h2">Teclado</h2>
        <div class="wf-keys">
          <span>${KBD('Enter')}</span><span class="wf-t-inc">Incluir</span>
          <span>${KBD('↑')}</span><span class="wf-t-dud">Dudoso</span>
          <span>${KBD('↓')}</span><span class="wf-t-exc">Excluir</span>
          <span>${KBD('←')}${KBD('→')}</span><span>Paper anterior o siguiente</span>
          <span>${KBD('Ctrl')}${KBD('Z')}</span><span>Deshacer</span>
        </div>
      </section>`;
  }
  const n = (k) => ids.filter((id) => decOf(id) === k).length;
  const withOrig = ids.filter((id) => ev.orig[id] && hasEval(id)), agree = withOrig.filter((id) => ev.orig[id] === evalOf(id).ai).length;
  const nC = conflicts().length, nNew = ids.filter((id) => evalOf(id).np && ev.pdf[id] && evaluated(id) && !decOf(id)).length, nDud = n('dud');
  const pend = [];
  if (nC) pend.push(`<div class="wf-pend">${sv('fork', 16, 2.2)}<span class="grow">${plural(nC, 'conflicto', 'conflictos')}</span><button type="button" class="wf-pbtn" data-act="conf">Resolver</button></div>`);
  if (nNP) pend.push(`<div class="wf-pend">${sv('nofile', 16)}<span class="grow">${nNP} sin PDF</span><button type="button" class="wf-pbtn" data-act="tab" data-v="todo">Ver</button></div>`);
  if (nNew) pend.push(`<div class="wf-pend">${icon('file', 16)}<span class="grow">${nNew} con PDF nuevo</span><button type="button" class="wf-pbtn" data-act="start">Revisar</button></div>`);
  if (nDud) pend.push(`<div class="wf-pend"><span class="wf-ci q">${sv('qm', 16, 2.6)}</span><span class="grow">${nDud === 1 ? '1 dudoso: irá al asesor' : `${nDud} dudosos: irán al asesor`}</span></div>`);
  const allClear = !nC && !nNP && !nNew;
  return `${crit}
    <section class="wf-sec" aria-labelledby="wf-sel">
      <h2 id="wf-sel" class="wf-h2">Tu selección</h2>
      <div class="wf-stats">
        <div class="inc"><span>${decIc('inc')}Incluidos</span><strong>${n('inc')}</strong></div>
        <div class="exc"><span>${decIc('exc')}Excluidos</span><strong>${n('exc')}</strong></div>
        <div class="dud"><span>${decIc('dud')}Dudosos</span><strong>${nDud}</strong></div>
      </div>
      ${withOrig.length ? `<span class="wf-sub">Tú y la IA coinciden en ${agree} de ${withOrig.length}</span>` : ''}
    </section>
    <section class="wf-sec" aria-labelledby="wf-bc">
      <h2 id="wf-bc" class="wf-h2">Antes de cerrar</h2>
      ${pend.join('')}${fresh}
      ${allClear ? `<div class="wf-clear">${icon('check', 16, 2.6)}Sin conflictos ni PDF pendientes</div>` : ''}
    </section>
    <a class="btn btn-lg ${allClear ? 'btn-primary' : 'btn-out'} wf-close" href="#/evaluar?paso=cierre">Cerrar selección${icon('right', 16, 2.2)}</a>`;
}

// ---------------------------------------------------------------- pantalla 4: mazo de revisión
function pdfHtml(id) {
  const x = evalOf(id), p = P[id];
  const mk = (i) => (x.q[i] ? `<mark id="wf-m${i + 1}" class="wf-mark${L.focus === i + 1 ? ' on' : ''}">${esc(x.q[i])}<span class="wf-mn">${i + 1}</span></mark> ` : '');
  return `<div class="wf-page">
      <div class="wf-pt">${esc(p.title)}</div>
      <div class="wf-pa">${esc(p.authors)}</div>
      <div class="wf-pv">${esc(p.venue)} ${p.year}</div>
      <div class="wf-ph c">Abstract</div>
      <p>${esc(x.lead)} ${mk(0)}${mk(1)}Code and trained models are publicly available.</p>
      <div class="wf-ph">1 Introduction</div>
      <p class="dim">Section 2 reviews related work. Section 3 describes the data and the training setup, and Section 4 reports the results. Section 5 discusses limitations and future work.</p>
      <div class="wf-pn">1</div>
    </div>
    <div class="wf-page">
      <div class="wf-ph">3 Experiments</div>
      <p>We follow the standard evaluation protocol. ${mk(4)}${mk(3)}Training details are given in the appendix.</p>
      <div class="wf-tbl" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
      <div class="wf-cap">Table 1: Results on the test set.</div>
      <div class="wf-pn">3</div>
    </div>
    <div class="wf-page">
      <div class="wf-ph">4 Results</div>
      <p>${mk(2)}Table 1 lists the results for each target.</p>
      <div class="wf-ph">5 Conclusion</div>
      <p class="dim">We summarise the main findings and outline directions for future work.</p>
      <div class="wf-pn">4</div>
    </div>`;
}
function deckHtml() {
  const ev = E(), id = L.cur, x = evalOf(id), p = P[id];
  const conf = L.q === 'conf', qi = Math.max(0, L.qids.indexOf(id)), yd = decOf(id), ai = x.ai;
  const segs = L.qids.map((q) => { const d = decOf(q); const k = conf ? (isConf(q) ? 'conf' : d || '') : d || ''; return `<span class="wf-seg${k ? ' ' + k : ''}${q === id ? ' cur' : ''}"></span>`; }).join('');
  const qDec = L.qids.filter((q) => decOf(q)), cnt = (k) => qDec.filter((q) => decOf(q) === k).length;
  const rem = L.qids.filter((q) => q !== id && isPend(q, L.q)).length;
  const pos = `${conf ? 'Conflicto' : 'Paper'} ${qi + 1} de ${L.qids.length}`;
  const showAuto = !conf && savedIds().some((q) => hasEval(q) && !decOf(q));
  const an = L.anim, cardCls = an ? `wf-out-${an}` : L.enter ? `wf-in-${L.enter}${L.tick % 2}` : '';
  const crit = CRIT.map((name, i) => {
    const c = x.cr[i], q = x.q[i], why = x.w[i] || '';
    return `<div class="wf-ec">
        <div class="wf-ec-h"><span class="wf-num">${i + 1}</span><strong>${esc(name)}</strong><span class="wf-st ${c === 'y' ? 'inc' : c === 'n' ? 'exc' : 'dud'}">${c === 'y' ? icon('check', 13, 3) : c === 'n' ? icon('x', 13, 3) : sv('qm', 13, 3)}${STXT[c]}</span></div>
        ${q ? `<button type="button" class="wf-quote${L.focus === i + 1 ? ' on' : ''}" data-act="cite" data-n="${i + 1}" aria-label="Ver la cita del criterio ${i + 1} en la página ${PG[i]}">“${esc(q)}” <span class="wf-pg">p. ${PG[i]}</span></button>`
          : '<div class="wf-noq">Sin cita en el texto</div>'}
        ${why ? `<div class="wf-why">${esc(why)}</div>` : ''}
      </div>`;
  }).join('');
  const btns = [['inc', 'Incluir', 'Enter', 'Enter I'], ['dud', 'Dudoso', '↑', 'ArrowUp D'], ['exc', 'Excluir', '↓', 'ArrowDown E']].map(([k, l, key, keys]) =>
    `<button type="button" class="wf-db ${k}${yd === k ? ' on' : ''}" data-act="dec" data-v="${k}" data-focus="dec-${k}" aria-pressed="${yd === k}" aria-keyshortcuts="${keys}">
        <span class="wf-dbi">${decIc(k, 16)}</span><span>${l}</span>${KBD(key)}
        ${conf && yd === k ? '<span class="wf-tag you">Tú</span>' : ''}${conf && ai === k ? '<span class="wf-tag ai">IA</span>' : ''}
      </button>`).join('');
  return `<div class="wf-deck" id="wf-deck" tabindex="0" aria-label="Revisión. Enter incluye, flecha arriba marca dudoso, flecha abajo excluye, flechas izquierda y derecha cambian de paper.">
      <div class="wf-dtop">
        <button type="button" class="wf-back" data-act="back" data-focus="back">${icon('left', 16, 2.2)}Vista general</button>
        <span class="wf-vsep"></span>
        <strong class="wf-pos">${pos}</strong>
        <div class="wf-segs" role="img" aria-label="${pos}, ${qDec.length} con decisión">${segs}</div>
        <div class="wf-cnt"><span class="inc">${decIc('inc')}${cnt('inc')}<span class="wf-sr"> incluidos</span></span><span class="dud">${decIc('dud')}${cnt('dud')}<span class="wf-sr"> dudosos</span></span><span class="exc">${decIc('exc')}${cnt('exc')}<span class="wf-sr"> excluidos</span></span></div>
        <span class="grow"></span>
        <button type="button" class="btn" data-act="undo" data-focus="undo"${ev.hist.length ? '' : ' disabled'}>${icon('undo', 15)}Deshacer</button>
        ${showAuto ? `<button type="button" class="btn wf-auto" data-act="auto">${sv('ff', 14)}Completar el resto (demo)</button>` : ''}
      </div>
      <div class="wf-stage">
        <div class="wf-navc"><button type="button" class="wf-nav" data-act="nav" data-v="-1" data-focus="prev" aria-label="Paper anterior" aria-keyshortcuts="ArrowLeft"${qi <= 0 ? ' disabled' : ''}>${sv('cl', 20, 2.2)}</button></div>
        <div class="wf-stack">
          ${rem >= 2 ? '<div class="wf-peek p2" aria-hidden="true"></div>' : ''}
          ${rem >= 1 ? '<div class="wf-peek p1" aria-hidden="true"></div>' : ''}
          <article class="wf-card ${cardCls}" aria-label="${esc(p.title)}">
            ${conf ? `<div class="wf-cbanner">${sv('fork', 17, 2.2)}<strong>Conflicto</strong>
                ${pill(`you ${yd}`, `${icon('user', 13, 2.2)}Tú: ${yd ? YOU_TXT[yd] : '—'}`)}
                ${pill(`ai ${ai}`, `${icon('spark', 13)}IA: ${AI_TXT[ai]}`)}<span>Elige la decisión final</span></div>` : ''}
            <div class="wf-chead">
              <div class="grow"><h2 class="serif">${esc(p.title)}</h2><div class="wf-pc-meta">${esc(p.authors)} · ${esc(p.venue)} ${p.year} · ${p.cit} citas</div></div>
              ${yd && !conf ? pill(`you ${yd}`, `${icon('user', 13, 2.2)}Tú: ${YOU_TXT[yd]}`) : ''}
            </div>
            <div class="wf-cbody">
              <div class="wf-pdf" id="wf-pdf" data-scroll="pdf-${id}" aria-label="PDF del paper">${pdfHtml(id)}</div>
              <section class="wf-eval" data-scroll="ai-${id}" aria-labelledby="wf-ev-h">
                <div class="wf-eval-h"><h3 id="wf-ev-h">${icon('spark', 16)}Evaluación de la IA</h3>${pill(`ai ${ai}`, `${decIc(ai)}Sugiere ${AI_TXT[ai].toLowerCase()}`)}</div>
                ${crit}
              </section>
            </div>
            ${an ? `<div class="wf-tint ${an}" aria-hidden="true"><div class="wf-stamp ${an}"><span class="wf-sti">${decIc(an, 26)}</span>${YOU_TXT[an]}</div></div>` : ''}
          </article>
        </div>
        <div class="wf-navc"><button type="button" class="wf-nav" data-act="nav" data-v="1" data-focus="next" aria-label="Paper siguiente" aria-keyshortcuts="ArrowRight"${qi >= L.qids.length - 1 ? ' disabled' : ''}>${sv('cr', 20, 2.2)}</button></div>
      </div>
      <div class="wf-dbar">${btns}</div>
    </div>`;
}

// ---------------------------------------------------------------- pantalla 5: cierre
const ARCH_ES = { 'Transformer': 'Transformers', 'CNN / U-Net': 'Redes convolucionales (U-Net)', 'RNN': 'Redes recurrentes', 'Mamba': 'Modelos de espacio de estados (Mamba)', 'Híbrida': 'Modelos híbridos', 'Otra': 'Otros enfoques' };
function draft() {
  const inc = savedIds().filter((id) => decOf(id) === 'inc');
  const groups = {};
  inc.forEach((id) => { (groups[P[id].arch] = groups[P[id].arch] || []).push(id); });
  const order = Object.keys(groups).sort((a, b) => groups[b].length - groups[a].length);
  const refs = [];
  order.forEach((g) => groups[g].sort((a, b) => P[a].year - P[b].year).forEach((id) => refs.push(id)));
  const n = (id) => refs.indexOf(id) + 1;
  const who = (id) => { const a = P[id].short.replace(/\s*\d{4}$/, ''); return /,|et al/.test(P[id].authors) ? `${a} et al.` : a; };
  const secs = order.map((g) => ({ h: ARCH_ES[g] || g, s: groups[g].map((id) => {
    const tail = (evalOf(id).sum.split('; ')[1] || '').replace(/\.$/, '');
    return { id, t: `${who(id)} (${P[id].year}) ${P[id].verbEs} ${P[id].archEs}${tail ? `; ${tail}` : ''}` };
  }) }));
  // brechas calculadas sobre los incluidos
  const gaps = [];
  if (inc.length) {
    const ds = {}; inc.forEach((id) => { ds[P[id].dataset] = (ds[P[id].dataset] || []).concat(id); });
    const top = Object.keys(ds).sort((a, b) => ds[b].length - ds[a].length)[0];
    if (ds[top].length >= Math.max(2, inc.length * 0.5)) gaps.push({ t: `${ds[top].length} de ${inc.length} evalúan solo en ${top}`, ids: ds[top].slice(0, 3) });
    const pre = inc.filter((id) => P[id].kind === 'preprint');
    if (pre.length) gaps.push({ t: `${plural(pre.length, 'incluido es un preprint', 'incluidos son preprints')} sin revisión por pares`, ids: pre.slice(0, 3) });
    const old = inc.filter((id) => P[id].year < 2022);
    gaps.push({ t: old.length ? `${plural(old.length, 'trabajo es anterior', 'trabajos son anteriores')} a 2022; conviene buscar versiones recientes` : 'Todos son de 2022 en adelante: falta contexto de los trabajos fundacionales', ids: old.slice(0, 3) });
  }
  return { inc, refs, secs, gaps, n };
}
const who2 = (id) => { const a = P[id].short.replace(/\s*\d{4}$/, ''); return /,|et al/.test(P[id].authors) ? `${a} et al.` : a; };
function cierreHtml() {
  const ev = E(), ids = savedIds(), f = funnel(), D = draft();
  const n = (k) => ids.filter((id) => decOf(id) === k).length, nInc = n('inc'), nExc = n('exc'), nDud = n('dud');
  const nDec = ids.filter((id) => decOf(id)).length, tot = Math.max(1, nInc + nExc + nDud);
  const nC = conflicts().length, nLeft = ids.length - nDec;
  const byC = CRIT.map(() => 0); let own = 0;
  ids.filter((id) => decOf(id) === 'exc').forEach((id) => { const i = excCrit(id); if (i < 0) own++; else byC[i]++; });
  const withOrig = ids.filter((id) => ev.orig[id] && hasEval(id)), agree = withOrig.filter((id) => ev.orig[id] === evalOf(id).ai).length;
  const solved = Object.keys(ev.res).filter((id) => ev.res[id]).length;
  const duds = ids.filter((id) => decOf(id) === 'dud'), st = S();
  const sent = duds.filter((id) => st.duds[id] === 'sent'), resp = duds.filter((id) => /^resp:/.test(st.duds[id] || ''));
  const cite = (id) => `<a class="wf-cite" href="#ref-${D.n(id)}" data-act="ref" data-v="${D.n(id)}">[${D.n(id)}]</a>`;
  const advRow = duds.length ? `<div class="wf-adv">${`<span class="wf-ci q">${sv('qm', 16, 2.6)}</span>`}<span class="grow">${plural(duds.length, 'dudoso sin decidir', 'dudosos sin decidir')}</span>${
    resp.length ? `<span class="wf-sub">${icon('usercheck', 14)}Respuesta en Asesor</span>` : sent.length ? `<span class="wf-sub">${icon('clock', 14)}Enviado al asesor</span>` : '<button type="button" class="btn btn-sm" data-act="toAdv">Enviar al asesor</button>'}</div>` : '';
  return `<div class="wf-cierre">
      <div class="wf-ctop">
        <a class="wf-back" href="#/evaluar">${icon('left', 16, 2.2)}Revisión</a>
        ${nC || nLeft ? `<span class="wf-sub wf-warn">${icon('alert', 15, 2.2)}Borrador con ${nDec} de ${ids.length} revisados${nC ? ` · ${plural(nC, 'conflicto', 'conflictos')} sin resolver` : ''}</span>`
          : `<span class="wf-sub">${icon('check', 15, 2.4)}Selección cerrada · ${nDec} de ${ids.length} revisados</span>`}
      </div>
      <div class="wf-cgrid" data-scroll="cierre">
        <article class="wf-doc" aria-labelledby="wf-sota">
          <div class="wf-row"><span class="wf-sub"><span class="wf-badge">Borrador</span>Solo con ${plural(nInc, 'paper incluido', 'papers incluidos')}</span><button type="button" class="btn btn-sm" data-act="regen">${icon('replay', 14)}Regenerar</button></div>
          <h1 id="wf-sota" class="serif">Estado del arte: ${esc(TOPIC.charAt(0).toLowerCase() + TOPIC.slice(1))}</h1>
          ${D.inc.length ? D.secs.map((s) => `<section><h2>${esc(s.h)}</h2><p class="serif">${s.s.map((x) => `${esc(x.t)} ${cite(x.id)}.`).join(' ')}</p></section>`).join('')
            + (D.gaps.length ? `<section><h2>Brechas</h2><ul class="serif">${D.gaps.map((g) => `<li>${esc(g.t)}${g.ids.length ? ' ' + g.ids.map(cite).join('') : ''}.</li>`).join('')}</ul></section>` : '')
            : '<p class="wf-sub">Aún no hay papers incluidos.</p>'}
          ${D.refs.length ? `<section aria-labelledby="wf-refs"><h2 id="wf-refs">Referencias</h2><ol class="wf-refs">${D.refs.map((id, i) => `<li id="ref-${i + 1}">${esc(who2(id))} (${P[id].year}). ${esc(P[id].title)}. ${esc(P[id].venue)}.</li>`).join('')}</ol></section>` : ''}
        </article>
        <aside class="wf-cside" aria-label="Resumen de la selección">
          ${advRow}
          <section class="wf-sec" aria-labelledby="wf-flow">
            <h2 id="wf-flow" class="wf-h2">Flujo de la selección</h2>
            <div class="wf-fl"><span>Encontrados</span><div class="wf-flb"><i style="width:100%"></i></div><strong>${f.found}</strong></div>
            <div class="wf-fl"><span>Guardados</span><div class="wf-flb"><i style="width:${Math.max(3, ids.length / Math.max(1, f.found) * 100).toFixed(1)}%"></i></div><strong>${ids.length}</strong></div>
            <div class="wf-split" role="img" aria-label="De ${tot}: ${nInc} incluidos, ${nDud} dudosos, ${nExc} excluidos"><i class="inc" style="flex:${nInc}"></i><i class="dud" style="flex:${nDud}"></i><i class="exc" style="flex:${nExc}"></i></div>
            <div class="wf-leg"><span><i class="inc"></i>Incluidos <strong>${nInc}</strong></span><span><i class="dud"></i>Dudosos <strong>${nDud}</strong></span><span><i class="exc"></i>Excluidos <strong>${nExc}</strong></span></div>
          </section>
          <section class="wf-sec" aria-labelledby="wf-exc">
            <h2 id="wf-exc" class="wf-h2">Excluidos por criterio</h2>
            <table class="wf-tab2"><thead><tr><th scope="col">Criterio</th><th scope="col">Papers</th></tr></thead>
              <tbody>${byC.map((c, i) => (c ? `<tr><td>${i + 1} · ${esc(CRIT[i])}</td><td>${c}</td></tr>` : '')).join('')}${own ? `<tr><td>Decisión tuya</td><td>${own}</td></tr>` : ''}${nExc ? '' : '<tr><td colspan="2">Ninguno</td></tr>'}</tbody>
              <tfoot><tr><td>Total</td><td>${nExc}</td></tr></tfoot></table>
          </section>
          ${withOrig.length ? `<div class="wf-agree">${icon('users', 18)}<span><strong>Tú y la IA coincidieron en ${agree} de ${withOrig.length}</strong><span class="wf-sub">${plural(solved, 'desacuerdo resuelto por ti', 'desacuerdos resueltos por ti')}</span></span></div>` : ''}
          <div class="wf-exp">
            <button type="button" class="btn btn-primary btn-lg" data-act="word">${icon('download', 16)}Descargar estado del arte (Word)</button>
            <div class="wf-exp3">
              <button type="button" class="btn" data-act="prisma">Diagrama PRISMA</button>
              <button type="button" class="btn" data-act="bib">BibTeX</button>
              <button type="button" class="btn" data-act="csv">Decisiones (CSV)</button>
            </div>
          </div>
        </aside>
      </div>
    </div>`;
}

// ---------------------------------------------------------------- exportaciones del cierre
function exportWord() {
  const D = draft();
  const cite = (id) => `[${D.n(id)}]`;
  const body = D.secs.map((s) => `<h2>${esc(s.h)}</h2><p>${s.s.map((x) => `${esc(x.t)} ${cite(x.id)}.`).join(' ')}</p>`).join('')
    + (D.gaps.length ? `<h2>Brechas</h2><ul>${D.gaps.map((g) => `<li>${esc(g.t)} ${g.ids.map(cite).join('')}.</li>`).join('')}</ul>` : '')
    + `<h2>Referencias</h2><ol>${D.refs.map((id) => `<li>${esc(who2(id))} (${P[id].year}). ${esc(P[id].title)}. ${esc(P[id].venue)}.</li>`).join('')}</ol>`;
  download('estado-del-arte.doc', `<html><head><meta charset="utf-8"><title>Estado del arte</title></head><body style="font-family:Georgia,serif"><h1>Estado del arte: ${esc(TOPIC)}</h1>${body}</body></html>`, 'application/msword');
  toast('Estado del arte descargado (Word)', { icon: 'download', ms: 3000 });
}
function exportPrisma() {
  const ids = savedIds(), f = funnel(), n = (k) => ids.filter((id) => decOf(id) === k).length;
  const box = (y, t, v) => `<rect x="40" y="${y}" width="320" height="54" rx="8" fill="#fff" stroke="#44403C"/><text x="200" y="${y + 24}" text-anchor="middle" font-size="14">${t}</text><text x="200" y="${y + 43}" text-anchor="middle" font-size="16" font-weight="600">${v}</text>`;
  const arrow = (y) => `<path d="M200 ${y} v22" stroke="#44403C" stroke-width="1.5" marker-end="url(#a)"/>`;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="380" font-family="Arial"><defs><marker id="a" markerWidth="8" markerHeight="8" refX="4" refY="4" orient="auto"><path d="M0 0L8 4L0 8z" fill="#44403C"/></marker></defs>
    ${box(16, 'Registros encontrados', f.found)}${arrow(70)}${box(96, 'Guardados para evaluar', ids.length)}${arrow(150)}${box(176, 'Excluidos con criterios', n('exc'))}${arrow(230)}${box(256, 'Incluidos (+ dudosos)', `${n('inc')} (+ ${n('dud')})`)}</svg>`;
  download('prisma.svg', svg, 'image/svg+xml');
  toast('Diagrama PRISMA descargado', { icon: 'download', ms: 3000 });
}
function exportBibEv() {
  const ids = draft().refs;
  const bib = ids.map((id) => { const p = P[id], key = (p.short.split(' ')[0] + p.year).normalize('NFD').replace(/[^\w]/g, '').toLowerCase();
    return `@${p.kind === 'journal' ? 'article' : p.kind === 'thesis' ? 'mastersthesis' : 'inproceedings'}{${key},\n  title = {${p.title}},\n  author = {${p.authors.replace(/, /g, ' and ')}},\n  year = {${p.year}},\n  ${p.kind === 'journal' ? 'journal' : 'booktitle'} = {${p.venue}}\n}`; }).join('\n\n');
  download('incluidos.bib', bib, 'text/plain');
  toast(`${plural(ids.length, 'referencia exportada', 'referencias exportadas')} (BibTeX)`, { icon: 'download', ms: 3000 });
}
function exportCsv() {
  const q = (v) => `"${String(v).replace(/"/g, '""')}"`;
  const rows = [['paper', 'año', 'sugerencia IA', 'tu decisión', ...CRIT.map((c, i) => `${i + 1} ${c}`)]];
  savedIds().forEach((id) => { const x = evalOf(id); rows.push([P[id].title, P[id].year, hasEval(id) ? AI_TXT[x.ai] : 'Sin PDF', decOf(id) ? YOU_TXT[decOf(id)] : '', ...x.cr.split('').map((c) => (hasEval(id) ? STXT[c] : ''))]); });
  download('decisiones.csv', rows.map((r) => r.map(q).join(',')).join('\n'), 'text/csv');
  toast('Decisiones exportadas (CSV)', { icon: 'download', ms: 3000 });
}

// Selector de archivo único (fuera de la vista: sobrevive a los repintados mientras el diálogo está abierto)
function fileInput() {
  let f = document.getElementById('wf-file');
  if (!f) {
    f = document.createElement('input');
    f.type = 'file'; f.id = 'wf-file'; f.accept = 'application/pdf,.pdf'; f.hidden = true;
    f.addEventListener('change', () => {
      if (L.upFor && f.files && f.files.length && view && view.el) attach(L.upFor, 'upload');
      f.value = ''; L.upFor = null;
    });
    document.body.appendChild(f);
  }
  return f;
}

// ---------------------------------------------------------------- vista
function render(v) {
  const ev = E();
  if (ev.phase === 'loading' && ev.load && loadInfo().f >= 1) { setTimeout(finishLoad, 0); }
  if (v.params.paso === 'cierre') return cierreHtml();
  if (L.mode === 'review' && L.cur && hasEval(L.cur)) return deckHtml() + `<div class="wf-sr" aria-live="polite">${esc(L.live)}</div>`;
  L.mode = 'list';
  return listHtml() + `<div class="wf-sr" aria-live="polite">${esc(L.live)}</div>`;
}

const v = htmlView({
  render,
  inputs: { crit: (val) => { E().crit = val; store.save(); } },
  actions: {
    run: () => { const ta = view.el.querySelector('#wf-crit'); if (ta) E().crit = ta.value; run(savedIds()); },
    runNew: () => run(savedIds().filter((id) => !evaluated(id))),
    cancelLoad: () => cancelLoad(),
    editOn: () => { L.edit = true; view.paint(); const t = view.el.querySelector('#wf-crit'); if (t) t.focus(); },
    editOff: () => { L.edit = false; view.paint(); },
    tab: (d) => { L.tab = d.v; L.mode = 'list'; view.paint(); },
    open: (d) => openCard(d.id),
    start: () => startReview(),
    conf: () => openConf(),
    find: (d) => attach(d.id, 'find'),
    upload: (d) => { L.upFor = d.id; fileInput().click(); },
    back: () => back(),
    undo: () => undo(),
    auto: () => autoRest(),
    nav: (d) => nav(+d.v),
    dec: (d) => decide(d.v),
    cite: (d) => {
      L.focus = +d.n; view.paint();
      const box = view.el.querySelector('#wf-pdf'), m = view.el.querySelector(`#wf-m${d.n}`);
      if (box && m) box.scrollTo({ top: Math.max(0, m.offsetTop - 140), behavior: reduced() ? 'auto' : 'smooth' });
    },
    ref: (d) => { const r = view.el.querySelector(`#ref-${d.v}`); if (r) { r.scrollIntoView({ block: 'center', behavior: reduced() ? 'auto' : 'smooth' }); r.classList.add('wf-flash'); setTimeout(() => r.classList.remove('wf-flash'), 1200); } },
    regen: () => { toast('Borrador regenerado con los incluidos actuales', { icon: 'replay', ms: 3000 }); view.paint(); },
    toAdv: () => sendToAdvisor(savedIds().filter((id) => decOf(id) === 'dud')),
    word: () => exportWord(), prisma: () => exportPrisma(), bib: () => exportBibEv(), csv: () => exportCsv()
  },
  after(el) {
    if (E().phase === 'loading' && E().load) startTimer(); else stopTimer();
    if (L.reveal) setTimeout(() => { L.reveal = false; }, 0);
    if (L.enter) L.enter = '';   // la animación de entrada solo en el primer pintado
    if (L.mode === 'review') {
      const deck = el.querySelector('#wf-deck'), a = document.activeElement;
      if (deck && (!a || a === document.body || !el.contains(a))) deck.focus({ preventScroll: true });
    }
    if (L.flash) {
      const c = el.querySelector(`[data-card="${L.flash}"]`);
      if (c) c.scrollIntoView({ block: 'center' });
      const id = L.flash; setTimeout(() => { if (L.flash === id) L.flash = null; }, 1600);
    }
  },
  mount(vw) {
    view = vw;
    const el = vw.el;
    if (vw.params.paso !== 'cierre') L.mode = 'list';
    const id = vw.params.id;
    if (id && P[id] && savedIds().includes(id)) {
      if (E().phase === 'ready' && hasEval(id)) { L.tab = 'all'; Object.assign(L, { mode: 'review', q: 'tab', qids: savedIds().filter(hasEval), cur: id, enter: 'deck', focus: 0, anim: '' }); }
      else L.flash = id;
    }
    document.addEventListener('keydown', onKey);
    // si el usuario desplaza la lista durante la carga, deja de seguir al paper en curso
    const stopFollow = (ev) => { if (ev.target.closest && ev.target.closest('.wf-list.is-loading')) L.follow = false; };
    el.addEventListener('wheel', stopFollow, { passive: true });
    el.addEventListener('touchmove', stopFollow, { passive: true });
    el.addEventListener('pointerdown', stopFollow);
    el.addEventListener('dragover', (ev) => { const z = ev.target.closest && ev.target.closest('[data-drop]'); if (!z) return; ev.preventDefault(); z.classList.add('over'); });
    el.addEventListener('dragleave', (ev) => { const z = ev.target.closest && ev.target.closest('[data-drop]'); if (z) z.classList.remove('over'); });
    el.addEventListener('drop', (ev) => { const z = ev.target.closest && ev.target.closest('[data-drop]'); if (!z) return; ev.preventDefault(); attach(z.dataset.drop, 'drop'); });
  },
  unmount() {
    document.removeEventListener('keydown', onKey);
    stopTimer(); clearTimeout(animT); clearTimeout(busyT);
    L.anim = ''; L.busy = '';
  }
});

function onKey(e) {
  if (L.mode !== 'review' || !view || !view.el || view.params.paso === 'cierre') return;
  if (typing(e) || document.querySelector('.top-pop')) return;
  const k = e.key, tag = e.target && e.target.tagName, ctl = tag === 'BUTTON' || tag === 'A';
  if (k === 'ArrowLeft') { e.preventDefault(); nav(-1); }
  else if (k === 'ArrowRight') { e.preventDefault(); nav(1); }
  else if (k === 'ArrowDown') { e.preventDefault(); decide('exc'); }
  else if (k === 'ArrowUp') { e.preventDefault(); decide('dud'); }
  else if (k === 'Enter') { if (ctl) return; e.preventDefault(); decide('inc'); }
  else if ((k === 'z' || k === 'Z') && (e.ctrlKey || e.metaKey)) { e.preventDefault(); undo(); }
  else if (e.ctrlKey || e.metaKey || e.altKey) return;
  else if (k === 'i' || k === 'I') decide('inc');
  else if (k === 'e' || k === 'E') decide('exc');
  else if (k === 'd' || k === 'D') decide('dud');
  else if (k === 'Escape') back();
}

// Pantalla actual (para el registro de eye tracking: evaluar · evaluar-revision · evaluar-cierre)
v.screen = () => (v.params && v.params.paso === 'cierre' ? 'cierre' : L.mode === 'review' ? 'revision' : E().phase === 'loading' ? 'carga' : '');
export default v;
