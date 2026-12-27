// ---------- Ajustes ----------
const WHATSAPP_REAL = '529381863547';   // Mar de Amor: 52 + 10 dígitos
const WHATSAPP_PRUEBA = '529811661005';            // Mientras tenga un número, todo llega ahí. Vacío ('') = llega a Mar de Amor.
const WHATSAPP = WHATSAPP_PRUEBA || WHATSAPP_REAL;
const ENVIO = 50;                  // Costo del envío a domicilio
const INSTAGRAM_FEED = '';         // Dirección del feed JSON de behold.so. Vacío = se muestran las fotos fijas.

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
document.documentElement.classList.add('js');
const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
const pesos = n => '$' + n.toLocaleString('es-MX');
const hoy = (d => [d.getFullYear(), d.getMonth() + 1, d.getDate()].map(n => String(n).padStart(2, '0')).join('-'))(new Date());
const fechaLarga = (f, o = { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) => new Date(f + 'T12:00').toLocaleDateString('es-MX', o);
const FLECHA = '<svg class="flecha" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h15M13 5l7 7-7 7"/></svg>';

$$('a[href^="https://wa.me/"]').forEach(a => { a.href = `https://wa.me/${WHATSAPP}`; });

// ---------- Pedido (se guarda en el navegador y sirve en las dos páginas) ----------
let pedido = {}, notas = {};   // notas: lo que piden cambiar en cada producto
// Cada línea se guarda como producto~tamaño~sabor~toppings~extras (las listas separadas con punto)
const lista = s => s ? s.split('.') : [];
const buscar = clave => {
  const [id, o, s, t, x] = clave.split('~'), p = PRODUCTOS.find(y => y.id === id), tops = lista(t), exs = lista(x);
  if (!p || !p.opciones[o] || (p.sabores && !p.sabores[s])) return null;
  if (tops.length !== (p.toppings ? p.toppings[o] : 0) || tops.some(i => !TOPPINGS[i])) return null;
  if (exs.some(i => !EXTRAS[i]) || (exs.length && !p.extras)) return null;
  const [tam, precio] = p.opciones[o], sabor = p.sabores && p.sabores[s];
  return {
    nombre: p.nombre, precio: precio + exs.length * PRECIO_EXTRA,
    detalle: [tam, sabor && (p.elige ? `${p.elige.toLowerCase()}: ${sabor.toLowerCase()}` : sabor),
      tops.length && `${tops.length > 1 ? 'toppings' : 'topping'}: ${tops.map(i => TOPPINGS[i]).join(' y ')}`,
      exs.length && `${exs.length > 1 ? 'extras' : 'extra'}: ${exs.map(i => EXTRAS[i]).join(', ')}`].filter(Boolean).join('; ')
  };
};
const leer = () => {
  try { pedido = JSON.parse(localStorage.getItem('mar-de-amor')) || {}; } catch { pedido = {}; }
  try { notas = JSON.parse(localStorage.getItem('mar-de-amor-notas')) || {}; } catch { notas = {}; }
  Object.keys(pedido).forEach(k => { if (!buscar(k) || !(pedido[k] > 0)) delete pedido[k]; });
  Object.keys(notas).forEach(k => { if (!pedido[k]) delete notas[k]; });
};
const lineas = () => Object.entries(pedido).map(([clave, n]) => ({ clave, n, ...buscar(clave) }));
// La Caja Cerillo baja a $220 desde 5 piezas
const unitario = l => l.clave.startsWith('cerillo~') && l.n >= 5 ? 220 : l.precio;
const total = () => lineas().reduce((t, l) => t + unitario(l) * l.n, 0);
const piezas = () => Object.values(pedido).reduce((a, b) => a + b, 0);
const guardar = () => {
  try { localStorage.setItem('mar-de-amor', JSON.stringify(pedido)); localStorage.setItem('mar-de-amor-notas', JSON.stringify(notas)); } catch {}
};
// Lo que dura solo esta visita: datos del cajón y el último pedido borrado, por si lo quieren de vuelta
const visita = (k, v) => {
  try {
    if (v === undefined) return JSON.parse(sessionStorage.getItem('mar-de-amor-' + k));
    sessionStorage.setItem('mar-de-amor-' + k, JSON.stringify(v));
  } catch {}
  return null;
};
const cambiar = (clave, delta) => {
  const n = Math.max(0, (pedido[clave] || 0) + delta);
  if (n) pedido[clave] = n; else { delete pedido[clave]; delete notas[clave]; }
  if (delta > 0) visita('ultimo', null);
  guardar();
  pintar();
  if (delta > 0 && !quieto) $$('.abre-pedido').forEach(b => { b.classList.remove('salta'); void b.offsetWidth; b.classList.add('salta'); });
};
// ---------- Mensaje de WhatsApp (los *asteriscos* salen en negritas) ----------
const textoPedido = envio => ['*MI PEDIDO*',
  ...lineas().map(l => [`• *${l.n} x ${l.nombre}*: ${pesos(unitario(l) * l.n)}`, l.detalle && `   ${l.detalle}`, notas[l.clave]?.trim() && `   _Nota: ${notas[l.clave].trim()}_`].filter(Boolean).join('\n')),
  [envio && `Productos: ${pesos(total())}\nEnvío: ${pesos(ENVIO)}`, `*Total aproximado: ${pesos(total() + (envio ? ENVIO : 0))}*`].filter(Boolean).join('\n')
].join('\n\n');
const mensaje = (form, saludo, comentario, extra = []) => {
  const { nombre, fecha, direccion, mapa } = form.elements, pide = !$('.entrega', form).hidden, envio = pide && esEnvio(form);
  const datos = [...extra, fecha.value && `*Para el día:* ${fechaLarga(fecha.value)}`,
    pide && `*Entrega:* ${envio ? 'a domicilio' : 'paso por él'}`,
    envio && direccion.value.trim() && `*${mapa.value ? 'Referencia' : 'Dirección'}:* ${direccion.value.trim()}`,
    envio && mapa.value && `*Ubicación:* ${mapa.value}`].filter(Boolean).join('\n');
  return [`¡Hola! Soy *${nombre.value.trim()}*. ${saludo}`, piezas() && textoPedido(envio), datos, comentario.trim() && `*Comentarios:* ${comentario.trim()}`].filter(Boolean).join('\n\n');
};
// Abre WhatsApp en otra ventana. Si el navegador la bloquea, deja un enlace a la mano y no borra nada.
const enlazar = (texto, form, alAbrir) => {
  const url = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(texto)}`, v = window.open(url, '_blank'), aviso = $('.bloqueo', form);
  aviso.hidden = !!v;
  if (v) { v.opener = null; return alAbrir(); }
  const a = $('a', aviso);
  a.href = url; a.onclick = () => setTimeout(() => { aviso.hidden = true; alAbrir(); });
  a.focus();
};
const BLOQUEO = '<p class="bloqueo" role="alert" hidden>Tu navegador no dejó abrir la ventana. <a target="_blank" rel="noopener">Abrir WhatsApp</a></p>';

// ---------- Recoger o enviar (se usa en el cajón y en el formulario) ----------
const camposEntrega = id => `
  <fieldset class="campo entrega" id="${id}-entrega" aria-describedby="e-${id}-entrega"><legend>¿Cómo te lo entregamos?</legend>
    <label class="ficha"><input type="radio" name="entrega" value="recoger"><span>Paso por él</span></label>
    <label class="ficha"><input type="radio" name="entrega" value="envio"><span>A domicilio, ${pesos(ENVIO)}</span></label>
    <p class="error" id="e-${id}-entrega" hidden>Elige si pasas por él o te lo llevamos.</p></fieldset>
  <div class="campo direccion" hidden>
    <button class="boton boton-linea ubicar" type="button"><svg class="icono" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21.500s7-6.400 7-11.700a7 7 0 1 0-14 0c0 5.300 7 11.700 7 11.700z"/><circle cx="12" cy="9.700" r="2.500"/></svg><span>Usar mi ubicación actual</span></button>
    <input type="hidden" name="mapa">
    <p class="ubicada" role="status"></p>
    <label for="${id}-direccion"></label><textarea id="${id}-direccion" name="direccion" rows="2" autocomplete="street-address" placeholder="Calle, número y colonia, o un enlace de Maps" aria-describedby="e-${id}-direccion"></textarea><p class="error" id="e-${id}-direccion" hidden>Escribe la dirección o usa tu ubicación.</p></div>`;
const esEnvio = form => form.elements.entrega.value === 'envio';
const verDireccion = form => {
  const caja = $('.direccion', form), { mapa, direccion } = form.elements;
  caja.hidden = $('.entrega', form).hidden || !esEnvio(form);
  $('label', caja).innerHTML = mapa.value ? 'Número y referencia <span>(opcional)</span>' : '¿A dónde lo llevamos?';
  direccion.placeholder = mapa.value ? 'Ej. casa 12, portón blanco' : 'Calle, número y colonia, o un enlace de Maps';
  $('.ubicar span', caja).textContent = mapa.value ? 'Actualizar ubicación' : 'Usar mi ubicación actual';
};
// Pide la ubicación al celular. Solo funciona con la página publicada en https.
const avisoMapa = (form, metros) => {
  const { mapa } = form.elements;
  $('.ubicada', form).innerHTML = mapa.value ? `${metros > 100 ? `Ubicación aproximada, a unos ${Math.round(metros)} m. Revísala.` : 'Ubicación agregada.'} <a class="enlace" href="${mapa.value}" target="_blank" rel="noopener">Ver en Maps</a> <button class="enlace sin-mapa" type="button">Quitar</button>` : '';
};
const ubicar = form => {
  const b = $('.ubicar', form), dice = $('.ubicada', form), { mapa, direccion } = form.elements;
  const falla = e => { b.disabled = false; dice.textContent = e?.code === 1 ? 'No tenemos permiso para ver tu ubicación. Actívalo en tu navegador, o escribe la dirección.' : 'No pudimos encontrar tu ubicación. Escribe la dirección o pega un enlace de Maps.'; };
  if (!navigator.geolocation) return falla();
  b.disabled = true; dice.textContent = 'Buscando tu ubicación...';
  navigator.geolocation.getCurrentPosition(({ coords: c }) => {
    b.disabled = false;
    mapa.value = `https://maps.google.com/?q=${c.latitude.toFixed(6)},${c.longitude.toFixed(6)}`;
    marcar(direccion, false); verDireccion(form); avisoMapa(form, c.accuracy);
    form.dispatchEvent(new Event('input'));
  }, falla, { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 });
};
// La fecha es obligatoria cuando hay productos en el pedido
const malaFecha = c => c.value ? c.value < hoy : piezas() > 0;
// Marca lo que falta y devuelve el primer campo por corregir
const revisar = form => {
  const { nombre, fecha, direccion, mapa } = form.elements, caja = $('.entrega', form), pide = !caja.hidden;
  const a = marcar(nombre, !nombre.value.trim());
  const d = marcar(fecha, malaFecha(fecha));
  const b = marcar(caja, pide && !form.elements.entrega.value);
  const c = marcar(direccion, pide && esEnvio(form) && !mapa.value && !direccion.value.trim());
  return a ? nombre : d ? fecha : b ? $('input', caja) : c ? direccion : null;
};
const vigilar = form => {
  form.elements.fecha.min = hoy;
  form.elements.fecha.addEventListener('change', e => { if (e.target.value) marcar(e.target, malaFecha(e.target)); });
  $('.direccion', form).addEventListener('click', e => {
    if (e.target.closest('.ubicar')) ubicar(form);
    if (e.target.closest('.sin-mapa')) { form.elements.mapa.value = ''; avisoMapa(form); verDireccion(form); form.dispatchEvent(new Event('input')); form.elements.direccion.focus(); }
  });
  form.addEventListener('input', e => { const t = e.target; if (['nombre', 'direccion'].includes(t.name) && t.value.trim()) marcar(t, false); });
  form.addEventListener('change', e => { if (e.target.name === 'entrega') { marcar($('.entrega', form), false); verDireccion(form); pintar(); } });
};

// ---------- Catálogo ----------
const catalogo = $('#catalogo');
if (catalogo) {
  $('.cat-nav').innerHTML = CATEGORIAS.map(c => `<a href="#${c.id}">${c.nombre}</a>`).join('');
  const fichas = (tipo, nombre, cosas, marcada, clase = '') => cosas.map((c, i) => `<label class="ficha ${clase}"><input type="${tipo}" name="${nombre}" value="${i}"${i === marcada ? ' checked' : ''}><span>${c}</span></label>`).join('');
  const foto = p => `<img src="assets/${p.dibujo ? `svg/${p.dibujo}.svg` : `img/${p.foto || p.recorte}.webp`}" width="400" height="400" loading="lazy" alt="${p.dibujo ? '' : p.nombre}">`;
  const tarjeta = p => `
        <article class="producto">
          <div class="producto-foto${p.foto ? '' : p.recorte ? ' con-recorte' : ' con-dibujo'}">
            ${foto(p)}
            ${p.para ? `<span class="etiqueta">${p.para}</span>` : ''}
          </div>
          <h3>${p.nombre}</h3><p>${p.texto}</p>
          ${p.sabores ? `<label class="sabor"><span class="oculto">Elige sabor o variedad de ${p.nombre}</span><select data-sabor>${p.sabores.map((s, i) => `<option value="${i}">${s}</option>`).join('')}</select></label>` : ''}
          ${p.opciones.length > 1 ? `<fieldset class="tamanos"><legend class="oculto">Tamaño de ${p.nombre}</legend>${fichas('radio', `t-${p.id}`, p.opciones.map(o => o[0]), 0)}</fieldset>` : ''}
          ${p.extras ? `<details class="extras"><summary>Extras, ${pesos(PRECIO_EXTRA)} c/u</summary>${EXTRAS.map((e, i) => `<label><input type="checkbox" data-extra value="${i}"> ${e}</label>`).join('')}</details>` : ''}
          <div class="producto-pie"><p class="precio"></p><div class="cantidad" data-producto="${p.id}"></div></div>
        </article>`;
  const armador = ps => `
      <article class="arma">
        <div class="arma-foto">${ps.map(p => `<div data-base="${p.id}" class="${p.dibujo ? 'con-dibujo' : ''}">${foto(p)}</div>`).join('')}<h3 class="titulo">Arma <span class="script">tu vaso</span></h3></div>
        <div class="arma-pasos">
          <fieldset class="bases"><legend>1. La base</legend>${ps.map((p, i) => `<label class="ficha"><input type="radio" name="base" value="${p.id}"${i ? '' : ' checked'}><span><b>${p.nombre}</b>${p.texto}</span></label>`).join('')}</fieldset>
          <fieldset class="tamanos"><legend>2. El tamaño</legend>${fichas('radio', 't-arma', ps[0].opciones.map(o => o[0]), 0)}</fieldset>
          ${ps.map(p => `<fieldset data-base="${p.id}"><legend>3. ${p.elige} <small>elige 1</small></legend>${fichas('radio', `s-${p.id}`, p.sabores, -1)}</fieldset>`).join('')}
          <fieldset class="tops"><legend>4. Toppings clásicos <small></small></legend>${fichas('checkbox', 'top', TOPPINGS, -1)}</fieldset>
          <fieldset class="mas"><legend>5. Extras <small>opcional, ${pesos(PRECIO_EXTRA)} cada uno</small></legend>${EXTRAS.map((e, i) => `<label class="ficha"><input type="checkbox" data-extra value="${i}"><span>${e}</span></label>`).join('')}</fieldset>
          <p class="error" role="alert" hidden></p>
          <div class="producto-pie"><p class="precio"></p><div class="cantidad" data-producto="${ps[0].id}" data-boton="Agregar mi vaso"></div></div>
        </div>
      </article>`;
  catalogo.innerHTML = CATEGORIAS.map(c => {
    const ps = PRODUCTOS.filter(p => p.cat === c.id), arma = ps.filter(p => p.arma), resto = ps.filter(p => !p.arma);
    return `
    <section class="cat cat-${c.id}" id="${c.id}" aria-labelledby="h-${c.id}">
      <div class="cat-cabeza"><h2 class="titulo" id="h-${c.id}">${c.nombre}</h2><p>${c.frase}</p></div>
      ${arma.length ? armador(arma) + `<div class="especiales"><h3 class="titulo">Los <span class="script">especiales</span></h3>` : ''}
      <div class="productos">${resto.map(tarjeta).join('')}</div>${arma.length ? '</div>' : ''}
    </section>`;
  }).join('');
  // Si eliges más toppings de los incluidos, se quita el que llevaba más tiempo marcado
  const vaso = $('.arma'), orden = [];
  const ajustar = e => {
    const p = PRODUCTOS.find(x => x.id === $('[name=base]:checked', vaso).value), max = p.toppings[$('.tamanos :checked', vaso).value];
    if (e?.target.name === 'top') { const v = e.target; orden.includes(v) ? orden.splice(orden.indexOf(v), 1) : orden.push(v); }
    while (orden.length > max) orden.shift().checked = false;
    $('.tops small', vaso).textContent = `elige ${max}${orden.length ? `, llevas ${orden.length}` : ''}`;
    $$('[data-base]', vaso).forEach(x => { x.hidden = x.dataset.base !== p.id; });
    $('.cantidad', vaso).dataset.producto = p.id;
    $('.error', vaso).hidden = true;
  };
  if (vaso) { $$('input', vaso).forEach(i => { i.checked = i.defaultChecked; }); vaso.addEventListener('change', ajustar); ajustar(); }
  if (location.hash) requestAnimationFrame(() => document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: 'instant' }));
  const enlaces = $$('.cat-nav a');
  const cual = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    enlaces.forEach(a => {
      const si = a.hash === '#' + e.target.id;
      si ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current');
      if (si) a.parentNode.scrollTo({ left: a.offsetLeft - 20, behavior: quieto ? 'auto' : 'smooth' });
    });
  }), { rootMargin: '-30% 0px -65%' });
  $$('.cat').forEach(s => cual.observe(s));
}

// ---------- Catálogo de temporada (se configura en productos.js) ----------
const temporada = CATALOGOS.find(c => c.desde <= hoy && hoy <= c.hasta);
if (temporada) {
  const { nombre, archivo, portada, hasta } = temporada, tipo = `Catálogo de ${nombre}`;
  $('#tipo')?.add(new Option(tipo), 1);
  ($('.portada') || $('.cat-nav')).insertAdjacentHTML('afterend', `
<section class="temporada" aria-labelledby="t-temporada"><div class="temporada-caja">
  ${portada ? `<a class="temporada-foto" href="${archivo}" target="_blank" rel="noopener" tabindex="-1" aria-hidden="true"><img src="${portada}" alt=""></a>` : ''}
  <div class="temporada-texto"><h2 class="titulo" id="t-temporada">${nombre} <span class="script">ya llegó</span></h2>
    <p>Mira el catálogo de temporada. Disponible hasta el ${fechaLarga(hasta, { day: 'numeric', month: 'long' })}.</p>
    <div class="acciones"><a class="boton" href="${archivo}" target="_blank" rel="noopener">Ver catálogo ${FLECHA}</a><a class="enlace" href="${$('#pedido') ? '' : 'index.html?temporada'}#pedido" data-tipo="${tipo}">Pedir algo del catálogo</a></div></div>
</div></section>`);
  if ($('#tipo') && location.search.includes('temporada')) $('#tipo').value = tipo;
}

const f = $('#formulario');
// La entrega se pide si hay productos o si es un pedido; el lugar, si es un evento
function segunTipo() {
  const tipo = f.tipo.value;
  $('.entrega', f).hidden = !piezas() && !['Un pedido de la carta', 'Regalos para mi empresa'].includes(tipo) && !tipo.startsWith('Catálogo');
  f.detalle.placeholder = tipo.startsWith('Catálogo') ? '¿Qué te gustó del catálogo y cuántos?' : '';
  $('#campo-lugar').hidden = tipo !== 'Evento o catering';
  verDireccion(f);
}
if (f) {
  f.detalle.closest('.campo').insertAdjacentHTML('beforebegin', camposEntrega('f'));
  f.insertAdjacentHTML('beforeend', BLOQUEO);
  f.tipo.addEventListener('change', segunTipo);
}

// ---------- Cajón "Mi pedido" ----------
document.body.insertAdjacentHTML('beforeend', `
<dialog class="cajon" aria-labelledby="t-cajon">
  <div class="cajon-cabeza"><h2 class="titulo" id="t-cajon">Mi <span class="script">pedido</span></h2><button class="redondo cierra" type="button" aria-label="Cerrar mi pedido"><svg class="flecha" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>
  <form class="cajon-form" novalidate>
    <div class="cajon-cuerpo">
      <div class="cajon-lista"></div>
      <div class="cajon-datos">
        <button class="enlace vaciar" type="button">Vaciar pedido</button>
        <div class="campo"><label for="c-nombre">Me llamo</label><input id="c-nombre" name="nombre" autocomplete="name" aria-describedby="e-c-nombre"><p class="error" id="e-c-nombre" hidden>Escribe tu nombre para saber quién nos contacta.</p></div>
        <div class="campo"><label for="c-fecha">¿Para qué día?</label><input id="c-fecha" name="fecha" type="date" aria-describedby="e-c-fecha"><p class="error" id="e-c-fecha" hidden>Elige una fecha a partir de hoy.</p></div>
        ${camposEntrega('c')}
        <div class="campo"><label for="c-comentario">Comentarios <span>(opcional)</span></label><textarea id="c-comentario" name="comentario" rows="2" placeholder="Alergias, dedicatoria, hora..."></textarea></div>
        <p class="nota">Aún no pagas nada. Confirmamos disponibilidad, entrega y precio por WhatsApp.</p>
      </div>
    </div>
    <div class="cajon-pie">
      <p class="cajon-total"><span></span><b class="precio"></b></p>
      <button class="boton" type="submit">Mandar por WhatsApp ${FLECHA}</button>
      ${BLOQUEO}
    </div>
  </form>
</dialog>`);
const cajon = $('.cajon');
$$('.abre-pedido').forEach(b => b.addEventListener('click', () => cajon.showModal()));
$('.cierra', cajon).addEventListener('click', () => cajon.close());
cajon.addEventListener('click', e => { if (e.target === cajon) cajon.close(); });

const fc = $('.cajon-form');
const datos = visita('datos') || {};
const CAMPOS = ['nombre', 'fecha', 'entrega', 'direccion', 'mapa', 'comentario'];
CAMPOS.forEach(k => { if (datos[k]) fc.elements[k].value = datos[k]; });
const guardarDatos = () => visita('datos', Object.fromEntries(CAMPOS.map(k => [k, fc.elements[k].value])));
fc.addEventListener('input', e => {
  if (e.target.dataset?.nota) { notas[e.target.dataset.nota] = e.target.value; guardar(); } else guardarDatos();
});
fc.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.dataset.nota) { e.preventDefault(); e.target.blur(); } });
vigilar(fc); verDireccion(fc); avisoMapa(fc);
// Borra el pedido y guarda una copia para poder recuperarlo
const vaciar = (motivo, comentario, fecha) => {
  visita('ultimo', { motivo, pedido, notas, comentario, fecha });
  pedido = {}; notas = {}; fc.elements.comentario.value = fc.elements.fecha.value = '';
  guardar(); guardarDatos(); pintar();
  if (!cajon.open) cajon.showModal();
  $('.recupera', cajon).focus();
};
const recuperar = () => {
  const u = visita('ultimo');
  if (!u) return;
  pedido = u.pedido; notas = u.notas; fc.elements.comentario.value = u.comentario || ''; fc.elements.fecha.value = u.fecha || '';
  visita('ultimo', null); guardar(); guardarDatos(); leer(); pintar(); $('.cierra', cajon).focus();
};
$('.vaciar', cajon).addEventListener('click', () => vaciar('borrado', fc.elements.comentario.value, fc.elements.fecha.value));
$('.cajon-lista').addEventListener('click', e => { if (e.target.closest('.recupera')) recuperar(); });

const stepper = (clave, nombre) => `<div class="paso"><button type="button" data-clave="${clave}" data-d="-1" aria-label="Quitar ${nombre}">−</button><b aria-live="polite">${pedido[clave]}</b><button type="button" data-clave="${clave}" data-d="1" aria-label="Agregar otro: ${nombre}">+</button></div>`;
function pintar() {
  const foco = document.activeElement?.dataset?.clave && [document.activeElement.dataset.clave, document.activeElement.dataset.d, document.activeElement.closest('.cajon, .cantidad, .resumen')];
  $$('.cuenta').forEach(c => { c.textContent = piezas(); c.classList.toggle('llena', piezas() > 0); });
  $$('.cantidad').forEach(c => {
    const p = PRODUCTOS.find(x => x.id === c.dataset.producto), caja = c.closest('.producto, .arma'), arma = c.closest('.arma');
    const o = (caja && $('.tamanos :checked', caja)?.value) || 0;
    const s = arma ? $(`[name="s-${p.id}"]:checked`, arma)?.value : (caja || c.parentNode).querySelector('[data-sabor]')?.value || 0;
    const marcadas = q => caja ? $$(q, caja).map(i => i.value).join('.') : '';
    const t = arma ? marcadas('[name=top]:checked') : '', x = marcadas('[data-extra]:checked'), clave = `${p.id}~${o}~${s}~${t}~${x}`;
    if (caja) $('.precio', caja).textContent = pesos(p.opciones[o][1] + lista(x).length * PRECIO_EXTRA);
    const faltan = arma ? p.toppings[o] - lista(t).length : 0;
    const falta = arma && [s === undefined && (p.elige === 'Spread' ? 'un spread' : 'el chocolate'), faltan && (faltan > 1 ? `${faltan} toppings` : lista(t).length ? 'otro topping' : 'un topping')].filter(Boolean).join(' y ');
    c.innerHTML = pedido[clave] ? stepper(clave, p.nombre) : `<button class="boton" type="button" ${falta ? `data-falta="Te falta elegir ${falta}."` : `data-clave="${clave}" data-d="1"`}${c.dataset.boton ? '' : ` aria-label="Agregar ${p.nombre}"`}>${c.dataset.boton || 'Agregar'} <span aria-hidden="true">+</span></button>`;
  });
  const ls = lineas();
  const u = !ls.length && visita('ultimo');
  $('.cajon-lista').innerHTML = ls.length
    ? `<ul>${ls.map((l, i) => `<li><div><h3>${l.nombre}</h3>${l.detalle ? `<p>${l.detalle}</p>` : ''}<p>${pesos(unitario(l) * l.n)}</p></div>${stepper(l.clave, l.nombre)}
        <label class="oculto" for="nota-${i}">Nota para ${l.nombre}</label><input id="nota-${i}" data-nota="${l.clave}" maxlength="200" enterkeyhint="done" autocomplete="off" placeholder="Nota, ej. sin nuez">
        <button class="enlace" type="button" data-clave="${l.clave}" data-d="${-l.n}" aria-label="Quitar ${l.nombre} del pedido">Quitar</button></li>`).join('')}</ul>`
    : u ? `<div class="vacio"><img src="assets/svg/tabla.svg" width="151" height="114" alt=""><p role="status">${u.motivo === 'enviado' ? '<b>Tu pedido ya está escrito en WhatsApp.</b> Solo falta que toques enviar en el chat.' : 'Vaciaste tu pedido.'}</p><button class="boton recupera" type="button">${u.motivo === 'enviado' ? 'No lo mandé, recuperarlo' : 'Deshacer'}</button><a class="enlace" href="productos.html">Ver productos</a></div>`
    : `<div class="vacio"><img src="assets/svg/tabla.svg" width="151" height="114" alt=""><p>Tu tabla está vacía. Eso tiene arreglo.</p><a class="boton" href="productos.html">Ver productos ${FLECHA}</a></div>`;
  $$('[data-nota]', cajon).forEach(i => { i.value = notas[i.dataset.nota] || ''; });
  $('.cajon-pie').hidden = $('.cajon-datos').hidden = !ls.length;
  $('.cajon-total span').textContent = esEnvio(fc) ? 'Total con envío, aprox.' : 'Total aproximado';
  $('.cajon-total b').textContent = pesos(total() + (esEnvio(fc) ? ENVIO : 0));
  if (f) segunTipo();
  const r = $('.resumen');
  if (r) {
    r.hidden = !ls.length;
    r.innerHTML = `<p><b>${piezas()} ${piezas() === 1 ? 'producto' : 'productos'} en tu pedido</b>, ${pesos(total() + (esEnvio(f) ? ENVIO : 0))} aprox.${esEnvio(f) ? ' con envío' : ''}</p><button type="button" class="enlace">Revisar</button>`;
    $('button', r).onclick = () => cajon.showModal();
  }
  if (foco && foco[2]?.isConnected) ($(`[data-clave="${foco[0]}"][data-d="${foco[1]}"]`, foco[2]) || $('[data-clave]', foco[2]) || (cajon.open && $('.cierra', cajon)))?.focus();
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-clave]');
  if (b) cambiar(b.dataset.clave, +b.dataset.d);
  const x = e.target.closest('[data-falta]');
  if (x) { const m = $('.error', x.closest('.arma')); m.textContent = x.dataset.falta; m.hidden = false; }
});
document.addEventListener('change', e => { if (e.target.matches('[data-sabor], .tamanos input, .arma input, [data-extra]')) pintar(); });
addEventListener('storage', () => { leer(); pintar(); });
addEventListener('pageshow', () => { leer(); pintar(); });

const marcar = (campo, mal) => { campo.setAttribute('aria-invalid', mal); document.getElementById('e-' + campo.id).hidden = !mal; return mal; };
fc.addEventListener('submit', e => {
  e.preventDefault();
  if (!piezas()) return;
  const falta = revisar(fc), { comentario, fecha } = fc.elements;
  if (falta) return falta.focus();
  enlazar(mensaje(fc, 'Quiero hacer un pedido.', comentario.value), fc, () => vaciar('enviado', comentario.value, fecha.value));
});

// ---------- Menú en celular ----------
const boton = $('.barra-boton'), nav = $('.barra-nav');
const abrir = si => { nav.classList.toggle('abierta', si); boton.setAttribute('aria-expanded', si); boton.setAttribute('aria-label', si ? 'Cerrar navegación' : 'Abrir navegación'); $('path', boton).setAttribute('d', si ? 'M6 6l12 12M18 6L6 18' : 'M4 6.500h16M4 12h16M4 17.500h16'); };
boton.addEventListener('click', () => abrir(!nav.classList.contains('abierta')));
nav.addEventListener('click', e => e.target.closest('a') && abrir(false));
document.addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('abierta')) { abrir(false); boton.focus(); } });

// ---------- Tablas por número de personas ----------
$$('[role=tablist]').forEach(lista => {
  const tabs = $$('[role=tab]', lista);
  const elegir = (tab, foco) => {
    tabs.forEach(t => {
      const si = t === tab;
      t.setAttribute('aria-selected', si); t.tabIndex = si ? 0 : -1;
      document.getElementById(t.getAttribute('aria-controls')).hidden = !si;
    });
    if (foco) tab.focus();
  };
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => elegir(t));
    t.addEventListener('keydown', e => {
      const n = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key];
      if (n === undefined) return;
      e.preventDefault(); elegir(tabs[(n + tabs.length) % tabs.length], true);
    });
  });
  elegir(tabs.find(t => t.getAttribute('aria-selected') === 'true'));
});

// ---------- Galería con flechas ----------
const tira = $('.tira');
if (tira) {
  const bs = $$('[data-mueve]');
  const topes = () => { bs[0].disabled = tira.scrollLeft < 8; bs[1].disabled = tira.scrollLeft > tira.scrollWidth - tira.clientWidth - 8; };
  bs.forEach(b => b.addEventListener('click', () => tira.scrollBy({ left: b.dataset.mueve * tira.clientWidth * .6, behavior: quieto ? 'auto' : 'smooth' })));
  // Arrastrar con el mouse (en celular ya funciona con el dedo)
  let desde = null;
  tira.addEventListener('dragstart', e => e.preventDefault());
  tira.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse' && e.button === 0) desde = [e.clientX, tira.scrollLeft]; });
  addEventListener('pointermove', e => { if (desde) { tira.classList.add('arrastra'); tira.scrollLeft = desde[1] - (e.clientX - desde[0]); } });
  ['pointerup', 'pointercancel', 'blur'].forEach(t => addEventListener(t, () => { desde = null; tira.classList.remove('arrastra'); }));
  tira.addEventListener('scroll', topes, { passive: true }); addEventListener('resize', topes); topes();
}

// ---------- Formulario ----------
if (f) {
  $$('[data-tipo]').forEach(a => a.addEventListener('click', () => { f.tipo.value = a.dataset.tipo; segunTipo(); }));
  vigilar(f);
  f.addEventListener('submit', e => {
    e.preventDefault();
    const falta = revisar(f), conPedido = piezas() > 0;
    if (falta) return falta.focus();
    const extra = [`*Me interesa:* ${f.tipo.value}`, f.personas.value && `*Personas:* ${f.personas.value}`, !$('#campo-lugar').hidden && f.lugar.value.trim() && `*Lugar:* ${f.lugar.value.trim()}`];
    enlazar(mensaje(f, 'Les escribo desde su página.', f.detalle.value, extra), f, () => {
      if (conPedido) { vaciar('enviado', f.detalle.value, f.fecha.value); f.detalle.value = ''; }
    });
  });
}

// ---------- Encabezado: invertido arriba, simple al bajar ----------
const barra = $('.barra');
const alBajar = () => barra.classList.toggle('simple', scrollY > 60);
addEventListener('scroll', alBajar, { passive: true }); alBajar();

// ---------- Fotos de fondo que van pasando (Eventos) ----------
const pases = $('.pases');
if (pases && pases.children.length > 1) {
  const fotos = [...pases.children], SEGUNDOS = 5;
  pases.insertAdjacentHTML('afterend', `<div class="puntos" role="group" aria-label="Fotos de eventos">${fotos.map((_, i) => `<button type="button" aria-label="Foto ${i + 1} de ${fotos.length}"></button>`).join('')}<button type="button" class="pausa"></button></div>`);
  const puntos = $$('.puntos button:not(.pausa)'), pausa = $('.pausa');
  let n = 0, anda = !quieto, visible = false, reloj;
  const mostrar = i => {
    n = (i + fotos.length) % fotos.length;
    fotos.forEach((f, k) => { f.classList.toggle('activa', k === n); f.setAttribute('aria-hidden', k !== n); });
    puntos.forEach((b, k) => b.setAttribute('aria-current', k === n));
    fotos[(n + 1) % fotos.length].loading = 'eager';
  };
  const correr = () => {
    clearInterval(reloj);
    if (anda && visible) reloj = setInterval(() => mostrar(n + 1), SEGUNDOS * 1000);
    pausa.setAttribute('aria-label', anda ? 'Pausar fotos' : 'Pasar fotos solas');
    pausa.innerHTML = `<svg class="icono" viewBox="0 0 24 24" aria-hidden="true"><path d="${anda ? 'M9 6v12M15 6v12' : 'M8 5.500v13l10-6.500z'}"/></svg>`;
  };
  puntos.forEach((b, i) => b.addEventListener('click', () => { mostrar(i); correr(); }));
  pausa.addEventListener('click', () => { anda = !anda; correr(); });
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; correr(); }).observe(pases);
  mostrar(0); correr();
}

// ---------- Movimiento ----------
if (!quieto) {
  const ver = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('visto'); ver.unobserve(e.target); } }), { threshold: .15 });
  $$('.entra').forEach(x => ver.observe(x));
  document.documentElement.classList.add('anima');
  const tp = $('.liston textPath'), liston = $('.liston');
  if (tp) {
    let x = 0, antes = 0, corre = false, pausa = false;
    const vuelta = tp.getComputedTextLength() / 3;
    const paso = t => { if (!corre) return; if (!pausa) x = (x + Math.min(50, t - antes) * .045) % vuelta; antes = t; tp.setAttribute('startOffset', -x); requestAnimationFrame(paso); };
    new IntersectionObserver(([e]) => { if (e.isIntersecting && !corre) { corre = true; antes = performance.now(); requestAnimationFrame(paso); } else if (!e.isIntersecting) corre = false; }).observe(liston);
    liston.addEventListener('pointerenter', () => pausa = true); liston.addEventListener('pointerleave', () => pausa = false);
  }
  const conf = $('.confeti');
  if (conf) {
    conf.innerHTML = Array.from({ length: 26 }, (_, i) => `<i style="left:${(i * 37) % 100}%;--c:${['#ecb6b6', '#dcd286', '#ef7e81', '#fef5e6'][i % 4]};--t:${5 + i % 5}s;--r:${(i * 53) % 9 / -1}s;--g:${i % 2 ? 1 : -1}"${i % 3 ? '' : ' class="cora"'}></i>`).join('');
    new IntersectionObserver(([e]) => conf.classList.toggle('cae', e.isIntersecting)).observe(conf);
  }
}
const arriba = $('.arriba');
const subir = () => arriba.classList.toggle('sale', scrollY > innerHeight * .9);
addEventListener('scroll', subir, { passive: true }); subir();

// ---------- Instagram en vivo (opcional, con behold.so) ----------
if (INSTAGRAM_FEED && $('.insta-fotos')) {
  fetch(INSTAGRAM_FEED).then(r => r.json()).then(j => {
    const posts = (j.posts || j).slice(0, 6);
    if (!posts.length) return;
    $('.insta-fotos').replaceChildren(...posts.map(p => {
      const li = document.createElement('li'), a = document.createElement('a'), i = new Image();
      a.href = p.permalink; a.target = '_blank'; a.rel = 'noopener'; i.loading = 'lazy';
      i.src = p.sizes?.medium?.mediaUrl || p.thumbnailUrl || p.mediaUrl; i.alt = (p.prunedCaption || p.caption || 'Publicación de Mar de Amor').slice(0, 120);
      a.append(i); li.append(a); return li;
    }));
  }).catch(() => {});  // si falla, se quedan las fotos fijas
}
leer(); pintar();
