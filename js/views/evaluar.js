// Paso 3 · Evaluar (E6 + E2 + E3): una sola lista de trabajo para leer, decidir y cerrar (reemplaza Lectura + Selección).
//   · Pestañas de estado (Por leer · Dudosos · Incluidos · Descartados) y avance arriba; exportar se habilita al terminar.
//   · Lista con las respuestas Sí/Dudoso/No en columnas: elegir una fila abre su ficha completa al lado.
//     «Comparar» amplía la lista a la tabla completa (todas las preguntas), sin cambiar de pantalla.
//   · Decisión con el control compartido; atajos J/K (anterior/siguiente) e I/D/X (incluir/dudoso/descartar).
import { store, S, P, counts, idsWith, alcanceOf, isFoundational, Q, extType, isPendingQ, cell, analyze, readable } from '../store.js';
import { QUESTIONS, TEMPLATES, DEFAULT_COLS, TYPE_LABEL, documentFor } from '../data.js';
import { htmlView, icon, esc, glyph, toast, highlight, STATE_LABEL } from '../ui.js';
import { decisionHtml, onDecision, closeDecisionMenu, dc, decide as decideShared, sendToAdvisor, exportBib, exportSummary, typing, motiveHint } from '../shared.js';
import { advToSend } from '../store.js';

const local = { tr: false, menu: null, draft: null, add: false, flash: null, activeQ: null, fix: null };
const SEC_NAME = { abs: 'Resumen', intro: 'Introducción', met: 'Método', res: 'Resultados', con: 'Conclusiones' };
const TYPE_IC = { juicio: 'half', lista: 'grid', texto: 'edit' };
const TABS = [['pre', 'Por leer'], ['dud', 'Dudosos'], ['inc', 'Incluidos'], ['des', 'Descartados']];
const VC = { ok: ['✓ Sí', 'v-ok'], q: ['? Dudoso', 'v-q'], x: ['✕ No', 'v-x'] };

const ui = () => S().ui;
function curId() {
  const ids = idsWith(ui().lecTab);
  return ids.includes(ui().lecCur) ? ui().lecCur : ids[0] || null;
}

// ---------- piezas comunes ----------
function tabsHtml(pill) {
  const c = counts();
  return TABS.map(([k, l]) => { const on = ui().lecTab === k;
    return pill ? `<button type="button" class="pill${on ? ' on' : ''}" data-act="tab" data-v="${k}" aria-pressed="${on}">${glyph(k, 12)}${l} <strong>${c[k]}</strong></button>`
      : `<button type="button" role="tab" aria-selected="${on}" class="btn btn-sm" data-act="tab" data-v="${k}" style="justify-content:flex-start;height:34px;padding:0 8px;gap:6px;min-width:0;${on ? 'border:2px solid var(--ink);font-weight:700' : 'font-weight:500'}">${glyph(k, 12)}<span class="grow" style="text-align:left;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${l}</span><strong>${c[k]}</strong></button>`; }).join('');
}
function decisionChip(k, sugg) { const t = { inc: 'Incluido', dud: 'Dudoso', des: 'Descartado' }[k]; return `<span class="tag t-${k}${sugg ? ' sugg' : ''}">${sugg ? 'IA sugiere: ' : ''}${t}</span>`; }

// ---------- FICHA ----------
const SUGG = { inc: 'Incluir', dud: 'Dudoso', des: 'Descartar' };
// motivo corto de la sugerencia, en palabras (antes: columnas ALC./RESP./CALI.)
function whyShort(id, an) {
  if (an.failA.length) { const a = an.failA[0]; return `${a.label} fuera del alcance (${a.t})`; }
  if (an.no.length) return `«${Q(an.no[0]).name}»: no`;
  if (an.dq.length) return `«${Q(an.dq[0]).name}»: dudoso`;
  return 'Cumple el alcance y las preguntas';
}
function listHtml() {
  const tab = ui().lecTab, ids = idsWith(tab), cur = curId(), c = counts();
  const more = c[tab] - ids.length;
  return `<aside class="aside elist" aria-label="Lista de papers" data-aoi="Lista de papers">
    <div class="sc" data-scroll="list" style="flex:1 1 auto;overflow:auto">
      ${ids.map((id) => { const p = P[id], an = analyze(id), k = S().col[id], decided = k !== 'pre';
        return `<button type="button" class="erow${id === cur ? ' on' : ''}" data-act="cur" data-id="${id}" aria-current="${id === cur}">
          <span class="who">${glyph(k, 12)}${esc(p.who)}${isFoundational(id) ? '<span class="found-k" title="Fundacional">◆</span>' : ''}</span>
          <span class="tt">${esc(p.title)}</span>
          <span class="sg">${decided ? '' : `<span class="sg-k">IA: ${SUGG[an.sugg]}</span> · `}${esc(whyShort(id, an))}</span>
        </button>`; }).join('')}
      ${more > 0 ? `<span class="muted" style="display:block;font-size:12px;padding:8px 16px">+${more} más</span>` : ''}
      ${!ids.length ? `<div style="display:flex;flex-direction:column;align-items:center;gap:8px;padding:24px 16px;color:var(--ink3);font-size:13px">${icon('check', 20, 2.4)}${tab === 'pre' ? 'Todo leído' : 'Sin papers en este grupo'}</div>` : ''}
    </div>
    <div class="elist-f">
      <span class="keys" title="J: siguiente · K: anterior"><span class="kbd">J</span><span class="kbd">K</span>moverse</span><span class="grow"></span>
      <button type="button" class="btn btn-sm" data-act="view" data-v="tabla" title="Ver todas las preguntas en columnas">${icon('grid', 14)}Comparar en tabla</button>
    </div>
  </aside>`;
}

function readerHtml(id) {
  if (!id) return `<section class="col" style="flex:1 1 auto;align-items:center;justify-content:center;background:var(--bg)"><span class="muted">Sin papers en este grupo</span></section>`;
  const p = P[id], lang = local.tr ? 'es' : 'en', doc = documentFor(p, lang), cols = S().q.cols;
  const evSecs = new Set();
  cols.forEach((q) => { const c = cell(id, q); if (!c.pending && c.sec) evSecs.add(c.sec); });
  const tagFor = (q) => (Q(q).name || '').split(' ')[0].replace('¿', '');
  const para = (sents) => sents.map((s) => {
    const inUse = s.q && cols.includes(s.q) && !isPendingQ(s.q);
    const t = highlight(s.t);
    return inUse ? `<span class="ev${local.activeQ === s.q ? ' flash' : ''}" id="ev-${s.q}" data-act="evq" data-q="${s.q}" title="Evidencia: ${esc(Q(s.q).name)}">${t}<span class="ev-tag">${esc(tagFor(s.q))}</span></span>` : t;
  }).join(' ');
  return `<section class="col" style="flex:1 1 auto;background:var(--bg)">
    <div class="bar" style="gap:6px">
      <nav class="toc" aria-label="Secciones">${doc.map((s) => `<button type="button" data-act="toc" data-v="${s.id}">${SEC_NAME[s.id]}${evSecs.has(s.id) ? '<span class="dotev" aria-label="con evidencia"></span>' : ''}</button>`).join('')}</nav>
      <span class="grow"></span>
      <button type="button" class="btn btn-sm" data-act="tr" aria-pressed="${local.tr}">${icon('translate', 14)}${local.tr ? 'Original' : 'Traducir'}</button>
      <button type="button" class="btn btn-sm" data-act="pdf">${icon('file', 14)}PDF</button>
    </div>
    <div class="reader" data-scroll="reader-${id}-${lang}" id="reader">
      <article class="doc">
        <header class="doc-head">
          <h2 class="doc-title">${esc(p.title)}</h2>
          <span class="doc-authors">${esc(p.authors)}</span>
          <div style="display:flex;gap:6px;flex-wrap:wrap">
            <span class="chip">${icon('bank', 13)}${esc(p.venue)} · ${p.year}</span><span class="chip">${icon('quote', 13)}${p.cit} citas</span><span class="chip">${icon('doc', 13)}${esc(p.type)}</span><span class="chip">${icon('globe', 13)}${p.lang}</span>
          </div>
        </header>
        ${doc.map((s) => `<section class="doc-sec" id="sec-${s.id}"><h3>${esc(s.title)}</h3>${s.paras.map((ps) => `<p>${para(ps)}</p>`).join('')}
          ${s.table ? `<figure class="fig"><table><thead><tr><th>${lang === 'es' ? 'Sistema' : 'System'}</th><th>${lang === 'es' ? 'Voz' : 'Vocals'}</th><th>${lang === 'es' ? 'Batería' : 'Drums'}</th><th>${lang === 'es' ? 'Bajo' : 'Bass'}</th><th>${lang === 'es' ? 'Otros' : 'Other'}</th><th>${lang === 'es' ? 'Prom.' : 'Avg.'}</th></tr></thead><tbody>
            ${[lang === 'es' ? 'Este trabajo' : 'This work', lang === 'es' ? 'Referencia 1' : 'Baseline 1', lang === 'es' ? 'Referencia 2' : 'Baseline 2'].map((n, i) => `<tr class="${i === 0 ? 'me' : ''}"><td>${n}</td>${[0, 1, 2, 3, 4].map(() => '<td><span style="display:inline-block;width:34px;height:8px;border-radius:4px;background:#E6E9EF"></span></td>').join('')}</tr>`).join('')}
            </tbody><caption>${lang === 'es' ? `Tabla 1 · ${esc(p.metric)} por fuente en ${esc(p.dataset)} (valores en el PDF)` : `Table 1 · ${esc(p.metric)} per source on ${esc(p.datasetEn)} (values in the PDF)`}</caption></table></figure>` : ''}</section>`).join('')}
        <p class="muted" style="font-size:12px;margin:20px 0 0">Texto de ejemplo generado para el prototipo.</p>
      </article>
    </div></section>`;
}

const ANS = { ok: 'Sí', q: 'Dudoso', x: 'No' };
function panelHtml(id) {
  if (!id) return '';
  const st = S(), an = analyze(id), k = st.col[id];
  const cols = st.q.cols;
  const exc = !an.alc[0].ok && isFoundational(id);
  return `<aside class="aside right ev-side" aria-label="Preguntas de lectura">
    <div class="sc" data-scroll="panel">
      <div class="ev-blk">
        <span class="ev-h">Alcance <span class="ev-sub">clic en un dato para corregirlo</span></span>
        <div class="ev-alc">${an.alc.map((a) => { const bad = !a.ok && !(a.k === 'anio' && an.excOn); return `<button type="button" class="alc${bad ? ' bad' : ''}" data-act="alc" data-k="${a.k}" title="${a.label} · corregir si el dato está mal">${a.ok ? '✓' : '✕'} ${esc(a.t)}</button>`; }).join('')}</div>
        ${exc ? `<div class="ev-exc">
          <span class="ev-sub">Es anterior al rango pero muy citado. Puedes aceptarlo como excepción.</span>
          <button type="button" class="btn btn-sm" style="align-self:flex-start" data-act="exc" aria-pressed="${an.excOn}"><span class="mn found" style="width:9px;height:9px;border:2px solid currentColor;display:inline-block"></span>${an.excOn ? 'Aceptado como fundacional' : 'Aceptar como fundacional'}</button>
          ${an.excOn ? `<div role="group" aria-label="Justificación" class="ev-just"><span class="ev-sub">¿Por qué?</span>${['Muy citado', 'Método base', 'Citado por semillas'].map((t) => `<button type="button" class="pill${st.just[id] === t ? ' on' : ''}" data-act="just" data-v="${t}">${t}</button>`).join('')}</div>` : ''}</div>` : ''}
      </div>
      <div class="ev-blk">
        <span class="ev-h">Preguntas de lectura<span class="grow"></span><button type="button" class="lnk" data-act="openAdd">${icon('plus', 14, 2.2)}Añadir</button></span>
        <span class="ev-sub">Respuestas propuestas por la IA. Corrígelas si no coinciden con el texto.</span>
        ${cols.map((q) => { const c = cell(id, q), t = extType(q), def = Q(q);
          if (c.pending) return `<div class="qrow pend"><div class="qrow-h">${icon(TYPE_IC[def.type] || 'edit', 14)}<strong class="grow">${esc(def.name)}</strong><button type="button" class="btn btn-sm" data-act="extract">Extraer</button></div></div>`;
          const cls = t === 'juicio' && c.v === 'q' ? ' q' : t === 'juicio' && c.v === 'x' ? ' x' : '';
          const open = local.fix === q;
          const ans = t === 'juicio' ? (open
            ? `<div class="segv" role="radiogroup" aria-label="${esc(def.name)}">${[['ok', 'Sí'], ['q', 'Dudoso'], ['x', 'No']].map(([v, l]) => `<button type="button" role="radio" aria-checked="${c.v === v}" class="${v}${c.v === v ? ' on' : ''}" data-act="ov" data-q="${q}" data-v="${v}">${l}</button>`).join('')}</div>`
            : `<span class="ans a-${c.v}">${ANS[c.v] || '—'}</span><button type="button" class="lnk q-fix" data-act="fix" data-q="${q}" aria-label="Corregir: ${esc(def.name)}">Corregir</button>`)
            : t === 'lista' ? `<span class="ans a-l">${esc(c.v)}</span>` : '';
          return `<div class="qrow${cls}${local.activeQ === q ? ' active' : ''}">
            <div class="qrow-h"><span class="qrow-ic" title="${TYPE_LABEL[t]}">${icon(TYPE_IC[t], 14)}</span><strong class="grow">${esc(def.name)}</strong>${ans}</div>
            ${c.text ? `<span class="qrow-t">${esc(c.text)}${c.edited ? ' <span class="ev-sub">· corregida por ti</span>' : ''}</span>` : ''}
            ${c.sec ? `<button type="button" class="lnk q-cite" data-act="cite" data-q="${q}" data-sec="${c.sec}">Ver la cita en ${SEC_NAME[c.sec]}</button>` : ''}
          </div>`; }).join('')}
      </div>
    </div>
    <div class="ev-dec" data-aoi="Decisión">
      ${k && k !== 'pre' && st.notes[id] ? `<span class="ev-why">${glyph(k, 12)}${esc(st.notes[id])}</span>`
        : `<span class="ev-why"><span class="sg-k">La IA sugiere ${SUGG[an.sugg].toLowerCase()}</span> · ${esc(whyShort(id, an))}</span>`}
      ${decisionHtml(id, { states: ['inc', 'dud', 'des'], big: true, wide: true, kbd: true })}
    </div></aside>`;
}

// ---------- TABLA ----------
function tablaHtml() {
  const st = S(), cols = st.q.cols, tab = ui().lecTab, ids = idsWith(tab), c = counts();
  const pending = cols.filter((q) => st.q.dirty[q]);
  const grid = `grid-template-columns:260px 96px ${cols.map(() => 'minmax(170px,1fr)').join(' ')} 260px;`;
  const minW = 260 + 96 + 170 * cols.length + 260;
  const head = `<div class="qt-row qt-head" style="${grid}"><span class="qt-h">Paper</span><span class="qt-h">Alcance</span>
    ${cols.map((q) => { const d = Q(q), dirty = st.q.dirty[q];
      return `<span class="qt-h"><span style="display:inline-flex;color:var(--ink3)" title="${TYPE_LABEL[d.type]}">${icon(TYPE_IC[d.type] || 'edit', 14)}</span><span class="grow">${esc(d.name)}</span>${dirty ? `<span class="ia" style="background:var(--v100)">${dirty === 'nueva' ? 'Nueva' : 'Editada'}</span>` : ''}
        <button type="button" class="icon-btn ghost" style="width:26px;height:26px" data-act="menu" data-q="${q}" aria-haspopup="menu" aria-expanded="${local.menu === q}" aria-label="Opciones de la pregunta">${icon('dots', 16)}</button>
        ${local.menu === q ? `<div class="menu" role="menu"><button type="button" role="menuitem" data-act="edit" data-q="${q}">${icon('edit', 15)}Editar</button><button type="button" role="menuitem" data-act="remove" data-q="${q}">${icon('ban', 15)}Retirar de la tabla</button></div>` : ''}</span>`; }).join('')}
    <span class="qt-h">Decisión · por qué</span></div>`;
  const rows = ids.map((id) => {
    const p = P[id], an = analyze(id), k = st.col[id], decided = k !== 'pre';
    const shown = decided ? k : an.sugg;
    const note = decided ? (st.notes[id] || an.noteFor(k)) : an.noteFor(an.sugg);
    const mine = decided && st.noteMine[id];
    return `<div class="qt-row" style="${grid}">
      <span class="qt-cell"><span style="display:flex;align-items:center;gap:6px;font-weight:600">${glyph(k, 12)}${esc(p.who)}${isFoundational(id) ? '<span class="mn found" title="Fundacional" style="width:8px;height:8px;border:2px solid var(--ink);display:inline-block"></span>' : ''}</span>
        <span class="serif" style="font-size:14px;font-weight:600;line-height:1.3">${esc(p.title)}</span><span class="muted" style="font-size:12px">${esc(p.venue)}</span>
        <button type="button" class="cite" style="align-self:flex-start" data-act="open" data-id="${id}">${icon('doc', 12)} Ficha</button></span>
      <span class="qt-cell">${an.alc.map((a) => { const bad = !a.ok && !(a.k === 'anio' && an.excOn); return `<span class="qt-alc${bad ? ' bad' : ''}">${a.ok ? '✓' : '✕'} ${esc(a.t)}</span>`; }).join('')}</span>
      ${cols.map((q) => { const c = cell(id, q);
        if (c.pending) return '<span class="qt-cell"><span class="muted" style="font-style:italic">Sin completar</span></span>';
        const chipH = c.type === 'juicio' && VC[c.v] ? `<span class="vchip ${VC[c.v][1]}">${VC[c.v][0]}</span>` : c.type === 'lista' ? `<span class="vchip v-l">${esc(c.v)}</span>` : '';
        return `<span class="qt-cell">${chipH}${c.text ? `<span>${esc(c.text)}</span>` : ''}${c.sec ? `<button type="button" class="cite" style="align-self:flex-start" data-act="openq" data-id="${id}" data-q="${q}">Cita en ${SEC_NAME[c.sec]}</button>` : ''}</span>`; }).join('')}
      <span class="qt-cell">${decisionChip(shown, !decided)}
        <span style="color:var(--ink2)">${esc(note)} ${mine ? '' : '<span class="ia" title="Redactado por la IA">IA</span>'}</span>
        <span style="display:flex;gap:4px;align-items:center">
          ${!decided ? decisionHtml(id, { states: ['inc', 'dud', 'des'], down: true }) : ''}
          ${decided && !mine ? `<button type="button" class="btn btn-sm" data-act="confirm" data-id="${id}" title="Confirmar el texto">${icon('check', 12, 3)}Confirmar</button>` : ''}
          ${decided && mine ? `<span class="muted" style="display:inline-flex;align-items:center;gap:4px;font-size:12px">${icon('check', 12, 2.6)}confirmado</span>` : ''}
        </span></span>
    </div>`;
  }).join('');
  const more = c[tab] - ids.length;
  return `<div style="position:relative;flex:1 1 auto;display:flex;flex-direction:column;min-height:0;background:var(--bg)">
    <div style="display:flex;align-items:center;gap:6px;padding:10px 16px;flex-wrap:wrap"><button type="button" class="btn btn-sm" data-act="view" data-v="ficha">${icon('left', 14)}Volver a la ficha</button><span class="grow"></span><button type="button" class="btn btn-sm" data-act="openAdd">${icon('plus', 14, 2.2)}Añadir pregunta</button></div>
    ${pending.length ? `<div class="banner" role="status" style="margin:0 16px 10px">${icon('edit', 15)}<span class="grow">${pending.map((q) => `${esc(Q(q).name)} · ${st.q.dirty[q] === 'nueva' ? 'nueva' : 'editada'}`).join('  ·  ')}</span><button type="button" class="btn btn-primary btn-sm" data-act="extract">Extraer · ${c.total} papers</button></div>` : ''}
    <div class="sc" data-scroll="table" style="flex:1 1 auto;overflow:auto;padding:0 16px 16px" data-act="closeMenu">
      <div class="qt" role="table" aria-label="Preguntas de lectura por paper" style="min-width:${minW}px">${head}${rows}</div>
      ${more > 0 ? `<span class="muted" style="display:block;font-size:12px;padding:8px 4px">+${more}</span>` : ''}
      ${!ids.length ? `<span class="muted" style="display:block;padding:16px 4px">Sin papers en este grupo.</span>` : ''}
    </div>
  </div>`;
}

// ---------- paneles laterales ----------
function draftHtml() {
  const d = local.draft; if (!d) return '';
  const base = d.isNew ? null : Q(d.id);
  const optsOk = d.opts.filter((x) => x && x.trim()).length >= 2;
  const valid = !!(d.name.trim() && d.prompt.trim() && (d.type !== 'lista' || optsOk));
  const contentChanged = d.isNew || base.prompt !== d.prompt || base.type !== d.type || (d.type === 'lista' && JSON.stringify(base.opts || []) !== JSON.stringify(d.opts));
  const changed = contentChanged || (base && base.name !== d.name);
  const saved = d.id && S().q.saved[d.id];
  return `<aside class="drawer" aria-label="${d.isNew ? 'Nueva pregunta' : 'Pregunta de lectura'}">
    <div class="bar"><strong class="grow" style="font-size:14px">${d.isNew ? 'Nueva pregunta' : 'Pregunta de lectura'}</strong><button type="button" class="icon-btn ghost" data-act="cancel" aria-label="Cerrar">${icon('x', 15, 2.4)}</button></div>
    <div class="drawer-body">
      <label class="field">Nombre<input type="text" value="${esc(d.name)}" data-input="dname" data-focus="dname"></label>
      <label class="field">Instrucciones para la IA *<textarea rows="12" data-input="dprompt" data-focus="dprompt">${esc(d.prompt)}</textarea></label>
      <div style="display:flex;flex-direction:column;gap:8px"><span style="font-size:13px;font-weight:700">Tipo de respuesta</span>
        <div class="tabs3" role="radiogroup" aria-label="Tipo de respuesta">${['texto', 'juicio', 'lista'].map((t) => `<button type="button" role="radio" aria-checked="${d.type === t}" class="${d.type === t ? 'on' : ''}" data-act="dtype" data-v="${t}">${TYPE_LABEL[t]}</button>`).join('')}</div></div>
      ${d.type === 'lista' ? `<div style="display:flex;flex-direction:column;gap:8px"><span style="display:flex;font-size:13px;font-weight:700"><span class="grow">Respuestas posibles</span><span style="font-size:11px;font-weight:600;color:${optsOk ? 'var(--ink3)' : 'var(--amber-ink)'}">mín. 2</span></span>
        ${d.opts.map((o, i) => `<div style="display:flex;align-items:center;gap:6px"><input type="text" class="grow" style="height:36px;padding:0 10px;border-radius:8px;border:1px solid #C3C9D6;font-size:13px" value="${esc(o)}" placeholder="Opción ${i + 1}" aria-label="Respuesta posible ${i + 1}" data-input="dopt" data-i="${i}" data-focus="dopt${i}"><button type="button" class="icon-btn ghost" data-act="ddel" data-i="${i}" aria-label="Quitar respuesta">${icon('trash', 15)}</button></div>`).join('')}
        <button type="button" class="cite" style="color:var(--ink);font-size:13px" data-act="dadd">+ Añadir respuesta</button>
        <span class="muted" style="font-size:12px">«No reportado» y «Poco claro» se asignan solos.</span></div>` : ''}
      ${!d.isNew && contentChanged ? `<div class="note" role="note">${icon('info', 15)}<span><strong style="color:var(--ink)">Guardar no cambia la tabla todavía.</strong> Los valores actuales se mantienen hasta «Extraer».</span></div>` : ''}
      ${d.id ? `<button type="button" class="btn btn-sm" style="align-self:flex-start;${saved ? 'background:var(--v100);border-color:var(--v300);color:var(--v700)' : ''}" data-act="dsaved" aria-pressed="${!!saved}">${icon('bookmark', 13)}${saved ? 'Guardada para otros temas' : 'Guardar para otros temas'}</button>` : ''}
    </div>
    <div class="bar" style="justify-content:flex-end;border-top:1px solid var(--line);border-bottom:0"><button type="button" class="btn" data-act="cancel">Cancelar</button><button type="button" class="btn btn-dark" data-act="dsave" ${valid && changed ? '' : 'aria-disabled="true"'}>Guardar cambios</button></div>
  </aside>`;
}
function addHtml() {
  if (!local.add) return '';
  const cols = S().q.cols, items = TEMPLATES.concat(DEFAULT_COLS);
  return `<aside class="drawer" aria-label="Añadir pregunta">
    <div class="bar"><strong class="grow" style="font-size:14px">Añadir pregunta</strong><button type="button" class="icon-btn ghost" data-act="addClose" aria-label="Cerrar">${icon('x', 15, 2.4)}</button></div>
    <div class="drawer-body" style="gap:6px">
      <button type="button" class="btn" style="border:1px dashed var(--ink);height:40px" data-act="new">${icon('edit', 14)}Nueva pregunta</button>
      <span class="sec-label" style="margin-top:8px">Guardadas · sugeridas</span>
      ${items.map((q) => { const t = QUESTIONS[q].type, inT = cols.includes(q);
        return `<div style="display:flex;align-items:center;gap:8px;min-height:46px;padding:0 4px;border-bottom:1px solid #F1F3F7"><span style="color:var(--ink3);display:inline-flex">${icon(TYPE_IC[t], 14)}</span>
          <span class="grow" style="display:flex;flex-direction:column"><span style="font-size:13px;font-weight:600">${esc(QUESTIONS[q].name)}</span><span class="muted" style="font-size:11px">${TYPE_LABEL[t]}</span></span>
          ${inT ? `<span class="muted" style="display:inline-flex;align-items:center;gap:4px;font-size:12px">${icon('check', 12, 3)}En uso</span>` : `<button type="button" class="btn btn-sm" data-act="addQ" data-q="${q}">+ Añadir</button>`}</div>`; }).join('')}
    </div></aside>`;
}

function render() {
  const st = S(), view = ui().lecView, id = curId(), c = counts(), tab = ui().lecTab, toSend = advToSend().length;
  const bar = (n, col) => `<span style="display:block;height:10px;width:${(n / Math.max(1, c.total) * 100).toFixed(1)}%;background:${col}"></span>`;
  const left = c.pre + c.dud, why = [c.pre ? `${c.pre} por leer` : '', c.dud ? `${c.dud} dudoso${c.dud > 1 ? 's' : ''}` : ''].filter(Boolean).join(' y ');
  return `<div class="bar" data-aoi="Barra de Evaluar">
      <div class="ev-tabs" role="tablist" aria-label="Estado">${tabsHtml(true)}</div>
      <span role="progressbar" aria-valuemin="0" aria-valuemax="${c.total}" aria-valuenow="${c.read}" aria-label="Papers leídos" style="display:inline-flex;align-items:center;gap:8px;margin-left:6px">
        <span aria-hidden="true" style="display:flex;width:140px;height:8px;border-radius:4px;overflow:hidden;background:var(--raised)">${bar(c.inc, 'var(--v700)')}${bar(c.dud, 'var(--amber)')}${bar(c.des, 'var(--discard)')}</span>
        <span class="ev-prog"><strong>${c.read}</strong> de ${c.total} leídos</span></span>
      <span class="grow"></span>
      ${tab === 'dud' && toSend ? `<button type="button" class="btn" data-act="advSend">${icon('send', 14)}Enviar ${toSend} al asesor</button>` : ''}
      <button type="button" class="btn" data-act="csv" title="Conteos, motivos y decisiones">${icon('download', 14)}CSV</button>
      <button type="button" class="btn${left ? '' : ' btn-primary'}" data-act="bib" ${left ? `aria-disabled="true" title="Falta${left > 1 ? 'n' : ''} ${why}"` : 'title="Referencias de los incluidos"'} >${icon('download', 14)}Exportar BibTeX · RIS</button>
    </div>
    <div style="position:relative;flex:1 1 auto;display:flex;min-height:0">
      ${view === 'ficha' ? `<div class="row">${listHtml()}${readerHtml(id)}${panelHtml(id)}</div>` : tablaHtml()}
      ${draftHtml()}${addHtml()}
    </div>`;
}

// ---------- acciones ----------
// Decide con el control compartido y pasa al siguiente paper del grupo
function decide(id, k, m) {
  const tab = ui().lecTab, rest = idsWith(tab).filter((x) => x !== id);
  if (decideShared(id, k, { m: m || (k === 'des' ? motiveHint(id) : undefined) }) && k !== tab) store.update((st) => { st.ui.lecCur = rest[0] || id; });
}
function next(step) {
  const ids = idsWith(ui().lecTab), i = ids.indexOf(curId());
  const n = ids[Math.max(0, Math.min(ids.length - 1, i + step))];
  if (n && n !== curId()) { local.activeQ = null; local.fix = null; dc.menu = null; store.update((st) => { st.ui.lecCur = n; }); }
}

function removeCol(q) {
  const st = S(), idx = st.q.cols.indexOf(q), name = Q(q).name;
  local.menu = null;
  store.update((s) => { s.q.cols = s.q.cols.filter((x) => x !== q); });
  toast(`“${esc(name)}” eliminada`, { icon: 'ban', ms: 6000, undo: () => store.update((s) => { if (!s.q.cols.includes(q)) s.q.cols.splice(Math.min(idx, s.q.cols.length), 0, q); }) });
}
function saveDraft() {
  const d = local.draft; if (!d) return;
  const base = d.isNew ? null : Q(d.id);
  const optsOk = d.opts.filter((x) => x && x.trim()).length >= 2;
  const valid = !!(d.name.trim() && d.prompt.trim() && (d.type !== 'lista' || optsOk));
  const contentChanged = d.isNew || base.prompt !== d.prompt || base.type !== d.type || (d.type === 'lista' && JSON.stringify(base.opts || []) !== JSON.stringify(d.opts));
  if (!valid || !(contentChanged || base.name !== d.name)) return;
  const clean = { name: d.name.trim(), prompt: d.prompt, type: d.type, opts: d.type === 'lista' ? d.opts.filter((x) => x && x.trim()) : (base ? base.opts || [] : []) };
  local.draft = null;   // cerrar el panel antes de repintar
  store.update((st) => {
    if (d.isNew) { st.q.n += 1; const id = 'c' + st.q.n; st.q.custom[id] = clean; st.q.cols.push(id); st.q.dirty[id] = 'nueva'; }
    else { st.q.defs[d.id] = clean; if (contentChanged && st.q.dirty[d.id] !== 'nueva') st.q.dirty[d.id] = 'editada'; }
  });
  toast(d.isNew ? 'Pregunta creada · falta extraer' : 'Cambios guardados · falta extraer', { icon: 'edit', ms: 3500 });
}

const v = htmlView({
  render,
  after: (el) => {
    if (local.flash) {
      const n = el.querySelector(`#ev-${local.flash}`);
      if (n) { n.scrollIntoView({ block: 'center' }); n.classList.remove('flash'); void n.offsetWidth; n.classList.add('flash'); }
      local.flash = null;
    }
  },
  actions: {
    view: (d) => { local.menu = null; local.draft = null; local.add = false; store.update((st) => { st.ui.lecView = d.v; }); },
    tab: (d) => store.update((st) => { st.ui.lecTab = d.v; const ids = idsWith(d.v); st.ui.lecCur = ids[0] || st.ui.lecCur; }),
    cur: (d) => { local.activeQ = null; local.fix = null; store.update((st) => { st.ui.lecCur = d.id; }); },
    toc: (d, e, t, view) => { const n = view.el.querySelector(`#sec-${d.v}`); if (n) n.scrollIntoView({ block: 'start', behavior: 'smooth' }); },
    tr: (d, e, t, view) => { local.tr = !local.tr; view.paint(); },
    cite: (d, e, t, view) => { local.activeQ = d.q; local.flash = d.q; view.paint(); },
    evq: (d, e, t, view) => { local.activeQ = d.q; view.paint(); const n = view.el.querySelector('.qrow.active'); if (n) n.scrollIntoView({ block: 'nearest' }); },
    alc: (d) => store.update((st) => { const id = curId(), a = alcanceOf(id).find((x) => x.k === d.k); st.alcOv[id] = Object.assign({}, st.alcOv[id] || {}, { [d.k]: !a.ok }); }),
    exc: () => store.update((st) => { const id = curId(); st.exc[id] = !st.exc[id]; }),
    just: (d) => store.update((st) => { st.just[curId()] = d.v; }),
    ov: (d) => { local.fix = null; store.update((st) => { const id = curId(); st.ov[id] = Object.assign({}, st.ov[id] || {}, { [d.q]: d.v }); }); },
    fix: (d, e, t, view) => { local.fix = local.fix === d.q ? null : d.q; view.paint(); },
    dec: (d, e, t, view) => { if (d.v === 'des' && !d.m) { onDecision(d, () => view.paint()); return; } decide(d.id, d.v, d.m); },
    advSend: () => sendToAdvisor(),
    pdf: () => toast('PDF original (simulado)', { icon: 'file', ms: 2000 }),
    csv: () => exportSummary(),
    bib: (d, e, t) => { if (t.getAttribute('aria-disabled') === 'true') { toast(`Antes de exportar resuelve: ${esc(t.title.replace(/^Faltan? /, ''))}`, { icon: 'alert', ms: 3500 }); return; } exportBib(); },
    open: (d) => store.update((st) => { st.ui.lecView = 'ficha'; st.ui.lecCur = d.id; }),
    openq: (d) => { local.activeQ = d.q; local.flash = d.q; store.update((st) => { st.ui.lecView = 'ficha'; st.ui.lecCur = d.id; }); },
    rowdec: (d) => decide(d.id, d.v),
    confirm: (d) => store.update((st) => { st.noteMine[d.id] = true; }),
    menu: (d, e, t, view) => { e.stopPropagation(); local.menu = local.menu === d.q ? null : d.q; view.paint(); },
    closeMenu: (d, e, t, view) => { if (local.menu && !e.target.closest('.menu,[data-act="menu"]')) { local.menu = null; view.paint(); } },
    edit: (d, e, t, view) => { const q = Q(d.q); local.menu = null; local.add = false; local.draft = { id: d.q, isNew: false, name: q.name, prompt: q.prompt, type: q.type, opts: (q.opts || []).slice() }; view.paint(); },
    remove: (d) => removeCol(d.q),
    extract: () => { store.update((st) => { Object.keys(st.q.dirty).forEach((q) => { st.q.ext[q] = Q(q).type; }); st.q.dirty = {}; }); toast('Preguntas extraídas en todos los papers', { icon: 'spark', ms: 3000 }); },
    openAdd: (d, e, t, view) => { local.add = true; local.draft = null; local.menu = null; view.paint(); },
    addClose: (d, e, t, view) => { local.add = false; view.paint(); },
    addQ: (d) => { local.add = false; store.update((st) => { st.q.cols.push(d.q); st.q.dirty[d.q] = 'nueva'; }); },
    new: (d, e, t, view) => { local.add = false; local.draft = { id: null, isNew: true, name: '', prompt: '', type: 'texto', opts: ['', ''] }; view.paint(); },
    cancel: (d, e, t, view) => { local.draft = null; view.paint(); },
    dtype: (d, e, t, view) => { local.draft.type = d.v; if (d.v === 'lista' && local.draft.opts.length < 2) local.draft.opts = ['', '']; view.paint(); },
    dadd: (d, e, t, view) => { local.draft.opts.push(''); view.paint(); },
    ddel: (d, e, t, view) => { local.draft.opts.splice(Number(d.i), 1); view.paint(); },
    dsaved: () => store.update((st) => { const id = local.draft.id; st.q.saved[id] = !st.q.saved[id]; }),
    dsave: () => saveDraft()
  },
  inputs: {
    dname: (val, d, e, view) => { local.draft.name = val; view.paint(); },
    dprompt: (val, d, e, view) => { local.draft.prompt = val; view.paint(); },
    dopt: (val, d, e, view) => { local.draft.opts[Number(d.i)] = val; view.paint(); }
  },
  mount: (view) => {
    local.menu = null; local.add = false; local.draft = null;
    // #/evaluar?id=… abre ese paper en su grupo (desde Buscar, Explorar o los paneles)
    const id = view.params.id, k = id && S().col[id];
    if (k) { store.state.ui.lecTab = k; store.state.ui.lecCur = id; store.state.ui.lecView = 'ficha'; }
    const onKey = (ev) => {
      if (!view.el || typing(ev) || ev.ctrlKey || ev.metaKey || ev.altKey || local.draft || local.add || document.querySelector('.top-pop')) return;
      if (ev.key === 'Escape' && closeDecisionMenu()) { view.paint(); return; }
      const key = ev.key.toLowerCase(), id2 = curId(); if (!id2 || ui().lecView !== 'ficha') return;
      if (key === 'j') next(1); else if (key === 'k') next(-1);
      else if (key === 'i') decide(id2, 'inc');
      else if (key === 'd') decide(id2, 'dud');
      else if (key === 'x') { dc.menu = id2; view.paint(); const h = view.el.querySelector('.dc-menu .hint'); if (h) h.focus(); }
    };
    const onDoc = (ev) => { if (dc.menu && view.el && !ev.target.closest('.dc')) { dc.menu = null; view.paint(); } };
    document.addEventListener('keydown', onKey); document.addEventListener('click', onDoc);
    local.off = () => { document.removeEventListener('keydown', onKey); document.removeEventListener('click', onDoc); };
  },
  unmount: () => { local.draft = null; local.add = false; dc.menu = null; if (local.off) local.off(); local.off = null; }
});
export default v;
