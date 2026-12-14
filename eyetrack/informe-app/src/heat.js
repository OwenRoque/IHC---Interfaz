// Mapa de calor de la mirada: densidad de todas las muestras válidas, ponderadas por su duración,
// suavizada con un núcleo gaussiano. Escala de heatmap.js: azul → verde → amarillo → rojo, con la
// opacidad creciendo junto al valor; lo poco mirado queda azul tenue y lo más mirado, rojo.

const SCALE = 4; // la rejilla trabaja a 1/4 de la resolución de pantalla
const MAX_DT = 150; // ms: un hueco mayor (parpadeo, rostro perdido) no suma tiempo

// [posición, r, g, b, alfa]: los colores y posiciones del gradiente por defecto de heatmap.js
const RAMP = [
  [0.0, 0, 0, 255, 0.0],
  [0.25, 0, 0, 255, 0.3],
  [0.55, 0, 255, 0, 0.48],
  [0.85, 255, 255, 0, 0.64],
  [1.0, 255, 0, 0, 0.76],
];

// para la leyenda: la misma rampa, algo más opaca para que se lea sobre el fondo claro
export const RAMP_STOPS = RAMP.map(([p, r, g, b, a]) => ({
  offset: p,
  color: `rgb(${r},${g},${b})`,
  opacity: Math.min(1, a + 0.15),
}));

function rampAt(v) {
  for (let i = 1; i < RAMP.length; i++) {
    if (v <= RAMP[i][0]) {
      const [p0, ...c0] = RAMP[i - 1];
      const [p1, ...c1] = RAMP[i];
      const k = (v - p0) / (p1 - p0);
      return c0.map((c, j) => c + (c1[j] - c) * k);
    }
  }
  return RAMP[RAMP.length - 1].slice(1);
}

function blur1d(src, dst, w, h, kernel, horizontal) {
  const r = (kernel.length - 1) / 2;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      let acc = 0;
      for (let k = -r; k <= r; k++) {
        const xx = horizontal ? x + k : x;
        const yy = horizontal ? y : y + k;
        if (xx < 0 || yy < 0 || xx >= w || yy >= h) continue;
        acc += src[yy * w + xx] * kernel[k + r];
      }
      dst[y * w + x] = acc;
    }
  }
}

/**
 * groups: [{samples: [[t, x, y, vista], ...], sx, sy}] (sx, sy escalan cada sesión a la pantalla de fondo).
 * Devuelve {url, seconds} con la imagen PNG transparente del calor.
 */
export function renderHeat(groups, {width, height, sigma, opacity}) {
  const gw = Math.ceil(width / SCALE);
  const gh = Math.ceil(height / SCALE);
  const grid = new Float32Array(gw * gh);
  let total = 0;
  for (const {samples, sx = 1, sy = 1} of groups) {
    for (let i = 0; i < samples.length; i++) {
      const [t, x, y] = samples[i];
      const next = samples[i + 1];
      const dt = next ? Math.min(MAX_DT, next[0] - t) : 66;
      const gx = Math.floor((x * sx) / SCALE);
      const gy = Math.floor((y * sy) / SCALE);
      if (gx < 0 || gy < 0 || gx >= gw || gy >= gh) continue;
      grid[gy * gw + gx] += dt;
      total += dt;
    }
  }
  const s = Math.max(1, sigma / SCALE);
  const r = Math.ceil(s * 3);
  const kernel = Array.from({length: r * 2 + 1}, (_, i) => Math.exp(-((i - r) ** 2) / (2 * s * s)));
  const tmp = new Float32Array(gw * gh);
  blur1d(grid, tmp, gw, gh, kernel, true);
  blur1d(tmp, grid, gw, gh, kernel, false);

  // normaliza al percentil 99 de las celdas con mirada: un solo pico no apaga el resto
  const vals = [];
  for (let i = 0; i < grid.length; i++) if (grid[i] > 0) vals.push(grid[i]);
  vals.sort((a, b) => a - b);
  const top = vals.length ? vals[Math.floor(vals.length * 0.99)] || vals[vals.length - 1] : 1;
  const floor = top * 0.03;

  const canvas = document.createElement('canvas');
  canvas.width = gw;
  canvas.height = gh;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(gw, gh);
  for (let i = 0; i < grid.length; i++) {
    if (grid[i] <= floor) continue;
    // la escala empieza en el umbral: ahí el alfa es 0 y el borde se desvanece en vez de cortarse
    const v = Math.min(1, (grid[i] - floor) / (top - floor));
    const [rr, gg, bb, a] = rampAt(Math.sqrt(v));
    img.data[i * 4] = rr;
    img.data[i * 4 + 1] = gg;
    img.data[i * 4 + 2] = bb;
    img.data[i * 4 + 3] = Math.round(255 * Math.min(1, a * opacity));
  }
  ctx.putImageData(img, 0, 0);
  return {url: canvas.toDataURL('image/png'), seconds: total / 1000};
}
