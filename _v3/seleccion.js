// Selección: mapa final (anillos), dudosos con el asesor, recorrido, motivos y exportación
import { store, S, P, counts, idsWith, discardReasons, colOf } from '../store.js';
import { EXTRA, relFor } from '../data.js';
import { Graph, zoomControls, bindZoomControls } from '../canvas.js';
import { icon, esc, glyph, toast, download, STATE_LABEL } from '../ui.js';

const SUG = [['henn', 'term'], ['cano', 'llm'], ['dttnet', 'cit'], ['hung', 'cit'], ['lu23b', 'aut'], ['musfa', 'aut']];
const SLINKS = { henn: ['defossez', 'luo'], cano: ['luo', 'defossez'], dttnet: ['kimmdx', 'scnet'], hung: ['lu'], lu23b: ['lu'], musfa: ['wang23'] };
const TECH = { cit: ['←→', 'Citas y referencias'], aut: ['👤', 'Mismos autores'], term: ['Aa', 'Términos exactos'], llm: ['IA', 'Similares por IA'] };
const LINKS = [['lu', 'luo'], ['lu', 'defossez'], ['lu', 'rouard'], ['luo', 'defossez'], ['rouard', 'defossez'], ['wang23', 'lu'], ['wang23', 'luo'], ['bai', 'luo'], ['bai', 'wang23'], ['kimmdx', 'defossez'], ['yao', 'lu'], ['scnet', 'luo'], ['hybrid21', 'defossez'], ['fabbro', 'hybrid21'], ['fabbro', 'kimmdx'], ['moises', 'lu'], ['drum', 'defossez'], ['rt', 'hybrid21'], ['wang24', 'wang23'], ['grais', 'lu'], ['mitsu', 'kimmdx']];
const FROM = { base: 'Búsqueda', sel: 'Sugerido' };

let root = null, graph = null;
const local = { sel: null, off: {} };

function originText(id) { const o = S().origin[id]; return P[o] ? `Desde ${P[o].short}` : `Desde ${FROM[o] || 'la búsqueda'}`; }

function graphData() {
  const st = S(), pos = st.pos.sel || {};
  const inc = idsWith('inc'), dud = idsWith('dud');
  const sug = SUG.filter(([id, t]) => (!colOf(id) || (st.col[id] === 'pre' && st.origin[id] === 'sel')) && !st.sugHidden[id] && !local.off[t]);
  const place = (id, a, r) => pos[id] ? pos[id] : { x: 500 + Math.cos(a) * r, y: 500 + Math.sin(a) * r };
  const nodes = [];
  inc.forEach((id, i) => { const a = -Math.PI / 2 + i / inc.length * Math.PI * 2, p = place(id, a, i % 2 ? 190 : 120);
    nodes.push({ id, x: p.x, y: p.y, r: 11, html: `<div class="sn g-inc" style="width:22px;height:22px${P[id].year < 2021 ? ';border-radius:3px;transform:rotate(45deg)' : ''}"></div><span class="mn-label" style="font-size:11px">${esc(P[id].short)}</span>`, aria: `${P[id].who}: ${P[id].title}` }); });
  dud.forEach((id, i) => { const a = -Math.PI / 2 + 0.6 + i / Math.max(1, dud.length) * Math.PI * 2, p = place(id, a, 300);
    nodes.push({ id, x: p.x, y: p.y, r: 11, html: `<div class="sn g-dud" style="width:22px;height:22px"></div><span class="sn-badge q">?</span><span class="mn-label" style="font-size:11px">${esc(P[id].short)}</span>`, aria: `${P[id].who} · dudoso` }); });
  sug.forEach(([id, t], i) => { const a = -Math.PI / 2 + 0.25 + i / Math.max(1, sug.length) * Math.PI * 2, p = place(id, a, 410), k = colOf(id) ? 'pre' : 'sug';
    nodes.push({ id, x: p.x, y: p.y, r: 9, html: `<div class="sn ${k === 'pre' ? 'g-pre' : ''}" style="width:18px;height:18px;${k === 'sug' ? 'background:#fff;border:2px dashed var(--v700)' : ''}"></div><span class="sn-badge">${TECH[t][0]}</span><span class="mn-label" style="font-size:11px">${esc(P[id].short)}</span>`, aria: `${P[id].who} · sugerido (${TECH[t][1]})` }); });
  const ids = new Set(nodes.map((n) => n.id));
  const edges = LINKS.filter(([a, b]) => ids.has(a) && ids.has(b)).map(([a, b]) => ({ from: a, to: b, kind: 'link' }))
    .concat(sug.flatMap(([id]) => (SLINKS[id] || []).filter((t) => ids.has(t)).map((t) => ({ from: id, to: t, kind: 'slink' }))));
  const bg = `<svg width="1000" height="1000" style="position:absolute;left:0;top:0;overflow:visible" aria-hidden="true">
    <circle cx="500" cy="500" r="225" fill="#EEEAFC" stroke="#DCD4F8"></circle>
    <circle cx="500" cy="500" r="300" fill="none" stroke="#F0C877" stroke-dasharray="4 6"></circle>
    <circle cx="500" cy="500" r="410" fill="none" stroke="#C3C9D6" stroke-dasharray="2 8"></circle></svg>
    <span class="axis-title" style="left:470px;top:262px;color:var(--v700)">INCLUIDOS</span>
    <span class="axis-title" style="left:476px;top:190px;color:var(--amber-ink)">DUDOSOS</span>
    <span class="axis-title" style="left:470px;top:80px">SUGERIDOS</span>`;
  return { nodes, edges, bg };
}

function leftHtml() {
  const st = S(), dud = idsWith('dud'), inc = idsWith('inc'), c = counts();
  return `<div class="sc" style="padding:14px;display:flex;flex-direction:column;gap:10px;overflow:auto">
    <span style="display:flex;align-items:center;gap:6px;font-size:13px;font-weight:700">${glyph('dud', 13)}Dudosos <span class="muted" style="font-size:12px">${dud.length}</span><span class="grow"></span><span class="muted" title="Se resuelven con el asesor">${icon('users', 14)}</span></span>
    ${dud.map((id) => { const a = st.duds[id], why = (/·\s*([^:]+):/.exec(st.notes[id] || '') || [])[1] || 'Tema';
      return `<div class="dcard${a === 'sent' ? ' sent' : ''}${local.sel === id ? ' on' : ''}">
        <button type="button" class="list-btn" style="padding:0" data-act="sel" data-id="${id}">${glyph('dud', 14)}<span style="display:flex;flex-direction:column;min-width:0;flex:1 1 auto;text-align:left"><strong style="font-size:12px">${esc(P[id].who)}</strong><span style="font-size:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(P[id].title)}</span></span><span class="tag t-dud" style="height:20px;font-size:11px">? ${esc(why)}</span></button>
        <span class="qnote">${esc(st.notes[id] || '')}</span>
        ${a === 'sent' ? `<span style="display:flex;align-items:center;gap:6px"><span style="display:inline-flex;align-items:center;gap:4px;font-size:11px;font-weight:700;color:var(--amber-ink)">${icon('clock', 12, 2.4)}Asesor</span><span class="grow"></span>
            <button type="button" class="btn btn-primary btn-sm" data-act="advInc" data-id="${id}">Incluir</button><button type="button" class="btn btn-sm btn-dash" data-act="advDes" data-id="${id}" data-r="${esc(why)}">✕ ${esc(why)}</button></span>`
          : `<button type="button" class="btn btn-sm" data-act="advSend" data-id="${id}">${icon('send', 13)}Al asesor</button>`}
      </div>`; }).join('')}
    ${dud.length ? '' : `<span class="muted" style="font-size:12px">${icon('check', 12, 3)} Sin dudosos</span>`}
    <span style="display:flex;align-items:center;gap:6px;font-size:13px;font-weight:700;margin-top:6px">${glyph('inc', 13)}Incluidos <span class="muted" style="font-size:12px">${c.inc}</span></span>
    ${inc.map((id) => `<button type="button" class="list-btn${local.sel === id ? ' on' : ''}" data-act="sel" data-id="${id}"><strong style="font-size:12px;white-space:nowrap">${esc(P[id].short)}</strong><span style="font-size:12px;flex:1 1 auto;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;text-align:left">${esc(P[id].title)}</span></button>`).join('')}
    <span class="muted" style="font-size:12px;padding:2px 8px">+${EXTRA.inc}</span>
  </div>`;
}

function rightHtml() {
  const st = S(), c = counts(), r = discardReasons();
  const mapsFound = st.seeds.reduce((n, s) => n + [...new Set([].concat(...Object.values(relFor(s.id))))].length, 0);
  const expanded = Object.keys(st.origin).filter((id) => st.origin[id] !== 'base').length;
  const F = [['Encontrados', EXTRA.found + mapsFound, `${EXTRA.found} + ${mapsFound}`, '#B9ACF2'], ['Únicos', 206 + expanded, `−${EXTRA.dups} repetidos`, '#B9ACF2'], ['Guardados', c.total + Object.keys(st.col).filter((id) => st.col[id] === 'pre' && st.access[id] && st.access[id] !== 'found').length, '', '#7E6BE0'], ['Leídos', c.read, `${c.pre} por leer`, '#7E6BE0'], ['Incluidos', c.inc, c.dud ? `${c.dud} en duda` : '', '#3E2A9E']];
  const max = F[0][1], maxR = Math.max(...Object.values(r));
  return `<div style="padding:14px;display:flex;flex-direction:column;gap:12px;flex:1 1 auto;min-height:0" class="sc">
    <span class="sec-label" style="font-size:13px;color:var(--ink)">${icon('chart', 14)}Recorrido</span>
    ${F.map(([l, n, sub, col]) => `<div style="display:flex;flex-direction:column;gap:3px"><span style="display:flex;align-items:center;gap:6px;font-size:12px"><span class="grow">${l}</span><span class="muted" style="font-size:11px">${esc(sub)}</span><strong style="font-size:13px">${n}</strong></span><span class="funnel-bar"><span style="width:${Math.max(4, n / max * 100).toFixed(1)}%;background:${col}"></span></span></div>`).join('')}
    <div style="display:flex;flex-direction:column;gap:5px;padding-top:10px;border-top:1px solid #EEF0F4">
      <span class="sec-label">${glyph('des', 12)}Motivos de descarte</span>
      ${Object.keys(r).sort((a, b) => r[b] - r[a]).map((k) => `<span style="display:grid;grid-template-columns:64px 1fr 24px;align-items:center;gap:6px;font-size:12px"><span style="font-weight:600">${esc(k)}</span><span style="display:block;height:10px;border-radius:3px;background:#F1F3F7"><span style="display:block;height:10px;border-radius:3px;background:var(--discard);width:${(r[k] / maxR * 100).toFixed(0)}%"></span></span><strong style="text-align:right">${r[k]}</strong></span>`).join('')}
    </div>
    <span class="grow"></span>
    <button type="button" class="btn btn-sm" data-act="watch" aria-pressed="${st.watch}" style="${st.watch ? 'background:var(--v100);border-color:var(--v300);color:var(--v700)' : ''}" title="Avisar cuando aparezcan trabajos que citen a la selección">${icon('alert', 14)}${st.watch ? 'Aviso de trabajos nuevos · activo' : 'Avisar de trabajos nuevos'}</button>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px">
      <button type="button" class="btn btn-primary" data-act="bib" title="Referencias de los incluidos">${icon('download', 14)}BibTeX · RIS</button>
      <button type="button" class="btn" data-act="sum" title="Conteos, motivos y decisiones">${icon('share', 14)}Resumen</button>
    </div>
  </div>`;
}

function cardHtml() {
  const st = S(), id = local.sel && P[local.sel] ? local.sel : idsWith('inc')[0]; if (!id) return '';
  const k = colOf(id), sug = SUG.find(([x]) => x === id), isSug = sug && !k;
  const t = sug ? TECH[sug[1]][1] + (P[id].year < 2021 ? ' · < 2021' : '') : originText(id);
  return `${glyph(isSug ? 'new' : k, 18)}
    <span style="display:flex;flex-direction:column;gap:2px;min-width:0;flex:1 1 320px"><span class="muted" style="font-size:12px;font-weight:600">${esc(P[id].who)} · ${esc(t)}</span><strong class="serif" style="font-size:15px;line-height:1.3">${esc(P[id].title)}</strong>
      ${st.notes[id] && !isSug ? `<span style="font-size:12px;color:var(--ink2)">${esc(st.notes[id])}</span>` : ''}</span>
    ${isSug ? `<button type="button" class="btn btn-primary" data-act="addSug" data-id="${id}">${icon('eval', 14)}+ Lectura</button><button type="button" class="icon-btn" data-act="hideSug" data-id="${id}" title="No volver a sugerir" aria-label="No volver a sugerir">${icon('x', 14, 2.6)}</button>`
      : `<span class="tag t-${k}">${STATE_LABEL[k]}</span>`}`;
}

function paint(fit) {
  root.querySelector('#s-left').innerHTML = leftHtml();
  root.querySelector('#s-right').innerHTML = rightHtml();
  root.querySelector('#s-card').innerHTML = cardHtml();
  root.querySelector('#s-layers').innerHTML = `<span class="sec-label"><span style="width:12px;height:12px;border-radius:50%;border:2px dashed var(--v700);display:inline-block"></span>Sugeridos</span>
    ${Object.keys(TECH).map((t) => { const n = SUG.filter(([id, x]) => x === t && !colOf(id) && !S().sugHidden[id]).length; return `<button type="button" class="rbtn${local.off[t] ? ' off' : ''}" style="height:30px;font-size:12px" data-act="layer" data-v="${t}" aria-pressed="${!local.off[t]}" title="${TECH[t][1]}">${TECH[t][0]} ${n}</button>`; }).join('')}
    <span class="grow"></span><a class="pill" href="#/lectura" title="Descartados con su motivo">${glyph('des', 12)}<strong>${counts().des}</strong></a>`;
  graph.setData(graphData());
  graph.setFocus(local.sel);
  if (fit) graph.fit(30, false);
}

function onAct(act, d) {
  const st = S();
  if (act === 'sel') { local.sel = d.id; paint(false); graph.focusNode(d.id, { ifHidden: true }); }
  else if (act === 'layer') { local.off[d.v] = !local.off[d.v]; paint(false); }
  else if (act === 'advSend') { store.update((s) => { s.duds[d.id] = 'sent'; }); toast('Enviado al asesor', { icon: 'send', ms: 2500 }); }
  else if (act === 'advInc') store.update((s) => { s.col[d.id] = 'inc'; s.notes[d.id] = 'Incluir: aprobado por el asesor.'; s.noteMine[d.id] = true; delete s.duds[d.id]; });
  else if (act === 'advDes') store.update((s) => { s.col[d.id] = 'des'; s.notes[d.id] = `Descartar · ${d.r}: decidido con el asesor.`; s.noteMine[d.id] = true; delete s.duds[d.id]; });
  else if (act === 'addSug') { store.update((s) => { s.col[d.id] = 'pre'; s.origin[d.id] = 'sel'; }); toast(`«${P[d.id].short}» añadido a Lectura`, { icon: 'eval', undo: () => store.update((s) => { if (s.col[d.id] === 'pre') { delete s.col[d.id]; delete s.origin[d.id]; } }) }); }
  else if (act === 'hideSug') { store.update((s) => { s.sugHidden[d.id] = true; }); local.sel = null; toast(`«${P[d.id].short}» no se volverá a sugerir`, { icon: 'x', undo: () => store.update((s) => { delete s.sugHidden[d.id]; }) }); }
  else if (act === 'watch') store.update((s) => { s.watch = !s.watch; });
  else if (act === 'bib') {
    const ids = idsWith('inc');
    const bib = ids.map((id) => { const p = P[id], key = (p.short.split(' ')[0] + p.year).normalize('NFD').replace(/[^\w]/g, '').toLowerCase();
      return `@${p.kind === 'journal' ? 'article' : p.kind === 'thesis' ? 'mastersthesis' : 'inproceedings'}{${key},\n  title = {${p.title}},\n  author = {${p.authors.replace(/, /g, ' and ')}},\n  year = {${p.year}},\n  ${p.kind === 'journal' ? 'journal' : 'booktitle'} = {${p.venue}}\n}`; }).join('\n\n');
    download('wayfinder-incluidos.bib', bib, 'text/plain');
    const ris = ids.map((id) => { const p = P[id]; return `TY  - ${p.kind === 'journal' ? 'JOUR' : 'CONF'}\nTI  - ${p.title}\nAU  - ${p.authors}\nPY  - ${p.year}\nT2  - ${p.venue}\nER  - `; }).join('\n');
    download('wayfinder-incluidos.ris', ris, 'application/x-research-info-systems');
    toast(`${ids.length} referencias exportadas (BibTeX y RIS)`, { icon: 'download', ms: 3000 });
  } else if (act === 'sum') {
    const c = counts(), rows = [['paper', 'año', 'estado', 'por qué', 'origen']];
    Object.keys(st.col).forEach((id) => rows.push([P[id].title, P[id].year, STATE_LABEL[st.col[id]], st.notes[id] || '', originText(id)]));
    const head = `"Incluidos",${c.inc}\n"Dudosos",${c.dud}\n"Descartados",${c.des}\n"Por leer",${c.pre}\n\n`;
    download('wayfinder-resumen.csv', head + rows.map((r) => r.map((x) => `"${String(x).replace(/"/g, '""')}"`).join(',')).join('\n'), 'text/csv');
  }
}

export default {
  mount(el) {
    root = el; local.sel = null;
    el.innerHTML = `<div class="row">
      <aside class="aside" id="s-left" style="width:290px;flex:0 0 290px" aria-label="Dudosos e incluidos"></aside>
      <section class="col" style="flex:1 1 auto">
        <div class="bar" id="s-layers"></div>
        <div style="position:relative;flex:1 1 auto;display:flex;min-height:0"><div id="s-cv" style="flex:1 1 auto;display:flex"></div>
          <span class="cv-hint" data-cv-ignore>${icon('hand', 13)}Arrastra los nodos · rueda para zoom</span>${zoomControls()}</div>
        <div class="bar" id="s-card" style="border-top:1px solid var(--line);border-bottom:0;min-height:64px"></div>
      </section>
      <aside class="aside right" id="s-right" style="width:300px;flex:0 0 300px" aria-label="Recorrido"></aside>
    </div>`;
    graph = new Graph(el.querySelector('#s-cv'), {
      curve: 0, zoomRange: [0.5, 5], fitPad: 30,
      onSelect: (id) => { local.sel = id; paint(false); },
      onMove: (id, x, y) => { const st = store.state; st.pos.sel[id] = { x, y }; store.save(); }
    });
    bindZoomControls(el, graph);
    el.addEventListener('click', (ev) => { const t = ev.target.closest('[data-act]'); if (t && el.contains(t)) { ev.preventDefault(); onAct(t.dataset.act, t.dataset); } });
    requestAnimationFrame(() => { if (root) paint(true); });
  },
  update() { if (root && graph) paint(false); },
  unmount() { if (graph) graph.destroy(); root = null; graph = null; }
};
