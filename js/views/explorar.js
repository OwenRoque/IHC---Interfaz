// Paso 2 · Explorar (E5): un solo lienzo para ampliar desde papers (reemplaza Mapa + Árbol de la v3).
//   · Franja de semillas = el antiguo Árbol: orden en que se amplió, cuánto aportó cada una y cuándo parar (0 ✓).
//   · Vías (← → ≈ autor) como filtros del mismo mapa: el plan 0 de T2 permite recorrerlas en cualquier orden.
//   · Panel derecho: ficha resumida + control de decisión compartido + «Crear mapa desde aquí» (cualquier nodo).
//   · Pie: guardar todos los nuevos para evaluar (versión por lote del mismo control).
import { store, S, P, yMin, colOf, nodeState, relOf, routeOf, isSeed, readable, isFoundational, analyze, counts } from '../store.js';
import { ROUTES, MAP, INITIAL_SEEDS } from '../data.js';
import { Graph, zoomControls, bindZoomControls } from '../canvas.js';
import { icon, esc, glyph, toast, STATE_LABEL } from '../ui.js';
import { fichaMini, decisionHtml, onDecision, closeDecisionMenu, dc, typing, stepBtn, savedWhere, avisarGuardado } from '../shared.js';

const W = 1000, H = 640;
// eje de años comprimido antes de 2020 para dar espacio a los trabajos recientes
const X0 = (y) => (y < 2020 ? 60 + (Math.max(y, 2013) - 2013) / 7 * 230 : 290 + (y - 2020) / 6 * 670);
// Las semillas originales conservan el eje comprimido; las demás usan un eje lineal ajustado a los años de su mapa
const ORIGINAL = MAP.original;
function axisOf(seed) {
  if (ORIGINAL.includes(seed)) return { X: X0, ticks: [2014, 2017, 2020, 2022, 2024, 2026] };
  const r = relOf(seed), ys = [seed].concat(r.ref, r.cit, r.sim, r.aut).filter((id) => P[id]).map((id) => P[id].year);
  const hi = Math.max(...ys, Math.min(...ys) + 4), lo = Math.max(Math.min(...ys), hi - 11), span = hi - lo + 1; // los muy antiguos se pegan al borde izquierdo
  const step = span > 16 ? 5 : span > 9 ? 2 : 1, ticks = [];
  for (let y = Math.ceil(lo / step) * step; y <= hi; y += step) ticks.push(y);
  return { X: (y) => 60 + (Math.max(y, lo) - lo + 0.5) / span * 880, ticks };
}
const Y = (c) => 585 - Math.log(Math.min(c, 1000) + 1) / Math.log(1001) * 530;
const JIT = MAP.jitter;
const rad = (c) => (14 + 6 * Math.log(Math.min(c, 1000) + 1) / Math.LN10) / 2;
const hsh = (s) => { let h = 7; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 9973; return h / 9973; };

const ROUTE_TXT = { ref: 'citado por', cit: 'cita a', sim: 'similar a', aut: 'del mismo autor que' };
const ROUTE_HELP = { ref: 'Papers que la semilla cita (hacia atrás)', cit: 'Papers posteriores que citan a la semilla', sim: 'Papers con tema parecido según Semantic Scholar', aut: 'Otros trabajos de los mismos autores' };
let root = null, graph = null, ctx = null, offDoc = null, offGuides = null;
const local = { seed: null, sel: null, on: { ref: true, cit: true, sim: true, aut: true }, hideDes: false, sort: 'year', fitK: 1, leaving: false };

export function mapLayout(seed) {
  const r = relOf(seed), ids = [seed].concat(r.ref, r.cit, r.sim, r.aut), X = axisOf(seed).X;
  const saved = (S().pos.map || {})[seed] || {};
  const pos = {};
  ids.forEach((id) => {
    const p = P[id]; if (!p) return;
    const j = JIT[id] || [0, 0];
    pos[id] = saved[id] ? Object.assign({}, saved[id]) : { x: X(p.year) + j[0], y: Y(p.cit) + j[1] };
  });
  // separa los nodos que quedarían encimados (solo los que el usuario no ha movido)
  const free = ids.filter((id) => pos[id] && !saved[id] && id !== seed);
  for (let it = 0; it < 80; it++) {
    let moved = false;
    ids.forEach((a, i) => ids.slice(i + 1).forEach((b) => {
      if (!pos[a] || !pos[b]) return;
      let dx = pos[b].x - pos[a].x, dy = pos[b].y - pos[a].y, d = Math.hypot(dx, dy);
      const min = (a === seed || b === seed ? 38 : 30) + (rad(P[a].cit) + rad(P[b].cit)) * 0.5;
      if (d >= min) return;
      if (d < 0.5) { const t = hsh(a + b) * 6.283; dx = Math.cos(t); dy = Math.sin(t); d = 1; }
      const push = (min - d) / 2 + 0.5, ux = dx / d, uy = dy / d;
      if (free.includes(b)) { pos[b].x += ux * push * (free.includes(a) ? 1 : 2); pos[b].y += uy * push * (free.includes(a) ? 1 : 2); moved = true; }
      if (free.includes(a)) { pos[a].x -= ux * push * (free.includes(b) ? 1 : 2); pos[a].y -= uy * push * (free.includes(b) ? 1 : 2); moved = true; }
    }));
    free.forEach((id) => { pos[id].x = Math.min(W - 40, Math.max(40, pos[id].x)); pos[id].y = Math.min(H - 50, Math.max(36, pos[id].y)); });
    if (!moved) break;
  }
  return pos;
}

function seedParent(id) { const o = S().origin[id]; return !o || o === 'base' ? 'root' : o; }

function freshOf(seed) {
  const r = relOf(seed);
  return [...new Set([].concat(r.ref, r.cit, r.sim, r.aut))].filter((id) => id !== seed && !colOf(id));
}

function nodesAndEdges() {
  const seed = local.seed, r = relOf(seed), pos = mapLayout(seed);
  const shown = [seed];
  Object.keys(r).forEach((rt) => { if (local.on[rt]) r[rt].forEach((id) => { if (id !== seed && !shown.includes(id) && !(local.hideDes && nodeState(id) === 'des')) shown.push(id); }); });
  const ym = yMin();
  const nodes = shown.map((id) => {
    const p = P[id], isS = id === seed, st = isS ? 'seed' : nodeState(id), found = isFoundational(id), out = p.year < ym && !found;
    const d = isS ? 36 : rad(p.cit) * 2, size = found ? d * 0.82 : d;
    return {
      id, x: pos[id].x, y: pos[id].y, r: d / 2,
      cls: (isS ? 'seed ' : `r-${routeOf(seed, id)} `) + `s-${st}` + (st === 'des' ? ' is-des' : ''),
      aria: `${p.who}: ${p.title} · ${STATE_LABEL[st] || ''}`,
      html: `<div class="mn g-${st}${found ? ' found' : ''}" style="width:${size.toFixed(0)}px;height:${size.toFixed(0)}px"></div>${out ? `<span class="mn-badge clock" title="Fuera del rango de años">${icon('clock', 9, 3.4)}</span>` : ''}<span class="mn-label">${esc(p.short)}</span>`
    };
  });
  const edges = [];
  shown.forEach((id) => {
    if (id === seed) return;
    const rt = routeOf(seed, id);
    if (rt === 'cit') edges.push({ from: id, to: seed, kind: 'cit', arrow: true });
    else if (rt === 'ref') edges.push({ from: seed, to: id, kind: 'ref', arrow: true });
    else edges.push({ from: seed, to: id, kind: rt });
  });
  const bg = '';
  return { nodes, edges, bg };
}

// ---------- guías del lienzo (pantalla): eje de años, eje de citas y zona fuera de rango ----------
// Se recalculan con cada paneo/zoom: el texto y las líneas mantienen su tamaño y los ejes quedan fijos al borde.
let guides = null;
// por prioridad: primero potencias de 10, luego intermedios si el zoom deja espacio
const CIT_TICKS = [[1000, 100, 10, 1, 0], [500, 50, 5], [200, 20, 2]];
function mountGuides(host) {
  const under = document.createElement('div'); under.className = 'gd gd-under'; under.setAttribute('aria-hidden', 'true');
  const over = document.createElement('div'); over.className = 'gd gd-over'; over.setAttribute('aria-hidden', 'true');
  host.insertBefore(under, host.firstChild); host.appendChild(over);
  guides = { under, over };
}
function drawGuides() {
  if (!graph || !guides || !local.seed) return;
  const v = graph.getView(), { w, h } = graph.size(), ax = axisOf(local.seed), X = ax.X, ym = yMin();
  const sx = (x) => v.x + x * v.k, sy = (y) => v.y + y * v.k, AX = 32, plotB = h - AX;
  // años: densidad adaptada al zoom (1, 2, 5 o 10 años entre marcas, según el espacio en pantalla)
  let lo = 2000; while (lo < 2030 && !(X(lo + 1) - X(lo) > 0.01)) lo++;
  const hi = ax.ticks[ax.ticks.length - 1], years = []; let last = -1e9;
  for (let y = lo; y <= hi; y++) {
    const px = sx(X(y)), per = Math.abs((y < hi ? X(y + 1) - X(y) : X(y) - X(y - 1))) * v.k;
    const step = per >= 48 ? 1 : per * 2 >= 48 ? 2 : per * 5 >= 48 ? 5 : 10;
    if (y % step || px - last < 44 || px < 8 || px > w - 56) continue;
    years.push([y, px]); last = px;
  }
  // citas (escala logarítmica): marcas separadas al menos 28 px
  const bn = root.querySelector('#m-banner .banner'), top = bn ? bn.getBoundingClientRect().bottom - graph.host.getBoundingClientRect().top + 44 : 44;
  const cits = [];
  CIT_TICKS.forEach((lvl) => lvl.forEach((c) => { const py = sy(Y(c)); if (py < top || py > plotB - 10 || cits.some(([, q]) => Math.abs(q - py) < 40)) return; cits.push([c, py]); }));
  cits.sort((a, b) => a[1] - b[1]);
  // zona fuera de rango: todo lo anterior al año mínimo, hasta el borde izquierdo de la pantalla
  const bx = ym > lo ? sx((X(ym - 1) + X(ym)) / 2) : -1, bw = Math.min(bx, w);
  const banner = !!bn;
  guides.under.innerHTML =
    cits.map(([, py]) => `<span class="gd-grid" style="top:${py.toFixed(1)}px"></span>`).join('') +
    (bw > 0 ? `<span class="gd-band" style="width:${bw.toFixed(1)}px;height:${plotB}px"></span>` : '');
  guides.over.innerHTML =
    (bw > 0 && bx < w ? `<span class="gd-edge" style="left:${bx.toFixed(1)}px;height:${plotB}px"></span>` : '') +
    (bw > 150 ? `<span class="gd-band-k" style="top:${banner ? 64 : 12}px;left:${Math.max(12, Math.min(bw - 12, w) - 214).toFixed(0)}px">${icon('clock', 12, 2.2)}Antes de ${ym} · fuera del rango</span>`
      : bw > 0 && bx < w ? `<span class="gd-band-k mini" style="top:${banner ? 64 : 12}px;left:${Math.max(4, bx - 30).toFixed(0)}px" title="Antes de ${ym}: fuera del rango">${icon('clock', 12, 2.2)}&lt; ${ym}</span>` : '') +
    cits.map(([c, py], i) => `<span class="gd-y" style="top:${py.toFixed(1)}px">${i ? c : `${c} citas`}</span>`).join('') +
    `<div class="gd-x" style="height:${AX}px">${years.map(([y, px]) => `<span class="gd-t" style="left:${px.toFixed(1)}px">${y}</span>`).join('')}<span class="gd-x-k">Año</span></div>`;
}

function sideHtml() {
  const seed = local.seed, id = local.sel && P[local.sel] ? local.sel : seed, isS = id === seed;
  const rt = isS ? null : routeOf(seed, id);
  const route = isS ? 'semilla de este mapa' : `${ROUTE_TXT[rt]} ${P[seed].short}`;
  const fresh = freshOf(seed), n = Object.values(relOf(id)).reduce((a, l) => a + l.length, 0);
  return `<div class="sc" data-aoi="Panel derecho · Ficha">
      ${fichaMini(id, { route, state: isS && !colOf(id) ? 'seed' : null })}
      <div style="display:flex;flex-direction:column;gap:8px;margin-top:2px">
        ${decisionHtml(id, { states: ['pre', 'inc', 'dud', 'des'], wide: true })}
        ${isS ? '' : `<button type="button" class="btn btn-dark btn-lg" data-act="seed" data-id="${id}" title="${n} relacionados">${icon('branch', 15)}${isSeed(id) ? 'Abrir su mapa' : 'Crear mapa desde aquí'}</button>`}
      </div>
    </div>
    <div class="xp-foot" data-aoi="Panel derecho · Pasos">
      <div class="xp-save">
      ${fresh.length ? `<span class="xp-n"><strong>${fresh.length}</strong> ${fresh.length > 1 ? 'papers nuevos' : 'paper nuevo'} en este mapa</span><span class="grow"></span>
        <button type="button" class="btn btn-primary" data-act="saveAll">${icon('bookmark', 14, 2.4)}Guardar ${fresh.length} para evaluar</button>`
        : `<span class="xp-n">${icon('check', 14, 2.4)}Mapa revisado</span>`}
      </div>
      <nav class="step-row" aria-label="Cambiar de paso">
        ${stepBtn(1, { back: true })}
        ${stepBtn(3, { primary: !fresh.length, count: counts().pre })}
      </nav>
    </div>`;
}

// Franja de semillas (antes: Árbol) + vías
function seedGain(sd) { return Object.keys(S().origin).filter((id) => S().origin[id] === sd).length; }
function sugSeedOf() {
  const all = Object.values(relOf(local.seed)).flat();
  return MAP.suggest.find((id) => P[id] && !isSeed(id) && id !== local.seed) || all.filter((id) => !isSeed(id) && colOf(id) === 'inc').sort((a, b) => P[b].cit - P[a].cit)[0];
}
function routeSample(rt) {
  const line = { ref: '', cit: '', sim: ' stroke-dasharray="5 4"', aut: ' stroke-dasharray="1 5" stroke-linecap="round" stroke-width="2.4"' }[rt];
  const head = rt === 'ref' ? '<path d="M6 1L1 5L6 9" fill="none" stroke="currentColor" stroke-width="1.6"/>' : rt === 'cit' ? '<path d="M22 1L27 5L22 9" fill="none" stroke="currentColor" stroke-width="1.6"/>' : '';
  return `<svg class="rs" width="28" height="10" viewBox="0 0 28 10" aria-hidden="true"><path d="M2 5H26" stroke="currentColor" stroke-width="1.6"${line}/>${head}</svg>`;
}
function barHtml() {
  const seed = local.seed, r = relOf(seed), seeds = S().seeds.map((s) => s.id), sug = sugSeedOf(), fresh = freshOf(seed).length;
  if (!seeds.includes(seed)) seeds.push(seed);
  return `<div class="seeds" role="group" aria-label="Semillas" data-aoi="Semillas">
      <span class="bar-k">Semillas</span>
      ${seeds.map((sd, i) => { const on = sd === seed, g = seedGain(sd), done = !g && !freshOf(sd).length;
        return `${i ? '<span class="seed-sep" aria-hidden="true">›</span>' : ''}<button type="button" class="seedc" data-act="pickSeed" data-id="${sd}" aria-pressed="${on}" title="${done ? 'Ronda agotada: sin papers nuevos' : `${g} papers guardados desde esta semilla`}">${esc(P[sd].short)}${done ? `<span class="gain done">${icon('check', 12, 2.6)}</span>` : g ? `<span class="gain">+${g}</span>` : ''}</button>`; }).join('')}
      ${sug && fresh ? `<button type="button" class="seedc sug" data-act="seed" data-id="${sug}" title="Semilla sugerida: el incluido más citado de este mapa">${icon('plus', 12, 2.4)}${esc(P[sug].short)}</button>` : ''}
    </div>
    <span class="grow"></span>
    <div class="routes" role="group" aria-label="Conexiones visibles">
      <span class="bar-k">Mostrar</span>
      ${Object.keys(ROUTES).map((rt) => { const n = r[rt].length, nv = r[rt].filter((id) => !colOf(id)).length; return `<button type="button" class="rbtn${local.on[rt] ? '' : ' off'}" data-act="route" data-v="${rt}" data-hl="r-${rt}" aria-pressed="${local.on[rt]}" title="${ROUTE_HELP[rt]}">${routeSample(rt)}${ROUTES[rt][1]} <span class="rn">${n}</span>${nv ? `<span class="newc">${nv} ${nv > 1 ? 'nuevos' : 'nuevo'}</span>` : ''}</button>`; }).join('')}
    </div>
    ${MAP.srcNote[seed] ? `<span class="chip src-note" title="${esc(MAP.srcNote[seed])}">${icon('alert', 12, 2.4)}Referencias de Semantic Scholar</span>` : ''}`;
}
function countFrom(seed) { return seedGain(seed); }

function legendHtml() {
  const seed = local.seed, r = relOf(seed), ids = [...new Set([].concat(r.ref, r.cit, r.sim, r.aut))].filter((id) => id !== seed);
  const cnt = { inc: 0, dud: 0, pre: 0, new: 0, des: 0 };
  ids.forEach((id) => { cnt[nodeState(id)]++; });
  return [['inc', 'Incluido'], ['dud', 'Dudoso'], ['pre', 'Por leer'], ['new', 'Nuevo'], ['des', 'Descartado']].filter(([k]) => cnt[k] || k === 'des').map(([k, l]) =>
    k === 'des' ? `<button type="button" class="lg${local.hideDes ? ' off' : ''}" data-act="hideDes" data-hl="s-des" aria-pressed="${!local.hideDes}" title="${local.hideDes ? 'Mostrar' : 'Ocultar'} descartados">${glyph(k, 12)}${l} <span class="rn">${cnt[k]}</span></button>`
      : `<span class="lg" data-hl="s-${k}">${glyph(k, 12)}${l} <span class="rn">${cnt[k]}</span></span>`).join('') +
    `<span class="grow"></span><span class="lg quiet">${glyph('seed', 12)}Semilla</span>
     <span class="lg quiet"><span class="mn found" style="width:9px;height:9px;border:2px solid var(--ink3);display:inline-block"></span>Fundacional</span>
     <span class="lg quiet">Tamaño = citas</span>`;
}

function paintPanels() {
  if (!root) return;
  root.querySelector('#m-side').innerHTML = sideHtml();
  root.querySelector('#m-bar').innerHTML = barHtml();
  root.querySelector('#m-leg').innerHTML = legendHtml();
  requestAnimationFrame(drawGuides);
  const fresh = freshOf(local.seed).length, sug = sugSeedOf();
  root.querySelector('#m-banner').innerHTML = fresh === 0 ? `<div class="banner xp-stop" role="status" data-cv-ignore>${icon('check', 16, 2.4)}<span>No quedan papers nuevos en el mapa de <strong>${esc(P[local.seed].short)}</strong></span>${sug ? `<button type="button" class="btn btn-primary btn-sm" data-act="seed" data-id="${sug}">${icon('branch', 14)}Ampliar desde ${esc(P[sug].short)}</button>` : ''}</div>` : '';
}

function paintGraph(fit) {
  const d = nodesAndEdges();
  graph.setData(d);
  graph.setFocus(local.sel === local.seed ? null : local.sel);
  // encuadre fijo del plano (ejes incluidos) para que el zoom sea igual en todas las semillas
  if (fit) { graph.fit(36, false); local.fitK = graph.getView().k; }
  drawGuides();
}

// Sin semilla pedida: la última explorada, si no el guardado más citado y, si aún no hay nada, la semilla del tema
function firstSeed() {
  const st = S();
  if (st.seeds.length) return st.seeds[st.seeds.length - 1].id;
  const saved = Object.keys(st.col).filter((id) => P[id]).sort((a, b) => P[b].cit - P[a].cit);
  return saved[0] || INITIAL_SEEDS[0].id;
}

function exploreSeed(id, from) {
  if (!isSeed(id)) store.update((st) => { st.seeds.push({ id, parent: st.origin[id] ? seedParent(id) : (from && from !== id ? from : 'root'), date: '23 nov' }); st.ui.mapSeed = id; });
  else store.update((st) => { st.ui.mapSeed = id; });
}

function setSeed(id, animate) {
  const from = local.seed;
  local.seed = id; local.sel = id; local.leaving = false;
  exploreSeed(id, from);
  paintPanels();
  paintGraph(true);
  if (animate) { const v = graph.getView(); graph.setView({ k: v.k * 0.55, x: v.x + graph.size().w * 0.22, y: v.y + graph.size().h * 0.22 }); graph.flyTo(v, { duration: 560, constrain: false }); }
}

function saveIds(ids) {
  const seed = local.seed;
  store.update((st) => { ids.forEach((id) => { if (!st.col[id]) { st.col[id] = 'pre'; st.origin[id] = seed; } }); });
}

function onAct(act, d) {
  if (act === 'dec') { onDecision(d, paintPanels, { mode: 'col', origin: local.seed }); return; }
  if (act === 'sel') { local.sel = d.id; paintPanels(); graph.setFocus(d.id === local.seed ? null : d.id); graph.focusNode(d.id, { ifHidden: true }); }
  else if (act === 'pickSeed') setSeed(d.id, true);
  else if (act === 'seed') setSeed(d.id, true);
  else if (act === 'route') { local.on[d.v] = !local.on[d.v]; paintPanels(); paintGraph(false); }
  else if (act === 'hideDes') { local.hideDes = !local.hideDes; paintPanels(); paintGraph(false); }
  else if (act === 'sort') { local.sort = d.v; paintPanels(); }
  else if (act === 'saveOne') {
    saveIds([d.id]); avisarGuardado([d.id]);
    toast(`«${esc(P[d.id].short)}» ${savedWhere(d.id)}`, { icon: 'bookmark', undo: () => store.update((st) => { if (st.col[d.id] === 'pre') { delete st.col[d.id]; delete st.origin[d.id]; } }) });
  } else if (act === 'saveAll') {
    const ids = freshOf(local.seed);
    saveIds(ids); avisarGuardado(ids);
    const sin = ids.filter((id) => !readable(id)).length;
    toast(`${ids.length} papers guardados en <b>Evaluar › Por leer</b>${sin ? ` (${sin} sin texto abierto: ver <b>Avance</b>)` : ''}`, { icon: 'eval', undo: () => store.update((st) => { ids.forEach((id) => { if (st.col[id] === 'pre') { delete st.col[id]; delete st.origin[id]; } }); }) });
  }
}

export default {
  mount(el, params, c) {
    root = el; ctx = c;
    el.innerHTML = `<div class="bar" id="m-bar" style="gap:10px"></div>
    <div class="row">
      <section class="col" style="flex:1 1 auto" data-aoi="Lienzo del mapa">
        <div class="xp-cv" style="position:relative;flex:1 1 auto;display:flex;min-height:0">
          <div id="m-cv" style="flex:1 1 auto;display:flex"></div>
          <div class="cv-top" id="m-banner"></div>
          <span class="cv-hint" data-cv-ignore><span class="kbd">Doble clic</span> crea el mapa de un paper · <span class="kbd">Arrastrar</span> mueve · <span class="kbd">Rueda</span> zoom</span>
          ${zoomControls()}
        </div>
        <div class="bar legend" id="m-leg"></div>
      </section>
      <aside class="aside right xp-side" id="m-side" aria-label="Ficha del paper"></aside>
    </div>`;
    const host = el.querySelector('#m-cv');
    graph = new Graph(host, {
      // de 100 % (todo el plano a la vista) a 400 %: alejarse más solo deja vacío alrededor de los ejes
      zoomRange: [1, 4], fitPad: 36, contain: true,
      fitRect: () => ({ x: 0, y: 0, w: W, h: H + 36 }),
      onSelect: (id) => { local.sel = id; paintPanels(); graph.setFocus(id === local.seed ? null : id); },
      onBackground: () => { local.sel = local.seed; paintPanels(); graph.setFocus(null); },
      onMove: (id, x, y) => { const st = store.state; st.pos.map[local.seed] = st.pos.map[local.seed] || {}; st.pos.map[local.seed][id] = { x, y }; store.save(); },
      onOpen: (id) => { if (id !== local.seed) setSeed(id, true); },
      onZoom: () => {}
    });
    bindZoomControls(el, graph);
    mountGuides(host);
    offGuides = graph.on('view', drawGuides);
    const onDoc = (ev) => { if (dc.menu && root && !ev.target.closest('.dc')) { dc.menu = null; paintPanels(); } };
    const onKey = (ev) => { if (ev.key === 'Escape' && !typing(ev) && closeDecisionMenu()) paintPanels(); };
    document.addEventListener('click', onDoc); document.addEventListener('keydown', onKey);
    offDoc = () => { document.removeEventListener('click', onDoc); document.removeEventListener('keydown', onKey); };
    const cvEl = el.querySelector('#m-cv');
    el.addEventListener('pointerover', (ev) => { const t = ev.target.closest('[data-hl]'); cvEl.dataset.hl = t && el.contains(t) && !t.classList.contains('off') ? t.dataset.hl : ''; });
    el.addEventListener('focusin', (ev) => { const t = ev.target.closest('[data-hl]'); cvEl.dataset.hl = t && !t.classList.contains('off') ? t.dataset.hl : ''; });
    el.addEventListener('focusout', () => { cvEl.dataset.hl = ''; });
    el.addEventListener('pointerleave', () => { cvEl.dataset.hl = ''; });
    el.addEventListener('click', (ev) => { const t = ev.target.closest('[data-act]'); if (t && el.contains(t)) { ev.preventDefault(); onAct(t.dataset.act, t.dataset); } });
    const seed = params.seed && P[params.seed] ? params.seed : (S().ui.mapSeed && P[S().ui.mapSeed] ? S().ui.mapSeed : firstSeed());
    requestAnimationFrame(() => { if (root) setSeed(seed, params.from === 'zoomin'); });
    local.seed = seed; local.sel = seed;
  },
  update() { if (!root || !local.seed) return; paintPanels(); paintGraph(false); },
  unmount() { if (offGuides) offGuides(); offGuides = null; guides = null; if (graph) graph.destroy(); if (offDoc) offDoc(); offDoc = null; dc.menu = null; root = null; graph = null; }
};
