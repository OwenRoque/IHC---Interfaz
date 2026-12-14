// Áreas de interés (AOI) de la interfaz.
// Cada punto de mirada se asigna, con document.elementFromPoint, a dos niveles:
//   · zona      región grande de la pantalla (barra superior, panel izquierdo, lienzo, lector…)
//   · elemento  pieza concreta dentro de la zona (pestaña «Mapa», resultado nº 3, sección «Método»…)
// Las reglas se comprueban subiendo desde el elemento bajo la mirada: gana la regla más cercana.
// Para nombrar una zona a mano basta con añadir data-aoi="Nombre" (zona) o data-aoi-el="Nombre" (elemento).

const txt = (el, sel, n = 30) => {
  const t = ((sel ? el.querySelector(sel) : el) || el).textContent.replace(/\s+/g, ' ').trim();
  return t.length > n ? t.slice(0, n - 1) + '…' : t;
};
const aria = (el) => el.getAttribute('aria-label') || '';
const nth = (el, sel) => { const p = el.parentElement; return p ? [...p.children].filter((c) => c.matches(sel)).indexOf(el) + 1 : 1; };

// Zonas · g = global (igual en todas las vistas)
export const ZONES = [
  { sel: '[data-aoi]', label: (el) => el.dataset.aoi },
  { sel: '.et-dock, .et-pop', label: () => 'Herramienta de eye tracking', g: 1 },
  { sel: '#toasts', label: () => 'Avisos', g: 1 },
  { sel: '.topbar', label: () => 'Barra superior', g: 1 },
  { sel: '.drawer', label: (el) => 'Cajón · ' + aria(el) },
  { sel: 'aside.aside[aria-label]', label: (el) => (el.classList.contains('right') ? 'Panel derecho · ' : 'Panel izquierdo · ') + aria(el) },
  { sel: '.cv', label: () => 'Lienzo' },
  { sel: '.res-list', label: () => 'Lista de resultados' },
  { sel: '.reader', label: () => 'Lector (texto del paper)' },
  { sel: '.qt', label: () => 'Tabla de preguntas' },
  { sel: 'section.qcard', label: () => 'Pregunta y consulta' },
  { sel: '.strip[aria-label]', label: (el) => aria(el) },
  { sel: '.home-foot', label: () => 'Pie · revisión del asesor' },
  { sel: '.view > .bar, .view section.col > .bar, .view > .row ~ .bar', label: (el) => 'Barra de herramientas ' + nth(el, '.bar') },
  { sel: '.view', label: () => 'Contenido (otros)' }
];

// Elementos (detalle)
export const ELEMENTS = [
  { sel: '[data-aoi-el]', label: (el) => el.dataset.aoiEl },
  { sel: '.topbar .brand', label: () => 'Logo', g: 1 },
  { sel: '.topbar .topic', label: () => 'Tema y pregunta', g: 1 },
  { sel: '.topbar .nav a', label: (el) => 'Pestaña · ' + txt(el), g: 1 },
  { sel: '.topbar .advisor', label: () => 'Insignia del asesor', g: 1 },
  { sel: '.topbar .icon-btn, .topbar .et-top', label: (el) => 'Botón · ' + (el.getAttribute('aria-label') || el.title || 'icono'), g: 1 },
  { sel: '.toast', label: () => 'Aviso', g: 1 },
  { sel: '.popover, .menu', label: (el) => 'Menú · ' + (aria(el) || 'emergente') },
  { sel: 'article.res', label: (el) => 'Resultado nº ' + nth(el, 'article.res') },
  { sel: '.doc-head', label: () => 'Encabezado del paper' },
  { sel: '.doc-sec', label: (el) => 'Sección · ' + txt(el, 'h3', 24) },
  { sel: '.toc', label: () => 'Índice de secciones' },
  { sel: '.fig', label: () => 'Tabla de resultados del paper' },
  { sel: '.tcard', label: (el) => 'Tarjeta · ' + txt(el, 'strong', 24) },
  { sel: '.cv-node', label: (el) => 'Nodo · ' + (txt(el, '.mn-label', 24) || 'paper') },
  { sel: '.cv-tools', label: () => 'Controles de zoom' },
  { sel: '.cv-hint', label: () => 'Ayuda del lienzo' },
  { sel: '.cv-top', label: () => 'Aviso del lienzo' },
  { sel: '.legend', label: () => 'Leyenda' },
  { sel: '.q-interp', label: () => 'Interpretación de la pregunta' },
  { sel: '.qbox', label: () => 'Campo de pregunta' },
  { sel: '.q-query', label: () => 'Consulta (bloques)' },
  { sel: '.q-sug', label: () => 'Sugerencias de la IA' },
  { sel: '.tray', label: () => 'Bandeja de términos' },
  { sel: '.btn-primary, .btn-dark, .btn-lg', label: (el) => 'Acción · ' + txt(el, null, 26) },
  { sel: '.bar', label: () => 'Barra de herramientas' }
];

export const VIEW_LABEL = {
  buscar: '1 · Buscar', 'buscar-resultados': '1 · Buscar · Resultados', explorar: '2 · Explorar', evaluar: '3 · Evaluar', 'evaluar-tabla': '3 · Evaluar · Comparar',
  inicio: 'Inicio', busqueda: 'Búsqueda', mapa: 'Mapa', arbol: 'Árbol',
  'lectura-ficha': 'Lectura · Ficha', 'lectura-tabla': 'Lectura · Tabla', lectura: 'Lectura', seleccion: 'Selección'
};
export const viewLabel = (v) => VIEW_LABEL[v] || v;

function match(el, rules) {
  for (let n = el; n && n.nodeType === 1; n = n.parentElement) {
    for (const r of rules) if (n.matches(r.sel)) return { label: r.label(n) || '—', g: !!r.g, node: n };
  }
  return null;
}

// Clave estable entre sesiones: «vista|nivel|nombre» (las zonas globales usan la vista «*»)
export const aoiKey = (view, level, m) => `${m.g ? '*' : view}|${level}|${m.label}`;
export function parseKey(k) { const [v, level, ...rest] = k.split('|'); return { view: v, level, label: rest.join('|') }; }

// Resuelve el punto (x, y) en pantalla → { zone, elem } (claves) o null si cae fuera del documento
export function resolve(x, y, view) {
  const el = document.elementFromPoint(x, y);
  if (!el) return null;
  const z = match(el, ZONES) || { label: 'Fuera de la vista', g: 1 };
  const e = match(el, ELEMENTS);
  const zone = aoiKey(view, 'z', z);
  const elem = e ? aoiKey(view, 'e', e) : aoiKey(view, 'e', { label: z.label + ' (resto)', g: z.g });
  return { zone, elem };
}

// Instantánea de la maqueta: rectángulos de las zonas y elementos visibles, en coordenadas normalizadas 0–1
export function snapshot(view) {
  const W = innerWidth, H = innerHeight, out = { w: W, h: H, t: Date.now(), z: [], e: [] };
  const vis = (r) => r.width > 4 && r.height > 4 && r.right > 0 && r.bottom > 0 && r.left < W && r.top < H;
  const box = (r) => [r.left / W, r.top / H, r.width / W, r.height / H].map((v) => Math.round(v * 10000) / 10000);
  const seen = new Set();
  const take = (rules, level, list, max) => {
    for (const r of rules) {
      if (r.sel === '[data-aoi]' && level === 'z' && !document.querySelector('[data-aoi]')) continue;
      for (const n of document.querySelectorAll(r.sel)) {
        if (list.length >= max || seen.has(n)) continue;
        // solo cuenta si esta regla es la que ganaría para el propio nodo
        const m = match(n, level === 'z' ? ZONES : ELEMENTS); if (!m || m.node !== n) continue;
        if (level === 'z' && r.sel === '.view') continue;
        if (n.closest('.et-dock, .et-pop, .et-ovbar, .et-modal')) continue;
        const rc = n.getBoundingClientRect(); if (!vis(rc)) continue;
        seen.add(n);
        list.push({ k: aoiKey(view, level, m), b: box(rc) });
      }
    }
  };
  take(ZONES, 'z', out.z, 60);
  take(ELEMENTS, 'e', out.e, 220);
  return out;
}

// Rectángulos actuales de las zonas en la pantalla real (para la superposición en vivo)
export function liveRects(view, level = 'z') {
  const s = snapshot(view);
  return (level === 'z' ? s.z : s.e).map((o) => ({ k: o.k, x: o.b[0] * innerWidth, y: o.b[1] * innerHeight, w: o.b[2] * innerWidth, h: o.b[3] * innerHeight }));
}

// Cuadrícula 3×3 de la pantalla
export const GRID = ['Arriba izquierda', 'Arriba centro', 'Arriba derecha', 'Centro izquierda', 'Centro', 'Centro derecha', 'Abajo izquierda', 'Abajo centro', 'Abajo derecha'];
export const gridCell = (xn, yn) => Math.min(2, Math.max(0, Math.floor(yn * 3))) * 3 + Math.min(2, Math.max(0, Math.floor(xn * 3)));
