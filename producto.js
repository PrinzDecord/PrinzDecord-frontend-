(() => {
  const main = document.getElementById('main');
  const params = new URLSearchParams(location.search);
  const product = productos.find(item => item.id === params.get('id'));
  const editing = params.get('editar');
  const item = editing && Cotizacion.read().find(i => i.uid === editing && i.id === product?.id);
  const returnLink = '<a class="btn" href="index.html#productos">Explorar productos ' + icon('arrow') + '</a>';

  if (!product || (editing && !item)) {
    main.innerHTML = `<div class="pd-empty">
      ${icon('bag')}
      <h1>${product ? 'Esta selección ya no está en tu lista.' : 'No encontramos este producto.'}</h1>
      ${product ? '<a class="btn" href="carrito.html">Revisar mi lista</a>' : returnLink}
    </div>`;
    return;
  }
  const { id, nombre, categoria, foto, descripcion, detalle } = product;
  const preselected = params.get('tono');
  const config = item?.opciones || (Object.hasOwn(Cotizacion.colorsFor(id), preselected) ? { tono: preselected } : {});
  document.title = nombre + ' | PrinzDecor';
  document.querySelector('meta[name="description"]').content = nombre + '. ' + (descripcion || detalle) + ' Cotiza con PrinzDecor por WhatsApp.';
  const count = item?.cantidad || 1;
  const fixed = Number.isFinite(product.precio) && product.precio >= 0;
  const complements = {
    'cocina-melamina': ['roller-screen','estores-plegables'],
    'closet-melamina': ['roller-blackout-screen','ripple-fold'],
    'motor-cortinas': ['ripple-fold','barra-acero'],
    'motor-tubular-roller': ['roller-duo','roller-screen'],
    'alfombras': ['ripple-fold','estores-plegables'],
    'papel-tapiz': ['closet-melamina','barra-acero'],
    'puerta-ducha': ['roller-screen','cocina-melamina','closet-melamina'],
    'toldo-aland': ['roller-screen','roller-duo','motor-tubular-roller']
  };
  const suggestions = complements[id] || (categoria === 'Roller' ? ['motor-tubular-roller'] : ['motor-cortinas']);
  const priority = p => p.categoria === categoria ? 2 : suggestions.includes(p.id) ? 1 : 0;
  const related = productos.filter(p => p.id !== id)
    .sort((a, b) => priority(b) - priority(a)).slice(0, 3);

  const swatches = Cotizacion.hasColor(id) ? `
    <fieldset class="pd-colors">
      <legend>Tono de preferencia <span id="pd-tone" aria-live="polite">${config.tono || 'Por definir'}</span></legend>
      <div>
        ${[['', 'transparent'], ...Object.entries(Cotizacion.colorsFor(id))].map(([color, code]) => `
          <label title="${color || 'Por definir'}">
            <input type="radio" name="tono" value="${color}" aria-label="${color || 'Por definir'}"
              ${color === (config.tono || '') ? 'checked' : ''}>
            <span style="--tone:${code}" class="${color ? '' : 'pd-no-tone'}"></span>
          </label>`).join('')}
      </div>
    </fieldset>` : '';

  const melamina = categoria === 'Melamina';
  const asesorias = [
    ['M4 11 12 4l8 7M6 10v10h12V10M10 20v-6h4v6', 'Visita al espacio', 'Acordamos contigo el lugar y la fecha de la visita.'],
    ['M2 16 16 2l6 6L8 22ZM6 12l2.5 2.5M9 9l1.5 1.5M12 6l2.5 2.5', 'Toma de medidas', 'Nuestro equipo mide el ambiente y revisa los puntos de instalación.'],
    ['M12 2 2 7l10 5 10-5-10-5ZM2 12l10 5 10-5M2 17l10 5 10-5', 'Materiales', melamina ? 'Comparamos tonos, vetas y herrajes para el uso diario.' : 'Revisamos los acabados y las opciones disponibles para tu ambiente.'],
    ['M12 11a4 4 0 1 0 0-8 4 4 0 1 0 0 8ZM4 21a8 7 0 1 1 16 0', 'Asesoría personal', melamina ? 'Definimos cómo distribuir los módulos según lo que necesitas guardar.' : 'Te orientamos según el uso del espacio y el estilo que buscas.'],
    ['M5 3h10l4 4v14H5zM14 3v5h5M9 12h6M9 16h4', 'Cotización', 'Detallamos el precio y qué incluye la propuesta.'],
    ['M4 4h16v12H9l-5 4V4zM8 8h8M8 12h5', 'Por WhatsApp', 'Resolvemos tus dudas y coordinamos los siguientes pasos.']
  ];

  const back = item ? 'carrito.html' : 'index.html#productos';
  main.innerHTML = `
    <a class="pd-back" href="${back}">${icon('back')} ${item ? 'Volver a mi lista' : 'Todos los productos'}</a>
    <section class="pd-split" aria-labelledby="pd-name">
      <figure class="pd-photo">
        <div>
          <img src="${foto}" alt="${nombre}" fetchpriority="high">
          <button type="button" class="pd-fav round" data-fav="${id}" aria-label="Guardar ${nombre}">${icon('heart')}</button>
          <button type="button" class="btn light pd-3d" data-model="${id}">${icon('cube')} Ver en 3D</button>
          <button type="button" class="round pd-zoom" aria-label="Ampliar la imagen">${icon('zoom')}</button>
        </div>
      </figure>
      <div class="pd-info">
        <p class="eyebrow">${categoria}${item ? ' · Editar selección' : ''}</p>
        <h1 id="pd-name">${nombre}</h1>
        <p class="pd-description">${descripcion || detalle}</p>
        <p class="pd-price">${textoPrecio(product)}${fixed ? ' por unidad' : ''}</p>
        <form id="pd-order" data-product="${id}">
          ${swatches}
          <label class="pd-room">Ambiente
            <span>
              <select name="ambiente">
                <option value="">Por definir</option>
                ${Cotizacion.rooms.map(room =>
                  `<option ${room === config.ambiente ? 'selected' : ''}>${room}</option>`).join('')}
              </select>${icon('down')}
            </span>
          </label>
          <div class="pd-cta">
            <div class="pd-qty">
              <button type="button" aria-label="Reducir cantidad" data-step="-1">${icon('minus')}</button>
              <input name="cantidad" aria-label="Cantidad" type="number" inputmode="numeric" min="1" max="99" value="${count}" required>
              <button type="button" aria-label="Aumentar cantidad" data-step="1">${icon('plus')}</button>
            </div>
            <button type="submit" class="btn">${item ? 'Guardar cambios ' + icon('check') : 'Agregar para cotizar ' + icon('bag')}</button>
          </div>
          <div class="pd-status" role="status"></div>
          <div class="pd-footnote">${icon('ruler')}<p>Nosotros tomamos las medidas durante la visita. ${swatches ? 'Confirmamos el acabado y el tono disponibles antes de cotizar.' : 'Revisamos contigo las opciones de instalación.'}</p></div>
        </form>
      </div>
    </section>
    <section class="pd-care" aria-labelledby="pd-help">
      <img src="assets/muestras.webp" alt="Muestras de madera, piedra y tejidos para elegir los acabados" loading="lazy">
      <div class="pd-care-body">
        <p class="eyebrow">Desde la primera consulta</p>
        <h2 id="pd-help">¿Cómo te <em>acompañamos?</em></h2>
        <ul>${asesorias.map(([path, title, copy]) => `<li>
          <svg viewBox="0 0 24 24" width="28" height="28" fill="none" aria-hidden="true" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="${path}"/></svg>
          <strong>${title}</strong><p>${copy}</p>
        </li>`).join('')}</ul>
        <button type="button" class="text-link" data-visit>Coordinar una visita ${icon('upRight')}</button>
      </div>
    </section>
    ${related.length ? `<section class="pd-related">
      <p class="eyebrow">Más de la colección</p>
      <h2>También te puede <em>interesar.</em></h2>
      <div class="product-grid">${related.map(p => productCard(p)).join('')}</div>
    </section>` : ''}
    <dialog class="pd-view" aria-label="Detalle de ${nombre}">
      <button type="button" class="round pd-view-close" aria-label="Cerrar imagen" autofocus>${icon('close')}</button>
      <div class="pd-pan">
        <button type="button" class="pd-magnify" aria-label="Acercar imagen" aria-pressed="false">
          <img src="${foto}" alt="${nombre}">
        </button>
      </div>
    </dialog>`;
  syncFavs();

  const form = document.getElementById('pd-order');
  const status = form.querySelector('.pd-status');
  const { cantidad } = form.elements;
  function updateForm() {
    status.replaceChildren();
    form.querySelector('[data-step="-1"]').disabled = cantidad.valueAsNumber <= 1;
    form.querySelector('[data-step="1"]').disabled = cantidad.valueAsNumber >= 99;
    if (form.elements.tono) {
      form.querySelector('#pd-tone').textContent = form.elements.tono.value || 'Por definir';
    }
  }
  form.addEventListener('input', updateForm);
  form.querySelectorAll('[data-step]').forEach(button => {
    button.addEventListener('click', () => {
      cantidad.value = Math.min(99, Math.max(1, (parseInt(cantidad.value, 10) || 0) + Number(button.dataset.step)));
      updateForm();
    });
  });
  window.addEventListener('modelo:tono', event => {
    if (event.detail?.id !== id || !form.elements.tono) return;
    form.elements.tono.value = event.detail.tono;
    updateForm();
  });
  updateForm();

  form.addEventListener('submit', event => {
    event.preventDefault();
    const success = Cotizacion.add(id, Cotizacion.currentOptions(id), cantidad.valueAsNumber, item?.uid);
    if (!success) {
      status.textContent = item && !Cotizacion.read().some(i => i.uid === item.uid)
        ? 'Esta selección ya no está en tu lista.'
        : 'El máximo por combinación es de 99 unidades. Revisa la cantidad en tu lista.';
      return;
    }
    if (item && Local.canPersist()) {
      location.replace('carrito.html');
      return;
    }
    if (!item) Cotizacion.flyToBag(event.submitter || form.querySelector('[type="submit"]'), id);
    if (!Local.canPersist()) {
      status.textContent = 'El navegador bloqueó el guardado. Copia tu selección antes de salir de esta página.';
      const summary = document.createElement('textarea');
      summary.setAttribute('aria-label', 'Selección para copiar');
      summary.readOnly = true;
      summary.value = Cotizacion.message();
      status.append(summary);
      return;
    }
    status.innerHTML = `${icon('check')} Se agregó a tu lista. <a href="carrito.html">Ver mi lista ${icon('arrow')}</a>`;
    if (status.getBoundingClientRect().bottom > innerHeight) {
      status.replaceChildren();
      toast('Producto añadido a tu cotización.', true);
    }
  });

  const dialog = main.querySelector('.pd-view');
  const pan = dialog.querySelector('.pd-pan');
  const magnify = dialog.querySelector('.pd-magnify');
  main.querySelector('.pd-zoom').addEventListener('click', () => dialog.showModal());
  dialog.querySelector('.pd-view-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target === dialog || event.target === pan) dialog.close();
  });
  dialog.addEventListener('close', () => {
    magnify.setAttribute('aria-pressed', 'false');
    magnify.setAttribute('aria-label', 'Acercar imagen');
  });
  magnify.addEventListener('click', event => {
    const zoomIn = magnify.getAttribute('aria-pressed') !== 'true';
    const rect = magnify.getBoundingClientRect();
    const x = event.detail ? (event.clientX - rect.left) / rect.width : 0.5;
    const y = event.detail ? (event.clientY - rect.top) / rect.height : 0.5;
    magnify.setAttribute('aria-pressed', String(zoomIn));
    magnify.setAttribute('aria-label', zoomIn ? 'Alejar imagen' : 'Acercar imagen');
    pan.scrollTo(x * magnify.offsetWidth - pan.clientWidth / 2, y * magnify.offsetHeight - pan.clientHeight / 2);
  });
})();

