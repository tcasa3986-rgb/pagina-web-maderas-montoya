// Local static server + fake ERP. Never forwards requests to production.
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const Module = require('node:module');
const babelFile = 'C:/Users/Lenovo/Downloads/Proyectos/Propuestas y prospectos/propuestas-ia/node_modules/playwright/lib/transform/babelBundle.js';
const cached = new Module(babelFile, module);
cached.filename = babelFile; cached.paths = Module._nodeModulePaths(path.dirname(babelFile));
cached._compile(fs.readFileSync(babelFile, 'utf8') + '\nmodule.exports.mmBabel = babel; module.exports.mmJsxPlugin = require_lib45().default;', babelFile);
const types = { '.html': 'text/html', '.js': 'text/javascript', '.jsx': 'text/plain', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.jpeg': 'image/jpeg', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.mp4': 'video/mp4' };
http.createServer((req, res) => {
  let file;
  try { file = path.resolve(root, '.' + decodeURIComponent(new URL(req.url, 'http://localhost').pathname)); } catch { res.writeHead(400).end(); return; }
  if (!file.startsWith(root + path.sep) && file !== root) { res.writeHead(403).end(); return; }
  if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, 'index.html');
  if (!fs.existsSync(file)) { res.writeHead(404).end(); return; }
  if (path.extname(file) === '.jsx') {
    res.writeHead(200, { 'Content-Type': 'text/javascript; charset=utf-8' });
    res.end(cached.exports.mmBabel.transform(fs.readFileSync(file, 'utf8'), { plugins: [[cached.exports.mmJsxPlugin, { runtime: 'classic' }]], babelrc: false, configFile: false }).code); return;
  }
  if (file === path.join(root, 'index.html')) {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(fs.readFileSync(file, 'utf8').replaceAll('type="text/babel"', 'defer').replace(/ integrity="[^"]+"/g, '')); return;
  }
  res.writeHead(200, { 'Content-Type': (types[path.extname(file)] || 'application/octet-stream') + (['.html', '.js', '.jsx', '.css'].includes(path.extname(file)) ? '; charset=utf-8' : '') });
  fs.createReadStream(file).pipe(res);
}).listen(5500, '127.0.0.1', () => console.log('Static: http://127.0.0.1:5500'));
const requests = [];
http.createServer((req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  res.setHeader('Access-Control-Allow-Methods', 'POST, GET, OPTIONS');
  if (req.method === 'OPTIONS') { res.writeHead(204).end(); return; }
  if (req.url === '/requests') { res.setHeader('Content-Type', 'application/json'); res.end(JSON.stringify(requests)); return; }
  let body = '';
  req.on('data', chunk => body += chunk);
  req.on('end', () => {
    requests.push({ path: req.url, body: JSON.parse(body || '{}') });
    if (req.url === '/drop') { req.socket.destroy(); return; }
    const code = Number(req.url.slice(1)) || 201;
    res.writeHead(code, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(code === 201 ? { ok: true } : code === 400 ? { error: 'Revisa el teléfono de contacto.' } : { error: 'Demasiados intentos. Intenta más tarde.' }));
  });
}).listen(5501, '127.0.0.1', () => console.log('Fake ERP: http://127.0.0.1:5501/{201,400,429,drop}'));
