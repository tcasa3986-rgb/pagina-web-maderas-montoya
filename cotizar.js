/* Flujo compartido, sin dependencias. MM_COTIZAR_API permite pruebas locales. */
(() => {
  'use strict';
  // venta corresponde a la página de venta; las etiquetas aclaran la intención.
  const services = { reparacion: 'Reparación de estibas', compra: 'Vender mis estibas', venta: 'Comprar estibas', recoleccion: 'Recolección de madera', fabricacion: 'Fabricación a medida', contrato: 'Contrato de mantenimiento', otro: 'Otro / aún no estoy seguro' };
  const escape = value => String(value ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  window.mmServicio = value => services[value] ? value : /repar/i.test(value) ? 'reparacion' : /compra/i.test(value) ? 'venta' : /venta/i.test(value) ? 'compra' : /recole/i.test(value) ? 'recoleccion' : /fabrica/i.test(value) ? 'fabricacion' : /contrato|mantenimiento/i.test(value) ? 'contrato' : 'otro';
  window.mmHorario = (date = new Date()) => {
    const parts = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: 'America/Bogota', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(date).map(p => [p.type, p.value]));
    const minutes = Number(parts.hour) * 60 + Number(parts.minute);
    const open = parts.weekday !== 'Sun' && minutes >= 420 && minutes < (parts.weekday === 'Sat' ? 720 : 1020);
    return open ? 'Te respondemos hoy por WhatsApp o llamada' : 'Te respondemos desde las 7:00 del próximo día hábil';
  };
  window.mmWhatsAppURL = data => 'https://wa.me/573016302712?text=' + encodeURIComponent(`Hola Maderas Montoya. Quiero cotizar:\nServicio: ${services[window.mmServicio(data.servicio)]}\nCantidad: ${data.cantidad || 'Por definir'}\nCiudad: ${data.ciudad || 'Por definir'}\nNombre: ${data.nombre || ''}${data.mensaje ? '\n' + data.mensaje : ''}`);
  // También lo utiliza el formulario largo: el éxito depende del ERP.
  window.mmEnviarCotizacion = async data => {
    if (!String(data.nombre || '').trim()) throw new Error('Escribe tu nombre.');
    if (String(data.telefono || '').replace(/\D/g, '').length < 7) throw new Error('Escribe un teléfono con al menos 7 dígitos.');
    const payload = { nombre: data.nombre.trim(), empresa: data.empresa || '', telefono: data.telefono.trim(), servicio: window.mmServicio(data.servicio), cantidad: String(data.cantidad || ''), ciudad: data.ciudad || '', mensaje: data.mensaje || '', canal: data.canal === 'whatsapp' ? 'whatsapp' : 'llamada', pagina: location.pathname + location.search, sitio_web: data.sitio_web || '' };
    if (data.email) payload.email = data.email;
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 15000);
    try {
      const res = await fetch(window.MM_COTIZAR_API || 'https://maderasmontoya-production.up.railway.app/api/publico/cotizacion', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload), keepalive: true, signal: controller.signal });
      const result = await res.json().catch(() => ({}));
      if (!res.ok || result.ok !== true) throw new Error(result.error || (res.status === 429 ? 'Ya recibimos varios intentos. Espera un momento o escríbenos por WhatsApp.' : 'No pudimos guardar tu solicitud. Puedes enviarla por WhatsApp.'));
      return result;
    } catch (error) {
      if (error instanceof TypeError || error.name === 'AbortError') throw new Error('No pudimos conectar para guardar tu solicitud. Puedes enviarla por WhatsApp.');
      throw error;
    } finally { clearTimeout(timeout); }
  };
  let overlay, panel, returnFocus, savedOverflow, note = '', pending = false, inflight = false, generation = 0;
  const fields = [['cantidad', '¿Cuántas estibas, más o menos?', 'text'], ['ciudad', 'Ciudad', 'text'], ['nombre', 'Tu nombre', 'text'], ['telefono', 'WhatsApp o teléfono', 'tel'], ['empresa', 'Empresa (opcional)', 'text']];
  function close() {
    if (!overlay || overlay.hidden) return;
    overlay.hidden = true;
    document.body.style.overflow = savedOverflow;
    for (const [element, inert] of background) element.inert = inert;
    background = [];
    const target = returnFocus?.isConnected ? returnFocus : document.querySelector('button[aria-label="Menú"], .mm-nav-cta, .mm-quote-mobile-bar button');
    target?.focus({ preventScroll: true });
  }
  let background = [];
  function mount() {
    overlay = document.createElement('div'); overlay.className = 'mm-quote-overlay'; overlay.hidden = true;
    overlay.innerHTML = '<div class="mm-quote-panel" role="dialog" aria-modal="true" aria-labelledby="mm-quote-title" tabindex="-1"></div>';
    document.body.append(overlay); panel = overlay.firstElementChild;
    overlay.addEventListener('click', e => { if (e.target === overlay || e.target.closest('[data-mm-close]')) close(); });
    document.addEventListener('keydown', e => {
      if (overlay.hidden) return;
      if (e.key === 'Escape') { e.preventDefault(); close(); }
      if (e.key === 'Tab') {
        const nodes = [...panel.querySelectorAll('button:not(:disabled), input:not([tabindex="-1"]), select, a[href]')].filter(el => el.getClientRects().length);
        const first = nodes[0], last = nodes[nodes.length - 1];
        if (!first) { e.preventDefault(); panel.focus(); }
        else if (e.shiftKey && (document.activeElement === first || document.activeElement === panel)) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
  }
  window.mmCotizar = (options = {}) => {
    if (!overlay) mount();
    if (overlay.hidden) {
      returnFocus = document.activeElement; savedOverflow = document.body.style.overflow;
      background = [...document.body.children].filter(el => el !== overlay).map(el => [el, el.inert]);
      for (const [el] of background) el.inert = true;
    }
    generation++; pending = false; note = options.nota || '';
    panel.innerHTML = `<button type="button" class="mm-quote-close" data-mm-close aria-label="Cerrar cotización">Cerrar ×</button>
      <p class="mm-quote-kicker">Maderas Montoya · Cotización sin costo</p><h2 id="mm-quote-title">Cuéntanos qué necesitas.</h2>
      ${note ? `<p class="mm-quote-note">${escape(note)}</p>` : ''}
      <form novalidate><label for="mm-q-servicio">¿Qué necesitas?</label><select id="mm-q-servicio" name="servicio">${Object.entries(services).map(([key, label]) => `<option value="${key}">${label}</option>`).join('')}</select>
      ${fields.map(([key, label, type]) => `<div class="mm-quote-field"><label for="mm-q-${key}">${label}</label><input id="mm-q-${key}" name="${key}" type="${type}" ${key === 'telefono' ? 'inputmode="tel" autocomplete="tel"' : key === 'nombre' ? 'autocomplete="name"' : key === 'empresa' ? 'autocomplete="organization"' : key === 'ciudad' ? 'list="mm-ciudades" autocomplete="address-level2"' : ''} ${['nombre', 'telefono', 'ciudad'].includes(key) ? 'required' : ''} aria-describedby="mm-e-${key}"><span id="mm-e-${key}" class="mm-quote-error"></span></div>`).join('')}
      <datalist id="mm-ciudades"><option value="Bogotá"><option value="Soacha"></datalist>
      <div class="mm-quote-trap" aria-hidden="true"><label for="mm-q-sitio">Sitio web</label><input id="mm-q-sitio" name="sitio_web" tabindex="-1" autocomplete="off"></div>
      <p class="mm-quote-privacy">Al enviar aceptas la <a href="/privacidad.html">política de tratamiento de datos</a>.</p>
      <button class="mm-quote-primary" type="submit" value="whatsapp">Enviar y abrir WhatsApp</button><button class="mm-quote-secondary" type="submit" value="llamada">Prefiero que me llamen</button>
      <div class="mm-quote-status" role="status" aria-live="polite"></div></form>`;
    const form = panel.querySelector('form');
    form.elements.servicio.value = window.mmServicio(options.servicio);
    form.elements.cantidad.value = options.cantidad || '';
    form.addEventListener('submit', async e => {
      e.preventDefault(); if (pending) return;
      // Si cerraron y reabrieron el panel mientras la solicitud anterior sigue viajando, no se manda otra igual.
      if (inflight) { panel.querySelector('.mm-quote-status').textContent = 'Estamos guardando tu solicitud anterior. Espera un momento.'; return; }
      const data = Object.fromEntries(new FormData(form)); let firstError;
      for (const key of ['nombre', 'telefono', 'ciudad']) {
        const message = !data[key].trim() ? ({ nombre: 'Escribe tu nombre.', telefono: 'Escribe tu WhatsApp o teléfono.', ciudad: 'Escribe tu ciudad.' }[key]) : key === 'telefono' && data[key].replace(/\D/g, '').length < 7 ? 'Escribe un teléfono con al menos 7 dígitos.' : '';
        panel.querySelector('#mm-e-' + key).textContent = message;
        form.elements[key].setAttribute('aria-invalid', String(!!message));
        if (message && !firstError) firstError = form.elements[key];
      }
      if (firstError) { firstError.focus(); return; }
      data.canal = e.submitter?.value || 'whatsapp'; data.mensaje = [note, options.origen ? `Origen: ${options.origen}` : ''].filter(Boolean).join('\n');
      const wa = window.mmWhatsAppURL(data);
      // Antes de cualquier await: conserva la activación del clic.
      let opened = false;
      if (data.canal === 'whatsapp') {
        try { const popup = window.open(wa, '_blank'); if (popup) { popup.opener = null; opened = true; } } catch (_) { /* El enlace de respaldo sigue disponible. */ }
      }
      pending = true; inflight = true; const current = generation;
      form.querySelectorAll('button').forEach(b => b.disabled = true);
      const status = panel.querySelector('.mm-quote-status'); status.textContent = 'Guardando tu solicitud…';
      try {
        await window.mmEnviarCotizacion(data);
        if (current !== generation) return;
        panel.querySelectorAll('.mm-quote-kicker, .mm-quote-note').forEach(el => el.remove());
        const title = panel.querySelector('#mm-quote-title'); title.textContent = `Listo, ${data.nombre.trim()}. Recibimos tu solicitud`; title.tabIndex = -1; title.classList.add('mm-quote-result');
        form.innerHTML = `<p>${window.mmHorario()}.</p>${data.canal === 'whatsapp' ? `<p>${opened ? 'Continúa la conversación en WhatsApp. Si no se abrió, usa este enlace.' : 'Abre WhatsApp para continuar la conversación.'}</p><a class="mm-quote-secondary" href="${escape(wa)}" target="_blank" rel="noopener">Abrir WhatsApp</a>` : '<p>Usaremos el teléfono que nos dejaste para contactarte.</p>'}<button type="button" class="mm-quote-primary" data-mm-close>Cerrar</button>`;
        title.focus();
      } catch (error) {
        if (current !== generation) return;
        status.replaceChildren(); const message = document.createElement('p'); message.textContent = (opened ? 'Abrimos WhatsApp para que tu mensaje llegue igual. ' : '') + error.message; status.append(message);
        const link = document.createElement('a'); link.href = wa; link.target = '_blank'; link.rel = 'noopener'; link.className = 'mm-quote-secondary'; link.textContent = 'Abrir WhatsApp'; status.append(link);
        form.querySelectorAll('button').forEach(b => b.disabled = false);
        status.tabIndex = -1; status.focus({ preventScroll: true }); status.scrollIntoView({ block: 'nearest', behavior: 'instant' });
      } finally { inflight = false; if (current === generation) pending = false; }
    });
    overlay.hidden = false; document.body.style.overflow = 'hidden'; form.elements.servicio.focus();
  };
  document.addEventListener('click', e => {
    const trigger = e.target.closest('[data-cotizar]');
    if (!trigger) return;
    e.preventDefault(); window.mmCotizar({ servicio: trigger.dataset.cotizar || 'otro', cantidad: trigger.dataset.cantidad, nota: trigger.dataset.nota, origen: trigger.dataset.origen || trigger.textContent.trim() });
  });
  function mobileBar() {
    const bar = document.createElement('div'); bar.className = 'mm-quote-mobile-bar'; bar.setAttribute('aria-label', 'Contacto');
    bar.innerHTML = '<button class="mm-quote-primary" data-cotizar="otro">Cotizar</button><a class="mm-quote-secondary" href="tel:+573016302712">Llamar</a>';
    document.body.append(bar);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mobileBar, { once: true }); else mobileBar();
})();
