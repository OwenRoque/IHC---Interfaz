// Paso 1 · Buscar (E1): la propuesta conversacional se integra como el editor inicial.
//   · Antes de buscar: propuestas/buscar-ia.html.
//   · Después: resultados existentes; Explorar y Evaluar siguen usando la navegación de la SPA.
import { store, S } from '../store.js';
import resultados from './busqueda.js';
import { TOPIC_ID, setTopic } from '../data.js';

let root = null, qEl = null, rEl = null, mode = null, proposalFrame = null, proposalMessage = null;

function mountProposal() {
  if (proposalFrame) return;
  proposalFrame = document.createElement('iframe');
  proposalFrame.title = 'Buscar con IA';
  proposalFrame.src = `propuestas/buscar-ia.html?integrate=1&tema=${encodeURIComponent(TOPIC_ID)}`;
  proposalFrame.style.cssText = 'width:100%;height:100%;border:0;display:block;background:#F6F5F2;';
  proposalFrame.setAttribute('loading', 'eager');
  qEl.replaceChildren(proposalFrame);
}

function unmountProposal() {
  if (proposalFrame) {
    proposalFrame.remove();
    proposalFrame = null;
  }
  if (proposalMessage) {
    window.removeEventListener('message', proposalMessage);
    proposalMessage = null;
  }
}

function layout() {
  const st = S(), full = !st.ui.searched || st.ui.qOpen;
  qEl.className = 'b-q' + (full ? ' full' : '');
  rEl.hidden = full;
  if (full && mode !== 'full') {
    if (mode === 'compact') resultados.unmount();
    mode = 'full';
    mountProposal();
  } else if (!full && mode !== 'compact') {
    unmountProposal();
    const fresh = document.createElement('div');
    fresh.className = 'b-r';
    fresh.id = 'b-r';
    rEl.replaceWith(fresh);
    rEl = fresh;
    resultados.mount(rEl, {}, root.ctx);
    mode = 'compact';
  }
}

export default {
  mount(el, params, ctx) {
    root = { el, ctx };
    if (params.q) store.state.ui.qOpen = true;
    el.innerHTML = '<div class="b-q" id="b-q"></div><div class="b-r" id="b-r" hidden></div>';
    qEl = el.querySelector('#b-q');
    rEl = el.querySelector('#b-r');
    mode = null;
    // Mensajes de la conversación: pregunta escrita, cambio de tema y búsqueda lanzada
    proposalMessage = (event) => {
      if (event.source !== proposalFrame?.contentWindow) return;
      const m = event.data || {};
      if (m.type === 'wayfinder-question' && m.text) store.update((st) => { st.question = String(m.text); st.ui.asked = true; });
      else if (m.type === 'wayfinder-topic' && m.id) setTopic(m.id);
      else if (m.type === 'wayfinder-search') {
        const n = Math.max(1, Math.round(+m.n || 0));
        store.update((st) => {
          st.ui.searched = true; st.ui.qOpen = false; st.qN = n;
          st.searchLog.push({ when: 'hoy', t: `Búsqueda v${st.searchLog.length + 1} · ${m.src || 3} fuentes`, n: String(n) });
        });
      }
    };
    window.addEventListener('message', proposalMessage);
    layout();
  },
  update() {
    if (!root) return;
    layout();
    if (mode === 'compact') resultados.update();
  },
  unmount() {
    unmountProposal();
    if (mode === 'compact') resultados.unmount();
    root = null;
    mode = null;
  }
};
