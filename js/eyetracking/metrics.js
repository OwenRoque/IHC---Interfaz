// Métricas de atención visual a partir de las muestras de mirada.
//   · Fijaciones   algoritmo I-DT (dispersión, Salvucci y Goldberg, 2000): ventana ≥ minFix ms con
//                  (máx x − mín x) + (máx y − mín y) ≤ umbral de dispersión en px.
//   · Sacadas      salto entre dos fijaciones seguidas de la misma vista (sin pérdida de seguimiento entre ellas).
//   · Por AOI      tiempo de permanencia, % del tiempo, nº de fijaciones, duración media, tiempo hasta la
//                  primera fijación (TTFF, desde que se entra en la vista), visitas y orden de llegada.
//   · Atención     entropía estacionaria (dispersión de la mirada entre zonas), entropía de transición
//                  (Krejtz et al., 2015) y coeficiente K focal/ambiental (Krejtz et al., 2016).
import { parseKey, gridCell } from './aoi.js';
import { prefs } from './db.js';

const MAX_GAP = 150;   // ms · dos muestras más separadas que esto no pueden formar parte de la misma fijación

export function fixations(s, opt = {}) {
  const thr = opt.dispersion || prefs.dispersion, minDur = opt.minFix || prefs.minFix;
  const W = s.screen.w, H = s.screen.h, S = s.s, out = [];
  const n = S.length;
  let i = 0;
  const px = (k) => S[k][1] / 10000 * W, py = (k) => S[k][2] / 10000 * H;
  const brk = (a, b) => S[b][0] - S[a][0] > MAX_GAP || S[b][3] !== S[a][3];
  while (i < n) {
    // ventana inicial que cubra minDur
    let j = i, minX = px(i), maxX = minX, minY = py(i), maxY = minY, ok = true;
    while (j + 1 < n && S[j][0] - S[i][0] < minDur) {
      if (brk(j, j + 1)) { ok = false; break; }
      j++;
      const x = px(j), y = py(j);
      if (x < minX) minX = x; if (x > maxX) maxX = x; if (y < minY) minY = y; if (y > maxY) maxY = y;
    }
    if (!ok || S[j][0] - S[i][0] < minDur || (maxX - minX) + (maxY - minY) > thr) { i = ok ? i + 1 : j + 1; continue; }
    // crecer mientras la dispersión se mantenga
    while (j + 1 < n && !brk(j, j + 1)) {
      const x = px(j + 1), y = py(j + 1);
      const nx0 = Math.min(minX, x), nx1 = Math.max(maxX, x), ny0 = Math.min(minY, y), ny1 = Math.max(maxY, y);
      if ((nx1 - nx0) + (ny1 - ny0) > thr) break;
      minX = nx0; maxX = nx1; minY = ny0; maxY = ny1; j++;
    }
    // centroide y AOI por mayoría
    let sx = 0, sy = 0; const zc = {}, ec = {};
    for (let k = i; k <= j; k++) { sx += S[k][1]; sy += S[k][2]; zc[S[k][4]] = (zc[S[k][4]] || 0) + 1; ec[S[k][5]] = (ec[S[k][5]] || 0) + 1; }
    const m = j - i + 1, top = (c) => +Object.keys(c).reduce((a, b) => (c[a] >= c[b] ? a : b));
    out.push({ t: S[i][0], d: S[j][0] - S[i][0] + RATE_HALF, x: sx / m / 10000, y: sy / m / 10000, v: S[i][3], z: top(zc), e: top(ec), n: m });
    i = j + 1;
  }
  return out;
}
const RATE_HALF = 16; // se suma medio intervalo de muestreo a cada fijación (la última muestra también dura)

const log2 = (x) => Math.log(x) / Math.LN2;
const mean = (a) => (a.length ? a.reduce((s, v) => s + v, 0) / a.length : 0);
const sd = (a) => { if (a.length < 2) return 0; const m = mean(a); return Math.sqrt(a.reduce((s, v) => s + (v - m) * (v - m), 0) / (a.length - 1)); };
const median = (a) => { if (!a.length) return 0; const b = a.slice().sort((x, y) => x - y), h = b.length >> 1; return b.length % 2 ? b[h] : (b[h - 1] + b[h]) / 2; };

// Analiza una sesión. filter.view limita a una vista (nombre). level: 'z' (zonas) | 'e' (elementos)
export function analyze(s, { view = null, level = 'z' } = {}) {
  const all = fixations(s);
  const vi = view ? s.views.indexOf(view) : -1;
  const F = view ? all.filter((f) => f.v === vi) : all;
  const W = s.screen.w, H = s.screen.h, diag = Math.hypot(W, H);
  const key = (f) => s.keys[level === 'z' ? f.z : f.e];

  // tiempos de la sesión
  const gaps = { cara: 0, oculta: 0, pausa: 0, 'análisis': 0 };
  s.gaps.forEach(([a, b, r]) => { gaps[r] = (gaps[r] || 0) + (b - a); });
  const paused = gaps.pausa + (gaps['análisis'] || 0);
  const active = Math.max(1, s.duration - paused);
  const tracked = s.s.length ? Math.min(active, s.s.length * 33) : 0;

  // tiempo por vista (a partir de las visitas)
  const viewTime = {};
  s.visits.forEach(([t, v], k) => { const end = k + 1 < s.visits.length ? s.visits[k + 1][0] : s.duration; viewTime[s.views[v]] = (viewTime[s.views[v]] || 0) + (end - t); });
  // ajusta por pausas que caen dentro (aprox.: reparte proporcionalmente)
  const vt = Object.values(viewTime).reduce((a, b) => a + b, 0) || 1;
  Object.keys(viewTime).forEach((k) => { viewTime[k] = viewTime[k] * Math.min(1, active / vt); });

  // primera entrada en cada vista (para el TTFF)
  const firstIn = {};
  s.visits.forEach(([t, v]) => { if (firstIn[v] === undefined) firstIn[v] = t; });

  // sacadas
  const sac = [];
  for (let k = 1; k < F.length; k++) {
    const a = F[k - 1], b = F[k];
    if (a.v !== b.v || b.t - (a.t + a.d) > 400) continue;
    sac.push({ k, amp: Math.hypot((b.x - a.x) * W, (b.y - a.y) * H), dt: b.t - (a.t + a.d) });
  }

  // por AOI
  const aoi = {};
  let prev = null, order = 0;
  F.forEach((f) => {
    const k = key(f);
    const a = aoi[k] || (aoi[k] = { key: k, ...parseKey(k), dwell: 0, fix: 0, visits: 0, ttff: null, first: null, durs: [] });
    a.dwell += f.d; a.fix++; a.durs.push(f.d);
    if (a.ttff === null) { a.ttff = Math.max(0, f.t - (firstIn[f.v] || 0)); a.first = ++order; }
    if (prev !== k) a.visits++;
    prev = k;
  });
  const totalFix = F.reduce((t, f) => t + f.d, 0) || 1;
  const list = Object.values(aoi).map((a) => ({ ...a, pct: a.dwell / totalFix, meanFix: mean(a.durs), revisits: Math.max(0, a.visits - 1) })).sort((a, b) => b.dwell - a.dwell);

  // transiciones entre AOI (nivel elegido)
  const trans = {};
  for (let k = 1; k < F.length; k++) {
    const a = key(F[k - 1]), b = key(F[k]);
    if (a === b || F[k - 1].v !== F[k].v) continue;
    (trans[a] || (trans[a] = {}))[b] = (trans[a][b] || 0) + 1;
  }

  // entropías
  const N = Math.max(2, list.length);
  const Hs = -list.reduce((h, a) => h + (a.pct > 0 ? a.pct * log2(a.pct) : 0), 0);
  const fixCount = {}; F.forEach((f) => { fixCount[key(f)] = (fixCount[key(f)] || 0) + 1; });
  let Ht = 0; const nf = F.length || 1;
  Object.keys(trans).forEach((a) => {
    const row = trans[a], tot = Object.values(row).reduce((x, y) => x + y, 0), pa = (fixCount[a] || 0) / nf;
    Object.values(row).forEach((c) => { const p = c / tot; Ht -= pa * p * log2(p); });
  });

  // coeficiente K (focal > 0 · ambiental < 0)
  const D = F.map((f) => f.d), A = sac.map((x) => x.amp);
  const mD = mean(D), sD = sd(D) || 1, mA = mean(A), sA = sd(A) || 1;
  const Kv = sac.map((x) => (F[x.k - 1].d - mD) / sD - (x.amp - mA) / sA);
  const K = Kv.length ? mean(Kv) : 0;

  // cuadrícula 3×3
  const grid = new Array(9).fill(0);
  F.forEach((f) => { grid[gridCell(f.x, f.y)] += f.d; });

  const kpi = {
    duration: s.duration, active, paused,
    trackedPct: Math.min(1, tracked / active),
    lostPct: Math.min(1, (gaps.cara || 0) / active),
    hiddenPct: Math.min(1, (gaps.oculta || 0) / active),
    fixations: F.length,
    fixTime: F.reduce((t, f) => t + f.d, 0),
    meanFix: mean(D), medianFix: median(D),
    longFixPct: F.length ? F.filter((f) => f.d >= 500).length / F.length : 0,
    fixRate: F.length / (active / 60000),
    saccades: sac.length, meanSac: mean(A), meanSacPct: diag ? mean(A) / diag : 0,
    scanpath: A.reduce((a, b) => a + b, 0),
    entropy: Hs, entropyN: list.length > 1 ? Hs / log2(N) : 0,
    transEntropy: Ht, transEntropyN: list.length > 1 ? Ht / log2(N) : 0,
    K, aois: list.length, clicks: s.clicks.length, samples: s.s.length
  };
  return { s, F, sac, aoi: list, trans, grid, viewTime, kpi, level, view };
}

// Agrega varias sesiones (varios participantes). Las AOI se unen por su clave «vista|nivel|nombre».
export function aggregate(sessions, opt) {
  const R = sessions.map((s) => analyze(s, opt));
  if (R.length === 1) return R[0];
  const aoi = {}, trans = {}, grid = new Array(9).fill(0), viewTime = {};
  R.forEach((r) => {
    r.aoi.forEach((a) => {
      const o = aoi[a.key] || (aoi[a.key] = { key: a.key, view: a.view, level: a.level, label: a.label, dwell: 0, fix: 0, visits: 0, ttffs: [], firsts: [], durs: [], n: 0 });
      o.dwell += a.dwell; o.fix += a.fix; o.visits += a.visits; o.ttffs.push(a.ttff); o.firsts.push(a.first); o.durs.push(...a.durs); o.n++;
    });
    Object.keys(r.trans).forEach((a) => Object.keys(r.trans[a]).forEach((b) => { (trans[a] || (trans[a] = {}))[b] = (trans[a][b] || 0) + r.trans[a][b]; }));
    r.grid.forEach((v, i) => { grid[i] += v; });
    Object.keys(r.viewTime).forEach((v) => { viewTime[v] = (viewTime[v] || 0) + r.viewTime[v]; });
  });
  const tot = Object.values(aoi).reduce((t, a) => t + a.dwell, 0) || 1;
  const list = Object.values(aoi).map((a) => ({ ...a, pct: a.dwell / tot, meanFix: mean(a.durs), ttff: mean(a.ttffs), first: mean(a.firsts), revisits: Math.max(0, a.visits - a.n), seenBy: a.n })).sort((a, b) => b.dwell - a.dwell);
  const w = (f) => { const ws = R.map((r) => r.kpi.active), sw = ws.reduce((a, b) => a + b, 0) || 1; return R.reduce((t, r, i) => t + f(r.kpi) * ws[i], 0) / sw; };
  const sum = (f) => R.reduce((t, r) => t + f(r.kpi), 0);
  const kpi = {
    duration: sum((k) => k.duration), active: sum((k) => k.active), paused: sum((k) => k.paused),
    trackedPct: w((k) => k.trackedPct), lostPct: w((k) => k.lostPct), hiddenPct: w((k) => k.hiddenPct),
    fixations: sum((k) => k.fixations), fixTime: sum((k) => k.fixTime),
    meanFix: mean(R.flatMap((r) => r.F.map((f) => f.d))), medianFix: median(R.flatMap((r) => r.F.map((f) => f.d))),
    longFixPct: w((k) => k.longFixPct), fixRate: w((k) => k.fixRate),
    saccades: sum((k) => k.saccades), meanSac: w((k) => k.meanSac), meanSacPct: w((k) => k.meanSacPct), scanpath: sum((k) => k.scanpath),
    entropy: w((k) => k.entropy), entropyN: w((k) => k.entropyN), transEntropy: w((k) => k.transEntropy), transEntropyN: w((k) => k.transEntropyN),
    K: w((k) => k.K), aois: list.length, clicks: sum((k) => k.clicks), samples: sum((k) => k.samples), n: R.length
  };
  return { multi: R, F: R.flatMap((r) => r.F.map((f) => ({ ...f, sv: r.s.views[f.v] }))), aoi: list, trans, grid, viewTime, kpi, level: opt.level, view: opt.view };
}

// Lectura en lenguaje llano de los indicadores (orientativa, para el informe de la tesis)
export function interpret(k) {
  const out = [];
  if (k.trackedPct < 0.6) out.push(['warn', `La mirada solo se pudo estimar el ${pct(k.trackedPct)} del tiempo: los resultados son poco fiables (revisa la luz y la posición frente a la cámara).`]);
  if (k.saccades < 3) { /* pocas sacadas: K no es representativo */ }
  else if (k.K > 0.15) out.push(['info', `Procesamiento focal (K = ${k.K.toFixed(2)}): fijaciones largas y saltos cortos; la persona se detiene a leer o examinar.`]);
  else if (k.K < -0.15) out.push(['info', `Procesamiento ambiental (K = ${k.K.toFixed(2)}): fijaciones cortas y saltos amplios; la persona explora o busca por la interfaz.`]);
  else out.push(['info', `Equilibrio entre exploración y examen (K = ${k.K.toFixed(2)}).`]);
  if (k.aois < 2) { /* con una sola área no tiene sentido hablar de reparto */ }
  else if (k.entropyN > 0.85) out.push(['info', `La atención se reparte de forma muy uniforme entre zonas (dispersión ${pct(k.entropyN)}): no hay un foco dominante.`]);
  else if (k.entropyN < 0.55) out.push(['info', `La atención se concentra en pocas zonas (dispersión ${pct(k.entropyN)}).`]);
  if (k.meanFix > 350) out.push(['info', `Fijación media alta (${Math.round(k.meanFix)} ms): suele indicar lectura atenta o mayor esfuerzo para entender el contenido.`]);
  else if (k.meanFix && k.meanFix < 200) out.push(['info', `Fijación media baja (${Math.round(k.meanFix)} ms): vistazos rápidos, búsqueda visual.`]);
  if (k.lostPct > 0.15) out.push(['warn', `Se perdió el rostro el ${pct(k.lostPct)} del tiempo (mirada fuera de la pantalla o movimiento): posible distracción.`]);
  if (k.hiddenPct > 0.05) out.push(['warn', `La pestaña estuvo oculta el ${pct(k.hiddenPct)} del tiempo.`]);
  return out;
}
export const pct = (v, d = 0) => (v * 100).toFixed(d) + ' %';
export const secs = (ms) => (ms >= 60000 ? `${Math.floor(ms / 60000)} min ${Math.round((ms % 60000) / 1000)} s` : (ms / 1000).toFixed(ms < 10000 ? 1 : 0) + ' s');
