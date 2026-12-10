// Lienzo manipulable: arrastrar nodos (las conexiones los siguen), desplazar el fondo, zoom con la rueda y
// transiciones animadas tipo Prezi. Sin dependencias. Coordenadas del «mundo» independientes de la pantalla.
//
// Capas, de abajo arriba:
//   .cv-world-bg  fondo (ejes, bandas)                · HTML/SVG transformado con CSS
//   svg.cv-edges  conexiones y flechas                 · SVG en coordenadas de pantalla con <g transform="matrix(k …)">
//                                                        y vector-effect: non-scaling-stroke → siempre vectorial y nítido
//   .cv-world-fg  etiquetas de las conexiones y nodos  · HTML transformado con CSS
//
// Nitidez: las capas HTML nunca llevan `will-change: transform` fijo (eso congela el bitmap a la escala inicial
// y lo estira al acercar). Solo se promueven a la GPU mientras se *desplaza* la vista (sin cambio de escala no
// hay pérdida); durante el zoom el navegador vuelve a pintar texto y SVG a la escala real, y al quedar quieta la
// vista la traslación se alinea con la rejilla de píxeles físicos (devicePixelRatio).
import { Camera, reducedMotion } from './camera.js';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const f = (v) => v.toFixed(1);
const union = (a, b) => { const x = Math.min(a.x, b.x), y = Math.min(a.y, b.y); return { x, y, w: Math.max(a.x + a.w, b.x + b.w) - x, h: Math.max(a.y + a.h, b.y + b.h) - y }; };

const DEFAULTS = {
  // Límites de zoom relativos al encuadre completo (1 = «ajustar a la vista»), acotados por valores absolutos
  zoomRange: [0.5, 6], minZoom: 0.05, maxZoom: 6,
  fitPad: 40,          // margen del encuadre completo
  keepVisible: 90,     // px de contenido que siempre quedan a la vista al desplazar
  contain: false,      // true: el plano nunca deja huecos (como un mapa): con zoom se recorre hasta sus bordes, sin pasarlos
  curve: 0.12, dimOthers: true,
  fitRect: null, onMove: null, onSelect: null, onOpen: null, onZoom: null, onBackground: null
};

export class Graph {
  constructor(host, opts = {}) {
    this.host = host;
    this.o = Object.assign({}, DEFAULTS, opts);
    if (opts.minK != null) this.o.minZoom = opts.minK;   // compatibilidad con la API anterior
    if (opts.maxK != null) this.o.maxZoom = opts.maxK;
    this.nodes = new Map();
    this.edges = [];
    this.focus = null; this.hover = null; this.hoverEdge = null;
    this._ev = { view: new Set(), limit: new Set() };
    this._off = [];
    this._fitK = 1; this._rect = { x: 0, y: 0, w: 100, h: 100 }; this._zs = 0; this._kbd = false;
    host.classList.add('cv');
    host.innerHTML = '<div class="cv-world cv-world-bg"><div class="cv-bg"></div></div>'
      + '<svg class="cv-edges" aria-hidden="true" focusable="false"><g class="cv-eg"></g></svg>'
      + '<div class="cv-world cv-world-fg"><div class="cv-labels"></div><div class="cv-nodes"></div></div>';
    this.worlds = [...host.querySelectorAll('.cv-world')];
    this.bg = host.querySelector('.cv-bg');
    this.svg = host.querySelector('.cv-edges');
    this.eg = host.querySelector('.cv-eg');
    this.labels = host.querySelector('.cv-labels');
    this.layer = host.querySelector('.cv-nodes');
    this.camera = new Camera({
      size: () => this.size(),
      limits: () => this.limits(),
      constrain: (v) => this._constrain(v),
      onChange: (v, src) => this._onView(v, src),
      onLimit: (dir) => this._emit('limit', dir)
    });
    this._size = this.size();
    this._bind();
    this._render(this.camera.view);
  }

  // ---------- eventos propios (los controles de zoom se suscriben aquí) ----------
  on(type, fn) { this._ev[type].add(fn); return () => this._ev[type].delete(fn); }
  _emit(type, a) { this._ev[type].forEach((fn) => fn(a)); }

  // ---------- datos ----------
  setData({ nodes, edges, bg }) {
    if (bg !== undefined) this.bg.innerHTML = bg;
    const keep = new Set(), anim = !reducedMotion();
    let fresh = 0;
    nodes.forEach((n) => {
      keep.add(n.id);
      let el = this.layer.querySelector(`[data-id="${CSS.escape(n.id)}"]`);
      const prev = this.nodes.get(n.id);
      if (!el) {
        el = document.createElement('div'); el.dataset.id = n.id; this.layer.appendChild(el);
        if (anim) {
          // revelado escalonado de los nodos nuevos
          el._enter = true; el.style.setProperty('--d', Math.min(fresh * 22, 420) + 'ms');
          el.addEventListener('animationend', (e) => { if (e.animationName === 'cvIn') { el._enter = false; el.classList.remove('cv-enter'); } });
        }
        fresh++;
      }
      el.className = 'cv-node ' + (n.cls || '') + (n.card ? ' is-card' : '') + (el._enter ? ' cv-enter' : '') + (el._pulse ? ' is-pulse' : '');
      if (n.title) el.title = n.title; else el.removeAttribute('title');
      el.setAttribute('role', 'button');
      el.setAttribute('tabindex', '0');
      if (n.aria) el.setAttribute('aria-label', n.aria);
      if (el._html !== n.html) { el.innerHTML = n.html; el._html = n.html; }
      const node = Object.assign({}, n, { el });
      if (prev && prev.dragged) { node.x = prev.x; node.y = prev.y; node.dragged = true; }
      this.nodes.set(n.id, node);
      this._place(node);
    });
    [...this.layer.children].forEach((el) => { if (!keep.has(el.dataset.id)) { clearTimeout(el._pt); el.remove(); this.nodes.delete(el.dataset.id); } });
    this.edges = edges || [];
    this.drawEdges();
    this._measure();
    if (fresh && anim) {
      this.host.classList.remove('is-reveal'); void this.host.offsetWidth; this.host.classList.add('is-reveal');
      clearTimeout(this._revealT); this._revealT = setTimeout(() => this.host.classList.remove('is-reveal'), 900);
    }
  }

  _place(n) {
    n.el.style.left = f(n.x) + 'px'; n.el.style.top = f(n.y) + 'px';
    if (n.card) { n.el.style.width = n.w + 'px'; n.el.style.height = n.h + 'px'; }
  }

  // Punto de salida/llegada sobre el borde del nodo
  _anchor(n, toward) {
    if (n.card) return { x: n.x + n.w / 2, y: n.y + n.h / 2 };
    const dx = toward.x - n.x, dy = toward.y - n.y, l = Math.hypot(dx, dy) || 1, r = (n.r || 10) + 2;
    return { x: n.x + dx / l * r, y: n.y + dy / l * r };
  }

  drawEdges() {
    let paths = '', labels = '';
    this.edges.forEach((e, i) => {
      const a = this.nodes.get(e.from), b = this.nodes.get(e.to);
      if (!a || !b) return;
      let d, ar = '', mid;
      const kind = e.kind || 'line', data = `data-i="${i}" data-a="${e.from}" data-b="${e.to}"`;
      if (a.card || b.card) {
        // tarjetas: curva de la derecha de A a la izquierda de B (o de abajo hacia arriba)
        let x1, y1, x2, y2;
        if (e.kind === 'gain') { x1 = a.x + a.w * 0.5; y1 = a.y + a.h; x2 = b.x + (e.tx != null ? e.tx : b.w * 0.5); y2 = b.y; }
        else { x1 = a.x + a.w; y1 = a.y + a.h / 2; x2 = b.x; y2 = b.y + b.h / 2; }
        const mx = (x1 + x2) / 2;
        d = e.kind === 'gain' ? `M${f(x1)} ${f(y1)}C${f(x1)} ${f(y1 + 80)} ${f(x2)} ${f(y2 - 80)} ${f(x2)} ${f(y2)}` : `M${f(x1)} ${f(y1)}C${f(mx)} ${f(y1)} ${f(mx)} ${f(y2)} ${f(x2)} ${f(y2)}`;
        mid = { x: (x1 + x2) / 2, y: (y1 + y2) / 2 };
      } else {
        const c = this.o.curve, cx0 = (a.x + b.x) / 2 - (b.y - a.y) * c, cy0 = (a.y + b.y) / 2 + (b.x - a.x) * c;
        const s = this._anchor(a, { x: cx0, y: cy0 }), t = this._anchor(b, { x: cx0, y: cy0 });
        d = `M${f(s.x)} ${f(s.y)}Q${f(cx0)} ${f(cy0)} ${f(t.x)} ${f(t.y)}`;
        if (e.arrow) {
          // la punta se dibuja en su propio sistema (vértice en el origen) y CSS la escala con --as,
          // así mantiene un tamaño legible en pantalla a cualquier nivel de zoom
          const ang = Math.atan2(t.y - cy0, t.x - cx0) * 180 / Math.PI;
          ar = `<g transform="translate(${f(t.x)} ${f(t.y)}) rotate(${ang.toFixed(1)})"><path class="ea ea-${kind}" ${data} d="M0 0L-9 -4.5L-9 4.5Z"></path></g>`;
        }
        mid = { x: (s.x + t.x) / 2 * 0.5 + cx0 * 0.5, y: (s.y + t.y) / 2 * 0.5 + cy0 * 0.5 };
      }
      paths += `<path class="e e-${kind}" ${data} d="${d}"></path>${ar}<path class="eh" ${data} d="${d}"></path>`;
      if (e.label) labels += `<span class="cv-elabel ${e.labelCls || ''}" style="left:${f(mid.x)}px;top:${f(mid.y)}px">${e.label}</span>`;
    });
    this.eg.innerHTML = paths;
    this.labels.innerHTML = labels;
    this._applyFocus();
  }

  setFocus(id) { this.focus = id; this._applyFocus(); }
  _applyFocus() {
    const f0 = this.hover || this.focus, he = this.hoverEdge;
    const linked = new Set(f0 ? [f0] : []), ends = new Set();
    this.eg.querySelectorAll('.e, .ea').forEach((p) => {
      const onEdge = he != null && +p.dataset.i === he;
      const on = onEdge || (f0 && (p.dataset.a === f0 || p.dataset.b === f0));
      p.classList.toggle('hi', !!on);
      p.classList.toggle('dim', !!f0 && !on && he == null);
      if (on && !onEdge) { linked.add(p.dataset.a); linked.add(p.dataset.b); }
      if (onEdge) { ends.add(p.dataset.a); ends.add(p.dataset.b); }
    });
    this.nodes.forEach((n) => {
      n.el.classList.toggle('is-focus', n.id === this.focus);
      n.el.classList.toggle('is-hover', n.id === this.hover);
      n.el.classList.toggle('is-linked', ends.has(n.id));
      n.el.classList.toggle('dim', !!f0 && this.o.dimOthers !== false && !linked.has(n.id));
    });
    if (this.focus !== this._lastFocus) {
      this._lastFocus = this.focus;
      const n = this.focus && this.nodes.get(this.focus);
      if (n) this._pulse(n.el);
    }
  }
  // Pulso breve que señala el nodo recién enfocado
  _pulse(el) {
    if (reducedMotion()) return;
    el.classList.remove('is-pulse'); void el.offsetWidth;
    el.classList.add('is-pulse'); el._pulse = true;
    clearTimeout(el._pt); el._pt = setTimeout(() => { el._pulse = false; el.classList.remove('is-pulse'); }, 550);
  }

  // ---------- vista ----------
  get view() { return this.camera.view; }
  setView(v) { this.camera.set(v); }
  getView() { return Object.assign({}, this.camera.view); }
  // clientWidth/Height no se ven afectados por la animación CSS de entrada (transform: scale)
  size() { return { w: this.host.clientWidth || 1, h: this.host.clientHeight || 1 }; }
  toWorld(sx, sy) { const v = this.camera.view; return { x: (sx - v.x) / v.k, y: (sy - v.y) / v.k }; }

  _onView(v, src) {
    this._render(v);
    this.host.classList.add('is-moving');
    // solo el paneo (sin cambio de escala) se compone en la GPU; durante el zoom se re-pinta a la escala real
    this.host.classList.toggle('is-gliding', src === 'pan');
    clearTimeout(this._settleT); this._settleT = setTimeout(() => this._settle(), 140);
    if (this.o.onZoom) this.o.onZoom(this.getView());
    this._emit('view', v);
  }
  _render(v) {
    const k = v.k.toFixed(5), x = v.x.toFixed(2), y = v.y.toFixed(2);
    const tf = `translate(${x}px, ${y}px) scale(${k})`;
    for (const w of this.worlds) w.style.transform = tf;
    this.eg.setAttribute('transform', `matrix(${k} 0 0 ${k} ${x} ${y})`);
    // grosor de trazo en pantalla: crece suavemente con el zoom (√k) en lugar de multiplicarse por k
    const zs = clamp(Math.sqrt(v.k), 0.6, 1.7);
    if (Math.abs(zs - this._zs) > 0.003) { this._zs = zs; this.svg.style.setProperty('--zs', zs.toFixed(3)); }
    this.svg.style.setProperty('--as', (zs / v.k).toFixed(5));
  }
  // Vista en reposo: capa fuera de la GPU (re-rasterizado nítido) y traslación alineada a píxeles físicos
  _settle() {
    if (this.destroyed) return;
    if (this.camera.moving) { this._settleT = setTimeout(() => this._settle(), 140); return; }
    this.host.classList.remove('is-moving', 'is-gliding');
    const d = window.devicePixelRatio || 1, v = this.camera.view;
    const x = Math.round(v.x * d) / d, y = Math.round(v.y * d) / d;
    if (x !== v.x || y !== v.y) { this.camera.view = { x, y, k: v.k }; this._render(this.camera.view); }
  }

  _nodeRect(n) {
    if (n.card) return { x: n.x, y: n.y, w: n.w, h: n.h };
    const r = n.r || 10, w = r * 2 + 40, h = r * 2 + 30;
    return { x: n.x - w / 2, y: n.y - h / 2, w, h };
  }
  bounds(ids) {
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    this.nodes.forEach((n) => {
      if (ids && !ids.includes(n.id)) return;
      const r = this._nodeRect(n);
      x0 = Math.min(x0, r.x); y0 = Math.min(y0, r.y); x1 = Math.max(x1, r.x + r.w); y1 = Math.max(y1, r.y + r.h);
    });
    if (!isFinite(x0)) return { x: 0, y: 0, w: 100, h: 100 };
    return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
  }
  // Recalcula el encuadre completo (base de los límites de zoom) y el rectángulo del contenido
  _measure() {
    const b = this.bounds(), fr = this.o.fitRect ? this.o.fitRect() : null;
    this._size = this.size();
    this._rect = fr ? union(b, fr) : b;
    this._fitK = this._frame(fr || b, this.o.fitPad).k;
  }
  _frame(rect, pad) {
    const s = this.size(); pad = Math.min(pad, s.w / 4, s.h / 4);
    const k = Math.max(1e-3, Math.min((s.w - pad * 2) / Math.max(rect.w, 1), (s.h - pad * 2) / Math.max(rect.h, 1)));
    return { k, x: s.w / 2 - (rect.x + rect.w / 2) * k, y: s.h / 2 - (rect.y + rect.h / 2) * k };
  }
  fitK() { return this._fitK; }
  limits() {
    const fk = this._fitK, [lo, hi] = this.o.zoomRange;
    return { min: Math.min(Math.max(fk * lo, this.o.minZoom), fk), max: Math.max(Math.min(fk * hi, this.o.maxZoom), fk) };
  }
  viewFor(rect, pad = 40, o = {}) {
    const v = this._frame(rect, pad);
    if (o.clamp === false) return v;
    const { min, max } = this.limits(), k = clamp(v.k, min, max), s = this.size();
    return k === v.k ? v : { k, x: s.w / 2 - (rect.x + rect.w / 2) * k, y: s.h / 2 - (rect.y + rect.h / 2) * k };
  }
  // Mantiene al menos `keepVisible` px del contenido dentro del lienzo
  _constrain(v) {
    const r = this._rect, s = this.size(), k = v.k, m = this.o.keepVisible;
    if (this.o.contain) {
      // plano más chico que el lienzo: centrado; más grande: se recorre hasta sus bordes (con el margen del encuadre)
      const pad = Math.min(this.o.fitPad, s.w / 4, s.h / 4);
      const axis = (p, r0, len, view) => len * k + pad * 2 <= view ? (view - len * k) / 2 - r0 * k : clamp(p, view - pad - (r0 + len) * k, pad - r0 * k);
      return { k, x: axis(v.x, r.x, r.w, s.w), y: axis(v.y, r.y, r.h, s.h) };
    }
    const mx = Math.min(m, r.w * k * 0.5), my = Math.min(m, r.h * k * 0.5);
    return {
      k,
      x: clamp(v.x, mx - (r.x + r.w) * k, s.w - mx - r.x * k),
      y: clamp(v.y, my - (r.y + r.h) * k, s.h - my - r.y * k)
    };
  }

  fit(pad = this.o.fitPad, animate = false, extraRect) {
    if (pad == null) pad = this.o.fitPad;
    this._measure();
    const b = extraRect || (this.o.fitRect && this.o.fitRect()) || this.bounds();
    const v = this.viewFor(b, pad);
    if (animate) this.flyTo(v); else this.setView(v);
  }
  // Transición animada (zoom + paneo con la trayectoria tipo Prezi). opts: duration, ease, rho, lock, done, cancel
  flyTo(target, opts) { this.camera.flyTo(target, opts); }
  animateTo(target, ms = 450, done) { this.camera.flyTo(target, { duration: ms, done }); }
  zoomBy(factor, cx, cy) { this.camera.zoomStep(factor, cx, cy); }
  zoomIn() { this.zoomBy(1.4); }
  zoomOut() { this.zoomBy(1 / 1.4); }
  // Centra un nodo. o.zoom: 'keep' (por defecto) | 'frame' | número · o.minK / o.maxK · o.ifHidden: solo si no se ve
  focusNode(id, o = {}) {
    const n = this.nodes.get(id); if (!n) return;
    const r = this._nodeRect(n), s = this.size(), v = this.camera.view;
    if (o.ifHidden) {
      const x0 = v.x + r.x * v.k, x1 = v.x + (r.x + r.w) * v.k, y0 = v.y + r.y * v.k, y1 = v.y + (r.y + r.h) * v.k;
      if (x0 >= s.w * 0.06 && x1 <= s.w * 0.94 && y0 >= s.h * 0.06 && y1 <= s.h * 0.94) return;
    }
    let k = o.zoom === 'frame' ? this._frame(r, o.pad != null ? o.pad : 80).k : typeof o.zoom === 'number' ? o.zoom : v.k;
    if (o.minK != null) k = Math.max(k, o.minK);
    if (o.maxK != null) k = Math.min(k, o.maxK);
    const { min, max } = this.limits(); k = clamp(k, min, max);
    this.flyTo({ k, x: s.w / 2 - (r.x + r.w / 2) * k, y: s.h / 2 - (r.y + r.h / 2) * k }, { duration: o.duration, done: o.done });
  }

  // ---------- eventos ----------
  _on(target, type, fn, opt) { target.addEventListener(type, fn, opt); this._off.push(() => target.removeEventListener(type, fn, opt)); }
  // Coordenadas locales del puntero (corrige la escala de la animación CSS de entrada de la vista)
  _local(ev) {
    const r = this.host.getBoundingClientRect(), sc = r.width / (this.host.clientWidth || r.width || 1) || 1;
    return { x: (ev.clientX - r.left) / sc, y: (ev.clientY - r.top) / sc };
  }

  _bind() {
    const host = this.host, cam = this.camera;
    let drag = null;
    this._on(host, 'pointerdown', (ev) => {
      if (ev.button !== 0 || ev.target.closest('[data-cv-ignore]') || cam.locked) return;
      const el = ev.target.closest('.cv-node');
      const start = { x: ev.clientX, y: ev.clientY };
      if (el && el.dataset.drag !== 'off') {
        const n = this.nodes.get(el.dataset.id); if (!n) return;
        cam.stop();   // el usuario toma el control: se cancela cualquier animación en curso
        drag = { type: 'node', n, start, ox: n.x, oy: n.y, moved: false };
      } else {
        cam.beginDrag();
        drag = { type: 'pan', start, moved: false };
        host.classList.add('is-panning');
      }
      try { host.setPointerCapture(ev.pointerId); } catch (e) { /* puntero ya liberado */ }
    });
    this._on(host, 'pointermove', (ev) => {
      if (!drag) {
        const t = ev.target, el = t.closest && t.closest('.cv-node'), id = el ? el.dataset.id : null;
        const eh = !el && t.closest ? t.closest('.eh') : null, ei = eh ? +eh.dataset.i : null;
        if (id !== this.hover || ei !== this.hoverEdge) { this.hover = id; this.hoverEdge = ei; this._applyFocus(); }
        return;
      }
      const dx = ev.clientX - drag.start.x, dy = ev.clientY - drag.start.y;
      if (!drag.moved && Math.hypot(dx, dy) < 4) return;
      drag.moved = true;
      if (drag.type === 'pan') cam.dragTo(dx, dy);
      else {
        const n = drag.n, k = cam.view.k; n.x = drag.ox + dx / k; n.y = drag.oy + dy / k; n.dragged = true;
        n.el.classList.add('is-dragging'); this._place(n); this.drawEdges();
      }
    });
    const end = (ev) => {
      if (!drag) return;
      host.classList.remove('is-panning');
      if (drag.type === 'node') {
        drag.n.el.classList.remove('is-dragging');
        if (drag.moved) { this._measure(); if (this.o.onMove) this.o.onMove(drag.n.id, drag.n.x, drag.n.y); this._tap = null; }
        else {
          // doble clic detectado a mano: con pointer capture el evento dblclick no llega al nodo
          const now = performance.now(), prev = this._tap;
          if (prev && prev.id === drag.n.id && now - prev.t < 400) { this._tap = null; if (this.o.onOpen) this.o.onOpen(drag.n.id, ev); }
          else { this._tap = { id: drag.n.id, t: now }; if (this.o.onSelect) this.o.onSelect(drag.n.id, ev); }
        }
      } else {
        const moved = drag.moved;
        drag = null;
        cam.endDrag();
        if (!moved && this.o.onBackground) this.o.onBackground(ev);
      }
      drag = null;
    };
    this._on(host, 'pointerup', end);
    this._on(host, 'pointercancel', end);
    this._on(host, 'pointerleave', () => { if ((this.hover || this.hoverEdge != null) && !drag) { this.hover = null; this.hoverEdge = null; this._applyFocus(); } });

    // Rueda: zoom amortiguado hacia el cursor. passive:false para impedir el scroll de la página.
    this._on(host, 'wheel', (ev) => {
      ev.preventDefault();
      if (cam.locked) return;
      const unit = ev.deltaMode === 1 ? 16 : ev.deltaMode === 2 ? this.size().h : 1;
      const dx = ev.deltaX * unit, dy = ev.deltaY * unit;
      if (!ev.ctrlKey && Math.abs(dx) > Math.abs(dy)) { cam.panBy(-dx, 0); return; }   // desplazamiento lateral del trackpad
      const p = this._local(ev);
      const factor = Math.exp(-clamp(dy, -120, 120) * (ev.ctrlKey ? 0.012 : 0.0022));  // ctrlKey = pellizco del trackpad
      cam.zoomAt(factor, p.x, p.y);
    }, { passive: false });

    this._on(host, 'keydown', (ev) => {
      const el = ev.target.closest && ev.target.closest('.cv-node');
      if (el && (ev.key === 'Enter' || ev.key === ' ')) { ev.preventDefault(); if (this.o.onSelect) this.o.onSelect(el.dataset.id, ev); return; }
      if (ev.ctrlKey || ev.metaKey || ev.altKey) return;
      if (ev.key === '+' || ev.key === '=') { ev.preventDefault(); this.zoomIn(); }
      else if (ev.key === '-' || ev.key === '_') { ev.preventDefault(); this.zoomOut(); }
      else if (ev.key === '0') { ev.preventDefault(); this.fit(null, true); }
    });
    // Con teclado (Tab), el nodo enfocado se trae a la vista si estaba fuera
    this._on(window, 'keydown', () => { this._kbd = true; }, true);
    this._on(window, 'pointerdown', () => { this._kbd = false; }, true);
    this._on(host, 'focusin', (ev) => { const el = ev.target.closest && ev.target.closest('.cv-node'); if (el && this._kbd) this.focusNode(el.dataset.id, { ifHidden: true }); });
    // El foco del navegador puede desplazar un contenedor overflow:hidden y descuadrar las coordenadas
    this._on(host, 'scroll', () => { host.scrollTop = 0; host.scrollLeft = 0; });

    // Cambio de tamaño del lienzo: conserva el centro de la vista y recalcula los límites
    if (typeof ResizeObserver === 'function') {
      this._ro = new ResizeObserver(() => {
        if (this.destroyed) return;
        const p = this._size, s = this.size();
        if (!p || (p.w === s.w && p.h === s.h)) return;
        const v = cam.view;
        this._measure();
        if (!cam.locked) cam.set({ k: v.k, x: v.x + (s.w - p.w) / 2, y: v.y + (s.h - p.h) / 2 });
      });
      this._ro.observe(host);
    }
    // Cambio de densidad de píxeles (zoom del navegador, mover la ventana a otro monitor): re-alinea
    const watchDpr = () => {
      if (typeof matchMedia !== 'function') return;
      const mq = matchMedia(`(resolution: ${window.devicePixelRatio || 1}dppx)`);
      const h = () => { this._settle(); watchDpr(); };
      mq.addEventListener('change', h, { once: true });
      this._dprOff = () => mq.removeEventListener('change', h);
    };
    watchDpr();
  }

  // Libera listeners globales, observadores, temporizadores y la animación en curso
  destroy() {
    if (this.destroyed) return;
    this.destroyed = true;
    this._off.forEach((off) => off()); this._off = [];
    if (this._ro) this._ro.disconnect();
    if (this._dprOff) this._dprOff();
    clearTimeout(this._settleT); clearTimeout(this._revealT);
    this.nodes.forEach((n) => clearTimeout(n.el._pt));
    this.camera.destroy();
    this._ev.view.clear(); this._ev.limit.clear();
  }
}

// Controles de zoom reutilizables (HTML)
export function zoomControls(extra = '') {
  return `<div class="cv-tools" data-cv-ignore role="toolbar" aria-label="Zoom">
    <button type="button" class="icon-btn" data-zoom="out" title="Alejar (−)" aria-label="Alejar">−</button>
    <span class="cv-zoom-level" data-zoom-level title="Nivel de zoom (100 % = todo a la vista)">100%</span>
    <button type="button" class="icon-btn" data-zoom="in" title="Acercar (+)" aria-label="Acercar">+</button>
    <span class="cv-tools-sep" aria-hidden="true"></span>
    <button type="button" class="icon-btn" data-zoom="fit" title="Ajustar a la vista (0)" aria-label="Ajustar a la vista">⤢</button>${extra}
  </div>`;
}
export function bindZoomControls(root, graph) {
  const btns = [...root.querySelectorAll('[data-zoom]')];
  const level = root.querySelector('[data-zoom-level]');
  const get = (z) => btns.find((b) => b.dataset.zoom === z);
  const onClick = (ev) => {
    ev.stopPropagation();
    const z = ev.currentTarget.dataset.zoom;
    if (z === 'in') graph.zoomIn(); else if (z === 'out') graph.zoomOut(); else graph.fit(null, true);
  };
  btns.forEach((b) => b.addEventListener('click', onClick));
  let last = '';
  // Refleja los topes: el botón queda atenuado (aria-disabled) pero sigue respondiendo con un rebote
  const sync = (v = graph.getView()) => {
    const { min, max } = graph.limits(), atMax = v.k >= max * 0.995, atMin = v.k <= min * 1.005;
    const pct = Math.round(v.k / (graph.fitK() || 1) * 100), key = `${atMin}|${atMax}|${pct}`;
    if (key === last) return; last = key;
    const inB = get('in'), outB = get('out');
    if (inB) { inB.setAttribute('aria-disabled', String(atMax)); inB.title = atMax ? 'Zoom máximo' : 'Acercar (+)'; }
    if (outB) { outB.setAttribute('aria-disabled', String(atMin)); outB.title = atMin ? 'Zoom mínimo' : 'Alejar (−)'; }
    if (level) level.textContent = pct + '%';
  };
  const bump = (dir) => {
    const b = get(dir > 0 ? 'in' : 'out'); if (!b || reducedMotion()) return;
    b.classList.remove('is-bump'); void b.offsetWidth; b.classList.add('is-bump');
  };
  const offs = [graph.on('view', sync), graph.on('limit', bump)];
  sync();
  return () => { btns.forEach((b) => b.removeEventListener('click', onClick)); offs.forEach((off) => off()); };
}
