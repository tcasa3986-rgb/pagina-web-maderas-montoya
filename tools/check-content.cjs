const fs = require('node:fs');
const assert = require('node:assert/strict');
const cp = require('node:child_process');
const crypto = require('node:crypto');
const blog = fs.readdirSync('blog').filter(f => f.endsWith('.html')).map(f => 'blog/' + f);
const pages = [...fs.readdirSync('.').filter(f => f.endsWith('.html')), ...blog];
const digest = () => crypto.createHash('sha256').update(pages.map(f => fs.readFileSync(f)).join('')).digest('hex');
for (const file of pages) {
  const html = fs.readFileSync(file, 'utf8');
  assert.equal(html.split('href="/cotizar.css?v=15"').length, 2, file + ': CSS once');
  assert.equal(html.split('src="/cotizar.js?v=15"').length, 2, file + ': JS once');
  if (file.startsWith('blog/')) assert.equal(html.split('<!-- mm-cta-blog -->').length, 2, file + ': CTA once');
}
const before = digest();
cp.execFileSync(process.execPath, ['tools/insert-cta.cjs']);
assert.equal(digest(), before, 'CTA insertion must be idempotent');
cp.execFileSync(process.execPath, ['tools/build-services.cjs']);
assert.equal(digest(), before, 'Service generation must be idempotent');
const sitemap = fs.readFileSync('sitemap.xml', 'utf8');
for (const slug of ['reparacion-de-estibas-bogota-soacha', 'venta-de-estibas-usadas-y-nuevas', 'reciclaje-de-estibas-de-madera', 'fabricacion-de-estibas-a-medida']) {
  const html = fs.readFileSync(slug + '.html', 'utf8');
  assert(html.match(/<title>(.*?)<\/title>/)[1].length <= 60);
  assert(html.match(/name="description" content="([^"]+)"/)[1].length <= 155);
  assert(sitemap.includes('https://maderasmontoyaa.com/' + slug + '.html'));
  assert(fs.readFileSync('variant-a-taller.jsx', 'utf8').includes(slug + '.html'));
  assert(html.includes('AI Company CO'));
}
console.log(`PASS: ${pages.length} páginas con assets únicos, ${blog.length} cierres del blog, scripts idempotentes, SEO y sitemap de los cuatro servicios.`);
