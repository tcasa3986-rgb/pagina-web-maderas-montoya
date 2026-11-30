// Pone la foto PROPIA de cada artículo del blog (en el artículo, en su tarjeta del índice y en las vistas previas al compartir).
// Uso: node tools/fotos-blog.cjs <carpeta-con-las-fotos-crudas> [ruta-a-sharp]
//   Las crudas se llaman <slug>.jpg (16:9). Es idempotente: se puede repetir cuando lleguen fotos nuevas.
// Genera en img/blog/: <slug>-800.webp, <slug>-1600.webp y <slug>-og.jpg (1200x630, para WhatsApp y redes).
const fs = require('fs');
const path = require('path');
const crudas = process.argv[2];
if (!crudas) { console.error('Falta la carpeta de fotos crudas'); process.exit(1); }
const sharp = require(process.argv[3] || 'sharp');
const root = path.join(__dirname, '..');
const alt = JSON.parse(fs.readFileSync(path.join(__dirname, 'fotos-blog-alt.json'), 'utf8'));
const SITIO = 'https://maderasmontoyaa.com';
const out = path.join(root, 'img', 'blog');
fs.mkdirSync(out, { recursive: true });
const escapar = s => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

// estilo del bloque (una sola vez)
const cssFile = path.join(root, 'blog', 'blog.css');
let css = fs.readFileSync(cssFile, 'utf8');
if (!css.includes('.mm-article-foto')) {
  css += `\n/* Foto propia del artículo */\n.mm-article-foto { max-width: var(--max); margin: 0 auto 8px; padding: 0 32px; }\n.mm-article-foto img { display: block; width: 100%; height: auto; border: 1px solid var(--line); background: var(--bg3); }\n@media (max-width: 720px) { .mm-article-foto { padding: 0 16px; } }\n`;
  fs.writeFileSync(cssFile, css);
}

(async () => {
  const indexFile = path.join(root, 'blog', 'index.html');
  let indice = fs.readFileSync(indexFile, 'utf8');
  let hechas = 0, tarjetas = 0;
  for (const f of fs.readdirSync(path.join(root, 'blog')).filter(x => x.endsWith('.html') && x !== 'index.html')) {
    const slug = f.replace(/\.html$/, '');
    const cruda = path.join(crudas, slug + '.jpg');
    if (!fs.existsSync(cruda)) continue;
    const texto = alt[slug] || slug.replace(/-/g, ' ');
    await sharp(cruda).resize({ width: 800, height: 450, fit: 'cover' }).webp({ quality: 72, effort: 5 }).toFile(path.join(out, slug + '-800.webp'));
    await sharp(cruda).resize({ width: 1600, height: 900, fit: 'cover' }).webp({ quality: 70, effort: 5 }).toFile(path.join(out, slug + '-1600.webp'));
    await sharp(cruda).resize({ width: 1200, height: 630, fit: 'cover' }).jpeg({ quality: 78, mozjpeg: true }).toFile(path.join(out, slug + '-og.jpg'));
    const file = path.join(root, 'blog', f);
    let html = fs.readFileSync(file, 'utf8');
    const conImagenesPropias = (html.match(/<img\b/g) || []).length > 1 && !html.includes('<!-- mm-foto-blog -->'); // las guías escritas a mano ya traen sus fotos
    if (!html.includes('<!-- mm-foto-blog -->') && !conImagenesPropias) {
      const figura = `<!-- mm-foto-blog -->\n  <figure class="mm-article-foto"><img src="/img/blog/${slug}-1600.webp" srcset="/img/blog/${slug}-800.webp 800w, /img/blog/${slug}-1600.webp 1600w" sizes="(max-width: 1280px) 100vw, 1280px" width="1600" height="900" alt="${escapar(texto)}" fetchpriority="high" decoding="async"></figure>\n  `;
      html = html.replace(/(<\/header>\s*)(<article class="mm-article-body">)/, `$1${figura}$2`);
    }
    // vistas previas al compartir y datos estructurados
    const og = `${SITIO}/img/blog/${slug}-og.jpg`;
    html = html.replace(/(<meta property="og:image" content=")[^"]*(")/, `$1${og}$2`)
      .replace(/(<meta name="twitter:image" content=")[^"]*(")/, `$1${og}$2`)
      .replace(/(<meta property="og:image:width" content=")\d+(")/, '$11200$2').replace(/(<meta property="og:image:height" content=")\d+(")/, '$1630$2')
      .replace(/("image":\s*")[^"]*(")/, `$1${og}$2`);
    fs.writeFileSync(file, html);
    // tarjeta del índice
    const re = new RegExp(`(<a href="${slug.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\.html" class="mm-card">\\s*<div class="mm-card-img">\\s*)<img[^>]*>`);
    if (re.test(indice)) { indice = indice.replace(re, `$1<img src="/img/blog/${slug}-800.webp" alt="${escapar(texto)}" width="800" height="450" loading="lazy" decoding="async" />`); tarjetas++; }
    hechas++;
  }
  fs.writeFileSync(indexFile, indice);
  console.log(`fotos puestas: ${hechas} artículos · ${tarjetas} tarjetas del índice`);
})();
