// Genera las variantes WebP (480 y 960 px de ancho) de las fotos de la portada.
// Uso: node tools/optimizar-imagenes.cjs [ruta-a-sharp]
// Los originales (jpeg/png) no se tocan: quedan para Open Graph y JSON-LD.
const path = require('path');
const fs = require('fs');
const sharpPath = process.argv[2] || 'sharp';
const sharp = require(sharpPath);
const IMG = path.join(__dirname, '..', 'img');
const FOTOS = ['producto-tipo-norma.png', 'producto-trafico-liviano.png', 'producto-tablas.jpeg', 'compra-venta.jpeg', 'equipo.jpeg', 'recoleccion.jpeg',
  'recoleccion-camion.jpeg', 'reparacion.jpeg', 'blog-senales.jpeg', 'blog-diferencias.jpeg', 'blog-pino.jpeg', 'blog-economia.jpg'];
(async () => {
  let antes = 0, despues = 0;
  for (const f of FOTOS) {
    const base = f.replace(/\.[a-z]+$/, '');
    const origen = path.join(IMG, f);
    antes += fs.statSync(origen).size;
    for (const w of [480, 960]) {
      const out = path.join(IMG, `${base}-${w}.webp`);
      await sharp(origen).resize({ width: w, withoutEnlargement: true }).webp({ quality: 72, effort: 5 }).toFile(out);
      if (w === 960) despues += fs.statSync(out).size;
    }
    console.log(f.padEnd(30), ['480', '960'].map(w => Math.round(fs.statSync(path.join(IMG, `${base}-${w}.webp`)).size / 1024) + ' KB').join(' / '));
  }
  console.log(`Originales: ${Math.round(antes / 1024)} KB · variante 960: ${Math.round(despues / 1024)} KB`);
})();
