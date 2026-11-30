// Content comes only from llms.txt, the existing home and BRIEF-COTIZAR.md.
const fs = require('node:fs');
const base = 'https://maderasmontoyaa.com/';
const definitions = [
  { slug: 'reparacion-de-estibas-bogota-soacha', service: 'reparacion', title: 'Reparación de estibas en Bogotá y Soacha', description: 'Reparación de estibas en tus instalaciones o en el taller de Soacha. Evaluación del inventario y cotización sin costo en Bogotá y Cundinamarca.',
    intro: 'Recupera las estibas que pueden volver a tu operación. Revisamos tu inventario para definir qué necesita reparación.',
    includes: 'Reparamos tablas, tacos y bloques. Podemos trabajar en tus instalaciones con herramientas neumáticas y material, o recibir las estibas en nuestro taller de Soacha.',
    audience: 'Para empresas, bodegas y particulares que tienen estibas dañadas y necesitan evaluar su reparación.',
    steps: ['Cuéntanos cuántas estibas tienes, dónde están y qué daños observas.', 'Evaluamos el inventario real y definimos contigo la reparación en taller o en tus instalaciones.', 'Te compartimos la cotización sin costo para acordar el trabajo.'],
    faq: [['¿Pueden reparar en mi bodega?', 'Sí. Ofrecemos reparación in-situ con herramientas neumáticas y material. Revisamos tu ubicación y el inventario al cotizar.'], ['¿Puedo llevar las estibas al taller?', 'Sí. El taller está en Cra. 11 Este #7G-45, Soacha, Cundinamarca. Contáctanos para coordinar.'], ['¿Cómo se calcula la cotización?', 'Según el estado y el volumen del inventario real. La evaluación y la cotización no tienen costo.'], ['¿Qué información debo enviar?', 'La cantidad aproximada, la ciudad y una descripción de los daños. Con eso podemos iniciar la evaluación.']],
    articles: ['7-senales-estibas-reparacion', 'reparacion-in-situ-vs-taller', 'reparacion-de-estibas-en-bogota-guia-para-empresas-y-bodegas'] },
  { slug: 'venta-de-estibas-usadas-y-nuevas', service: 'venta', title: 'Venta de estibas usadas y nuevas en Bogotá y Soacha', description: 'Cotiza estibas de madera nuevas y recuperadas, Tipo Norma o Tráfico Liviano. Atención en Soacha, Bogotá y Cundinamarca según inventario real.',
    intro: 'Cuéntanos qué estibas necesitas para tu bodega. Vendemos estibas nuevas y recuperadas según el inventario real.',
    includes: 'Ofrecemos estibas Tipo Norma para almacenamiento en racks y alto tráfico industrial, y Tráfico Liviano para distribución y almacenamiento general. También vendemos tablas de pino para reparación.',
    audience: 'Para empresas, bodegas y particulares que necesitan comprar estibas o material para repararlas.',
    steps: ['Indícanos cantidad, ciudad y el uso que tendrán las estibas.', 'Revisamos contigo el tipo de estiba y el inventario disponible.', 'Te enviamos una cotización sin costo para definir tu pedido.'],
    faq: [['¿Venden estibas nuevas y usadas?', 'Sí. Vendemos estibas nuevas y recuperadas. Confirmamos el inventario disponible al cotizar.'], ['¿Qué tipos de estiba ofrecen?', 'Tipo Norma y Tráfico Liviano. Cuéntanos el uso de tu bodega para revisar la opción contigo.'], ['¿Puedo venderles mis estibas?', 'Sí. Compramos estibas usadas, incluso dañadas. Selecciona «Vender mis estibas» en el formulario y describe tu inventario.'], ['¿La cotización tiene costo?', 'No. La cotización se prepara según la cantidad, el estado y el inventario real.']],
    articles: ['tipo-norma-vs-trafico-liviano', 'estibas-usadas-vs-nuevas-cuando-conviene-cada-una', 'medidas-de-estibas-de-madera-tamanos-estandar-y-como-elegir'] },
  { slug: 'reciclaje-de-estibas-de-madera', service: 'recoleccion', title: 'Reciclaje de estibas de madera en Bogotá y Soacha', description: 'Recolección y aprovechamiento de estibas y madera industrial en Soacha, Bogotá y Cundinamarca. Cuéntanos tu inventario y cotiza sin costo.',
    intro: 'Dale salida a las estibas y a la madera industrial en desuso. Revisamos qué se puede recuperar y cómo aprovechar el material.',
    includes: 'Recolectamos, reutilizamos y aprovechamos estibas de madera. La madera recuperable vuelve al ciclo; la irrecuperable se destina a biomasa o compostaje.',
    audience: 'Para bodegas y empresas que tienen estibas dañadas o madera industrial en desuso y necesitan evaluar su recolección.',
    steps: ['Describe la madera o las estibas que tienes, la cantidad aproximada y la ubicación.', 'Revisamos el inventario para identificar material recuperable y madera para aprovechamiento.', 'Cotizamos sin costo y acordamos contigo la recolección.'],
    faq: [['¿Reciben estibas muy dañadas?', 'Sí. Compramos estibas en cualquier estado, incluyendo muy dañadas. Revisamos el inventario para definir su aprovechamiento.'], ['¿Qué pasa con la madera que no se puede reparar?', 'La madera irrecuperable se destina a biomasa o compostaje.'], ['¿Qué debo informar para cotizar?', 'El tipo de material, su cantidad aproximada y la ciudad donde está. La cotización se basa en el inventario real.'], ['¿Dónde prestan el servicio?', 'Atendemos Soacha, Bogotá y Cundinamarca. Cuéntanos tu ubicación para revisar la recolección.']],
    articles: ['beneficios-del-reciclaje-de-estibas-de-madera-en-colombia', 'claves-para-el-reciclaje-de-estibas-de-madera-en-colombia', 'estibas-de-madera-reparar-vender-o-reciclar'] },
  { slug: 'fabricacion-de-estibas-a-medida', service: 'fabricacion', title: 'Fabricación de estibas a medida en Bogotá y Soacha', description: 'Fabricación de estibas según las medidas que definamos juntos. Cotización sin costo para Soacha, Bogotá y Cundinamarca según tu necesidad real.',
    intro: 'Si necesitas una estiba con medidas específicas, cuéntanos cómo la usarás. La fabricamos según las medidas que definamos juntos.',
    includes: 'Revisamos contigo las medidas y el uso de la estiba para preparar la cotización. El trabajo se define a partir de tu necesidad y del inventario real.',
    audience: 'Para empresas y bodegas que necesitan estibas ajustadas a las medidas de su operación.',
    steps: ['Envíanos las medidas que necesitas, el uso, la cantidad aproximada y tu ciudad.', 'Definimos juntos las medidas de las estibas.', 'Preparamos una cotización sin costo según tu necesidad y el inventario real.'],
    faq: [['¿Pueden fabricar con mis medidas?', 'Sí. Fabricamos según las medidas que definamos juntos. Cuéntanos las dimensiones y el uso que necesitas.'], ['¿Qué información necesitan?', 'Medidas, uso de la estiba, cantidad aproximada y ciudad. Si todavía no tienes las medidas, lo revisamos contigo.'], ['¿Cómo se cotiza la fabricación?', 'Sin costo, según las medidas que definamos juntos, la cantidad y el inventario real.'], ['¿En qué zona atienden?', 'Atendemos Soacha, Bogotá y Cundinamarca desde nuestro taller en Soacha.']],
    articles: ['fabricacion-de-estibas-a-medida-optimiza-tu-operacion-logistica', 'medidas-de-estibas-de-madera-tamanos-estandar-y-como-elegir', 'tipo-norma-vs-trafico-liviano'] }
];
const template = fs.readFileSync('blog/7-senales-estibas-reparacion.html', 'utf8');
const nav = template.match(/<nav class="mm-nav"[\s\S]*?<\/nav>/)[0].replaceAll('../index.html', '/index.html').replace('href="./"', 'href="/blog/"').replaceAll('../img/', '/img/');
let footer = template.match(/<footer class="mm-footer">[\s\S]*?<\/footer>/)[0].replaceAll('../index.html', '/index.html').replaceAll('../privacidad.html', '/privacidad.html').replaceAll('../terminos.html', '/terminos.html').replace('href="./"', 'href="/blog/"').replace('© 2025', '© 2026').replace(/Empresa colombiana en Soacha,[\s\S]*?<\/p>/, 'Compra, venta, reparación y reciclaje de estibas de madera en Soacha, Bogotá y Cundinamarca.</p>');
footer = footer.replace(/<li><a href="\/index.html#servicios">[^<]+<\/a><\/li>/g, '');
footer = footer.replaceAll('solucioneslogistas@', 'solucioneslogisticas@');
footer = footer.replace('<h4>Servicios</h4>', '<h4>Servicios</h4>' + definitions.map(d => `<a style="display:block" href="/${d.slug}.html">${d.title.split(' en Bogotá')[0]}</a>`).join(''));
for (const d of definitions) {
  if (d.title.length > 60 || d.description.length > 155) throw Error('SEO length: ' + d.slug);
  const url = base + d.slug + '.html';
  const schema = { '@context': 'https://schema.org', '@graph': [
    { '@type': 'Service', name: d.title, serviceType: d.title.split(' en Bogotá')[0], url, description: d.description, provider: { '@type': 'LocalBusiness', name: 'Maderas Montoya', url: base, telephone: '+573016302712', address: { '@type': 'PostalAddress', streetAddress: 'Cra. 11 Este #7G-45', addressLocality: 'Soacha', addressRegion: 'Cundinamarca', addressCountry: 'CO' } }, areaServed: ['Soacha', 'Bogotá', 'Cundinamarca'] },
    { '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Inicio', item: base }, { '@type': 'ListItem', position: 2, name: d.title, item: url }] },
    { '@type': 'FAQPage', mainEntity: d.faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) }
  ] };
  const cta = `<button class="mm-quote-primary" data-cotizar="${d.service}">Cotizar</button>`;
  const contact = '<p><a href="tel:+573016302712">301 630 2712</a> · <a href="https://wa.me/573016302712?text=Hola%20Maderas%20Montoya%2C%20quiero%20cotizar" target="_blank" rel="noopener">WhatsApp</a></p>';
  const html = `<!DOCTYPE html>
<html lang="es"><head>
<meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${d.title}</title><meta name="description" content="${d.description}">
<link rel="canonical" href="${url}"><meta property="og:title" content="${d.title}"><meta property="og:description" content="${d.description}"><meta property="og:url" content="${url}"><meta property="og:type" content="website"><meta property="og:locale" content="es_CO"><meta property="og:image" content="${base}img/equipo.jpeg">
<link rel="icon" href="/img/favicon-32.png"><link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&family=Fraunces:opsz,wght@9..144,400;9..144,500;9..144,600&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/blog/blog.css"><link rel="stylesheet" href="/cotizar.css?v=16"><script defer src="/cotizar.js?v=16"></script>
<script type="application/ld+json">${JSON.stringify(schema, null, 2)}</script>
</head><body>${nav}
<div class="mm-crumbs"><a href="/">Inicio</a> / ${d.title}</div>
<main class="mm-service"><header><p class="mm-quote-kicker">Soacha · Bogotá · Cundinamarca</p><h1>${d.title}</h1><p>${d.intro}</p>${cta}${contact}</header>
<h2>Qué incluye</h2><p>${d.includes}</p><h2>Para quién es</h2><p>${d.audience}</p>
<h2>Cómo lo hacemos</h2><ol>${d.steps.map(s => `<li>${s}</li>`).join('')}</ol>
<h2>Estamos en Soacha</h2><p>Atendemos Soacha, Bogotá y Cundinamarca. Cuéntanos tu ubicación al cotizar.</p><p>Cra. 11 Este #7G-45, Soacha, Cundinamarca.<br>Lunes a viernes: 7:00–17:00. Sábados: 7:00–12:00.</p>
<h2>Preguntas frecuentes</h2>${d.faq.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join('')}
<h2>Para revisar tu inventario</h2><ul>${d.articles.map(slug => { const file = 'blog/' + slug + '.html'; const article = fs.readFileSync(file, 'utf8'); const title = article.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)[1]; return `<li><a href="/${file}">${title}</a></li>`; }).join('')}</ul>
<h2>Otros servicios</h2><div class="mm-service-links">${definitions.filter(other => other !== d).map(other => `<a href="/${other.slug}.html">${other.title.split(' en Bogotá')[0]}</a>`).join('')}</div>
<h2>Cotiza con tu inventario real.</h2><p>La cotización no tiene costo. Déjanos tus datos para revisar tu necesidad.</p>${cta}${contact}</main>${footer}</body></html>`;
  fs.writeFileSync(d.slug + '.html', html);
}
let sitemap = fs.readFileSync('sitemap.xml', 'utf8');
for (const d of definitions) if (!sitemap.includes(base + d.slug + '.html')) sitemap = sitemap.replace('</urlset>', `  <url><loc>${base}${d.slug}.html</loc><lastmod>2026-11-30</lastmod></url>\n</urlset>`);
fs.writeFileSync('sitemap.xml', sitemap);
