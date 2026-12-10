// Dibujo de mapas de calor, recorridos (scanpath) y zonas sobre un <canvas>.
// Mapa de calor: núcleo gaussiano por fijación, ponderado por su duración, coloreado con una rampa
// secuencial de un solo tono (naranja: contrasta con los violetas de la interfaz).

const RAMP = [ // posición 0–1 → [r, g, b, alfa]
  [0.00, 255, 237, 213, 0],
  [0.15, 254, 215, 170, 90],
  [0.35, 253, 186, 116, 150],
  [0.55, 249, 115, 22, 185],
  [0.75, 234, 88, 12, 210],
  [1.00, 154, 52, 18, 235]
];
let LUT = null;
function lut() {
  if (LUT) return LUT;
  LUT = new Uint8ClampedArray(256 * 4);
  for (let i = 0; i < 256; i++) {
    const t = i / 255; let k = 1; while (k < RAMP.length - 1 && RAMP[k][0] < t) k++;
    const a = RAMP[k - 1], b = RAMP[k], u = (t - a[0]) / (b[0] - a[0] || 1);
    for (let c = 0; c < 4; c++) LUT[i * 4 + c] = a[c + 1] + (b[c + 1] - a[c + 1]) * u;
  }
  return LUT;
}
export const RAMP_CSS = `linear-gradient(90deg, ${RAMP.map((r) => `rgba(${r[1]},${r[2]},${r[3]},${Math.max(0.12, r[4] / 255)}) ${r[0] * 100}%`).join(', ')})`;

function fit(cv, w, h) {
  const dpr = devicePixelRatio || 1;
  cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
  cv.style.width = w + 'px'; cv.style.height = h + 'px';
  const g = cv.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, w, h);
  return g;
}

// pts: [{ x, y (0–1), w (peso) }] · r: radio en px de la pantalla de destino
export function drawHeat(cv, w, h, pts, { r = 46, clear = true } = {}) {
  const g = clear ? fit(cv, w, h) : cv.getContext('2d');
  if (!pts.length) return 0;
  const dpr = devicePixelRatio || 1, W = Math.round(w * dpr), H = Math.round(h * dpr);
  const off = document.createElement('canvas'); off.width = W; off.height = H;
  const o = off.getContext('2d');
  const max = pts.reduce((m, p) => Math.max(m, p.w), 0) || 1;
  // suma de intensidades: cada punto deja un disco difuminado en el canal alfa
  const R = r * dpr, stamp = document.createElement('canvas'); stamp.width = stamp.height = Math.ceil(R * 2);
  const sg = stamp.getContext('2d'), grd = sg.createRadialGradient(R, R, 0, R, R, R);
  grd.addColorStop(0, 'rgba(0,0,0,1)'); grd.addColorStop(1, 'rgba(0,0,0,0)');
  sg.fillStyle = grd; sg.fillRect(0, 0, R * 2, R * 2);
  // la intensidad de cada sello se escala para que las zonas con muchas fijaciones no saturen enseguida
  const base = Math.min(0.9, Math.max(0.05, 6 / Math.sqrt(pts.length)));
  pts.forEach((p) => { o.globalAlpha = Math.min(1, base * (0.25 + 0.75 * p.w / max)); o.drawImage(stamp, p.x * W - R, p.y * H - R); });
  const img = o.getImageData(0, 0, W, H), d = img.data, L = lut();
  let peak = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > peak) peak = d[i];
  const k = peak ? 255 / peak : 1;
  for (let i = 0; i < d.length; i += 4) {
    const a = d[i + 3]; if (!a) continue;
    const j = Math.min(255, Math.round(a * k)) * 4;
    d[i] = L[j]; d[i + 1] = L[j + 1]; d[i + 2] = L[j + 2]; d[i + 3] = L[j + 3];
  }
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.putImageData(img, 0, 0); g.restore();
  return peak;
}

// Recorrido: fijaciones numeradas (círculo ∝ duración) unidas por las sacadas
export function drawScanpath(g, w, h, F, { max = 60, color = '#2A1C73' } = {}) {
  const list = F.slice(-max);
  if (!list.length) return;
  g.save();
  g.lineWidth = 2; g.strokeStyle = 'rgba(42,28,115,.55)'; g.lineJoin = 'round';
  g.beginPath(); list.forEach((f, i) => { const x = f.x * w, y = f.y * h; if (i) g.lineTo(x, y); else g.moveTo(x, y); }); g.stroke();
  const n0 = F.length - list.length;
  list.forEach((f, i) => {
    const x = f.x * w, y = f.y * h, r = Math.max(8, Math.min(26, 6 + Math.sqrt(f.d) * 0.7));
    g.beginPath(); g.arc(x, y, r + 2, 0, Math.PI * 2); g.fillStyle = '#fff'; g.fill();
    g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fillStyle = i === list.length - 1 ? '#D98A00' : 'rgba(62,42,158,.82)'; g.fill();
    if (r >= 10) { g.fillStyle = '#fff'; g.font = '600 11px Inter, system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(n0 + i + 1), x, y + 0.5); }
  });
  g.restore();
  void color;
}

// Zonas: rectángulos con su % de tiempo (el relleno violeta se intensifica con el %)
export function drawZones(g, rects, pctOf, { labels = true } = {}) {
  g.save();
  const maxP = Math.max(0.0001, ...rects.map((r) => pctOf(r.k) || 0));
  rects.forEach((r) => {
    const p = pctOf(r.k) || 0, a = p ? 0.04 + 0.22 * (p / maxP) : 0;
    g.fillStyle = `rgba(62,42,158,${a})`; g.fillRect(r.x, r.y, r.w, r.h);
    g.strokeStyle = 'rgba(62,42,158,.75)'; g.lineWidth = 1.5; g.setLineDash([5, 4]); g.strokeRect(r.x + 0.75, r.y + 0.75, r.w - 1.5, r.h - 1.5); g.setLineDash([]);
    if (labels && p > 0 && r.w > 60 && r.h > 22) {
      const name = r.label || '', t = `${(p * 100).toFixed(p >= 0.1 ? 0 : 1)} %`;
      g.font = '700 12px Inter, system-ui, sans-serif';
      const tw = Math.min(r.w - 12, Math.max(g.measureText(t).width, Math.min(g.measureText(name).width, r.w - 20)) + 16);
      g.fillStyle = 'rgba(27,31,42,.88)'; roundRect(g, r.x + 6, r.y + 6, tw, name && r.h > 46 ? 36 : 20, 5); g.fill();
      g.fillStyle = '#fff'; g.textAlign = 'left'; g.textBaseline = 'middle';
      g.fillText(t, r.x + 14, r.y + 16);
      if (name && r.h > 46) { g.font = '500 11px Inter, system-ui, sans-serif'; g.fillText(clip(g, name, tw - 16), r.x + 14, r.y + 31); }
    }
  });
  g.restore();
}
function clip(g, s, w) { if (g.measureText(s).width <= w) return s; while (s.length > 1 && g.measureText(s + '…').width > w) s = s.slice(0, -1); return s + '…'; }
function roundRect(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }

// Maqueta de la vista (para el panel de análisis): zonas y elementos registrados durante la sesión
export function drawWireframe(g, w, h, layout, labelOf) {
  g.save();
  g.fillStyle = '#FFFFFF'; g.fillRect(0, 0, w, h);
  if (layout) {
    layout.z.forEach((o) => {
      const [x, y, bw, bh] = o.b;
      g.fillStyle = '#F6F7FA'; g.fillRect(x * w, y * h, bw * w, bh * h);
      g.strokeStyle = '#D5D9E3'; g.lineWidth = 1; g.strokeRect(x * w + 0.5, y * h + 0.5, bw * w - 1, bh * h - 1);
    });
    g.strokeStyle = '#E3E6EE';
    layout.e.forEach((o) => { const [x, y, bw, bh] = o.b; if (bw * w > 6 && bh * h > 4) g.strokeRect(x * w + 0.5, y * h + 0.5, bw * w - 1, bh * h - 1); });
    g.fillStyle = '#5A6072'; g.font = '600 11px Inter, system-ui, sans-serif'; g.textBaseline = 'top'; g.textAlign = 'left';
    layout.z.forEach((o) => { const [x, y, bw, bh] = o.b; if (bw * w > 70 && bh * h > 24) g.fillText(clip(g, labelOf(o.k), bw * w - 12), x * w + 6, y * h + 6); });
  }
  g.restore();
}
