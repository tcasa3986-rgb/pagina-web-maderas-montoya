/* Start node tools/test-server.cjs first. Uses only the fake ERP.
   CDN access is denied here: test-only interception supplies local React 18.3.1
   and transforms JSX with cached Babel. Production files retain React + Babel. */
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const puppeteer = require('C:/Users/Lenovo/Downloads/Proyectos/Propuestas y prospectos/propuestas-ia/node_modules/puppeteer-core');
const deps = 'C:/Users/Lenovo/Downloads/Proyectos/Ferreteria/sistema-ferreteria/client/node_modules';
const root = path.resolve(__dirname, '..');
const out = path.join(root, 'tools', 'qa');
fs.mkdirSync(out, { recursive: true });
const report = { environment: 'Chrome real, headless; React 18.3.1 local. CDN/Google Fonts blocked; test-only cached Babel classic JSX transform. Font appearance uses browser fallback. WhatsApp URL and synchronous activation inspected with window.open spy; no messages sent.', passed: [], consoleErrors: [], unexpectedHttpErrors: [], screenshots: [] };
const base = 'http://127.0.0.1:5500';
let browser;
async function pass(name, fn) { await fn(); report.passed.push(name); console.log('PASS', name); }
async function pageAt(url, width = 1366) {
  const page = await browser.newPage(); await page.setViewport({ width, height: width === 390 ? 844 : 900, deviceScaleFactor: 1 });
  await page.setRequestInterception(true);
  page.on('request', async req => {
    const url = req.url();
    if (process.env.MM_QA_DEBUG) console.log('REQUEST', url);
    try {
      if (url.includes('unpkg.com/react@')) return await req.respond({ status: 200, contentType: 'text/javascript', headers: { 'Access-Control-Allow-Origin': '*' }, body: fs.readFileSync(deps + '/react/umd/react.production.min.js') });
      if (url.includes('unpkg.com/react-dom@')) return await req.respond({ status: 200, contentType: 'text/javascript', headers: { 'Access-Control-Allow-Origin': '*' }, body: fs.readFileSync(deps + '/react-dom/umd/react-dom.production.min.js') });
      if (url.includes('unpkg.com/@babel/')) return await req.respond({ status: 200, contentType: 'text/javascript', headers: { 'Access-Control-Allow-Origin': '*' }, body: '' });
      if (!url.startsWith('http://127.0.0.1:')) return await req.respond({ status: 200, contentType: url.includes('fonts.googleapis') ? 'text/css' : 'text/javascript', body: '' });
      await req.continue();
    } catch (error) { console.log('INTERCEPT', error.message); }
  });
  page.on('pageerror', e => { report.consoleErrors.push(e.message); console.log('PAGE ERROR', e.message); });
  page.on('response', res => { if (res.status() >= 400 && !res.url().startsWith('http://127.0.0.1:5501/')) report.unexpectedHttpErrors.push({ url: res.url(), status: res.status() }); });
  if (process.env.MM_QA_DEBUG) page.on('requestfinished', req => console.log('FINISHED', req.url()));
  page.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) report.consoleErrors.push(m.text()); });
  await page.evaluateOnNewDocument(() => {
    window.MM_COTIZAR_API = 'http://127.0.0.1:5501/201';
    window.__opens = [];
    window.open = url => { window.__opens.push({ url, active: navigator.userActivation.isActive }); return null; };
  });
  await page.goto(base + url, { waitUntil: 'load', timeout: 45000 });
  await page.waitForFunction(() => typeof window.mmCotizar === 'function');
  if (url === '/') await page.waitForSelector('#root button', { timeout: 10000 });
  return page;
}
async function clickText(page, text, selector = 'button') {
  const found = await page.$$(selector);
  for (const el of found) if ((await el.evaluate(e => e.textContent.trim())) === text) { await el.evaluate(e => e.scrollIntoView({ block: 'center', behavior: 'instant' })); await el.click(); return el; }
  throw Error('Missing ' + text);
}
async function close(page) { await page.keyboard.press('Escape'); assert(await page.$eval('.mm-quote-overlay', e => e.hidden)); }
async function fill(page) { await page.type('#mm-q-nombre', 'Ana Prueba'); await page.type('#mm-q-telefono', '3016302712'); await page.type('#mm-q-ciudad', 'Soacha'); }
async function shot(page, name, fullPage = false) { await new Promise(r => setTimeout(r, 260)); const file = path.join(out, name + '.png'); await page.screenshot({ path: file, fullPage }); report.screenshots.push('tools/qa/' + name + '.png'); }
async function reveal(page) {
  await page.evaluate(async () => { const wait = ms => new Promise(r => setTimeout(r, ms)); for (let y = 0; y < document.body.scrollHeight; y += 700) { window.scrollTo({ top: y, behavior: 'instant' }); await wait(45); } window.scrollTo({ top: 0, behavior: 'instant' }); });
  await new Promise(r => setTimeout(r, 550));
}
async function noOverflow(page) { assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'horizontal overflow'); }
(async () => {
  console.log('Launching Chrome');
  browser = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, userDataDir: '.test-chrome-' + Date.now(), args: ['--no-sandbox', '--disable-gpu', '--disable-software-rasterizer'], timeout: 90000 });
  console.log('Loading home with local dependencies');
  if (process.env.MM_QA_DETAILS) {
    for (const width of [1366, 390]) {
      const home = await pageAt('/', width); await reveal(home);
      await home.$eval('input[type="range"]', e => e.closest('section').scrollIntoView({ behavior: 'instant', block: 'start' })); await shot(home, 'calculadora-' + width);
      await home.$eval('#productos', e => e.scrollIntoView({ behavior: 'instant', block: 'start' })); await shot(home, 'productos-' + width);
      await home.evaluate(() => window.scrollTo({ top: document.body.scrollHeight, behavior: 'instant' })); await shot(home, 'pie-' + width);
      if (width === 390) assert(await home.evaluate(() => document.querySelector('footer').getBoundingClientRect().bottom <= document.querySelector('.mm-quote-mobile-bar').getBoundingClientRect().top), 'Mobile bar covers footer at end of page');
      await home.close();
      const blog = await pageAt('/blog/7-senales-estibas-reparacion.html', width);
      await blog.$eval('.mm-cta-blog', e => e.scrollIntoView({ behavior: 'instant', block: 'center' })); await shot(blog, 'cierre-blog-' + width); await blog.close();
    }
    fs.writeFileSync(path.join(out, 'detail-captures.json'), JSON.stringify(report, null, 2)); return;
  }
  const page = await pageAt('/');
  await pass('Encabezado y hero abren otro; Esc devuelve foco y libera scroll', async () => {
    for (const text of ['Cotizar ahora →', 'Cotizar →']) {
      const trigger = await clickText(page, text);
      assert.equal(await page.$eval('#mm-q-servicio', e => e.value), 'otro');
      assert.equal(await page.evaluate(() => document.body.style.overflow), 'hidden');
      await close(page); assert(await trigger.evaluate(e => document.activeElement === e));
    }
    assert.equal(await page.$eval('a[href="#productos"]', e => e.getAttribute('href')), '#productos');
    assert(await page.$('a[href="tel:+573016302712"]'));
  });
  await pass('Calculadora conserva cantidad, precio y ahorros visibles', async () => {
    const ranges = await page.$$('input[type="range"]');
    await ranges[0].evaluate(e => { const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set; setter.call(e, '300'); e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); });
    await clickText(page, 'Cotizar con estos números →');
    assert.equal(await page.$eval('#mm-q-servicio', e => e.value), 'reparacion');
    assert.equal(await page.$eval('#mm-q-cantidad', e => e.value), '300');
    assert.match(await page.$eval('.mm-quote-note', e => e.textContent), /300 estibas.*45.000.*10.125.000.*33.750.*40.500.000/);
    await close(page);
  });
  await pass('Los tres productos llevan su nombre y servicio venta; no hay PDF', async () => {
    const buttons = await page.$$('#productos button');
    assert.equal(buttons.length, 3);
    for (let i = 0; i < buttons.length; i++) {
      await buttons[i].evaluate(e => e.scrollIntoView({ block: 'center', behavior: 'instant' })); await buttons[i].click();
      assert.equal(await page.$eval('#mm-q-servicio', e => e.value), 'venta');
      assert.match(await page.$eval('.mm-quote-note', e => e.textContent), /Producto:/); await close(page);
    }
    assert(!await page.evaluate(() => document.body.textContent.includes('Ficha PDF')));
  });
  await pass('Cotizador paso a paso conserva reparación, tipo y cantidad', async () => {
    await clickText(page, 'Reparación'); await clickText(page, 'Tipo Norma (pesada)'); await clickText(page, '50 — 200');
    const buttons = await page.$$('button');
    for (const button of buttons) if ((await button.evaluate(e => e.textContent)) === 'Cotizar →' && await button.evaluate(e => e.parentElement.textContent.includes('Reiniciar'))) { await button.click(); break; }
    assert.equal(await page.$eval('#mm-q-servicio', e => e.value), 'reparacion');
    assert.equal(await page.$eval('#mm-q-cantidad', e => e.value), '50 — 200');
    assert.match(await page.$eval('.mm-quote-note', e => e.textContent), /Tipo Norma/); await close(page);
  });
  await pass('Delegación data-cotizar para los siete servicios y valor vacío', async () => {
    for (const service of ['reparacion', 'compra', 'venta', 'recoleccion', 'fabricacion', 'contrato', 'otro', '']) {
      await page.evaluate(service => { const b = document.createElement('button'); b.id = 'test-trigger'; b.dataset.cotizar = service; b.textContent = 'Cotizar'; document.body.append(b); }, service);
      await page.click('#test-trigger'); assert.equal(await page.$eval('#mm-q-servicio', e => e.value), service || 'otro'); await close(page);
      await page.$eval('#test-trigger', e => e.remove());
    }
  });
  await pass('Nombre, teléfono y ciudad requeridos; teléfono mínimo; no POST ni popup inválido', async () => {
    const before = (await (await fetch('http://127.0.0.1:5501/requests')).json()).length;
    await page.evaluate(() => { window.__opens = []; window.mmCotizar(); });
    await page.click('.mm-quote-panel [value="whatsapp"]');
    assert.equal(await page.$eval('#mm-e-nombre', e => e.textContent), 'Escribe tu nombre.');
    await page.type('#mm-q-nombre', 'Ana'); await page.type('#mm-q-telefono', '123'); await page.type('#mm-q-ciudad', 'Soacha');
    await page.click('.mm-quote-panel [value="whatsapp"]');
    assert.match(await page.$eval('#mm-e-telefono', e => e.textContent), /7 dígitos/);
    assert.equal(await page.evaluate(() => window.__opens.length), 0);
    assert.equal((await (await fetch('http://127.0.0.1:5501/requests')).json()).length, before); await close(page);
  });
  await pass('Foco atrapado en ambos sentidos; etiquetas, inert y diálogo', async () => {
    await page.evaluate(() => window.mmCotizar());
    assert.equal(await page.$eval('[role="dialog"]', e => e.getAttribute('aria-modal')), 'true');
    assert(await page.$eval('#root', e => e.inert));
    await page.focus('.mm-quote-close'); await page.keyboard.down('Shift'); await page.keyboard.press('Tab'); await page.keyboard.up('Shift');
    assert.equal(await page.evaluate(() => document.activeElement.value), 'llamada');
    await page.keyboard.press('Tab'); assert.equal(await page.evaluate(() => document.activeElement.className), 'mm-quote-close');
    assert(await page.$eval('#mm-q-telefono', e => e.labels.length === 1 && e.inputMode === 'tel')); await close(page);
  });
  for (const status of ['201', '400', '429', 'drop']) await pass('Panel: respuesta ' + status + ', WhatsApp en clic y éxito condicionado', async () => {
    await page.evaluate(status => { window.MM_COTIZAR_API = 'http://127.0.0.1:5501/' + status; window.__opens = []; window.mmCotizar({ servicio: 'fabricacion', cantidad: '25', nota: 'Medidas por definir', origen: 'QA' }); }, status);
    await fill(page); await page.click('.mm-quote-panel [value="whatsapp"]');
    await page.waitForFunction(() => !document.querySelector('.mm-quote-status') || !document.querySelector('.mm-quote-status').textContent.includes('Guardando'));
    const opened = await page.evaluate(() => window.__opens);
    assert.equal(opened.length, 1); assert.equal(opened[0].active, true); assert.match(opened[0].url, /^https:\/\/wa.me\/573016302712\?text=/);
    assert.match(decodeURIComponent(opened[0].url), /Fabricación a medida\nCantidad: 25\nCiudad: Soacha\nNombre: Ana Prueba/);
    assert.equal(await page.evaluate(() => document.querySelector('.mm-quote-panel').textContent.includes('Recibimos tu solicitud')), status === '201');
    assert(await page.$('.mm-quote-panel a[target="_blank"]'));
    if (status === '400') assert.match(await page.$eval('.mm-quote-status', e => e.textContent), /Revisa el teléfono de contacto\./);
    if (status === '429') assert.match(await page.$eval('.mm-quote-status', e => e.textContent), /Demasiados intentos\./);
    if (status !== '201') await page.waitForFunction(() => { const r = document.querySelector('.mm-quote-status').getBoundingClientRect(); return r.top >= -1 && r.bottom <= innerHeight + 1; }, { timeout: 3000 }).catch(async e => { console.log('DEBUG estado fuera de pantalla', status, JSON.stringify(await page.evaluate(() => { const r = document.querySelector('.mm-quote-status').getBoundingClientRect(); const p = document.querySelector('.mm-quote-panel'); return { top: r.top, bottom: r.bottom, h: innerHeight, panelScroll: p.scrollTop, panelScrollH: p.scrollHeight, panelClient: p.clientHeight, overflowY: getComputedStyle(p).overflowY, txt: document.querySelector('.mm-quote-status').textContent }; }))); throw e; });
    await shot(page, 'panel-' + status + '-1366'); await close(page);
  });
  await pass('Prefiero llamada guarda canal llamada y no abre ventana', async () => {
    await page.evaluate(() => { window.MM_COTIZAR_API = 'http://127.0.0.1:5501/201'; window.__opens = []; window.mmCotizar({ servicio: 'contrato' }); }); await fill(page);
    await page.click('.mm-quote-panel [value="llamada"]'); await page.waitForSelector('.mm-quote-result');
    assert.equal(await page.evaluate(() => window.__opens.length), 0);
    const requests = await (await fetch('http://127.0.0.1:5501/requests')).json(); const payload = requests.at(-1).body;
    assert.equal(payload.canal, 'llamada'); assert.equal(payload.servicio, 'contrato'); assert.equal(payload.pagina, '/'); assert.equal(payload.sitio_web, ''); await close(page);
  });
  await pass('Horario Bogotá: límites de semana, sábado y domingo', async () => {
    const results = await page.evaluate(() => ['2026-11-30T11:59:00Z', '2026-11-30T12:00:00Z', '2026-11-30T21:59:00Z', '2026-11-30T22:00:00Z', '2026-12-05T16:59:00Z', '2026-12-05T17:00:00Z', '2026-12-06T15:00:00Z'].map(date => window.mmHorario(new Date(date)).includes('hoy')));
    assert.deepEqual(results, [false, true, true, false, true, false, false]);
  });
  await pass('Formulario largo: 400, 429 y red caída nunca muestran éxito; 201 sí', async () => {
    for (const [key, value] of Object.entries({ nombre: 'Ana QA', telefono: '3016302712', ciudad: 'Bogotá', email: 'qa@example.com', mensaje: 'Prueba local' })) await page.type('#largo-' + key, value);
    for (const status of ['400', '429', 'drop', '201']) {
      await page.evaluate(status => { window.MM_COTIZAR_API = 'http://127.0.0.1:5501/' + status; }, status);
      await page.$eval('#largo-nombre', e => e.form.requestSubmit());
      if (status === '201') await page.waitForFunction(() => document.body.textContent.includes('Mensaje recibido.'));
      else {
        await page.waitForSelector('[role="alert"] a');
        await page.waitForFunction(() => !document.querySelector('#largo-nombre').form.querySelector('button[type="submit"]').disabled);
        assert(!await page.evaluate(() => document.body.textContent.includes('Mensaje recibido.')));
      }
    }
  });
  await page.close();
  const services = ['reparacion-de-estibas-bogota-soacha', 'venta-de-estibas-usadas-y-nuevas', 'reciclaje-de-estibas-de-madera', 'fabricacion-de-estibas-a-medida'];
  for (const width of [1366, 390]) {
    const home = await pageAt('/', width);
    await pass('Inicio ' + width + ': render, barra, menú y sin desborde', async () => {
      await reveal(home); await noOverflow(home); await shot(home, 'inicio-' + width + '-completa', true); await shot(home, 'inicio-' + width);
      if (width === 390) {
        assert(await home.$eval('.mm-quote-mobile-bar', e => getComputedStyle(e).display !== 'none'));
        assert(await home.$eval('.mm-whatsapp-float', e => getComputedStyle(e).display === 'none'));
        await home.click('.mm-quote-mobile-bar button'); assert.equal(await home.$eval('#mm-q-servicio', e => e.value), 'otro'); await shot(home, 'panel-390');
        await fill(home); await home.click('.mm-quote-panel [value="whatsapp"]'); await home.waitForSelector('.mm-quote-result'); await shot(home, 'panel-exito-390'); await close(home);
        await home.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
        await home.click('button[aria-label="Menú"]');
        const buttons = await home.$$('button');
        for (const b of buttons) if (await b.evaluate(e => e.textContent === 'Cotizar' && e.parentElement.textContent.includes('Llamar'))) { await b.click(); break; }
        assert.equal(await home.$eval('#mm-q-servicio', e => e.value), 'otro'); await close(home);
      } else assert(await home.$eval('.mm-whatsapp-float', e => getComputedStyle(e).display !== 'none'));
    }); await home.close();
    for (const [i, slug] of services.entries()) {
      const service = await pageAt('/' + slug + '.html', width);
      await pass(slug + ' ' + width + ': SEO, CTAs y sin desborde', async () => {
        assert((await service.title()).length <= 60); assert((await service.$eval('meta[name="description"]', e => e.content)).length <= 155);
        const graph = await service.$eval('script[type="application/ld+json"]', e => JSON.parse(e.textContent)['@graph']);
        assert.deepEqual(graph.map(g => g['@type']), ['Service', 'BreadcrumbList', 'FAQPage']); assert.equal(graph[2].mainEntity.length, 4);
        await noOverflow(service); await shot(service, slug + '-' + width + '-completa', true); await shot(service, slug + '-' + width);
        const triggers = await service.$$('.mm-service [data-cotizar]'); assert.equal(triggers.length, 2);
        for (const trigger of triggers) { await trigger.click(); assert.equal(await service.$eval('#mm-q-servicio', e => e.value), ['reparacion', 'venta', 'recoleccion', 'fabricacion'][i]); await close(service); }
        await shot(service, slug + '-' + width + '-cierre');
        for (const link of await service.$$('.mm-service a[href^="/blog/"]')) assert.equal((await fetch(base + await link.evaluate(e => e.getAttribute('href')))).status, 200);
      }); await service.close();
    }
    for (const url of ['/blog/7-senales-estibas-reparacion.html', '/blog/reparacion-de-estibas-en-bogota-guia-para-empresas-y-bodegas.html', '/blog/index.html', '/privacidad.html', '/terminos.html', '/cookies.html']) {
      const staticPage = await pageAt(url, width);
      await pass(url + ' ' + width + ': panel y sin desborde', async () => {
        await noOverflow(staticPage);
        await staticPage.click('.mm-nav-cta'); assert.equal(await staticPage.$eval('#mm-q-servicio', e => e.value), 'otro'); await close(staticPage);
        if (url.includes('blog')) { await staticPage.click('.mm-cta-blog button'); assert.equal(await staticPage.$eval('#mm-q-servicio', e => e.value), 'otro'); await close(staticPage); }
        await staticPage.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
        await shot(staticPage, url.split('/').pop().replace('.html', '') + '-' + width, true);
      }); await staticPage.close();
    }
  }
  await pass('Sin excepciones JS, errores de consola de aplicación ni HTTP inesperados', async () => { assert.deepEqual(report.consoleErrors, []); assert.deepEqual(report.unexpectedHttpErrors, []); });
  fs.writeFileSync(path.join(out, 'results.json'), JSON.stringify(report, null, 2));
  console.log('ALL PASS', report.passed.length);
})().catch(error => { report.failure = error.stack; fs.writeFileSync(path.join(out, 'results.json'), JSON.stringify(report, null, 2)); console.error(error); process.exitCode = 1; }).finally(async () => { if (browser) await browser.close(); });
