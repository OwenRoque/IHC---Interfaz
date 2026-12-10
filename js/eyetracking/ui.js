// Interfaz del módulo de eye tracking: botón de la barra superior, panel de configuración,
// calibración (9 puntos + validación), indicador de grabación, punto de mirada en vivo,
// panel de análisis y superposición del mapa de calor sobre la interfaz real.
import { icon, esc, toast, download } from '../ui.js';
import { tracker, startCamera, stopCamera, showCamera, train, clearModel, onRaw, beginSession, endSession, pause, resume, useMouse, elapsed } from './tracker.js';
import { db, prefs, savePrefs } from './db.js';
import { aggregate, interpret, pct, secs } from './metrics.js';
import { parseKey, viewLabel, liveRects, GRID } from './aoi.js';
import { drawHeat, drawScanpath, drawZones, drawWireframe, RAMP_CSS } from './heatmap.js';

let getView = () => 'inicio';
const $ = (sel, root = document) => root.querySelector(sel);
const h = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
const fmtDate = (t) => new Date(t).toLocaleString('es', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
const clock = (ms) => { const s = Math.floor(ms / 1000); return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`; };
const labelOf = (k) => { const p = parseKey(k); return p.label; };
const ms = (v) => (v == null || isNaN(v) ? '—' : v >= 1000 ? (v / 1000).toFixed(1) + ' s' : Math.round(v) + ' ms');

// ======================================================================
// Botón de la barra superior
// ======================================================================
export function topButtonHtml() {
  const rec = tracker.state === 'recording', pa = tracker.state === 'paused';
  return `<button type="button" class="icon-btn et-top${rec ? ' rec' : pa ? ' paused' : ''}" id="et-top" title="Eye tracking · atención visual" aria-label="Eye tracking" aria-haspopup="dialog">${icon('eye', 17)}<span class="et-top-dot" aria-hidden="true"></span></button>`;
}
export function bindTop(btn) { if (btn) btn.addEventListener('click', (e) => { e.stopPropagation(); togglePop(); }); }
function syncTop() {
  const b = $('#et-top'); if (!b) return;
  b.classList.toggle('rec', tracker.state === 'recording'); b.classList.toggle('paused', tracker.state === 'paused');
}

// ======================================================================
// Panel de configuración
// ======================================================================
let pop = null;
function togglePop(force) {
  const open = force !== undefined ? force : !pop;
  if (!open) { if (pop) { pop.remove(); pop = null; document.removeEventListener('mousedown', popAway, true); } return; }
  if (pop) return;
  pop = h('<div class="et-pop" role="dialog" aria-label="Eye tracking"></div>');
  document.body.appendChild(pop);
  paintPop();
  setTimeout(() => document.addEventListener('mousedown', popAway, true));
}
function popAway(e) { if (pop && !pop.contains(e.target) && !e.target.closest('#et-top')) togglePop(false); }

async function paintPop() {
  if (!pop) return;
  const n = (await db.all()).length;
  if (!pop) return;
  const st = tracker.state, busy = st === 'recording' || st === 'paused';
  const cam = prefs.source === 'webgazer';
  pop.innerHTML = `
    <div class="et-pop-h">${icon('eye', 16)}<strong>Eye tracking</strong><span class="muted">· medir la atención visual</span><span class="grow"></span>
      <button type="button" class="icon-btn ghost" data-a="close" aria-label="Cerrar">${icon('x', 14, 2.4)}</button></div>
    ${busy ? `<div class="et-pop-rec">${icon('clock', 14)}Sesión en curso · ${esc(tracker.session.participant)} · ${esc(tracker.session.task)}</div>
      <div class="et-row"><button type="button" class="btn" data-a="${st === 'paused' ? 'resume' : 'pause'}">${st === 'paused' ? 'Reanudar' : 'Pausar'}</button><button type="button" class="btn btn-dark" data-a="stop">Detener y analizar</button></div>`
    : `
    <div class="et-grid2">
      <label class="et-f"><span>Participante</span><input data-p="participant" value="${esc(prefs.participant)}" maxlength="24"></label>
      <label class="et-f"><span>Tarea</span><input data-p="task" value="${esc(prefs.task)}" maxlength="60" list="et-tasks"></label>
      <datalist id="et-tasks"><option>Exploración libre</option><option>Buscar y guardar 3 papers</option><option>Leer y decidir un paper</option><option>Construir el mapa desde una semilla</option><option>Exportar la selección</option></datalist>
    </div>
    <div class="et-f"><span>Fuente de la mirada</span>
      <div class="et-src">
        <button type="button" class="${cam ? 'on' : ''}" data-a="src" data-v="webgazer" aria-pressed="${cam}">${icon('eye', 14)}<span><strong>Cámara web</strong><small>WebGazer.js · requiere calibrar</small></span></button>
        <button type="button" class="${!cam ? 'on' : ''}" data-a="src" data-v="mouse" aria-pressed="${!cam}">${icon('hand', 14)}<span><strong>Simulación con ratón</strong><small>para probar sin cámara</small></span></button>
      </div></div>
    <div class="et-checks">
      <label><input type="checkbox" data-c="showDot" ${prefs.showDot ? 'checked' : ''}> Mostrar el punto de mirada</label>
      ${cam ? `<label><input type="checkbox" data-c="showCam" ${prefs.showCam ? 'checked' : ''}> Ver la cámara durante la sesión</label>
      <label title="Cada clic en la interfaz se usa como ejemplo extra para el modelo (la mirada suele estar donde se hace clic)"><input type="checkbox" data-c="learnClicks" ${prefs.learnClicks ? 'checked' : ''}> Afinar el modelo con los clics</label>` : ''}
    </div>
    ${cam ? `<p class="et-note">${icon('shield', 13)}El vídeo se procesa solo en este navegador y no se guarda ni se envía: se registran únicamente coordenadas de pantalla. Pide el consentimiento del participante antes de empezar.</p>` : ''}
    ${tracker.error ? `<p class="et-err">${icon('alert', 13)}${esc(tracker.error)}</p>` : ''}
    <div class="et-row">
      <button type="button" class="btn btn-primary" data-a="start" ${st === 'loading' ? 'disabled' : ''}>${st === 'loading' ? 'Iniciando cámara…' : cam ? 'Calibrar y empezar' : 'Empezar sesión'}</button>
      ${cam && tracker.calibrated && tracker.lastCalib ? `<button type="button" class="btn" data-a="reuse" title="Usa la calibración hecha antes en esta página (${tracker.lastCalib.err} px)">Reutilizar calibración</button>` : ''}
    </div>`}
    <div class="et-pop-f"><button type="button" class="btn btn-sm" data-a="analysis" ${n ? '' : 'disabled'}>${icon('chart', 13)}Ver análisis${n ? ` · ${n} sesión${n > 1 ? 'es' : ''}` : ''}</button>
      <span class="grow"></span><span class="muted" style="font-size:11px">WebGazer.js · Brown HCI</span></div>`;
  pop.oninput = (e) => { const t = e.target; if (t.dataset.p) savePrefs({ [t.dataset.p]: t.value }); };
  pop.onchange = (e) => { const t = e.target; if (t.dataset.c) { savePrefs({ [t.dataset.c]: t.checked }); applyLivePrefs(); } };
  pop.onclick = async (e) => {
    const b = e.target.closest('[data-a]'); if (!b || b.disabled) return;
    const a = b.dataset.a;
    if (a === 'close') togglePop(false);
    else if (a === 'src') { savePrefs({ source: b.dataset.v }); tracker.error = null; paintPop(); }
    else if (a === 'start') startFlow(false);
    else if (a === 'reuse') startFlow(true);
    else if (a === 'pause') { pause(); paintPop(); }
    else if (a === 'resume') { resume(); paintPop(); }
    else if (a === 'stop') stopFlow();
    else if (a === 'analysis') { togglePop(false); openModal(); }
  };
}

function applyLivePrefs() {
  if (tracker.state === 'recording' || tracker.state === 'paused') {
    if (tracker.session.source === 'webgazer') showCamera(prefs.showCam, 'corner');
    dot.classList.toggle('hidden', !prefs.showDot);
  }
}

async function startFlow(reuse) {
  const meta = { participant: (prefs.participant || 'P01').trim(), task: (prefs.task || 'Exploración libre').trim() };
  if (prefs.source === 'mouse') {
    useMouse(); togglePop(false);
    beginSession({ ...meta, source: 'mouse', calib: null });
    afterBegin();
    return;
  }
  try { await startCamera(); } catch (e) { paintPop(); return; }
  togglePop(false);
  if (reuse && tracker.calibrated) { beginSession({ ...meta, source: 'webgazer', calib: tracker.lastCalib }); afterBegin(); return; }
  calibrate(meta);
}
function afterBegin() {
  applyLivePrefs();
  if (tracker.session.source === 'webgazer') showCamera(prefs.showCam, 'corner');
  toast(`Grabando la mirada de ${esc(tracker.session.participant)} · usa la interfaz con normalidad`, { icon: 'eye', ms: 3500 });
  paintDock();
}
async function stopFlow() {
  togglePop(false);
  const s = await endSession();
  hideDot();
  paintDock();
  if (s) { toast(`Sesión guardada · ${secs(s.duration)} · ${s.s.length} muestras`, { icon: 'check', ms: 3500 }); openModal(s.id); }
}

// ======================================================================
// Calibración
// ======================================================================
const CAL_POINTS = [[0.08, 0.1], [0.5, 0.1], [0.92, 0.1], [0.08, 0.5], [0.5, 0.5], [0.92, 0.5], [0.08, 0.9], [0.5, 0.9], [0.92, 0.9]];
const VAL_POINTS = [[0.5, 0.5], [0.25, 0.25], [0.75, 0.25], [0.25, 0.75], [0.75, 0.75]];
const CLICKS = 5;
let cal = null;

function calibrate(meta) {
  cal = { meta, el: h('<div class="et-calib" role="dialog" aria-label="Calibración del eye tracking"></div>'), step: 'pose' };
  document.body.appendChild(cal.el);
  document.addEventListener('keydown', calKey, true);
  showCamera(true, 'center');
  paintPose();
}
function calKey(e) { if (e.key === 'Escape') { e.preventDefault(); cancelCal(); } }
function cancelCal() {
  if (!cal) return;
  if (cal.off) cal.off();
  cal.el.remove(); cal = null; document.removeEventListener('keydown', calKey, true);
  hideDot(); stopCamera(); tracker.setState('idle');
  toast('Calibración cancelada', { icon: 'x', ms: 2500 });
}
function paintPose() {
  cal.el.innerHTML = `<div class="et-cal-card pose">
    <h2>${icon('eye', 20)}Calibración · paso 1 de 3</h2>
    <ol>
      <li>Siéntate a unos <strong>50–70 cm</strong> de la pantalla, con la cara bien iluminada de frente (sin ventana detrás).</li>
      <li>Centra la cara en la cámara: el recuadro debe ponerse <strong>verde</strong>.</li>
      <li>Después aparecerán 9 puntos: <strong>mira cada punto y haz clic ${CLICKS} veces</strong> sobre él sin dejar de mirarlo.</li>
      <li>Durante la sesión, mueve los ojos con naturalidad pero <strong>evita mover mucho la cabeza</strong>.</li>
    </ol>
    <div class="et-row" style="justify-content:center"><button type="button" class="btn" data-a="cancel">Cancelar</button><button type="button" class="btn btn-primary btn-lg" data-a="go">Mi cara está en el recuadro · empezar</button></div>
    <p class="muted" style="font-size:12px;text-align:center;margin:0">Esc para cancelar en cualquier momento</p></div>`;
  cal.el.onclick = (e) => { const b = e.target.closest('[data-a]'); if (!b) return; if (b.dataset.a === 'cancel') cancelCal(); if (b.dataset.a === 'go') startPoints(); };
}
async function startPoints() {
  await clearModel();
  showCamera(false);
  cal.step = 'points'; cal.i = 0; cal.n = 0;
  // orden aleatorio (salvo el centro, que va al final) para que el recorrido no sea predecible
  cal.order = [0, 1, 2, 3, 5, 6, 7, 8].sort(() => Math.random() - 0.5).concat([4]);
  cal.el.innerHTML = `<div class="et-cal-hint">Paso 2 de 3 · <strong>mira el punto</strong> y haz clic ${CLICKS} veces · <span id="et-cal-c">1 / 9</span></div><button type="button" class="et-cal-pt" aria-label="Punto de calibración"><span class="et-cal-ring"></span><span class="et-cal-core"></span></button>`;
  const pt = $('.et-cal-pt', cal.el);
  placePt(pt);
  cal.el.onclick = (e) => {
    if (!e.target.closest('.et-cal-pt')) return;
    const [px, py] = CAL_POINTS[cal.order[cal.i]], x = px * innerWidth, y = py * innerHeight;
    train(x, y);
    cal.n++;
    pt.style.setProperty('--p', cal.n / CLICKS);
    pt.classList.remove('hit'); void pt.offsetWidth; pt.classList.add('hit');
    if (cal.n >= CLICKS) {
      cal.n = 0; cal.i++;
      if (cal.i >= cal.order.length) { startValidation(); return; }
      placePt(pt);
    }
  };
}
function placePt(pt) {
  const [px, py] = CAL_POINTS[cal.order[cal.i]];
  pt.style.left = px * 100 + '%'; pt.style.top = py * 100 + '%'; pt.style.setProperty('--p', 0);
  const c = $('#et-cal-c', cal.el); if (c) c.textContent = `${cal.i + 1} / ${cal.order.length}`;
  pt.focus({ preventScroll: true });
}
function startValidation() {
  cal.step = 'validate'; cal.v = 0; cal.res = [];
  cal.el.innerHTML = `<div class="et-cal-hint">Paso 3 de 3 · <strong>mira fijamente el punto</strong> sin hacer clic · comprobamos la precisión <span id="et-cal-c">1 / ${VAL_POINTS.length}</span></div><div class="et-cal-pt val"><span class="et-cal-ring"></span><span class="et-cal-core"></span></div>`;
  cal.el.onclick = null;
  showDot(true);
  nextVal();
}
function nextVal() {
  const pt = $('.et-cal-pt', cal.el), [px, py] = VAL_POINTS[cal.v];
  pt.style.left = px * 100 + '%'; pt.style.top = py * 100 + '%';
  $('#et-cal-c', cal.el).textContent = `${cal.v + 1} / ${VAL_POINTS.length}`;
  pt.classList.remove('count'); void pt.offsetWidth; pt.classList.add('count');
  const tx = px * innerWidth, ty = py * innerHeight, got = [];
  const t0 = performance.now();
  if (cal.off) cal.off();
  cal.off = onRaw((p) => {
    moveDot(p);
    const t = performance.now() - t0;
    if (p && t > 700) got.push(p);   // los primeros 700 ms el ojo aún está llegando al punto
    if (t > 2300) {
      cal.off(); cal.off = null;
      cal.res.push({ tx, ty, got });
      cal.v++;
      if (cal.v < VAL_POINTS.length) nextVal(); else showCalResult();
    }
  });
}
function showCalResult() {
  hideDot();
  const per = cal.res.map((r) => {
    if (!r.got.length) return null;
    const mx = r.got.reduce((a, p) => a + p[0], 0) / r.got.length, my = r.got.reduce((a, p) => a + p[1], 0) / r.got.length;
    const err = r.got.reduce((a, p) => a + Math.hypot(p[0] - r.tx, p[1] - r.ty), 0) / r.got.length;
    const prec = Math.sqrt(r.got.reduce((a, p) => a + (p[0] - mx) ** 2 + (p[1] - my) ** 2, 0) / r.got.length);
    return { err, prec, n: r.got.length };
  }).filter(Boolean);
  const err = per.length ? Math.round(per.reduce((a, p) => a + p.err, 0) / per.length) : null;
  const prec = per.length ? Math.round(per.reduce((a, p) => a + p.prec, 0) / per.length) : null;
  const diag = Math.hypot(innerWidth, innerHeight);
  const q = err == null ? 'sin datos' : err < 120 ? 'buena' : err < 200 ? 'aceptable' : 'baja';
  const calib = { err, prec, errPct: err != null ? Math.round(err / diag * 1000) / 10 : null, quality: q, points: CAL_POINTS.length, clicks: CLICKS, screen: { w: innerWidth, h: innerHeight }, at: Date.now() };
  tracker.calibrated = err != null; tracker.lastCalib = calib;
  cal.el.innerHTML = `<div class="et-cal-card">
    <h2>${icon(q === 'baja' || err == null ? 'alert' : 'check', 20)}Calibración ${err == null ? 'sin datos' : q}</h2>
    ${err == null ? '<p>No se detectó el rostro durante la validación. Revisa la luz y la posición y vuelve a calibrar.</p>' : `
    <div class="et-cal-stats">
      <div><span>Error medio</span><strong>${err} px</strong><small>${calib.errPct} % de la diagonal</small></div>
      <div><span>Dispersión</span><strong>${prec} px</strong><small>estabilidad del punto</small></div>
      <div><span>Calidad</span><strong class="q-${q}">${q}</strong><small>&lt; 120 px buena · &lt; 200 aceptable</small></div>
    </div>
    <p class="muted" style="margin:0">Con webcam, la precisión típica es de 100–200 px: suficiente para analizar zonas (paneles, listas, lector), no palabras sueltas.</p>`}
    <div class="et-row" style="justify-content:center"><button type="button" class="btn" data-a="cancel">Cancelar</button><button type="button" class="btn" data-a="again">Recalibrar</button>
      ${err != null ? `<button type="button" class="btn btn-primary btn-lg" data-a="ok">Empezar a grabar</button>` : ''}</div></div>`;
  cal.el.onclick = (e) => {
    const b = e.target.closest('[data-a]'); if (!b) return;
    if (b.dataset.a === 'cancel') cancelCal();
    else if (b.dataset.a === 'again') { showCamera(true, 'center'); paintPose(); }
    else if (b.dataset.a === 'ok') {
      const meta = cal.meta; cal.el.remove(); cal = null; document.removeEventListener('keydown', calKey, true);
      beginSession({ ...meta, source: 'webgazer', calib }); afterBegin();
    }
  };
}

// ======================================================================
// Punto de mirada y barra de grabación
// ======================================================================
let dot = null, dock = null, dockT = 0;
function showDot(force) { dot.classList.toggle('hidden', !(force || prefs.showDot)); }
function hideDot() { dot.classList.add('hidden'); }
function moveDot(p) { if (p) { dot.style.transform = `translate(${p.x != null ? p.x : p[0]}px, ${p.y != null ? p.y : p[1]}px)`; dot.classList.remove('lost'); } else dot.classList.add('lost'); }

function paintDock() {
  const st = tracker.state, s = tracker.session;
  const on = (st === 'recording' || st === 'paused') && s;
  dock.classList.toggle('hidden', !on);
  clearInterval(dockT);
  if (!on) return;
  // estructura fija: el intervalo solo cambia textos (repintar los botones haría perder clics)
  dock.innerHTML = `<span class="et-rec${st === 'paused' ? ' p' : ''}" aria-hidden="true"></span>
    <strong>${st === 'paused' ? 'En pausa' : 'Grabando'}</strong><span class="et-clock"></span>
    <span class="et-face" title="Estado del seguimiento"></span>
    <span class="muted et-hz" title="Muestras por segundo"></span>
    <button type="button" class="btn btn-sm" data-a="${st === 'paused' ? 'resume' : 'pause'}">${st === 'paused' ? 'Reanudar' : 'Pausar'}</button>
    <button type="button" class="btn btn-sm btn-dark" data-a="stop">Detener</button>`;
  const cl = $('.et-clock', dock), fa = $('.et-face', dock), hz = $('.et-hz', dock);
  const tick = () => {
    if (!tracker.session) return;
    const ok = s.source === 'mouse' || tracker.faceOk;
    cl.textContent = clock(elapsed());
    fa.textContent = s.source === 'mouse' ? 'ratón' : ok ? 'rostro ✓' : 'sin rostro';
    fa.classList.toggle('bad', !ok);
    hz.textContent = `${st === 'paused' ? 0 : tracker.hz || 0} Hz`;
  };
  tick();
  dockT = setInterval(tick, 500);
}

// ======================================================================
// Panel de análisis
// ======================================================================
const M = { el: null, sessions: [], sel: null, view: 'all', level: 'z', tab: 'res', hmView: null, layers: { heat: true, path: false, zones: false, grid: false, clicks: false }, radius: 46, sort: ['dwell', -1], wasRec: false };

async function openModal(selId) {
  if (M.el) return;
  if (tracker.state === 'recording') { pause('análisis'); M.wasRec = true; paintDock(); } else M.wasRec = false;
  M.sessions = await db.all();
  if (selId) M.sel = selId;
  if (!M.sel || (M.sel !== 'all' && !M.sessions.some((s) => s.id === M.sel))) M.sel = M.sessions[0] ? M.sessions[0].id : null;
  M.el = h(`<div class="et-modal" role="dialog" aria-modal="true" aria-label="Análisis de atención visual"><div class="et-m-card"></div></div>`);
  document.body.appendChild(M.el);
  M.el.addEventListener('click', onModalClick);
  M.el.addEventListener('change', onModalChange);
  M.el.addEventListener('input', onModalInput);
  M.el.addEventListener('mousemove', onModalMove);
  M.el.addEventListener('mouseleave', hideTip);
  document.addEventListener('keydown', modalKey, true);
  paintModal();
}
function closeModal() {
  if (!M.el) return;
  M.el.remove(); M.el = null; hideTip();
  document.removeEventListener('keydown', modalKey, true);
  if (M.wasRec && tracker.state === 'paused') { resume(); paintDock(); }
}
function modalKey(e) { if (e.key === 'Escape') { e.preventDefault(); closeModal(); } }

function selected() { return M.sel === 'all' ? M.sessions : M.sessions.filter((s) => s.id === M.sel); }
let cache = { k: null, r: null };
function result(view = M.view, level = M.level) {
  const ss = selected(); if (!ss.length) return null;
  const k = [M.sel, view, level, ss.length, prefs.dispersion, prefs.minFix].join('·');
  if (cache.k === k) return cache.r;
  const r = aggregate(ss, { view: view === 'all' ? null : view, level });
  cache = { k, r };
  return r;
}
const viewsOf = (ss) => [...new Set(ss.flatMap((s) => s.views))];

function paintModal() {
  const card = $('.et-m-card', M.el);
  const ss = selected();
  if (!M.sessions.length) {
    card.innerHTML = `${headHtml()}<div class="et-empty">${icon('eye', 28)}<p>Aún no hay sesiones grabadas.</p><p class="muted">Abre el botón ${icon('eye', 13)} de la barra superior y empieza una sesión.</p></div>`;
    return;
  }
  const views = viewsOf(ss);
  if (M.view !== 'all' && !views.includes(M.view)) M.view = 'all';
  const TABS = [['res', 'Resumen'], ['aoi', 'Zonas (AOI)'], ['map', 'Mapa de calor'], ['seq', 'Secuencia'], ['ses', 'Sesiones']];
  card.innerHTML = `${headHtml()}
    <div class="et-m-bar">
      <label class="et-sel">Sesión <select data-m="sel">${M.sessions.length > 1 ? `<option value="all" ${M.sel === 'all' ? 'selected' : ''}>Todas las sesiones (${M.sessions.length})</option>` : ''}${M.sessions.map((s) => `<option value="${s.id}" ${s.id === M.sel ? 'selected' : ''}>${esc(s.participant)} · ${esc(s.task)} · ${fmtDate(s.started)} · ${secs(s.duration)}${s.source === 'mouse' ? ' · ratón' : ''}</option>`).join('')}</select></label>
      ${M.tab !== 'map' && M.tab !== 'ses' ? `<label class="et-sel">Vista <select data-m="view"><option value="all">Todas</option>${views.map((v) => `<option value="${v}" ${v === M.view ? 'selected' : ''}>${esc(viewLabel(v))}</option>`).join('')}</select></label>` : ''}
      ${M.tab !== 'ses' ? `<div class="seg" role="group" aria-label="Nivel de detalle"><button type="button" class="${M.level === 'z' ? 'on' : ''}" data-a="level" data-v="z">Zonas</button><button type="button" class="${M.level === 'e' ? 'on' : ''}" data-a="level" data-v="e">Elementos</button></div>` : ''}
    </div>
    <div class="et-tabs" role="tablist">${TABS.map(([k, n]) => `<button type="button" role="tab" aria-selected="${M.tab === k}" class="${M.tab === k ? 'on' : ''}" data-a="tab" data-v="${k}">${n}</button>`).join('')}</div>
    <div class="et-m-body sc" id="et-body">${bodyHtml()}</div>`;
  afterBody();
}
function headHtml() {
  return `<div class="et-m-h">${icon('eye', 18)}<h2>Análisis de atención visual</h2><span class="grow"></span>
    <button type="button" class="icon-btn ghost" data-a="close" aria-label="Cerrar (Esc)">${icon('x', 16, 2.4)}</button></div>`;
}
function bodyHtml() {
  if (M.tab === 'ses') return sessionsHtml();
  const r = result(); if (!r) return '';
  if (!r.F.length) return `<div class="et-empty">${icon('alert', 24)}<p>No hay fijaciones en esta selección.</p><p class="muted">La sesión es muy corta o no se pudo estimar la mirada.</p></div>`;
  if (M.tab === 'res') return summaryHtml(r);
  if (M.tab === 'aoi') return aoiHtml(r);
  if (M.tab === 'map') return mapHtml();
  if (M.tab === 'seq') return seqHtml(r);
  return '';
}

// ---------- Resumen ----------
function tile(label, value, sub, tip) { return `<div class="et-tile" ${tip ? `title="${esc(tip)}"` : ''}><span>${label}</span><strong>${value}</strong>${sub ? `<small>${sub}</small>` : ''}</div>`; }
function summaryHtml(r) {
  const k = r.kpi, ss = selected();
  const cal = ss.length === 1 ? ss[0].calib : null;
  const views = Object.entries(r.viewTime).sort((a, b) => b[1] - a[1]);
  const vmax = Math.max(1, ...views.map((v) => v[1]));
  const top = r.aoi.slice(0, 8), amax = Math.max(0.0001, ...top.map((a) => a.pct));
  const gmax = Math.max(1, ...r.grid), gtot = r.grid.reduce((a, b) => a + b, 0) || 1;
  return `
    <div class="et-tiles">
      ${tile('Tiempo registrado', secs(k.active), k.n ? `${k.n} sesiones` : k.paused ? `${secs(k.paused)} en pausa` : 'sin pausas')}
      ${tile('Mirada estimada', pct(k.trackedPct), `rostro perdido ${pct(k.lostPct)}`, 'Porcentaje del tiempo activo con una estimación válida de la mirada')}
      ${tile('Fijaciones', k.fixations, `${k.fixRate.toFixed(0)} por minuto`)}
      ${tile('Fijación media', ms(k.meanFix), `mediana ${ms(k.medianFix)} · ${pct(k.longFixPct)} ≥ 500 ms`, 'Duración media de las fijaciones: más alta = lectura o examen atento')}
      ${tile('Sacada media', Math.round(k.meanSac) + ' px', `${pct(k.meanSacPct, 1)} de la diagonal`, 'Distancia media entre fijaciones seguidas')}
      ${tile('Coeficiente K', (k.K >= 0 ? '+' : '') + k.K.toFixed(2), k.K > 0.15 ? 'focal (examina)' : k.K < -0.15 ? 'ambiental (explora)' : 'mixto', 'Krejtz et al. (2016): >0 atención focal, <0 atención ambiental')}
      ${tile('Dispersión de la atención', pct(k.entropyN), `entropía ${k.entropy.toFixed(2)} bits · ${k.aois} ${M.level === 'z' ? 'zonas' : 'elementos'}`, 'Entropía normalizada de la distribución del tiempo de mirada entre áreas: 0 = todo en una sola área, 100 % = reparto uniforme')}
      ${cal ? tile('Calibración', cal.err + ' px', `calidad ${cal.quality} · ${cal.errPct} % diagonal`) : tile('Fuente', ss.every((s) => s.source === 'mouse') ? 'Ratón' : 'Webcam', ss.length > 1 ? 'varias sesiones' : 'sin calibración')}
    </div>
    <div class="et-insights">${interpret(k).map(([t, s]) => `<p class="${t}">${icon(t === 'warn' ? 'alert' : 'info', 14)}<span>${esc(s)}</span></p>`).join('')}</div>
    <div class="et-cols">
      <section class="et-card"><h3>Tiempo por vista</h3>
        ${views.map(([v, t]) => barRow(viewLabel(v), t / vmax, secs(t), `${viewLabel(v)} · ${secs(t)}`)).join('')}</section>
      <section class="et-card"><h3>Dónde se miró más <span class="muted">· % del tiempo de fijación</span></h3>
        ${top.map((a) => barRow(a.label + (M.view === 'all' && a.view !== '*' ? ` · ${viewLabel(a.view)}` : ''), a.pct / amax, pct(a.pct, 1), `${a.label} · ${secs(a.dwell)} · ${a.fix} fijaciones`)).join('')}
        <button type="button" class="btn btn-sm" style="align-self:flex-start" data-a="tab" data-v="aoi">Ver todas las áreas</button></section>
      <section class="et-card"><h3>Pantalla en 3 × 3 <span class="muted">· % del tiempo</span></h3>
        <div class="et-grid3">${r.grid.map((v, i) => { const p = v / gtot, u = v / gmax; return `<div style="background:${seq(u)};color:${u > 0.55 ? '#fff' : 'var(--ink)'}" data-tip="${esc(GRID[i])} · ${pct(p, 1)}"><strong>${pct(p)}</strong><small>${GRID[i]}</small></div>`; }).join('')}</div>
        <p class="muted" style="font-size:12px;margin:0">Útil para ver si la mirada sigue un patrón en F o en Z, o si ignora un borde de la pantalla.</p></section>
    </div>`;
}
function barRow(label, u, value, tip) {
  return `<div class="et-bar" data-tip="${esc(tip)}"><span class="et-bar-l" title="${esc(label)}">${esc(label)}</span><span class="et-bar-t"><span style="width:${Math.max(1, u * 100)}%"></span></span><span class="et-bar-v">${value}</span></div>`;
}
// rampa secuencial violeta (v100 → v900)
function seq(u) {
  const a = [238, 234, 252], b = [42, 28, 115], t = Math.max(0, Math.min(1, u));
  return `rgb(${a.map((c, i) => Math.round(c + (b[i] - c) * t)).join(',')})`;
}

// ---------- Zonas (AOI) ----------
const COLS = [
  ['label', 'Área', 0], ['view', 'Vista', 0], ['dwell', 'Tiempo', 1], ['pct', '% tiempo', 1], ['fix', 'Fijaciones', 1],
  ['meanFix', 'Fij. media', 1], ['ttff', 'Primera mirada (TTFF)', 1], ['visits', 'Visitas', 1], ['revisits', 'Revisitas', 1], ['first', 'Orden', 1]
];
function aoiHtml(r) {
  const [sk, dir] = M.sort;
  const rows = r.aoi.slice().sort((a, b) => { const x = a[sk], y = b[sk]; return (typeof x === 'string' ? x.localeCompare(y) : (x == null ? Infinity : x) - (y == null ? Infinity : y)) * dir; });
  const pmax = Math.max(0.0001, ...rows.map((a) => a.pct));
  return `<p class="muted et-lead">Cada fila es un área de interés (${M.level === 'z' ? 'zona de la pantalla' : 'elemento concreto'}). <strong>TTFF</strong>: tiempo desde que se entra en la vista hasta la primera fijación en el área (cuánto tarda en captar la atención). <strong>Revisitas</strong>: veces que la mirada vuelve después de salir.</p>
    <div class="et-table-w"><table class="et-table">
      <thead><tr>${COLS.map(([k, n, num]) => `<th class="${num ? 'num' : ''}"><button type="button" data-a="sort" data-v="${k}" aria-sort="${sk === k ? (dir > 0 ? 'ascending' : 'descending') : 'none'}">${n}${sk === k ? (dir > 0 ? ' ↑' : ' ↓') : ''}</button></th>`).join('')}</tr></thead>
      <tbody>${rows.map((a) => `<tr>
        <td class="et-td-l">${esc(a.label)}</td><td class="muted">${a.view === '*' ? 'Todas' : esc(viewLabel(a.view))}</td>
        <td class="num">${secs(a.dwell)}</td>
        <td class="num"><span class="et-inbar"><span style="width:${a.pct / pmax * 100}%"></span></span>${pct(a.pct, 1)}</td>
        <td class="num">${a.fix}</td><td class="num">${ms(a.meanFix)}</td><td class="num">${ms(a.ttff)}</td>
        <td class="num">${Math.round(a.visits)}</td><td class="num">${Math.round(a.revisits)}</td><td class="num">${a.first != null ? Math.round(a.first) + 'º' : '—'}</td></tr>`).join('')}</tbody>
    </table></div>
    <div class="et-row"><button type="button" class="btn btn-sm" data-a="csvAoi">${icon('download', 13)}Exportar tabla (CSV)</button><button type="button" class="btn btn-sm" data-a="csvFix">${icon('download', 13)}Exportar fijaciones (CSV)</button></div>`;
}

// ---------- Mapa de calor ----------
function hmViews() {
  const ss = selected(), views = viewsOf(ss);
  const r = result('all', 'z');
  const cnt = {}; r.F.forEach((f) => { const v = f.sv || ss[0].views[f.v]; cnt[v] = (cnt[v] || 0) + f.d; });
  return views.filter((v) => cnt[v]).sort((a, b) => cnt[b] - cnt[a]);
}
function mapHtml() {
  const vs = hmViews();
  if (!M.hmView || !vs.includes(M.hmView)) M.hmView = vs[0];
  const L = M.layers;
  const lay = (k, n) => `<label class="et-chk"><input type="checkbox" data-layer="${k}" ${L[k] ? 'checked' : ''}>${n}</label>`;
  return `<div class="et-map-bar">
      <div class="et-vtabs" role="tablist" aria-label="Vista">${vs.map((v) => `<button type="button" class="${v === M.hmView ? 'on' : ''}" data-a="hmv" data-v="${v}">${esc(viewLabel(v))}</button>`).join('')}</div>
      <span class="grow"></span>
      ${lay('heat', 'Mapa de calor')}${lay('path', 'Recorrido')}${lay('zones', M.level === 'z' ? 'Zonas %' : 'Elementos %')}${lay('grid', '3 × 3')}${lay('clicks', 'Clics')}
      <label class="et-chk" title="Radio del mapa de calor">Radio <input type="range" min="20" max="90" value="${M.radius}" data-m="radius" style="width:80px"></label>
    </div>
    <div class="et-map-wrap" id="et-map-wrap"><canvas id="et-map"></canvas></div>
    <div class="et-map-f">
      <span class="et-legend"><span>menos</span><span class="et-ramp" style="background:${RAMP_CSS}"></span><span>más tiempo de mirada</span></span>
      <span class="muted" id="et-map-note"></span><span class="grow"></span>
      <button type="button" class="btn btn-primary btn-sm" data-a="overlay">${icon('eye', 13)}Superponer en la interfaz real</button>
    </div>`;
}
function mapData(view) {
  const ss = selected(), r = result(view, M.level);
  const F = r.F.filter((f) => (f.sv ? f.sv === view : true));
  const clicks = ss.flatMap((s) => s.clicks.filter((c) => s.views[c[3]] === view).map((c) => ({ x: c[1] / 10000, y: c[2] / 10000 })));
  const withL = ss.filter((s) => s.layouts && s.layouts[view]).sort((a, b) => b.started - a.started);
  const layout = withL.length ? withL[0].layouts[view] : null;
  const pctOf = {}; r.aoi.forEach((a) => { pctOf[a.key] = a; });
  return { r, F, clicks, layout, pctOf, ss, view };
}
let mapHit = [];
function drawMap() {
  if (!M.el) return;
  const cv = $('#et-map', M.el), wrap = $('#et-map-wrap', M.el); if (!cv || !M.hmView) return;
  const d = mapData(M.hmView);
  const sw = d.layout ? d.layout.w : d.ss[0].screen.w, sh = d.layout ? d.layout.h : d.ss[0].screen.h;
  const maxW = wrap.clientWidth - 2, maxH = Math.max(260, wrap.clientHeight - 2);
  const k = Math.min(maxW / sw, maxH / sh), w = Math.round(sw * k), hh = Math.round(sh * k);
  const dpr = devicePixelRatio || 1;
  cv.width = w * dpr; cv.height = hh * dpr; cv.style.width = w + 'px'; cv.style.height = hh + 'px';
  const g = cv.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0);
  drawWireframe(g, w, hh, d.layout, labelOf);
  paintLayers(g, w, hh, d, k);
  const rects = d.layout ? (M.level === 'z' ? d.layout.z : d.layout.e).map((o) => ({ k: o.k, x: o.b[0] * w, y: o.b[1] * hh, w: o.b[2] * w, h: o.b[3] * hh })) : [];
  mapHit = rects.map((r) => ({ ...r, a: d.pctOf[r.k] }));
  const note = $('#et-map-note', M.el);
  if (note) note.textContent = `${d.F.length} fijaciones · ${secs(d.F.reduce((a, f) => a + f.d, 0))}${d.layout ? ` · maqueta a ${d.layout.w}×${d.layout.h}` : ' · sin maqueta guardada'}`;
}
// capas comunes al panel y a la superposición en vivo · k = escala respecto a la pantalla grabada
function paintLayers(g, w, hh, d, k, liveRectsList) {
  const L = M.layers;
  if (L.zones) {
    const rects = liveRectsList || (d.layout ? (M.level === 'z' ? d.layout.z : d.layout.e).map((o) => ({ k: o.k, x: o.b[0] * w, y: o.b[1] * hh, w: o.b[2] * w, h: o.b[3] * hh })) : []);
    drawZones(g, rects.map((r) => ({ ...r, label: labelOf(r.k) })), (key) => (d.pctOf[key] ? d.pctOf[key].pct : 0));
  }
  if (L.heat && d.F.length) {
    const tmp = document.createElement('canvas');
    drawHeat(tmp, w, hh, d.F.map((f) => ({ x: f.x, y: f.y, w: f.d })), { r: M.radius * Math.max(0.35, k) });
    g.drawImage(tmp, 0, 0, w, hh);
  }
  if (L.grid) {
    const tot = d.F.reduce((a, f) => a + f.d, 0) || 1, cells = new Array(9).fill(0);
    d.F.forEach((f) => { cells[Math.min(2, Math.floor(f.y * 3)) * 3 + Math.min(2, Math.floor(f.x * 3))] += f.d; });
    g.save(); g.strokeStyle = 'rgba(27,31,42,.55)'; g.lineWidth = 1; g.setLineDash([6, 5]);
    [1, 2].forEach((i) => { g.beginPath(); g.moveTo(w * i / 3, 0); g.lineTo(w * i / 3, hh); g.moveTo(0, hh * i / 3); g.lineTo(w, hh * i / 3); g.stroke(); });
    g.setLineDash([]); g.font = '700 13px Inter, system-ui, sans-serif'; g.textAlign = 'right'; g.textBaseline = 'bottom';
    cells.forEach((c, i) => { const x = (i % 3 + 1) * w / 3 - 8, y = (Math.floor(i / 3) + 1) * hh / 3 - 6, t = pct(c / tot); g.fillStyle = 'rgba(255,255,255,.9)'; const tw = g.measureText(t).width; g.fillRect(x - tw - 6, y - 18, tw + 12, 20); g.fillStyle = '#1B1F2A'; g.fillText(t, x, y); });
    g.restore();
  }
  if (L.path) {
    // con varias sesiones el recorrido se dibuja solo para la más reciente (mezclarlas no tiene sentido)
    const one = d.r.multi ? d.r.multi[0].F.filter((f) => d.r.multi[0].s.views[f.v] === d.view) : d.F;
    drawScanpath(g, w, hh, one, { max: 80 });
  }
  if (L.clicks) {
    g.save();
    d.clicks.forEach((c) => { const x = c.x * w, y = c.y * hh; g.strokeStyle = '#1B1F2A'; g.lineWidth = 2; g.beginPath(); g.moveTo(x - 6, y - 6); g.lineTo(x + 6, y + 6); g.moveTo(x + 6, y - 6); g.lineTo(x - 6, y + 6); g.stroke(); });
    g.restore();
  }
}

// ---------- Secuencia ----------
function seqHtml(r) {
  const single = !r.multi;
  const top = r.aoi.slice(0, 10).map((a) => a.key);
  const T = top.length;
  // matriz de transiciones
  const tr = r.trans, mx = Math.max(1, ...top.flatMap((a) => top.map((b) => (tr[a] && tr[a][b]) || 0)));
  const flat = []; Object.keys(tr).forEach((a) => Object.keys(tr[a]).forEach((b) => flat.push([a, b, tr[a][b]])));
  flat.sort((x, y) => y[2] - x[2]);
  return `${single ? `<section class="et-card"><h3>Línea de tiempo <span class="muted">· cada barra es una fijación; las franjas grises son pérdidas de seguimiento o pausas</span></h3><div id="et-tl"></div></section>`
      : `<p class="et-lead muted">${icon('info', 13)} La línea de tiempo se muestra por sesión: elige una en el selector de arriba.</p>`}
    <div class="et-cols">
      <section class="et-card" style="flex:1.4 1 0"><h3>Transiciones entre áreas <span class="muted">· de la fila a la columna</span></h3>
        ${T < 2 ? '<p class="muted">Hacen falta al menos dos áreas.</p>' : `<div class="et-mx-w"><table class="et-mx"><thead><tr><th></th>${top.map((b, j) => `<th title="${esc(labelOf(b))}">${j + 1}</th>`).join('')}</tr></thead>
        <tbody>${top.map((a, i) => `<tr><th title="${esc(labelOf(a))}"><span>${i + 1}</span> ${esc(labelOf(a))}</th>${top.map((b) => { const c = (tr[a] && tr[a][b]) || 0, u = c / mx; return `<td style="background:${c ? seq(0.08 + u * 0.92) : 'transparent'};color:${u > 0.5 ? '#fff' : 'var(--ink)'}" data-tip="${esc(labelOf(a))} → ${esc(labelOf(b))} · ${c} ${c === 1 ? 'vez' : 'veces'}">${a === b ? '·' : c || ''}</td>`; }).join('')}</tr>`).join('')}</tbody></table></div>`}
        <p class="muted" style="font-size:12px;margin:0">Entropía de transición: <strong>${r.kpi.transEntropy.toFixed(2)} bits</strong> (${pct(r.kpi.transEntropyN)} del máximo). Baja = recorrido predecible y ordenado; alta = la mirada salta sin patrón claro.</p></section>
      <section class="et-card"><h3>Recorridos más frecuentes</h3>
        ${flat.slice(0, 8).map(([a, b, c]) => `<div class="et-path"><span>${esc(labelOf(a))}</span>${icon('right', 13)}<span>${esc(labelOf(b))}</span><strong>${c}</strong></div>`).join('') || '<p class="muted">Sin transiciones.</p>'}</section>
    </div>`;
}
function drawTimeline() {
  if (!M.el) return;
  const host = $('#et-tl', M.el); if (!host) return;
  const r = result(); if (r.multi) return;
  const s = r.s, top = r.aoi.slice(0, 10).map((a) => a.key), rowOf = {}; top.forEach((k, i) => { rowOf[k] = i; });
  const W = Math.max(600, host.clientWidth), LW = 190, PW = W - LW - 10, RH = 18, rows = top.length;
  const H = 34 + rows * (RH + 4) + 22, D = Math.max(1, s.duration), x = (t) => LW + t / D * PW;
  const key = (f) => s.keys[M.level === 'z' ? f.z : f.e];
  let svg = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Línea de tiempo de fijaciones">`;
  // vistas
  s.visits.forEach(([t, v], i) => {
    const t1 = i + 1 < s.visits.length ? s.visits[i + 1][0] : D, vx = x(t), vw = Math.max(1, x(t1) - vx);
    svg += `<rect x="${vx}" y="4" width="${vw}" height="20" rx="3" fill="${i % 2 ? '#E3E6EE' : '#EEEAFC'}" data-tip="${esc(viewLabel(s.views[v]))} · ${secs(t1 - t)}"/>`;
    if (vw > 50) svg += `<text x="${vx + 6}" y="18" font-size="11" font-weight="600" fill="#3D4354" pointer-events="none">${esc(viewLabel(s.views[v]))}</text>`;
  });
  svg += `<text x="0" y="18" font-size="11" font-weight="700" fill="#3D4354">Vista</text>`;
  // pérdidas
  s.gaps.forEach(([a, b, why]) => { svg += `<rect x="${x(a)}" y="30" width="${Math.max(1, x(b) - x(a))}" height="${rows * (RH + 4)}" fill="rgba(138,144,160,.16)" data-tip="${why === 'cara' ? 'Rostro no detectado' : why === 'oculta' ? 'Pestaña oculta' : 'Pausa'} · ${secs(b - a)}"/>`; });
  top.forEach((k, i) => {
    const y = 32 + i * (RH + 4);
    svg += `<text x="0" y="${y + 13}" font-size="11" fill="#1B1F2A">${esc(trunc(labelOf(k), 28))}</text><line x1="${LW}" x2="${W - 10}" y1="${y + RH / 2}" y2="${y + RH / 2}" stroke="#EEF0F4"/>`;
  });
  r.F.forEach((f) => {
    const i = rowOf[key(f)]; if (i === undefined) return;
    const y = 32 + i * (RH + 4);
    svg += `<rect x="${x(f.t)}" y="${y + 2}" width="${Math.max(2, x(f.t + f.d) - x(f.t))}" height="${RH - 4}" rx="2" fill="#3E2A9E" data-tip="${esc(labelOf(key(f)))} · ${Math.round(f.d)} ms · en ${secs(f.t)}"/>`;
  });
  // eje
  const ty = H - 6, step = niceStep(D);
  for (let t = 0; t <= D; t += step) svg += `<text x="${x(t)}" y="${ty}" font-size="10" fill="#5A6072" text-anchor="middle">${clock(t)}</text>`;
  host.innerHTML = svg + '</svg>';
}
function niceStep(D) { const c = [5, 10, 15, 30, 60, 120, 300, 600, 1200].map((s) => s * 1000); return c.find((s) => D / s <= 10) || 1800000; }
const trunc = (s, n) => (s.length > n ? s.slice(0, n - 1) + '…' : s);

// ---------- Sesiones ----------
function sessionsHtml() {
  return `<p class="muted et-lead">Las sesiones se guardan en este navegador (IndexedDB). Exporta el JSON para juntar participantes de varios equipos e impórtalo aquí para analizarlos juntos («Todas las sesiones»).</p>
    <div class="et-row">
      <button type="button" class="btn btn-sm" data-a="expAll">${icon('download', 13)}Exportar todas (JSON)</button>
      <label class="btn btn-sm" style="cursor:pointer">${icon('plus', 13)}Importar JSON<input type="file" accept=".json,application/json" data-m="import" hidden multiple></label>
      <span class="grow"></span>
      <button type="button" class="btn btn-sm" data-a="delAll">${icon('trash', 13)}Borrar todas</button>
    </div>
    <div class="et-table-w"><table class="et-table"><thead><tr><th>Participante</th><th>Tarea</th><th>Fecha</th><th class="num">Duración</th><th>Fuente</th><th class="num">Muestras</th><th class="num">Calibración</th><th>Vistas</th><th></th></tr></thead>
    <tbody>${M.sessions.map((s) => `<tr class="${s.id === M.sel ? 'sel' : ''}">
      <td class="et-td-l">${esc(s.participant)}</td><td>${esc(s.task)}</td><td>${fmtDate(s.started)}</td><td class="num">${secs(s.duration)}</td>
      <td>${s.source === 'mouse' ? 'Ratón (simulación)' : 'Webcam'}</td><td class="num">${s.s.length}</td>
      <td class="num">${s.calib && s.calib.err != null ? `${s.calib.err} px · ${s.calib.quality}` : '—'}</td>
      <td class="muted">${s.views.map(viewLabel).join(', ')}</td>
      <td style="white-space:nowrap"><button type="button" class="btn btn-sm" data-a="pick" data-v="${s.id}">Analizar</button>
        <button type="button" class="icon-btn ghost" data-a="exp" data-v="${s.id}" title="Exportar JSON" aria-label="Exportar JSON">${icon('download', 14)}</button>
        <button type="button" class="icon-btn ghost" data-a="del" data-v="${s.id}" title="Borrar" aria-label="Borrar sesión">${icon('trash', 14)}</button></td></tr>`).join('')}</tbody></table></div>
    <details class="et-adv"><summary>Parámetros del análisis</summary>
      <div class="et-row" style="margin-top:8px">
        <label class="et-f" style="width:220px"><span>Umbral de dispersión (px)</span><input type="number" min="30" max="300" step="10" value="${prefs.dispersion}" data-m="disp"></label>
        <label class="et-f" style="width:220px"><span>Duración mínima de fijación (ms)</span><input type="number" min="60" max="400" step="10" value="${prefs.minFix}" data-m="minfix"></label>
      </div>
      <p class="muted" style="font-size:12px">Algoritmo I-DT (Salvucci y Goldberg, 2000). Con webcam conviene un umbral amplio (80–120 px) porque la estimación tiene ruido.</p>
    </details>`;
}

function afterBody() {
  if (M.tab === 'map') requestAnimationFrame(drawMap);
  if (M.tab === 'seq') requestAnimationFrame(drawTimeline);
}

// ---------- eventos del panel ----------
async function onModalClick(e) {
  if (e.target === M.el) { closeModal(); return; }
  const b = e.target.closest('[data-a]'); if (!b) return;
  const a = b.dataset.a, v = b.dataset.v;
  if (a === 'close') closeModal();
  else if (a === 'tab') { M.tab = v; paintModal(); }
  else if (a === 'level') { M.level = v; paintModal(); }
  else if (a === 'sort') { M.sort = M.sort[0] === v ? [v, -M.sort[1]] : [v, ['label', 'view', 'ttff', 'first'].includes(v) ? 1 : -1]; paintModal(); }
  else if (a === 'hmv') { M.hmView = v; paintModal(); }
  else if (a === 'pick') { M.sel = v; M.tab = 'res'; paintModal(); }
  else if (a === 'overlay') { const view = M.hmView; closeModal(); openOverlay(view); }
  else if (a === 'csvAoi') exportAoiCsv();
  else if (a === 'csvFix') exportFixCsv();
  else if (a === 'exp') { const s = M.sessions.find((x) => x.id === v); download(`eyetracking_${s.participant}_${s.id}.json`, JSON.stringify(s), 'application/json'); }
  else if (a === 'expAll') download(`eyetracking_sesiones_${new Date().toISOString().slice(0, 10)}.json`, JSON.stringify(M.sessions), 'application/json');
  else if (a === 'del') {
    const s = M.sessions.find((x) => x.id === v);
    if (!confirm(`¿Borrar la sesión de ${s.participant} (${fmtDate(s.started)})? No se puede deshacer.`)) return;
    await db.del(v); M.sessions = await db.all(); if (M.sel === v) M.sel = M.sessions[0] ? M.sessions[0].id : null; cache.k = null; paintModal();
  } else if (a === 'delAll') {
    if (!confirm(`¿Borrar las ${M.sessions.length} sesiones guardadas en este navegador? No se puede deshacer. Exporta antes el JSON si lo necesitas.`)) return;
    await db.clear(); M.sessions = []; M.sel = null; cache.k = null; paintModal();
  }
}
async function onModalChange(e) {
  const t = e.target;
  if (t.dataset.m === 'sel') { M.sel = t.value; paintModal(); }
  else if (t.dataset.m === 'view') { M.view = t.value; paintModal(); }
  else if (t.dataset.layer) { M.layers[t.dataset.layer] = t.checked; drawMap(); }
  else if (t.dataset.m === 'disp') { savePrefs({ dispersion: Math.max(30, Math.min(300, +t.value || 100)) }); cache.k = null; }
  else if (t.dataset.m === 'minfix') { savePrefs({ minFix: Math.max(60, Math.min(400, +t.value || 100)) }); cache.k = null; }
  else if (t.dataset.m === 'import') {
    let n = 0;
    for (const f of t.files) {
      try {
        const data = JSON.parse(await f.text());
        for (const s of (Array.isArray(data) ? data : [data])) if (s && s.id && Array.isArray(s.s) && s.screen) { await db.put(s); n++; }
      } catch (err) { toast(`No se pudo leer ${esc(f.name)}`, { icon: 'alert' }); }
    }
    M.sessions = await db.all(); cache.k = null; paintModal();
    if (n) toast(`${n} sesión${n > 1 ? 'es' : ''} importada${n > 1 ? 's' : ''}`, { icon: 'check', ms: 3000 });
  }
}
function onModalInput(e) { if (e.target.dataset.m === 'radius') { M.radius = +e.target.value; drawMap(); } }

// tooltip
let tip = null;
function showTip(x, y, html) {
  if (!tip) { tip = h('<div class="et-tip" role="tooltip"></div>'); document.body.appendChild(tip); }
  tip.innerHTML = html; tip.style.display = 'block';
  const r = tip.getBoundingClientRect();
  tip.style.left = Math.min(innerWidth - r.width - 8, x + 14) + 'px'; tip.style.top = Math.max(8, y - r.height - 10) + 'px';
}
function hideTip() { if (tip) tip.style.display = 'none'; }
function onModalMove(e) {
  const t = e.target.closest && e.target.closest('[data-tip]');
  if (t) { showTip(e.clientX, e.clientY, esc(t.dataset.tip)); return; }
  if (e.target.id === 'et-map') {
    const rc = e.target.getBoundingClientRect(), x = e.clientX - rc.left, y = e.clientY - rc.top;
    const hits = mapHit.filter((r) => x >= r.x && y >= r.y && x <= r.x + r.w && y <= r.y + r.h).sort((a, b) => a.w * a.h - b.w * b.h);
    const hit = hits[0];
    if (hit) {
      const a = hit.a;
      showTip(e.clientX, e.clientY, `<strong>${esc(labelOf(hit.k))}</strong>${a ? `<br>${pct(a.pct, 1)} del tiempo · ${secs(a.dwell)}<br>${a.fix} fijaciones · TTFF ${ms(a.ttff)}` : '<br><span style="opacity:.7">sin fijaciones</span>'}`);
      return;
    }
  }
  hideTip();
}

// ---------- exportación CSV ----------
const csv = (rows) => '﻿' + rows.map((r) => r.map((c) => { const s = c == null ? '' : String(c); return /[";\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; }).join(';')).join('\n');
function exportAoiCsv() {
  const r = result();
  const rows = [['area', 'nivel', 'vista', 'tiempo_ms', 'pct_tiempo', 'fijaciones', 'fijacion_media_ms', 'ttff_ms', 'visitas', 'revisitas', 'orden_primera']];
  r.aoi.forEach((a) => rows.push([a.label, a.level === 'z' ? 'zona' : 'elemento', a.view === '*' ? 'todas' : a.view, Math.round(a.dwell), (a.pct * 100).toFixed(2), a.fix, Math.round(a.meanFix), a.ttff == null ? '' : Math.round(a.ttff), Math.round(a.visits), Math.round(a.revisits), a.first == null ? '' : Math.round(a.first)]));
  download(`aoi_${M.sel}_${M.level === 'z' ? 'zonas' : 'elementos'}.csv`, csv(rows), 'text/csv');
}
function exportFixCsv() {
  const rows = [['sesion', 'participante', 'tarea', 'vista', 'inicio_ms', 'duracion_ms', 'x_px', 'y_px', 'zona', 'elemento']];
  selected().forEach((s) => {
    const r = aggregate([s], { level: 'z' });
    r.F.forEach((f) => rows.push([s.id, s.participant, s.task, s.views[f.v], f.t, Math.round(f.d), Math.round(f.x * s.screen.w), Math.round(f.y * s.screen.h), labelOf(s.keys[f.z]), labelOf(s.keys[f.e])]));
  });
  download(`fijaciones_${M.sel}.csv`, csv(rows), 'text/csv');
}

// ======================================================================
// Superposición sobre la interfaz real
// ======================================================================
const OV = { on: false, cv: null, bar: null };
function openOverlay(view) {
  OV.on = true;
  if (!OV.cv) {
    OV.cv = h('<canvas class="et-ov" aria-hidden="true"></canvas>'); document.body.appendChild(OV.cv);
    OV.bar = h('<div class="et-ovbar" role="toolbar" aria-label="Superposición de la mirada"></div>'); document.body.appendChild(OV.bar);
    OV.bar.addEventListener('change', (e) => { const t = e.target; if (t.dataset.layer) { M.layers[t.dataset.layer] = t.checked; drawOverlay(); } });
    OV.bar.addEventListener('click', (e) => { const b = e.target.closest('[data-a]'); if (!b) return; if (b.dataset.a === 'close') closeOverlay(); if (b.dataset.a === 'back') { closeOverlay(); openModal(); } });
  }
  OV.cv.classList.remove('hidden'); OV.bar.classList.remove('hidden');
  const target = view.startsWith('lectura') ? 'lectura' : view.startsWith('evaluar') ? 'evaluar' : view;
  if (!location.hash.startsWith('#/' + target)) location.hash = '#/' + target;
  setTimeout(drawOverlay, 450);
}
function closeOverlay() { OV.on = false; if (OV.cv) { OV.cv.classList.add('hidden'); OV.bar.classList.add('hidden'); } }
function drawOverlay() {
  if (!OV.on) return;
  const view = getView(), ss = selected();
  const W = innerWidth, H = innerHeight;
  const d = ss.length ? mapData(view) : null;
  const L = M.layers;
  const src = ss[0] ? ss[0].screen : { w: W, h: H };
  const mismatch = Math.abs(src.w - W) > 40 || Math.abs(src.h - H) > 40;
  OV.bar.innerHTML = `${icon('eye', 15)}<strong>${esc(viewLabel(view))}</strong><span class="muted">${d ? `${d.F.length} fijaciones` : ''}${M.sel === 'all' ? ' · todas las sesiones' : ''}</span>
    ${[['heat', 'Calor'], ['path', 'Recorrido'], ['zones', 'Zonas %'], ['clicks', 'Clics']].map(([k, n]) => `<label class="et-chk"><input type="checkbox" data-layer="${k}" ${L[k] ? 'checked' : ''}>${n}</label>`).join('')}
    ${mismatch ? `<span class="et-warn" title="La sesión se grabó con la ventana a ${src.w}×${src.h}; ahora mide ${W}×${H}">${icon('alert', 13)}tamaño distinto</span>` : ''}
    <button type="button" class="btn btn-sm" data-a="back">Volver al análisis</button><button type="button" class="icon-btn ghost" data-a="close" aria-label="Cerrar superposición">${icon('x', 14, 2.4)}</button>`;
  const dpr = devicePixelRatio || 1;
  OV.cv.width = W * dpr; OV.cv.height = H * dpr; OV.cv.style.width = W + 'px'; OV.cv.style.height = H + 'px';
  const g = OV.cv.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
  if (!d || !d.F.length) { OV.bar.querySelector('.muted').textContent = 'sin fijaciones en esta vista'; return; }
  const live = L.zones ? liveRects(view, M.level).filter((r) => !r.k.includes('Herramienta de eye tracking')) : null;
  paintLayers(g, W, H, d, W / src.w, live);
}

// ======================================================================
// Montaje
// ======================================================================
export function mountEyeTracking(opts) {
  getView = opts.getView;
  tracker.init({ getView });
  dot = h('<div class="et-dot hidden" aria-hidden="true"></div>'); document.body.appendChild(dot);
  dock = h('<div class="et-dock hidden" role="status" aria-label="Grabación de la mirada"></div>'); document.body.appendChild(dock);
  dock.addEventListener('click', (e) => {
    const b = e.target.closest('[data-a]'); if (!b) return;
    if (b.dataset.a === 'pause') pause(); else if (b.dataset.a === 'resume') resume(); else if (b.dataset.a === 'stop') stopFlow();
  });
  tracker.on((type, data) => {
    if (type === 'state') { syncTop(); paintDock(); if (pop) paintPop(); }
    if (type === 'gaze' && (tracker.state === 'recording' || tracker.state === 'paused') && prefs.showDot) { dot.classList.remove('hidden'); moveDot(data); }
  });
  addEventListener('hashchange', () => { if (OV.on) setTimeout(drawOverlay, 450); });
  addEventListener('resize', () => { if (OV.on) drawOverlay(); if (M.el && M.tab === 'map') drawMap(); if (M.el && M.tab === 'seq') drawTimeline(); });
  addEventListener('beforeunload', (e) => { if (tracker.session) { e.preventDefault(); e.returnValue = ''; } });
}
// la vista de Lectura cambia de maqueta entre Ficha y Tabla sin cambiar de ruta: se redibuja la superposición
export function viewChanged() { if (OV.on) setTimeout(drawOverlay, 300); }
