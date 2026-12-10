// Servidor local sin dependencias: node server.js  →  http://localhost:5180
const http = require('http');
const fs = require('fs');
const path = require('path');
const { exec } = require('child_process');

const PORT = Number(process.env.PORT) || 5180;
const ROOT = __dirname;
const TYPES = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.ico': 'image/x-icon'
};

// Registro del eye tracking externo (js/rec.js → eyetrack/sesiones/<sesión>/ui.jsonl). Solo acepta POST /rec.
const SESS = path.join(ROOT, 'eyetrack', 'sesiones');
function rec(req, res) {
  let body = '';
  req.on('data', (c) => { body += c; if (body.length > 5e6) req.destroy(); });
  req.on('end', () => {
    try {
      const { id, events } = JSON.parse(body);
      const safe = String(id || '').replace(/[^\w.-]/g, '').slice(0, 60);
      if (!safe || !Array.isArray(events)) throw new Error('datos inválidos');
      const dir = path.join(SESS, safe);
      fs.mkdirSync(dir, { recursive: true });
      fs.appendFileSync(path.join(dir, 'ui.jsonl'), events.map((e) => JSON.stringify(e)).join('\n') + '\n');
      res.writeHead(204); res.end();
    } catch (e) { res.writeHead(400); res.end(String(e.message)); }
  });
}

const server = http.createServer((req, res) => {
  if (req.method === 'POST' && req.url.split('?')[0] === '/rec') return rec(req, res);
  const urlPath = decodeURIComponent(req.url.split('?')[0]);
  const file = path.normalize(path.join(ROOT, urlPath === '/' ? 'index.html' : urlPath));
  if (!file.startsWith(ROOT)) { res.writeHead(403); return res.end('Prohibido'); }
  fs.readFile(file, (err, data) => {
    if (err) { res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }); return res.end('No encontrado'); }
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(file).toLowerCase()] || 'application/octet-stream', 'Cache-Control': 'no-cache' });
    res.end(data);
  });
});

server.on('error', (e) => {
  if (e.code === 'EADDRINUSE') console.error(`El puerto ${PORT} está ocupado. Cierra la otra ventana o usa: set PORT=5181 && node server.js`);
  else console.error(e);
  process.exit(1);
});

server.listen(PORT, () => {
  const url = `http://localhost:${PORT}`;
  console.log(`\n  Wayfinder · Prototipo v4 (búsqueda de papers para tesistas)\n  Abierto en ${url}\n  (Ctrl+C para detener)\n`);
  if (process.env.NO_OPEN) return;
  const cmd = process.platform === 'win32' ? `start "" "${url}"` : process.platform === 'darwin' ? `open "${url}"` : `xdg-open "${url}"`;
  exec(cmd, () => {});
});
