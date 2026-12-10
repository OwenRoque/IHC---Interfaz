// Cámara 2D del lienzo (sin dependencias).
// Vista { x, y, k }: un punto del mundo (wx, wy) se dibuja en pantalla en (wx·k + x, wy·k + y).
// Movimientos disponibles:
//   · zoomAt     zoom con rueda amortiguado y anclado al cursor, con resistencia elástica en los límites
//   · drag*      paneo 1:1 con estiramiento elástico fuera del contenido e inercia al soltar
//   · flyTo      vuelo animado tipo Prezi (aleja → desplaza → acerca; van Wijk y Nuij, 2003)
//   · zoomStep   zoom de los botones hacia un punto (centro), con rebote si ya está en el tope
// Todo corre en un único bucle requestAnimationFrame que se detiene solo en cuanto no hay movimiento.
// Cualquier intervención del usuario (rueda, arrastre) cancela la animación en curso, salvo los vuelos
// marcados con `lock` (las transiciones que llevan a otra vista).

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

export const EASE = {
  linear: (t) => t,
  outCubic: (t) => 1 - Math.pow(1 - t, 3),
  inOutCubic: (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)
};

const RM = typeof matchMedia === 'function' ? matchMedia('(prefers-reduced-motion: reduce)') : null;
export const reducedMotion = () => !!(RM && RM.matches);

const ZOOM_TAU = 85;          // ms · amortiguación del zoom con rueda (≈ 95 % del recorrido en 250 ms)
const FRICTION_TAU = 320;     // ms · frenado de la inercia del paneo
const EDGE_TAU = 60;          // ms · frenado fuerte cuando la inercia sale del contenido
const OVER = Math.log(1.18);  // exceso máximo de zoom (en log) al forzar un límite con la rueda
const RUBBER_PX = 160;        // px · estiramiento máximo del paneo fuera del contenido
const SPRING_DELAY = 140;     // ms sin rueda antes de volver al límite

// Resistencia creciente: cada paso más allá del límite rinde menos (asíntota en OVER)
function soft(over, add) {
  const raw = -OVER * Math.log(1 - Math.min(over / OVER, 0.999)) + add;
  return OVER * (1 - Math.exp(-raw / OVER));
}
// Estiramiento elástico del paneo (fórmula de rebote de iOS)
function band(d) { return Math.sign(d) * RUBBER_PX * (1 - 1 / (Math.abs(d) * 0.55 / RUBBER_PX + 1)); }

// Trayectoria óptima de zoom + paneo. p = [cx, cy, w]: centro de la vista y ancho visible, en unidades del mundo.
export function interpolateZoom(p0, p1, rho = Math.SQRT2) {
  const [ux0, uy0, w0] = p0, [ux1, uy1, w1] = p1;
  const dx = ux1 - ux0, dy = uy1 - uy0, d2 = dx * dx + dy * dy, r2 = rho * rho, r4 = r2 * r2;
  let S, fn;
  if (d2 < 1e-12) {
    S = Math.log(w1 / w0) / rho;
    fn = (t) => [ux0 + t * dx, uy0 + t * dy, w0 * Math.exp(rho * t * S)];
  } else {
    const d1 = Math.sqrt(d2);
    const b0 = (w1 * w1 - w0 * w0 + r4 * d2) / (2 * w0 * r2 * d1);
    const b1 = (w1 * w1 - w0 * w0 - r4 * d2) / (2 * w1 * r2 * d1);
    const r0 = Math.log(Math.sqrt(b0 * b0 + 1) - b0), r1 = Math.log(Math.sqrt(b1 * b1 + 1) - b1);
    S = (r1 - r0) / rho;
    fn = (t) => {
      const s = t * S, c0 = Math.cosh(r0), u = w0 / (r2 * d1) * (c0 * Math.tanh(rho * s + r0) - Math.sinh(r0));
      return [ux0 + u * dx, uy0 + u * dy, w0 * c0 / Math.cosh(rho * s + r0)];
    };
  }
  fn.cost = Math.abs(S);
  return fn;
}

export class Camera {
  constructor(opts) {
    this.o = Object.assign({ size: () => ({ w: 1, h: 1 }), limits: () => ({ min: 0.1, max: 8 }), constrain: null, onChange: null, onLimit: null }, opts);
    this.view = { x: 0, y: 0, k: 1 };
    this.mode = null;          // null | 'zoom' | 'fly' | 'inertia' | 'drag'
    this.locked = false;
    this._raf = 0; this._last = 0;
    this._zoom = this._fly = this._vel = this._drag = this._done = null;
    this._springT = this._idleT = null;
    this._tick = this._tick.bind(this);
  }

  // ---------- estado ----------
  get moving() { return this.mode !== null; }
  _apply(v, src) { this.view = { x: v.x, y: v.y, k: v.k }; if (this.o.onChange) this.o.onChange(this.view, src); }
  set(v) { this.stop(); this._apply(v, 'set'); }
  stop() {
    const f = this._fly;
    if (this._raf) cancelAnimationFrame(this._raf);
    this._raf = 0; this.mode = null; this.locked = false;
    this._zoom = this._fly = this._vel = this._drag = this._done = null;
    clearTimeout(this._springT); clearTimeout(this._idleT); this._springT = this._idleT = null;
    if (f && f.cancel) f.cancel();
  }
  destroy() { this.stop(); this.o.onChange = this.o.onLimit = this.o.constrain = null; }

  _run(mode) {
    this.mode = mode;
    if (!this._raf) { this._last = performance.now(); this._raf = requestAnimationFrame(this._tick); }
  }
  _tick(now) {
    this._raf = 0;
    const dt = clamp(now - this._last, 1, 64); this._last = now;
    const alive = this.mode === 'zoom' ? this._stepZoom(dt) : this.mode === 'fly' ? this._stepFly(now) : this.mode === 'inertia' ? this._stepInertia(dt) : false;
    if (alive) this._raf = requestAnimationFrame(this._tick);
    else if (this.mode && this.mode !== 'drag') this._end();
  }
  // Fin de un movimiento: si la vista quedó fuera del contenido vuelve con un resorte corto
  _end(skipConstrain) {
    const done = this._done, fly = this._fly;
    const check = !skipConstrain && !(fly && fly.constrain === false);
    this.mode = null; this.locked = false;
    this._zoom = this._fly = this._vel = this._done = null;
    if (check && this.o.constrain) {
      const v = this.view, c = this.o.constrain(v);
      if (Math.abs(c.x - v.x) > 0.5 || Math.abs(c.y - v.y) > 0.5) this.flyTo(c, { duration: 420, ease: EASE.outCubic, constrain: false });
    }
    if (done) done();
  }

  // ---------- zoom con rueda ----------
  zoomAt(factor, sx, sy) {
    if (this.locked) return;
    if (this.mode !== 'zoom') { this.stop(); this._zoom = { tk: this.view.k }; }
    const v = this.view, z = this._zoom;
    // ancla: el punto del mundo que está bajo el cursor se queda bajo el cursor durante toda la amortiguación
    z.ax = sx; z.ay = sy; z.wx = (sx - v.x) / v.k; z.wy = (sy - v.y) / v.k;
    const r = this._rubber(z.tk, factor);
    z.tk = r.k;
    if (r.hit && this.o.onLimit) this.o.onLimit(r.hit);
    clearTimeout(this._springT);
    this._springT = setTimeout(() => {
      this._springT = null;
      const z2 = this._zoom; if (!z2) return;
      const { min, max } = this.o.limits(), c = clamp(z2.tk, min, max);
      if (c !== z2.tk) { z2.tk = c; this._run('zoom'); }
    }, SPRING_DELAY);
    this._run('zoom');
  }
  _rubber(k0, factor) {
    const { min, max } = this.o.limits(), lo = Math.log(min), hi = Math.log(max), L = Math.log(k0), d = Math.log(factor);
    let L1 = L + d;
    if (reducedMotion()) L1 = clamp(L1, lo, hi);
    else if (d > 0 && L1 > hi) { const s = Math.max(L, hi); L1 = hi + soft(s - hi, (L1 - s) * 0.5); }
    else if (d < 0 && L1 < lo) { const s = Math.min(L, lo); L1 = lo - soft(lo - s, (s - L1) * 0.5); }
    const hit = d > 0 && L1 >= hi - 1e-6 ? 1 : d < 0 && L1 <= lo + 1e-6 ? -1 : 0;
    return { k: Math.exp(L1), hit };
  }
  _stepZoom(dt) {
    const z = this._zoom, v = this.view;
    const a = reducedMotion() ? 1 : 1 - Math.exp(-dt / ZOOM_TAU);
    const lk = Math.log(v.k), lt = Math.log(z.tk);
    const k = Math.abs(lt - lk) < 2e-4 ? z.tk : Math.exp(lk + (lt - lk) * a);
    if (k !== v.k) this._apply({ k, x: z.ax - z.wx * k, y: z.ay - z.wy * k }, 'zoom');
    // sigue vivo mientras no llegue o mientras pueda tocar volver del exceso elástico
    return k !== z.tk || this._springT !== null;
  }

  // ---------- vuelos ----------
  flyTo(target, o = {}) {
    this.stop();
    const s = this.o.size(), v = this.view, t = { x: target.x, y: target.y, k: target.k };
    const same = Math.abs(t.x - v.x) < 0.5 && Math.abs(t.y - v.y) < 0.5 && Math.abs(Math.log(t.k / v.k)) < 1e-4;
    const path = interpolateZoom(
      [(s.w / 2 - v.x) / v.k, (s.h / 2 - v.y) / v.k, s.w / v.k],
      [(s.w / 2 - t.x) / t.k, (s.h / 2 - t.y) / t.k, s.w / t.k], o.rho || 1.25);
    const ms = o.duration != null ? o.duration : clamp(path.cost * 650, 320, 1000);
    if (reducedMotion() || same || ms <= 0 || !isFinite(path.cost)) {
      this._apply(t, 'fly'); this._done = o.done || null; this._end(o.constrain === false); return;
    }
    const ease = o.ease || EASE.inOutCubic;
    const at = (u) => { const p = path(ease(u)), k = s.w / p[2]; return { k, x: s.w / 2 - p[0] * k, y: s.h / 2 - p[1] * k }; };
    this._fly = { at, t0: performance.now(), ms, target: t, constrain: o.constrain, cancel: o.cancel };
    this._done = o.done || null;
    this.locked = !!o.lock;
    this._run('fly');
  }
  _stepFly(now) {
    const f = this._fly, u = clamp((now - f.t0) / f.ms, 0, 1);
    this._apply(u < 1 ? f.at(u) : f.target, 'fly');
    return u < 1;
  }
  // Vista a la que se dirige la cámara (para encadenar clics rápidos en + / −)
  _goal() { return this.mode === 'fly' && this._fly ? this._fly.target : this.view; }

  zoomStep(factor, sx, sy) {
    if (this.locked) return;
    const s = this.o.size(); if (sx == null) { sx = s.w / 2; sy = s.h / 2; }
    const base = this._goal() || this.view;
    const { min, max } = this.o.limits(), k = clamp(base.k * factor, min, max);
    if (Math.abs(Math.log(k / base.k)) < 1e-3) {
      const dir = factor > 1 ? 1 : -1;
      if (this.o.onLimit) this.o.onLimit(dir);
      this.bounce(dir, sx, sy);
      return;
    }
    const wx = (sx - base.x) / base.k, wy = (sy - base.y) / base.k;
    this.flyTo({ k, x: sx - wx * k, y: sy - wy * k }, { duration: 360, ease: EASE.outCubic });
  }
  // Pequeño rebote elástico que comunica «ya no se puede más»
  bounce(dir, sx, sy) {
    if (this.locked || reducedMotion()) return;
    const base = this._goal() || this.view;
    this.stop();
    const wx = (sx - base.x) / base.k, wy = (sy - base.y) / base.k;
    const at = (u) => { const k = base.k * Math.exp(dir * 0.05 * Math.sin(Math.PI * u)); return { k, x: sx - wx * k, y: sy - wy * k }; };
    this._fly = { at, t0: performance.now(), ms: 300, target: { x: base.x, y: base.y, k: base.k }, constrain: false };
    this._run('fly');
  }

  // ---------- paneo ----------
  beginDrag() {
    if (this.locked) return false;
    this.stop();
    this.mode = 'drag';
    this._drag = { x: this.view.x, y: this.view.y, s: [] };
    return true;
  }
  dragTo(dx, dy) {
    const d = this._drag; if (!d) return;
    const raw = { k: this.view.k, x: d.x + dx, y: d.y + dy };
    let v = raw;
    if (this.o.constrain) { const c = this.o.constrain(raw); v = { k: raw.k, x: c.x + band(raw.x - c.x), y: c.y + band(raw.y - c.y) }; }
    const now = performance.now();
    d.s.push({ t: now, x: raw.x, y: raw.y });
    while (d.s.length > 2 && now - d.s[0].t > 100) d.s.shift();
    this._apply(v, 'pan');
  }
  endDrag() {
    const d = this._drag; if (!d) return;
    this._drag = null; this.mode = null;
    const s = d.s, a = s[0], b = s[s.length - 1];
    if (!reducedMotion() && a && b && b.t - a.t > 8 && performance.now() - b.t < 60) {
      const vx = (b.x - a.x) / (b.t - a.t), vy = (b.y - a.y) / (b.t - a.t);
      if (Math.hypot(vx, vy) > 0.25) { this._vel = { x: clamp(vx, -4, 4), y: clamp(vy, -4, 4) }; this._run('inertia'); return; }
    }
    this._end();
  }
  _stepInertia(dt) {
    const iv = this._vel, v = this.view;
    let x = v.x + iv.x * dt, y = v.y + iv.y * dt, tau = FRICTION_TAU;
    if (this.o.constrain) {
      const c = this.o.constrain({ x, y, k: v.k }), lim = RUBBER_PX * 0.6;
      if (c.x !== x || c.y !== y) {
        tau = EDGE_TAU;
        x = c.x + clamp(x - c.x, -lim, lim); y = c.y + clamp(y - c.y, -lim, lim);
      }
    }
    const decay = Math.exp(-dt / tau);
    iv.x *= decay; iv.y *= decay;
    this._apply({ k: v.k, x, y }, 'pan');
    return Math.hypot(iv.x, iv.y) > 0.02;
  }
  // Desplazamiento discreto (rueda horizontal / trackpad): se asienta tras un instante sin eventos
  panBy(dx, dy) {
    if (this.locked) return;
    this.stop();
    const v = this.view;
    this._apply({ k: v.k, x: v.x + dx, y: v.y + dy }, 'pan');
    this._idleT = setTimeout(() => { this._idleT = null; if (!this.mode) this._end(); }, 160);
  }
}
