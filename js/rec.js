// Registro invisible para el eye tracking externo (eyetrack/track.py).
// Solo se activa con ?rec=<sesión> en la URL, p. ej. http://localhost:5180/?rec=P01_attempt1#/buscar
// No dibuja nada: envía al servidor qué había en pantalla y cuándo, para cruzarlo después con la mirada.
//   · start   datos de la pantalla y de la ventana (para pasar de coordenadas de pantalla a la página)
//   · layout  vista actual + rectángulos de las zonas (data-aoi y reglas de aoi.js), cada vez que cambian
//   · click   clics (sirven para validar la calibración: la mirada suele estar donde se hace clic)
//   · view    cambio de pantalla (buscar · buscar-resultados · explorar · evaluar · evaluar-carga · evaluar-revision · evaluar-cierre)
import { snapshot } from './eyetracking/aoi.js';
import { TOPIC_ID } from './data.js';

const ID = new URLSearchParams(location.search).get('rec');
const clean = (s) => String(s || '').replace(/[^\w.-]/g, '').slice(0, 60);

export function startRecorder({ getView }) {
  const id = clean(ID);
  if (!id) return;
  let queue = [], lastSig = '', lastView = null, timer = null;

  const win = () => ({
    screenX: window.screenX, screenY: window.screenY,
    outerW: window.outerWidth, outerH: window.outerHeight,
    innerW: window.innerWidth, innerH: window.innerHeight,
    screenW: screen.width, screenH: screen.height, dpr: window.devicePixelRatio || 1,
    fullscreen: window.innerHeight >= screen.height - 2 && window.innerWidth >= screen.width - 2
  });
  const push = (ev) => { queue.push(Object.assign({ t: Date.now() }, ev)); };
  const flush = (beacon) => {
    if (!queue.length) return;
    const body = JSON.stringify({ id, events: queue }); queue = [];
    if (beacon && navigator.sendBeacon) navigator.sendBeacon('/rec', new Blob([body], { type: 'application/json' }));
    else fetch('/rec', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body, keepalive: true }).catch(() => {});
  };

  // Instantánea de las zonas; se guarda solo si cambió algo (vista, scroll, tamaños)
  const layout = () => {
    const view = getView(), snap = snapshot(view), w = win();
    if (view !== lastView) { push({ type: 'view', view }); lastView = view; }
    const sig = JSON.stringify([view, w.innerW, w.innerH, w.screenX, w.screenY, snap.z, snap.e]);
    if (sig === lastSig) return;
    lastSig = sig;
    push({ type: 'layout', view, win: w, z: snap.z, e: snap.e });
  };
  const soon = () => { clearTimeout(timer); timer = setTimeout(layout, 120); };

  push({ type: 'start', ua: navigator.userAgent, win: win(), url: location.href, tema: TOPIC_ID });
  layout();
  new MutationObserver(soon).observe(document.getElementById('app'), { subtree: true, childList: true, attributes: true, attributeFilter: ['class', 'style', 'hidden'] });
  addEventListener('scroll', soon, true);
  addEventListener('resize', soon);
  addEventListener('hashchange', soon);
  addEventListener('click', (e) => push({ type: 'click', x: e.clientX, y: e.clientY, sx: e.screenX, sy: e.screenY }), true);
  // Origen exacto de la página en la pantalla (px CSS): screenX − clientX. Se mide con el ratón, sin adivinar bordes del navegador.
  let ox = null, oy = null;
  addEventListener('mousemove', (e) => {
    const x = e.screenX - e.clientX, y = e.screenY - e.clientY;
    if (x !== ox || y !== oy) { ox = x; oy = y; push({ type: 'origin', ox: x, oy: y, dpr: window.devicePixelRatio || 1 }); }
  }, { passive: true });
  setInterval(() => flush(false), 1000);
  addEventListener('pagehide', () => { push({ type: 'end' }); flush(true); });
  console.info(`[rec] registrando la sesión «${id}» para el eye tracking externo`);
}
