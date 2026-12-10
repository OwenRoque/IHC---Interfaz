// Paso 1 · Buscar (E1): consulta y resultados en una misma vista.
//   · Antes de buscar: editor completo (pregunta → IA → bloques → sugerencias → criterios → fuentes).
//   · Después: barra compacta y editable arriba, resultados abajo; «Actualizar» repite la búsqueda
//     y «vN» vuelve a la consulta anterior. «Pregunta» reabre el editor completo.
import { store, S } from '../store.js';
import consulta from './inicio.js';
import resultados from './busqueda.js';

let root = null, qEl = null, rEl = null, mode = null;

function layout() {
  const st = S(), full = !st.ui.searched || st.ui.qOpen;
  qEl.className = 'b-q' + (full ? ' full' : '');
  rEl.hidden = full;
  // al pasar de completo a compacto (o al revés) los resultados se montan o se desmontan
  if (full && mode !== 'full') { if (mode === 'compact') resultados.unmount(); mode = 'full'; }
  else if (!full && mode !== 'compact') {
    // contenedor nuevo: htmlView deja sus listeners en el elemento, así no se duplican
    const fresh = document.createElement('div'); fresh.className = 'b-r'; fresh.id = 'b-r';
    rEl.replaceWith(fresh); rEl = fresh;
    resultados.mount(rEl, {}, root.ctx); mode = 'compact';
  }
}

export default {
  mount(el, params, ctx) {
    root = { el, ctx };
    if (params.q) store.state.ui.qOpen = true;
    el.innerHTML = '<div class="b-q" id="b-q"></div><div class="b-r" id="b-r" hidden></div>';
    qEl = el.querySelector('#b-q'); rEl = el.querySelector('#b-r');
    mode = null;
    consulta.mount(qEl, params, ctx);
    layout();
  },
  update() {
    if (!root) return;
    layout();
    consulta.update();
    if (mode === 'compact') resultados.update();
  },
  unmount() {
    consulta.unmount();
    if (mode === 'compact') resultados.unmount();
    root = null; mode = null;
  }
};
