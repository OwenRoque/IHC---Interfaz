// Árbol de mapas: flujo de búsqueda en un lienzo con zoom tipo Prezi.
// Acercarse lo suficiente a una tarjeta abre su Mapa; alejarse desde el Mapa vuelve aquí.
import { store, S, P, counts, nodeState, relOf, routeOf, isSeed, colOf } from '../store.js';
import { ROUTES, SEARCH_LOG, AREA_TERMS, TERM_GAIN, EXTRA } from '../data.js';
import { Graph, zoomControls, bindZoomControls } from '../canvas.js';
import { mapLayout } from './mapa.js';
import { icon, esc, glyph, toast, dbBadge, download, STATE_LABEL } from '../ui.js';

let root = null, graph = null, ctx = null;
const local = { sel: 'lu', fitK: 1, leaving: false };
const DEFAULT = { root: [40, 230], lu: [330, 230], luo: [630, 70], bai: [930, 50], rouard: [330, 500], col: [930, 380] };
const SIZE = { root: [210, 150], seed: [220, 160], sug: [200, 130], col: [250, 190] };
const SUGGESTED = ['rouard'];

function gainOf(seed) { return Object.keys(S().origin).filter((id) => S().origin[id] === seed).length; }
// papers del mapa que aún no se guardaron ni descartaron
function freshOf(seed) { const r = relOf(seed); return [...new Set([].concat(r.ref, r.cit, r.sim, r.aut))].filter((id) => id !== seed && !colOf(id)); }
function cardsModel() {
  const st = S(), cards = [{ id: 'root', kind: 'root', name: 'Búsqueda · S I G', parent: null }];
  st.seeds.forEach((s) => cards.push({ id: s.id, kind: 'seed', name: P[s.id].short, parent: s.parent || 'root', date: s.date }));
  SUGGESTED.filter((id) => !isSeed(id)).forEach((id) => cards.push({ id, kind: 'sug', name: P[id].short, parent: 'root' }));
  cards.push({ id: 'col', kind: 'col', name: 'Colección', parent: null });
  // posiciones: guardadas, por defecto o calculadas por profundidad
  const depth = (c) => { let d = 0, p = c.parent; while (p && p !== 'root') { d++; const pc = cards.find((x) => x.id === p); p = pc ? pc.parent : null; } return c.parent ? d + 1 : 0; };
  const used = {};
  const placed = [];
  const hit = (x, y, w, h) => placed.some((q) => x < q.x + q.w + 24 && x + w + 24 > q.x && y < q.y + q.h + 24 && y + h + 24 > q.y);
  // 1.º las tarjetas con posición guardada o por defecto; 2.º las nuevas, evitando encimarse
  cards.forEach((c) => {
    const [w, h] = SIZE[c.kind];
    const saved = (st.pos.tree || {})[c.id];
    const xy = saved ? [saved.x, saved.y] : DEFAULT[c.id];
    if (xy) { Object.assign(c, { x: xy[0], y: xy[1], w, h }); placed.push(c); }
  });
  cards.forEach((c) => {
    if (c.x !== undefined) return;
    const [w, h] = SIZE[c.kind];
    const d = depth(c); used[d] = (used[d] || 0) + 1;
    let x = 40 + d * 300, y = 60 + used[d] * 200, guard = 0;
    while (hit(x, y, w, h) && guard++ < 40) y += 40;
    Object.assign(c, { x, y, w, h }); placed.push(c);
  });
  return cards;
}

function miniMap(seed) {
  const pos = mapLayout(seed), r = relOf(seed), ids = Object.keys(pos);
  const lines = ids.filter((id) => id !== seed).map((id) => `<path d="M${pos[seed].x.toFixed(0)} ${pos[seed].y.toFixed(0)}L${pos[id].x.toFixed(0)} ${pos[id].y.toFixed(0)}" stroke="#C9CEDA" stroke-width="3"${routeOf(seed, id) === 'sim' ? ' stroke-dasharray="10 8"' : ''}/>`).join('');
  const FILL = { inc: ['#3E2A9E', '#3E2A9E'], pre: ['#fff', '#3E2A9E'], dud: ['#FFE2A8', '#D98A00'], des: ['#fff', '#6B7385'], new: ['#fff', '#5B6B8C'], seed: ['#1B1F2A', '#1B1F2A'] };
  const dots = ids.map((id) => { const s = id === seed ? 'seed' : nodeState(id), c = FILL[s], rr = id === seed ? 22 : 15; return `<circle cx="${pos[id].x.toFixed(0)}" cy="${pos[id].y.toFixed(0)}" r="${rr}" fill="${c[0]}" stroke="${c[1]}" stroke-width="${s === 'pre' ? 8 : 5}"${s === 'des' ? ' stroke-dasharray="8 6"' : ''}/>`; }).join('');
  return `<svg viewBox="0 0 1000 640" preserveAspectRatio="xMidYMid meet" aria-hidden="true">${lines}${dots}</svg>`;
}
function dotsBox(st, n) {
  let i = 0; const out = []; const rnd = () => { i++; const x = Math.sin(i * 12.9898 + n * 78.233) * 43758.5453; return x - Math.floor(x); };
  Object.keys(st).forEach((k) => { for (let j = 0; j < st[k]; j++) out.push(`<span class="g g-${k}" style="position:absolute;width:8px;height:8px;left:${(6 + rnd() * 86).toFixed(1)}%;top:${(10 + rnd() * 76).toFixed(1)}%"></span>`); });
  return out.join('');
}

function cardHtml(c) {
  const st = S();
  if (c.kind === 'root') {
    return `<div class="tcard root"><div class="tc-head"><span class="tc-ic" style="background:var(--ink2)">${icon('search', 11, 2.6)}</span><span class="grow">Búsqueda</span>${['S', 'I', 'G'].filter((s) => st.fuentes[s]).map(dbBadge).join('')}</div>
      <div class="tc-mini">${dotsBox({ inc: 6, dud: 1, des: 8, new: 6 }, 3)}</div><div class="tc-meta"><span>${EXTRA.found} encontrados</span><span class="grow"></span><span>22 nov</span></div></div>`;
  }
  if (c.kind === 'col') {
    const k = counts();
    return `<div class="tcard col"><div class="tc-head"><span class="tc-ic" style="background:var(--v700)">${icon('bookmark', 11, 2.6)}</span><span class="grow">Colección</span><span class="muted" style="font-size:12px">${k.total}</span></div>
      <div class="tc-mini">${dotsBox({ inc: Math.min(18, k.inc), dud: k.dud, pre: k.pre, des: Math.min(16, k.des) }, 7)}</div>
      <div class="tc-meta">${[['inc', k.inc], ['dud', k.dud], ['pre', k.pre], ['des', k.des]].map(([g, n]) => `<span style="display:inline-flex;align-items:center;gap:4px">${glyph(g, 9)}${n}</span>`).join('')}</div></div>`;
  }
  const r = relOf(c.id), gain = gainOf(c.id), fresh = c.kind === 'seed' ? freshOf(c.id).length : 0, zero = c.kind === 'seed' && gain === 0 && fresh === 0;
  return `<div class="tcard${c.kind === 'sug' ? ' sug' : ''}"><div class="tc-head"><span class="tc-ic" style="background:${c.kind === 'sug' ? '#8A90A0' : 'var(--ink)'}"><span style="width:8px;height:8px;border-radius:50%;background:#fff"></span></span><span class="grow" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(c.name)}</span>${zero ? `<span title="Sin papers nuevos" style="color:var(--v700);display:inline-flex">${icon('check', 14, 3)}</span>` : ''}${fresh ? `<span title="${fresh} nuevos sin revisar" style="display:inline-flex;align-items:center;gap:3px;font-size:11px;font-weight:700;color:var(--ink2)">${glyph('new', 9)}${fresh}</span>` : ''}</div>
    <div class="tc-mini">${miniMap(c.id)}</div>
    <div class="tc-meta">${c.kind === 'sug' ? '<span>sin explorar · doble clic</span>' : Object.keys(ROUTES).filter((k) => r[k].length).map((k) => `<span title="${ROUTES[k][1]}" style="font-weight:700">${ROUTES[k][0]} ${r[k].length}</span>`).join('') + `<span class="grow"></span><span>${esc(c.date || '')}</span>`}</div></div>`;
}

function graphData() {
  const cards = cardsModel();
  const onPath = new Set(); let cur = cards.find((c) => c.id === local.sel);
  while (cur) { onPath.add(cur.id); cur = cur.parent ? cards.find((c) => c.id === cur.parent) : null; }
  const nodes = cards.map((c) => ({ id: c.id, card: true, x: c.x, y: c.y, w: c.w, h: c.h, html: cardHtml(c), cls: onPath.has(c.id) && c.kind === 'seed' ? 'onpath' : '', aria: c.name }));
  const edges = [];
  cards.forEach((c) => {
    if (c.parent) edges.push({ from: c.parent, to: c.id, kind: c.kind === 'sug' ? 'sug' : onPath.has(c.id) && onPath.has(c.parent) ? 'path' : 'tree' });
    if (c.kind === 'root' || c.kind === 'seed') {
      const g = c.kind === 'root' ? EXTRA.saved + 3 : gainOf(c.id);
      edges.push({ from: c.id, to: 'col', kind: 'gain', label: g ? '+' + g : '0', labelCls: g ? '' : 'zero' });
    }
  });
  return { nodes, edges, cards };
}

function stepsHtml() {
  const st = S(), a = st.alcance;
  const added = AREA_TERMS.filter((t) => st.terms[t]);
  const steps = [
    ['crit', 'Alcance', `${2026 - parseInt(a.yr, 10)}–2026 · ${Object.keys(a.lang).filter((k) => a.lang[k]).join(' ')}${a.out.voz ? ' · ⊘ voz' : ''}`, 'root', ''],
    ['search', 'Búsqueda v1', SEARCH_LOG.filter((g) => g.v === 'v1').map((g) => `${g.src} ${g.n}`).join(' · '), 'root', '']
  ].concat(added.map((t, i) => ['edit', '+ ' + t, `v${i + 2}${TERM_GAIN[t] ? ' · +' + TERM_GAIN[t] : ' · I +12'}`, 'root', '']))
    .concat([['dup', 'Duplicados', `${EXTRA.dups} unidos`, 'root', '']])
    .concat(st.seeds.map((s) => ['seed', P[s.id].short, Object.keys(ROUTES).filter((k) => relOf(s.id)[k].length).map((k) => ROUTES[k][0]).join(' '), s.id, '+' + gainOf(s.id)]));
  return `<div style="display:flex;align-items:center;gap:8px">${icon('replay', 15)}<strong style="font-size:14px" class="grow">Flujo de búsqueda</strong><span class="muted" style="font-size:12px">${steps.length}</span></div>
    <ol style="margin:0;padding:0;list-style:none;display:flex;flex-direction:column;gap:2px;overflow:auto" class="sc">
      ${steps.map(([k, l, dt, card, g]) => `<li><button type="button" class="list-btn${card === local.sel && k === 'seed' ? ' on' : ''}" style="width:100%;padding:6px 8px" data-act="sel" data-id="${card}">
        <span style="display:inline-flex;width:26px;height:26px;border-radius:50%;align-items:center;justify-content:center;flex-shrink:0;${k === 'seed' ? 'background:var(--ink);color:#fff' : 'background:#F1F3F7;color:var(--ink2)'}">${k === 'seed' ? '<span style="width:10px;height:10px;border-radius:50%;background:#fff"></span>' : icon(k, 13)}</span>
        <span style="display:flex;flex-direction:column;min-width:0;flex:1 1 auto"><span style="font-size:13px;font-weight:600">${esc(l)}</span><span class="muted" style="font-size:11px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(dt)}</span></span>
        ${g ? `<span class="tag" style="height:20px;padding:0 7px;font-size:11px;${g === '+0' ? 'border:1px solid var(--line2);color:var(--ink4)' : 'background:var(--v700);color:#fff'}">${g === '+0' ? '0' : g}</span>` : ''}</button></li>`).join('')}
    </ol>
    <span class="grow"></span>
    <div style="display:flex;gap:6px">
      <button type="button" class="btn grow${st.flowSaved ? ' btn-dark' : ''}" data-act="saveFlow" aria-pressed="${st.flowSaved}">${icon('bookmark', 14)}${st.flowSaved ? 'Flujo guardado' : 'Guardar flujo'}</button>
      <button type="button" class="icon-btn" data-act="replay" title="Repetir el flujo para encontrar trabajos nuevos" aria-label="Repetir el flujo">${icon('replay', 15)}</button>
      <button type="button" class="icon-btn" data-act="export" title="Exportar (CSV)" aria-label="Exportar">${icon('download', 15)}</button>
    </div>`;
}

function detailHtml() {
  const id = local.sel, st = S();
  if (id === 'root') {
    return `<div class="bar" style="border-bottom:1px solid #EEF0F4"><strong>Búsqueda</strong><span class="muted">22 nov</span><span class="grow"></span><span class="pill">${glyph('new', 12)}${EXTRA.found}</span><span class="pill">${glyph('reg', 12)}${EXTRA.dups}</span><span class="pill">${glyph('pre', 12)}${EXTRA.saved + 3}</span></div>
      <div class="sc" style="overflow:auto">${SEARCH_LOG.map((g) => `<div class="hist-row" style="padding:0 14px">${dbBadge(g.src)}<span class="pill" style="height:20px;padding:0 6px;font-weight:700">${g.v}</span><strong>${g.n}</strong><span class="muted">${esc(g.of)}</span>${g.diff ? `<span class="qpill p1" style="padding:1px 6px;font-size:11px">${esc(g.diff)}</span>` : ''}</div>`).join('')}</div>`;
  }
  if (id === 'col') {
    const k = counts();
    return `<div class="bar" style="border-bottom:0"><strong>Colección</strong><span class="muted">${k.total} con texto</span><span class="grow"></span>${[['inc', k.inc], ['dud', k.dud], ['pre', k.pre], ['des', k.des]].map(([g, n]) => `<span class="pill">${glyph(g, 12)}${STATE_LABEL[g]} <strong>${n}</strong></span>`).join('')}<a class="btn btn-primary btn-sm" href="#/seleccion">${icon('bookmark', 13)}Selección</a></div>`;
  }
  if (!isSeed(id)) {
    const r = relOf(id);
    return `<div class="bar" style="border-bottom:0"><strong>${esc(P[id].short)}</strong><span class="muted">incluido · sin explorar</span><span class="grow"></span>${Object.keys(ROUTES).filter((k) => r[k].length).map((k) => `<span class="pill">${ROUTES[k][0]} ${r[k].length}</span>`).join('')}<button type="button" class="btn btn-dark btn-sm" data-act="open" data-id="${id}">${icon('map', 13)}Abrir mapa</button></div>`;
  }
  const ids = Object.keys(st.origin).filter((x) => st.origin[x] === id);
  const known = [...new Set([].concat(...Object.values(relOf(id))))].filter((x) => x !== id && st.origin[x] !== id && st.col[x]);
  const row = (x, reg) => { const k = reg ? 'reg' : nodeState(x); const rt = routeOf(id, x);
    return `<div class="qt-row" style="grid-template-columns:28px 130px minmax(0,1fr) 40px 64px minmax(140px,260px);align-items:center;min-height:32px;font-size:12px">
      <span style="padding-left:12px">${glyph(k, 12)}</span><strong style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(P[x].who)}</strong>
      <span style="padding:0 8px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(P[x].title)}</span>
      <span style="text-align:center"><span class="route" title="${ROUTES[rt][1]}">${ROUTES[rt][0]}</span></span><span class="muted">${esc(st.seeds.find((s) => s.id === id).date)}</span>
      <span style="padding-right:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis" title="${esc(st.notes[x] || '')}"><span class="tag t-${k}" style="height:22px;font-size:11px">${STATE_LABEL[k]}</span> <span class="muted">${esc(reg ? '' : (st.notes[x] || '').replace(/^[^:]*:\s*/, ''))}</span></span></div>`; };
  return `<div class="bar" style="border-bottom:1px solid #EEF0F4"><strong>Mapa ${esc(P[id].short)}</strong><span class="muted">${esc(st.seeds.find((s) => s.id === id).date)}</span><span class="grow"></span><span class="pill">${glyph('new', 12)}Nuevos <strong>${ids.length}</strong></span><span class="pill">${glyph('reg', 12)}Ya en la colección <strong>${known.length}</strong></span><button type="button" class="btn btn-dark btn-sm" data-act="open" data-id="${id}">${icon('map', 13)}Abrir mapa</button></div>
    <div class="sc" style="overflow:auto">${ids.map((x) => row(x, false)).join('')}${known.map((x) => row(x, true)).join('')}</div>`;
}

function bannerHtml() {
  const last = S().seeds[S().seeds.length - 1];
  if (!last || gainOf(last.id) > 0 || freshOf(last.id).length > 0) return '';
  const sug = SUGGESTED.find((id) => !isSeed(id));
  return `<div class="banner" role="status" data-cv-ignore>${icon('check', 16, 3)}${esc(P[last.id].short)} · 0 nuevos
    ${sug ? `<button type="button" class="btn btn-sm" data-act="sel" data-id="${sug}">${icon('branch', 13)}Otra semilla</button>` : ''}
    <a class="btn btn-primary btn-sm" href="#/lectura">${icon('eval', 13)}Lectura</a></div>`;
}

function paint(fit) {
  root.querySelector('#t-steps').innerHTML = stepsHtml();
  root.querySelector('#t-detail').innerHTML = detailHtml();
  root.querySelector('#t-banner').innerHTML = bannerHtml();
  const d = graphData();
  graph.setData({ nodes: d.nodes, edges: d.edges });
  graph.setFocus(local.sel);
  if (fit) { graph.fit(60, false); local.fitK = graph.getView().k; }
}

// Prezi: acercar sobre una tarjeta la abre
function openCard(id, animate) {
  if (local.leaving) return;
  const n = graph.nodes.get(id); if (!n) return;
  const go = () => {
    local.leaving = true;
    if (id === 'root') ctx.navigate('#/busqueda');
    else if (id === 'col') ctx.navigate('#/seleccion');
    else ctx.navigate(`#/mapa?seed=${id}&from=zoomin`);
  };
  if (animate) {
    // vuelo bloqueado hacia el interior de la tarjeta (el usuario no puede interrumpir la transición de vista)
    local.leaving = true;
    const v = graph.viewFor({ x: n.x, y: n.y, w: n.w, h: n.h }, 4, { clamp: false });
    graph.flyTo({ k: v.k * 1.15, x: v.x - (v.k * 0.075 * n.w), y: v.y - (v.k * 0.075 * n.h) },
      { duration: 620, lock: true, constrain: false, done: () => { local.leaving = false; go(); }, cancel: () => { local.leaving = false; } });
  } else go();
}
function checkZoom(v) {
  if (local.leaving || !graph || v.k < local.fitK * 2.2) return;
  const s = graph.size(), c = graph.toWorld(s.w / 2, s.h / 2);
  for (const n of graph.nodes.values()) {
    if (c.x >= n.x && c.x <= n.x + n.w && c.y >= n.y && c.y <= n.y + n.h && n.w * v.k > s.w * 0.5) { openCard(n.id, false); return; }
  }
}

function onAct(act, d) {
  // desde la lista lateral: vuelo hasta la tarjeta, con un zoom de lectura cómodo
  if (act === 'sel') { local.sel = d.id; paint(false); graph.focusNode(d.id, { minK: local.fitK, maxK: local.fitK * 1.8 }); }
  else if (act === 'open') openCard(d.id, true);
  else if (act === 'saveFlow') store.update((st) => { st.flowSaved = !st.flowSaved; });
  else if (act === 'replay') toast('Flujo repetido: se avisará si aparecen trabajos nuevos que citen a las semillas', { icon: 'replay', ms: 4000 });
  else if (act === 'export') {
    const st = S(); const rows = [['paper', 'semilla', 'via', 'estado', 'por que']];
    Object.keys(st.origin).filter((x) => P[st.origin[x]]).forEach((x) => rows.push([P[x].title, P[st.origin[x]].short, ROUTES[routeOf(st.origin[x], x)][1], STATE_LABEL[nodeState(x)], st.notes[x] || '']));
    download('wayfinder-flujo.csv', rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n'), 'text/csv');
  }
}

export default {
  mount(el, params, c) {
    root = el; ctx = c; local.leaving = false;
    if (params.focus) local.sel = params.focus;
    el.innerHTML = `<div class="row">
      <aside class="aside" id="t-steps" style="width:280px;flex:0 0 280px;padding:14px;gap:8px" aria-label="Flujo de búsqueda"></aside>
      <section class="col" style="flex:1 1 auto;background:var(--bg)">
        <div style="position:relative;flex:1 1 auto;display:flex;min-height:0">
          <div id="t-cv" style="flex:1 1 auto;display:flex"></div>
          <div class="cv-top" id="t-banner"></div>
          <span class="cv-hint" data-cv-ignore>${icon('hand', 13)}Arrastra las tarjetas · acerca una tarjeta para abrir su mapa</span>
          ${zoomControls()}
        </div>
        <div id="t-detail" style="margin:0 14px 12px;border-radius:12px;background:#fff;border:1px solid var(--line);display:flex;flex-direction:column;max-height:210px;min-height:0"></div>
      </section>
    </div>`;
    graph = new Graph(el.querySelector('#t-cv'), {
      // de ½ del árbol completo a 5× (permite acercarse lo bastante a una tarjeta para abrir su mapa)
      zoomRange: [0.5, 5], maxZoom: 6, fitPad: 60, dimOthers: false,
      onSelect: (id) => { local.sel = id; paint(false); },
      onOpen: (id) => openCard(id, true),
      onMove: (id, x, y) => { const st = store.state; st.pos.tree[id] = { x, y }; store.save(); },
      onZoom: (v) => checkZoom(v)
    });
    bindZoomControls(el, graph);
    el.addEventListener('click', (ev) => { const t = ev.target.closest('[data-act]'); if (t && el.contains(t)) { ev.preventDefault(); onAct(t.dataset.act, t.dataset); } });
    requestAnimationFrame(() => {
      if (!root) return;
      paint(true);
      const target = graph.getView();
      if (params.from === 'zoomout' && params.focus) {
        const n = graph.nodes.get(params.focus);
        if (n) {
          // llega desde el mapa: parte del interior de la tarjeta y se aleja hasta el árbol completo
          local.leaving = true;
          graph.setView(graph.viewFor({ x: n.x, y: n.y, w: n.w, h: n.h }, 0, { clamp: false }));
          graph.flyTo(target, { duration: 700, lock: true, constrain: false, done: () => { local.leaving = false; }, cancel: () => { local.leaving = false; } });
        }
      }
    });
  },
  update() { if (root && graph) paint(false); },
  unmount() { if (graph) graph.destroy(); root = null; graph = null; }
};
