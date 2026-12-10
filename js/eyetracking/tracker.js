// Captura de la mirada.
// Fuente principal: WebGazer.js (Brown HCI, GPL-3.0) — estima la mirada con la webcam, todo en el navegador:
// el vídeo nunca sale del equipo; solo se guardan coordenadas de pantalla.
// Fuente alternativa: «simulación con ratón» (la posición del puntero hace de mirada) para probar sin cámara.
import { resolve, snapshot } from './aoi.js';
import { db, prefs } from './db.js';

const RATE = 33;            // ms entre muestras guardadas (≈ 30 Hz)
const LOST_MS = 250;        // sin cara durante más de esto → intervalo de pérdida de seguimiento
const SNAP_EVERY = 5000;    // ms · se refresca la maqueta de la vista actual
const SAVE_EVERY = 10000;   // ms · autoguardado de la sesión en curso

let getView = () => 'inicio';
const subs = new Set();
const emit = (type, data) => subs.forEach((f) => f(type, data));

export const tracker = {
  state: 'idle',            // idle | loading | ready | calibrating | recording | paused
  session: null,
  calibrated: false,        // el modelo de WebGazer ya tiene datos de calibración en esta página
  lastCalib: null,
  gaze: null,               // último punto suavizado { x, y } (para el punto en pantalla)
  faceOk: false,
  hz: 0,
  error: null,
  on(f) { subs.add(f); return () => subs.delete(f); },
  init(opts) { getView = opts.getView; },
  setState(s) { this.state = s; emit('state', s); }
};

// ---------- WebGazer ----------
let wgReady = false, wgRunning = false;
const listeners = new Set();   // reciben (x, y) crudos o null (sin cara)

function loadScript(src) {
  return new Promise((res, rej) => {
    const s = document.createElement('script');
    s.src = src; s.async = true; s.onload = res; s.onerror = () => rej(new Error('No se pudo cargar ' + src));
    document.head.appendChild(s);
  });
}

export async function startCamera() {
  if (wgRunning) return;
  tracker.setState('loading');
  try {
    if (!window.webgazer) {
      try { await loadScript('vendor/webgazer.js'); } catch (e) { await loadScript('https://cdn.jsdelivr.net/npm/webgazer@3.5.3/dist/webgazer.js'); }
    }
    const wg = window.webgazer;
    if (!wgReady) {
      wg.params.showVideoPreview = true;
      wg.params.camConstraints = { video: { width: { min: 320, ideal: 640, max: 1280 }, height: { min: 240, ideal: 480, max: 720 }, facingMode: 'user' } };
      wg.setRegression('ridge').saveDataAcrossSessions(false).setGazeListener((d) => {
        if (!wgRunning) return;
        const p = d ? [d.x, d.y] : null;
        listeners.forEach((f) => f(p));
      });
      wgReady = true;
    }
    await wg.begin();
    wg.showPredictionPoints(false).applyKalmanFilter(true).removeMouseEventListeners();
    wgRunning = true;
    tracker.error = null;
    tracker.setState('ready');
  } catch (e) {
    tracker.error = e && e.name === 'NotAllowedError' ? 'Permiso de cámara denegado.' : e && e.name === 'NotFoundError' ? 'No se encontró ninguna cámara.' : (e && e.message) || 'No se pudo iniciar la cámara.';
    tracker.setState('idle');
    throw e;
  }
}

export function stopCamera() {
  const wg = window.webgazer;
  if (!wg || !wgRunning) return;
  wgRunning = false;
  try {
    const v = document.getElementById('webgazerVideoFeed');
    if (v && v.srcObject) v.srcObject.getTracks().forEach((t) => t.stop());
    wg.end();
  } catch (e) { /* */ }
}
export const cameraOn = () => wgRunning;

export function showCamera(on, where = 'corner') {
  const wg = window.webgazer; if (!wg || !wgRunning) return;
  wg.showVideoPreview(!!on);
  const c = document.getElementById('webgazerVideoContainer');
  if (c) { c.classList.toggle('et-cam-center', where === 'center'); c.classList.toggle('et-cam-corner', where !== 'center'); }
  if (where === 'center') wg.setVideoViewerSize(400, 300); else wg.setVideoViewerSize(200, 150);
}

// Entrenamiento: el usuario mira (x, y) y hace clic → se añade un ejemplo al modelo
export function train(x, y) { if (window.webgazer && wgRunning) window.webgazer.recordScreenPosition(x, y, 'click'); }
export async function clearModel() { if (window.webgazer && wgRunning) { await window.webgazer.clearData(); tracker.calibrated = false; } }

// Suscripción a la mirada cruda (calibración / validación)
export function onRaw(f) { listeners.add(f); return () => listeners.delete(f); }

// ---------- simulación con ratón ----------
let mouse = null, mouseIn = false, mouseT = 0;
function mm(e) { mouse = [e.clientX, e.clientY]; mouseIn = true; }
function ml(e) { if (!e.relatedTarget) mouseIn = false; }
function startMouse() {
  addEventListener('mousemove', mm, true); document.addEventListener('mouseout', ml, true);
  mouseT = setInterval(() => listeners.forEach((f) => f(mouseIn && mouse ? mouse : null)), RATE);
}
function stopMouse() { removeEventListener('mousemove', mm, true); document.removeEventListener('mouseout', ml, true); clearInterval(mouseT); }

// ---------- grabación ----------
let off = null, lastT = 0, lostSince = null, hiddenSince = null, pauseSince = null, snapT = 0, saveT = 0;
let ema = null, rateN = 0, rateT0 = 0, curView = null;
const now = () => performance.now();
let t0 = 0;

function idx(list, v) { let i = list.indexOf(v); if (i < 0) { list.push(v); i = list.length - 1; } return i; }
const rel = () => Math.round(now() - t0);
export const elapsed = () => (tracker.session ? rel() : 0);

function onSample(p) {
  const s = tracker.session; if (!s) return;
  const t = rel();
  // estado de la cara / punto suavizado (para la interfaz)
  if (p) {
    tracker.faceOk = true;
    ema = ema ? [ema[0] + (p[0] - ema[0]) * 0.35, ema[1] + (p[1] - ema[1]) * 0.35] : p.slice();
    tracker.gaze = { x: ema[0], y: ema[1] };
  } else tracker.faceOk = false;
  emit('gaze', tracker.gaze);
  if (tracker.state !== 'recording' || hiddenSince !== null) return;
  if (t - lastT < RATE - 4) return;

  if (!p) { if (lostSince === null) lostSince = t; return; }
  if (lostSince !== null) { if (t - lostSince > LOST_MS) s.gaps.push([lostSince, t, 'cara']); lostSince = null; }

  const W = innerWidth, H = innerHeight;
  let [x, y] = p;
  // fuera de la pantalla (con 40 px de tolerancia): se cuenta aparte, no entra al análisis
  if (x < -40 || y < -40 || x > W + 40 || y > H + 40) { s.off = (s.off || 0) + 1; lastT = t; return; }
  x = Math.min(W - 1, Math.max(0, x)); y = Math.min(H - 1, Math.max(0, y));

  const view = getView();
  if (view !== curView) enterView(view, t);
  const a = resolve(x, y, view);
  if (!a) return;
  lastT = t;
  s.s.push([t, Math.round(x / W * 10000), Math.round(y / H * 10000), idx(s.views, view), idx(s.keys, a.zone), idx(s.keys, a.elem)]);
  rateN++;
  if (t - rateT0 > 1000) { tracker.hz = Math.round(rateN * 1000 / (t - rateT0)); rateN = 0; rateT0 = t; emit('tick'); }
  if (t - snapT > SNAP_EVERY) { snapT = t; s.layouts[view] = snapshot(view); }
  if (t - saveT > SAVE_EVERY) { saveT = t; persist(); }
}

function enterView(view, t) {
  const s = tracker.session;
  curView = view;
  s.visits.push([t, idx(s.views, view)]);
  // la maqueta se toma un instante después para que la vista termine de pintarse
  snapT = t - SNAP_EVERY + 600;
}

function onClick(e) {
  const s = tracker.session; if (!s || tracker.state !== 'recording') return;
  if (e.target.closest && e.target.closest('.et-dock, .et-pop, .et-modal, .et-calib')) return;
  s.clicks.push([rel(), Math.round(e.clientX / innerWidth * 10000), Math.round(e.clientY / innerHeight * 10000), idx(s.views, getView())]);
  // los clics normales también enseñan al modelo (la mirada suele estar donde se hace clic)
  if (s.source === 'webgazer' && prefs.learnClicks) train(e.clientX, e.clientY);
}
function onVis() {
  const s = tracker.session; if (!s) return;
  if (document.hidden) { if (hiddenSince === null) hiddenSince = rel(); }
  else if (hiddenSince !== null) { s.gaps.push([hiddenSince, rel(), 'oculta']); hiddenSince = null; }
}
function onResize() { const s = tracker.session; if (s && curView) { s.layouts[curView] = snapshot(curView); s.resized = true; } }

export async function persist() { const s = tracker.session; if (!s) return; s.ended = Date.now(); s.duration = rel(); try { await db.put(s); } catch (e) { console.warn('ET: no se pudo guardar', e); } }

export function beginSession({ participant, task, source, calib }) {
  t0 = now(); lastT = 0; lostSince = hiddenSince = pauseSince = null; snapT = 0; saveT = 0; ema = null; rateN = 0; rateT0 = 0; curView = null;
  const started = Date.now();
  tracker.session = {
    id: 's' + started.toString(36), v: 1, participant, task, source, started, ended: started, duration: 0,
    screen: { w: innerWidth, h: innerHeight, dpr: devicePixelRatio || 1 },
    calib: calib || null, ua: navigator.userAgent,
    keys: [], views: [], s: [], gaps: [], visits: [], clicks: [], layouts: {}, off: 0
  };
  if (source === 'mouse') startMouse();
  off = onRaw(onSample);
  addEventListener('click', onClick, true);
  document.addEventListener('visibilitychange', onVis);
  addEventListener('resize', onResize);
  tracker.setState('recording');
}

export function pause(reason = 'pausa') {
  if (tracker.state !== 'recording') return;
  pauseSince = [rel(), reason];
  tracker.setState('paused');
}
export function resume() {
  if (tracker.state !== 'paused') return;
  const s = tracker.session;
  if (pauseSince) { s.gaps.push([pauseSince[0], rel(), pauseSince[1]]); pauseSince = null; }
  curView = null; // vuelve a registrar la vista al reanudar
  tracker.setState('recording');
}

export async function endSession() {
  const s = tracker.session; if (!s) return null;
  if (tracker.state === 'paused' && pauseSince) s.gaps.push([pauseSince[0], rel(), pauseSince[1]]);
  if (lostSince !== null) s.gaps.push([lostSince, rel(), 'cara']);
  if (hiddenSince !== null) s.gaps.push([hiddenSince, rel(), 'oculta']);
  if (curView) s.layouts[curView] = snapshot(curView);
  if (off) off(); off = null;
  if (s.source === 'mouse') stopMouse();
  removeEventListener('click', onClick, true);
  document.removeEventListener('visibilitychange', onVis);
  removeEventListener('resize', onResize);
  await persist();
  tracker.session = null; tracker.gaze = null;
  if (s.source === 'webgazer') stopCamera();
  tracker.setState('idle');
  return s;
}

// La fuente «ratón» no necesita cámara: se abre directamente
export function useMouse() { tracker.setState('ready'); }
