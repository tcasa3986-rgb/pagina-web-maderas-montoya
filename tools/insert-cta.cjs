// Idempotent: installs assets everywhere and one closing CTA per blog page.
// Run: node tools/insert-cta.cjs
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const block = fs.readFileSync(path.join(__dirname, 'cta-blog.html'), 'utf8');
const indexBlock = block.replace('Hablemos de tus estibas.', 'Cotiza para tu bodega.').replace('Cuéntanos qué necesitas y revisamos tu inventario real. La cotización no tiene costo.', 'Reparación, compra, venta o recolección: cuéntanos qué necesitas y revisamos tu inventario real.');
for (const dir of ['', 'blog']) {
  for (const file of fs.readdirSync(path.join(root, dir)).filter(f => f.endsWith('.html'))) {
    const target = path.join(root, dir, file);
    let html = fs.readFileSync(target, 'utf8');
    if (!html.includes('href="/cotizar.css')) html = html.replace('</head>', '  <link rel="stylesheet" href="/cotizar.css?v=15">\n  <script defer src="/cotizar.js?v=15"></script>\n</head>');
    html = html.replace(/(?:cotizar\.(?:js|css))\?v=\d+/g, match => match.replace(/v=\d+/, 'v=15'));
    html = html.replace(/<a href="[^"\n]*#cotizador" class="mm-nav-cta">Cotizar<\/a>/g, '<button type="button" data-cotizar="otro" class="mm-nav-cta">Cotizar</button>');
    const closingBlock = file === 'index.html' ? indexBlock : block;
    if (dir === 'blog' && html.includes('<!-- mm-cta-blog -->')) html = html.replace(/<!-- mm-cta-blog -->[\s\S]*?<\/section>/, closingBlock.trimEnd());
    if (dir === 'blog' && !html.includes('<!-- mm-cta-blog -->')) {
      // The index gets its own closing block as well, after its article listing.
      html = /<footer\b/.test(html) ? html.replace(/(?=<footer\b)/, closingBlock + '\n') : html.replace('</body>', closingBlock + '\n</body>');
    }
    fs.writeFileSync(target, html);
  }
}
