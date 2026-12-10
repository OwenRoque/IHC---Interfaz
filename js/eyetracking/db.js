// Sesiones de eye tracking guardadas en IndexedDB (cada sesión puede tener decenas de miles de muestras)
const DB = 'wayfinder-eyetracking', STORE = 'sessions';
let dbp = null;

function open() {
  if (dbp) return dbp;
  dbp = new Promise((res, rej) => {
    const r = indexedDB.open(DB, 1);
    r.onupgradeneeded = () => r.result.createObjectStore(STORE, { keyPath: 'id' });
    r.onsuccess = () => res(r.result);
    r.onerror = () => rej(r.error);
  });
  return dbp;
}
async function tx(mode, fn) {
  const db = await open();
  return new Promise((res, rej) => {
    const t = db.transaction(STORE, mode), s = t.objectStore(STORE), r = fn(s);
    t.oncomplete = () => res(r && 'result' in r ? r.result : undefined);
    t.onerror = () => rej(t.error);
  });
}

export const db = {
  put: (s) => tx('readwrite', (st) => st.put(s)),
  del: (id) => tx('readwrite', (st) => st.delete(id)),
  all: async () => ((await tx('readonly', (st) => st.getAll())) || []).sort((a, b) => b.started - a.started),
  clear: () => tx('readwrite', (st) => st.clear())
};

// Preferencias (pequeñas) en localStorage
const PK = 'wayfinder-et-settings';
const DEF = { participant: 'P01', task: 'Exploración libre', source: 'webgazer', showDot: true, showCam: false, learnClicks: true, dispersion: 100, minFix: 100, points: 9 };
export const prefs = Object.assign({}, DEF, (() => { try { return JSON.parse(localStorage.getItem(PK)) || {}; } catch (e) { return {}; } })());
export function savePrefs(p) { Object.assign(prefs, p); try { localStorage.setItem(PK, JSON.stringify(prefs)); } catch (e) { /* */ } }
