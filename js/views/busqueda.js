// Buscar · resultados (parte inferior de la vista Buscar, v4)
// Cada fila usa el control de decisión compartido (Guardar / Descartar con motivo / Deshacer)
// y se despliega con la ficha resumida (título y resumen: HTA T1 6.4.1–6.4.2) sin salir de la lista.
// Teclado: ↑ ↓ moverse · Enter desplegar · G guardar · X descartar (elige motivo) · Esc cerrar.
import { store, S, P, yMin, counts } from '../store.js';
import { RESULTS, SOURCES, KEY_PAPERS, DUPLICATES, EXTRA } from '../data.js';
import { htmlView, icon, esc, dbBadge, highlight, glyph } from '../ui.js';
import { decisionHtml, onDecision, closeDecisionMenu, dc, abstractOf, typing, stepBtn } from '../shared.js';

const local = { tab: 'all', dups: false, split: {}, open: null, cur: 0 };
const stateOf = (id) => (S().results[id] || 'sin').split(':')[0];
const hintOf = (r) => { const p = P[r.id], a = S().alcance; return r.out && a.out[r.out] ? 'Tema' : p.year < yMin() ? 'Año' : !a.type[p.type] ? 'Tipo' : 'Tema'; };

function rows() {
  return RESULTS.filter((r) => local.tab === 'all' || r.src.includes(local.tab));
}

const SRC_NAME = Object.fromEntries(SOURCES.map((s) => [s.id, s.name]));
const srcList = (src) => src.split('').map((l) => SRC_NAME[l]).join(', ');

// Fila: primero el título (lo que el tesista lee para preseleccionar, HTA T1 6.4.1), debajo los datos en una línea gris.
// El único color es el aviso de «fuera del alcance», que previene incluir lo que no cumple.
function rowHtml(r, i) {
  const st = S(), a = st.alcance, p = P[r.id], k = stateOf(r.id);
  const fails = [p.year < yMin() ? 'año' : '', !a.type[p.type] ? 'tipo' : '', r.out && a.out[r.out] ? `tema (${r.out})` : ''].filter(Boolean);
  const accState = p.acc === 'locked' ? (st.access[r.id] || 'locked') : 'open';
  const acc = accState === 'locked' ? `<span>${icon('lock', 14)}De pago</span>` : accState === 'asked' ? `<span>${icon('mail', 14)}Pedido al autor</span>` : `<span>Texto en ${accState === 'found' ? 'arXiv' : esc(p.acc)}</span>`;
  const nSrc = r.src.length;
  const open = local.open === r.id;
  return `<article class="res${k === 'des' ? ' is-des' : ''}${local.cur === i ? ' cur' : ''}${open ? ' open' : ''}" data-row="${i}" data-aoi-el="Resultado ${i + 1}">
    ${glyph(k === 'sin' ? 'new' : k, 14, 'res-g')}
    <div class="res-body">
      <button type="button" class="res-t" data-act="toggle" data-id="${r.id}" data-i="${i}" aria-expanded="${open}"><span class="res-title">${highlight(p.title)}</span></button>
      <div class="res-meta"><span>${p.year}</span><span>${esc(p.venue)}</span><span>${esc(p.type)}</span>
        <span title="Apareció en ${esc(srcList(r.src))}">${nSrc > 1 ? `En ${nSrc} fuentes` : esc(SRC_NAME[r.src])}</span>${acc}</div>
      ${fails.length ? `<p class="res-warn">${icon('alert', 14)}Fuera del alcance por ${listOf(fails)}</p>` : ''}
      ${open ? `<div class="res-abs"><p>${esc(abstractOf(r.id))}</p>
        <div class="res-abs-meta"><span>${esc(p.authors)}</span><span>${p.cit} citas</span>
        ${S().col[r.id] ? `<a href="#/evaluar?id=${r.id}">Leer completo en Evaluar</a>` : ''}</div></div>` : ''}
    </div>
    <div class="res-dec">${decisionHtml(r.id, { mode: 'res', hint: hintOf(r), kbd: local.cur === i, down: true })}</div>
  </article>`;
}
const listOf = (xs) => (xs.length < 2 ? xs[0] : xs.slice(0, -1).join(', ') + ' y ' + xs[xs.length - 1]);

// Cabecera: una sola cifra principal (los resultados de esta búsqueda) y el resto en texto. Los conteos por estado
// viven en Avance; los atajos se muestran en la fila activa (8.8), no aquí.
function render() {
  const st = S(), c = counts(), total = st.qN || RESULTS.length;
  const tabs = [{ id: 'all', label: `Todas las fuentes (${total})` }].concat(SOURCES.filter((s) => st.fuentes[s.id] && s.n).map((s) => ({ id: s.id, label: `${s.name} (${s.n})` })));
  if (!tabs.some((t) => t.id === local.tab)) local.tab = 'all';
  const list = rows();
  if (local.cur >= list.length) local.cur = Math.max(0, list.length - 1);
  const keys = KEY_PAPERS.map((id) => P[id].short).join(', ');
  return `<div class="res-head" data-aoi="Resultados · cabecera">
      <h2 class="res-n">${total} resultados</h2>
      <p class="res-sub">
        <button type="button" class="lnk" data-act="dups" aria-expanded="${local.dups}">${EXTRA.dups} duplicados unidos</button>
        <span title="${esc(keys)}">${icon('check', 14)}Aparecen tus ${KEY_PAPERS.length} papers clave</span>
      </p>
      <button type="button" class="btn btn-sm" data-act="volverBuscar">${icon('undo', 14)}Volver a buscar</button>
      <span class="grow"></span>
      <label class="sel"><span class="sr">Fuente</span><select data-input="tab" data-focus="res-src" aria-label="Mostrar resultados de">${tabs.map((t) => `<option value="${t.id}"${local.tab === t.id ? ' selected' : ''}>${esc(t.label)}</option>`).join('')}</select>${icon('chev', 14)}</label>
    </div>
    <div class="res-list" data-scroll="res" data-aoi="Lista de resultados">
      ${local.dups ? `<div class="dups">${DUPLICATES.map(([src, id], i) => `<div class="dup-row"><span class="grow">${esc(P[id].title)}</span><span class="muted">${esc(srcList(src))}</span><button type="button" class="btn btn-sm" data-act="split" data-i="${i}">${local.split[i] ? 'Unir' : 'Separar'}</button></div>`).join('')}</div>` : ''}
      ${list.map(rowHtml).join('')}
    </div>
    <nav class="step-corner" aria-label="Siguiente paso" data-aoi="Resultados · pie">
      ${stepBtn(2, { label: 'Explorar desde un paper' })}
      ${stepBtn(3, { primary: true, count: c.pre })}
    </nav>`;
}

let offKeys = null;
const view = htmlView({
  render,
  after(el) { if (dc.menu) { const h = el.querySelector('.dc-menu .hint') || el.querySelector('.dc-menu button'); if (h && !el.querySelector('.dc-menu').contains(document.activeElement)) h.focus({ preventScroll: true }); } },
  actions: {
    dups: (d, e, t, v) => { local.dups = !local.dups; v.paint(); },
    split: (d, e, t, v) => { local.split[d.i] = !local.split[d.i]; v.paint(); },
    toggle: (d, e, t, v) => { local.open = local.open === d.id ? null : d.id; local.cur = +d.i; v.paint(); },
    volverBuscar: (d, e, t, v) => {
      store.update((st) => { st.ui.qOpen = true; });
      v.ctx.navigate('#/buscar?q=1');
    },
    dec: (d, e, t, v) => onDecision(d, () => v.paint(), { mode: 'res' })
  },
  inputs: {
    tab: (val, d, e, v) => { local.tab = val; local.cur = 0; v.paint(); }
  },
  mount(v) {
    const onKey = (ev) => {
      if (!v.el || typing(ev) || ev.ctrlKey || ev.metaKey || ev.altKey || document.querySelector('.top-pop')) return;
      const list = rows(), r = list[local.cur]; if (!r) return;
      const k = ev.key.toLowerCase();
      if (ev.key === 'Escape' && (closeDecisionMenu() || local.open)) { local.open = null; v.paint(); return; }
      if (ev.key === 'ArrowDown' || ev.key === 'ArrowUp') {
        ev.preventDefault(); dc.menu = null;
        local.cur = Math.max(0, Math.min(list.length - 1, local.cur + (ev.key === 'ArrowDown' ? 1 : -1)));
        v.paint(); const n = v.el.querySelector(`[data-row="${local.cur}"]`); if (n) n.scrollIntoView({ block: 'nearest' });
      } else if (ev.key === 'Enter' && !ev.target.closest('button,a')) { local.open = local.open === r.id ? null : r.id; v.paint(); }
      else if (k === 'g' && stateOf(r.id) === 'sin') onDecision({ id: r.id, v: 'pre' }, () => v.paint(), { mode: 'res' });
      else if (k === 'x' && stateOf(r.id) === 'sin') { dc.menu = r.id; v.paint(); }
    };
    const onDoc = (ev) => { if (dc.menu && v.el && !ev.target.closest('.dc')) { dc.menu = null; v.paint(); } };
    document.addEventListener('keydown', onKey); document.addEventListener('click', onDoc);
    offKeys = () => { document.removeEventListener('keydown', onKey); document.removeEventListener('click', onDoc); };
  },
  unmount: () => { if (offKeys) offKeys(); offKeys = null; local.open = null; dc.menu = null; }
});
export default view;
