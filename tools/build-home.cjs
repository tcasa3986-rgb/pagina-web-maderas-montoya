// Compila el inicio ANTES de publicar: une shared, scroll-effects, variant-a-taller y app en un solo site.js
// (JSX ya convertido y minificado), para que el navegador no tenga que descargar ni ejecutar Babel.
// Uso: node tools/build-home.cjs [ruta-a-esbuild] [version]
//   - Después de editar cualquier .jsx hay que volver a correrlo y subir site.js junto con index.html.
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const esbuild = require(process.argv[2] || 'esbuild');
const version = process.argv[3];

const orden = ['shared.jsx', 'scroll-effects.jsx', 'variant-a-taller.jsx', 'app.jsx'];
const fuente = orden.map(f => `/* ${f} */\n` + fs.readFileSync(path.join(root, f), 'utf8')).join('\n;\n');
const { code } = esbuild.transformSync(fuente, { loader: 'jsx', jsx: 'transform', minify: true, target: 'es2019', legalComments: 'none' });
fs.writeFileSync(path.join(root, 'site.js'), code);
console.log(`site.js: ${(Buffer.byteLength(code) / 1024).toFixed(1)} KB`);

if (version) {
  const index = path.join(root, 'index.html');
  const html = fs.readFileSync(index, 'utf8').replace(/site\.js\?v=\d+/, `site.js?v=${version}`);
  fs.writeFileSync(index, html);
  console.log('index.html -> site.js?v=' + version);
}
