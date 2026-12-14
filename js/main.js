// Enrutador, barra superior y ciclo de vida de las vistas (v4: 3 pasos + paneles compartidos)
import { store, counts, S } from './store.js';
import { TOPIC, TOPIC_ID, TOPIC_AREA } from './data.js';
import { icon, esc, glyph, toast } from './ui.js';
import buscar from './views/buscar.js';
import explorar from './views/explorar.js';
import evaluar from './views/evaluar.js';
import { avanceHtml, asesorHtml, topAction, funnel, advBadge } from './shared.js';

const VIEWS = { buscar, explorar, evaluar };
// Rutas de la v3 que siguen funcionando (enlaces guardados): apuntan al paso que las reemplaza
const ALIAS = { inicio: 'buscar', busqueda: 'buscar', mapa: 'explorar', arbol: 'explorar', lectura: 'evaluar', seleccion: 'evaluar' };
const STEPS = [['buscar', 'Buscar'], ['explorar', 'Explorar'], ['evaluar', 'Evaluar']];

document.title = `Wayfinder · ${TOPIC}`;
document.documentElement.dataset.tema = TOPIC_ID;
const app = document.getElementById('app');
app.innerHTML = '<header class="topbar" id="topbar"></header><main id="view" class="view"></main>';
const top = document.getElementById('topbar');
let viewEl = document.getElementById('view');

let current = null, currentName = null, pop = null;   // pop: panel abierto de la barra ('avance' | 'asesor')

export function navigate(hash) { if (location.hash === hash) route(); else location.hash = hash; }
const ctx = { navigate };

function renderTop(name) {
  const c = counts(), f = funnel(), st = S(), nb = advBadge(), alcPend = st.alcRev === 'changed';
  top.innerHTML = `
    <a class="brand" href="#/buscar" title="Wayfinder"><img src="img/wayfinder-logo.svg" alt="" width="34" height="27"><span>Wayfinder</span></a>
    <span class="vsep" aria-hidden="true"></span>
    <a class="topic" href="#/buscar?q=1" title="${esc(TOPIC_AREA)} · ${esc(TOPIC)} — pregunta y alcance">
      <span class="topic-name"><span class="topic-t">${esc(TOPIC)}</span>${icon('chev', 12, 2.6)}</span>
      <span class="topic-q">${esc(st.question)}</span>
    </a>
    <nav class="nav" aria-label="Pasos">
      ${STEPS.map(([k, label], i) => `<a href="#/${k}" class="${k === name ? 'on' : ''}" ${k === name ? 'aria-current="page"' : ''}><span class="num">${i + 1}</span>${label}${k === 'evaluar' && c.pre ? `<span class="badge badge-pre" data-bump="pre" title="${c.pre} por leer">${glyph('pre', 11)}${c.pre}</span>` : ''}</a>`).join('')}
    </nav>
    <span class="grow"></span>
    <span class="top-wrap">
      <button type="button" class="top-btn" data-tact="pop" data-v="avance" aria-expanded="${pop === 'avance'}" aria-haspopup="dialog" title="Avance de la revisión: ver detalle y bitácora"><span class="tf"><b>${f.found}</b> encontrados</span><span class="sep" aria-hidden="true">›</span><span class="tf"><b data-bump="saved">${f.saved}</b> guardados</span><span class="sep" aria-hidden="true">›</span><span class="tf"><b>${f.inc}</b> incluidos</span>${icon('chev', 12, 2.2)}</button>
      ${pop === 'avance' ? `<div class="top-pop" role="dialog" aria-label="Avance" data-aoi="Panel · Avance">${avanceHtml()}</div>` : ''}
    </span>
    <span class="top-wrap">
      <button type="button" class="top-btn adv advisor" data-tact="pop" data-v="asesor" aria-expanded="${pop === 'asesor'}" aria-haspopup="dialog" title="Asesor"><span class="av">AS</span>Asesor${nb ? `<span class="bdg" title="${nb} ${nb > 1 ? 'respuestas nuevas' : 'respuesta nueva'}">${nb}</span>` : alcPend ? '<span class="dot" title="Alcance sin revisar"></span>' : ''}</button>
      ${pop === 'asesor' ? `<div class="top-pop" role="dialog" aria-label="Asesor" data-aoi="Panel · Asesor">${asesorHtml()}</div>` : ''}
    </span>
    <button type="button" class="icon-btn" id="reset" title="Reiniciar los datos de ejemplo" aria-label="Reiniciar los datos de ejemplo">${icon('replay', 16)}</button>`;
}

// Delegación de la barra (se pinta de nuevo con cada cambio, los listeners viven en el contenedor)
top.addEventListener('click', (ev) => {
  if (ev.target.closest('#reset')) {
    pop = null; store.reset();
    toast('Datos de ejemplo reiniciados', { icon: 'replay', ms: 3000 });
    navigate('#/buscar'); return;
  }
  const t = ev.target.closest('[data-tact]'); if (!t) return;
  const act = t.dataset.tact;
  if (act === 'pop') { pop = pop === t.dataset.v ? null : t.dataset.v; renderTop(currentName); const p = top.querySelector('.top-pop button, .top-pop a'); if (p) p.focus({ preventScroll: true }); return; }
  if (act === 'close') { const back = pop; pop = null; renderTop(currentName); if (t.tagName !== 'A') { const b = top.querySelector(`[data-v="${back}"]`); if (b) b.focus(); } return; }
  ev.preventDefault();
  topAction(act, t.dataset);
  renderTop(currentName);
});
// composedPath: el botón pulsado puede haberse repintado (ya no está en el DOM) cuando llega aquí
document.addEventListener('click', (ev) => { const path = ev.composedPath(); if (pop && !path.includes(top) && !path.some((n) => n.id === 'toasts')) { pop = null; renderTop(currentName); } });
document.addEventListener('keydown', (ev) => { if (ev.key === 'Escape' && pop) { const back = pop; pop = null; renderTop(currentName); const b = top.querySelector(`[data-v="${back}"]`); if (b) b.focus(); } });

function route() {
  const h = location.hash || '#/buscar';
  let [path, qs] = h.replace(/^#\/?/, '').split('?');
  if (ALIAS[path]) path = ALIAS[path];
  const name = VIEWS[path] ? path : 'buscar';
  const params = Object.fromEntries(new URLSearchParams(qs || ''));
  if (current && current.unmount) current.unmount();
  currentName = name;
  renderTop(name);
  // contenedor nuevo en cada vista: así no se acumulan los listeners de vistas anteriores
  const fresh = document.createElement('main'); fresh.id = 'view';
  fresh.className = `view view-${name}`;
  viewEl.replaceWith(fresh); viewEl = fresh;
  current = VIEWS[name];
  current.mount(viewEl, params, ctx);
}

// El eye tracking se ejecuta fuera de la interfaz (eyetrack/, ver README). Con ?rec=<sesión> en la URL
// se carga un registro invisible de lo que hay en pantalla; sin el parámetro no se carga nada.
if (new URLSearchParams(location.search).has('rec')) {
  // Buscar y Evaluar tienen varias pantallas: se registran por separado (evaluar-carga · -revision · -cierre)
  const recView = () => {
    const ui = S().ui;
    if (currentName === 'evaluar' && evaluar.screen && evaluar.screen()) return 'evaluar-' + evaluar.screen();
    if (currentName === 'buscar' && ui.searched && !ui.qOpen) return 'buscar-resultados';
    return currentName || 'buscar';
  };
  import('./rec.js').then((m) => m.startRecorder({ getView: recView }));
}
// Pasar el puntero por una etiqueta «Guardado» ilumina el botón de Evaluar: muestra a dónde fue sin decirlo.
// (El vuelo de «guardado» lo lanza la propia acción de guardar: shared.js › avisarGuardado.)
const hintEval = (on) => document.querySelectorAll('[data-fly-to="evaluar"]').forEach((el) => el.classList.toggle('is-hint', on));
document.addEventListener('pointerover', (ev) => { if (ev.target.closest && ev.target.closest('.dc-done .t-pre')) hintEval(true); });
document.addEventListener('pointerout', (ev) => { if (ev.target.closest && ev.target.closest('.dc-done .t-pre')) hintEval(false); });
store.subscribe(() => { renderTop(currentName); if (current && current.update) current.update(); });
window.addEventListener('hashchange', route);
route();
