Herramientas locales de cotización
=================================

Desde la raíz del repositorio:

- `node tools/insert-cta.cjs`: instala los assets en todas las páginas y un único cierre en cada artículo. El índice del blog tiene su propio texto. La plantilla para artículos nuevos está en `tools/cta-blog.html`.
- `node tools/build-services.cjs`: genera las cuatro páginas de servicio y sus entradas de sitemap, con contenido tomado del encargo, `llms.txt` y el inicio.
- `node tools/check-content.cjs`: comprueba assets, cierres únicos, idempotencia, límites SEO y enlaces del sitemap.
- `node tools/test-server.cjs`: sirve la web en 127.0.0.1:5500 y el ERP simulado en 127.0.0.1:5501. Solo sirve para QA: transforma JSX con una copia local de Babel porque el entorno bloquea los CDN.
- En otra terminal, `node tools/test-cotizar.cjs`: ejecuta las pruebas en Chrome real con Puppeteer. React 18.3.1 se sirve desde una copia local; las fuentes externas quedan en sus alternativas del navegador. La prueba inspecciona la URL y la activación de WhatsApp sin enviar mensajes.
- En PowerShell, `$env:MM_QA_DETAILS='1'; node tools/test-cotizar.cjs` captura calculadora, productos, pie y cierre del blog a tamaño de viewport. Quita la variable para volver al conjunto de pruebas completo.

Resultados y capturas: `tools/qa/`. Los PNG se conservan localmente y están excluidos de Git para no incorporar archivos de prueba grandes al sitio. No se envían cotizaciones al ERP real.

La selección usa `venta` para quien compra productos y `compra` para quien ofrece sus estibas a Maderas Montoya. Las etiquetas visibles explican ambas intenciones.
