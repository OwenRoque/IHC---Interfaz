// Utilidades de interfaz
import { icon } from './icons.js';
import { KEY_TERMS } from './data.js';

export const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// Glifo de estado (forma + color): inc ● · pre ◎ · dud ◐ · des ◌ · new ○ · reg (ya en la colección) · seed
export function glyph(k, size = 12, extra = '') {
  return `<span class="g g-${k}${extra ? ' ' + extra : ''}" style="width:${size}px;height:${size}px" aria-hidden="true"></span>`;
}
export const STATE_LABEL = { inc: 'Incluido', dud: 'Dudoso', des: 'Descartado', pre: 'Por leer', new: 'Nuevo', reg: 'Ya en la colección', seed: 'Semilla' };

export function chip(ic, text, cls = '') { return `<span class="chip ${cls}">${ic ? icon(ic, 13) : ''}${esc(text)}</span>`; }

const DB = { S: 'db-s', I: 'db-i', G: 'db-g', C: 'db-c', A: 'db-a' };
export function dbBadge(l) { return `<span class="db ${DB[l] || ''}" title="${{ S: 'Semantic Scholar', I: 'IEEE Xplore', G: 'Google Scholar', C: 'Scopus', A: 'arXiv' }[l] || ''}">${esc(l)}</span>`; }

// Aviso temporal arriba a la derecha (con «Deshacer» opcional)
export function toast(text, { undo, ms = 6000, icon: ic = 'check' } = {}) {
  const host = document.getElementById('toasts');
  const el = document.createElement('div');
  el.className = 'toast';
  el.setAttribute('role', 'status');
  el.innerHTML = `${icon(ic, 15)}<span>${text}</span>${undo ? '<span class="toast-sep" aria-hidden="true"></span><button type="button" class="toast-undo">Deshacer</button>' : ''}`;
  host.appendChild(el);
  const close = () => { el.classList.add('out'); setTimeout(() => el.remove(), 200); };
  const t = setTimeout(close, ms);
  if (undo) el.querySelector('.toast-undo').addEventListener('click', () => { clearTimeout(t); undo(); close(); });
  return close;
}

// «¿A dónde fue lo que guardé?»: un punto vuela desde donde se guardó hasta Evaluar (botón del paso o pestaña).
// Con movimiento reducido no vuela: solo late el destino (bump).
const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
export function flyTo(from, to) {
  if (!from || !to || reducedMotion() || !document.body.animate) return Promise.resolve();
  const b = to.getBoundingClientRect();
  const x0 = from.left + from.width / 2, y0 = from.top + from.height / 2;
  const dx = b.left + b.width / 2 - x0, dy = b.top + b.height / 2 - y0;
  const dot = document.createElement('span');
  dot.className = 'fly-dot'; dot.setAttribute('aria-hidden', 'true');
  dot.innerHTML = icon('bookmark', 14, 2.6);
  dot.style.left = x0 + 'px'; dot.style.top = y0 + 'px';
  document.body.appendChild(dot);
  const lift = Math.min(90, Math.abs(dy) * 0.35 + 30);   // arco hacia arriba
  const anim = dot.animate([
    { transform: 'translate(-50%, -50%) scale(.6)', opacity: 0 },
    { transform: 'translate(-50%, -50%) scale(1.15)', opacity: 1, offset: 0.12 },
    { transform: `translate(calc(-50% + ${dx * 0.5}px), calc(-50% + ${dy * 0.5 - lift}px)) scale(1)`, opacity: 1, offset: 0.55 },
    { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(.55)`, opacity: 0.85 }
  ], { duration: 720, easing: 'cubic-bezier(.45, 0, .2, 1)' });
  return anim.finished.then(() => dot.remove(), () => dot.remove());
}
export function bump(el) {
  if (!el) return;
  el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump');
  el.addEventListener('animationend', () => el.classList.remove('bump'), { once: true });
}

export function download(name, text, type = 'text/plain') {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([text], { type: type + ';charset=utf-8' }));
  a.download = name;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

export { icon };

// Vista basada en HTML: vuelve a pintar todo al cambiar el estado, conservando el scroll y el foco.
// Eventos por delegación: data-act="nombre" (clic) y data-input="nombre" (escritura).
export function htmlView({ render, actions = {}, inputs = {}, after, mount, unmount }) {
  let el = null;
  const view = {
    el: null, params: {}, ctx: null,
    paint() {
      if (!el) return;
      const keep = {};
      el.querySelectorAll('[data-scroll]').forEach((s) => { keep[s.dataset.scroll] = [s.scrollTop, s.scrollLeft]; });
      const a = document.activeElement, fk = a && a.dataset ? a.dataset.focus : null;
      let caret = null; try { caret = a && a.selectionStart; } catch (e) { caret = null; }
      el.innerHTML = render(view);
      el.querySelectorAll('[data-scroll]').forEach((s) => { const k = keep[s.dataset.scroll]; if (k) { s.scrollTop = k[0]; s.scrollLeft = k[1]; } });
      if (fk) { const n = el.querySelector(`[data-focus="${fk}"]`); if (n) { n.focus({ preventScroll: true }); try { if (caret != null) n.setSelectionRange(caret, caret); } catch (e) { /* */ } } }
      if (after) after(el, view);
    },
    mount(e, params, ctx) {
      el = e; view.el = e; view.params = params || {}; view.ctx = ctx;
      el.addEventListener('click', (ev) => {
        const t = ev.target.closest('[data-act]');
        if (!t || !el.contains(t)) return;
        const fn = actions[t.dataset.act];
        if (fn) { ev.preventDefault(); fn(t.dataset, ev, t, view); }
      });
      el.addEventListener('input', (ev) => {
        const t = ev.target.closest('[data-input]');
        if (t && inputs[t.dataset.input]) inputs[t.dataset.input](t.value, t.dataset, ev, view);
      });
      if (mount) mount(view);
      view.paint();
    },
    update() { view.paint(); },
    unmount() { if (unmount) unmount(view); el = null; view.el = null; }
  };
  return view;
}

// Resalta los conceptos de la consulta en un texto (c1: tema · c2: método · ex: fuera del alcance; ver KEY_TERMS del tema)
export function highlight(text) {
  let s = esc(text);
  KEY_TERMS.forEach(([re, cls]) => { s = s.replace(re, (m) => `<mark class="${cls}">${m}</mark>`); });
  return s.replace(/<mark class="(c1|c2|ex)">([^<]*)<mark class="(?:c1|c2|ex)">([^<]*)<\/mark>([^<]*)<\/mark>/g, '<mark class="$1">$2$3$4</mark>');
}
