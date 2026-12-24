(() => {
  const main = document.getElementById('main');
  main.innerHTML = `
    <a class="pd-back" href="index.html#productos">${icon('back')} Seguir explorando</a>
    <div class="pd-cart-head">
      <h1>Mi <em>cotización.</em></h1>
      <p aria-live="polite" id="pd-total"></p>
    </div>
    <div class="pd-undo" role="status"></div>
    <div class="pd-basket">
      <div id="pd-items"></div>
      <aside class="pd-summary" aria-labelledby="pd-summary-title">
        <h2 id="pd-summary-title">Tu solicitud</h2>
        <p>Cuéntanos dónde está tu proyecto y qué deseas renovar. Coordinamos la visita y la toma de medidas por WhatsApp.</p>
        <div class="pd-subtotal"></div>
        <label for="pd-notes">Notas del proyecto <small>Opcional</small></label>
        <textarea rows="3" id="pd-notes" maxlength="400" placeholder="Ej. Quiero renovar mi cocina en San Borja y ganar espacio para guardar la vajilla."></textarea>
        <p class="pd-to-print"></p>
        <details class="pd-preview">
          <summary>Revisar mensaje ${icon('plus')}</summary>
          <textarea readonly rows="9" aria-label="Mensaje para WhatsApp"></textarea>
        </details>
        <a class="btn pd-send" target="_blank" rel="noopener noreferrer">${icon('whatsapp')} Cotizar por WhatsApp</a>
        <p class="pd-explain">Se abrirá un borrador en WhatsApp. Tú decides cuándo enviarlo.</p>
        <div class="pd-share">
          <button type="button" id="pd-copy">${icon('copy')} Copiar</button>
          <button type="button" id="pd-print">${icon('print')} Imprimir</button>
        </div>
      </aside>
    </div>`;
  const list = main.querySelector('#pd-items');
  const total = main.querySelector('#pd-total');
  const notes = main.querySelector('#pd-notes');
  const preview = main.querySelector('.pd-preview');
  const draft = preview.querySelector('textarea');
  const send = main.querySelector('.pd-send');
  const undo = main.querySelector('.pd-undo');

  function updateMessage() {
    const note = notes.value.trim();
    draft.value = Cotizacion.message(note);
    main.querySelector('.pd-to-print').textContent = note;
    const url = Cotizacion.whatsappUrl(note);
    if (url) send.href = url;
    else send.removeAttribute('href');
  }
  function price(product) {
    return Number.isFinite(product.precio) && product.precio >= 0;
  }
  function row(item) {
    const { uid, producto, cantidad } = item;
    const href = 'producto.html?id=' + encodeURIComponent(producto.id);
    const details = Cotizacion.describe(item);
    return `<article class="pd-row" data-uid="${uid}">
      <a class="pd-thumb" href="${href}" aria-label="Ver ${producto.nombre}">
        <img src="${producto.foto}" alt="">
      </a>
      <div class="pd-row-info">
        <p class="eyebrow">${producto.categoria}</p>
        <h2><a href="${href}">${producto.nombre}</a></h2>
        ${details ? `<p class="pd-specs">${details}</p>` : ''}
        <p class="pd-unit">${textoPrecio(producto)}${price(producto) ? ' por unidad' : ''}</p>
        <div class="pd-row-actions">
          <div class="pd-qty">
            <button type="button" data-action="less" aria-label="Reducir cantidad de ${producto.nombre}" ${cantidad <= 1 ? 'disabled' : ''}>${icon('minus')}</button>
            <span>${cantidad}</span>
            <button type="button" data-action="more" aria-label="Aumentar cantidad de ${producto.nombre}" ${cantidad >= 99 ? 'disabled' : ''}>${icon('plus')}</button>
          </div>
          <a href="${href}&amp;editar=${uid}" aria-label="Editar ${producto.nombre}">${icon('edit')} Editar</a>
        </div>
      </div>
      <button type="button" data-action="delete" aria-label="Quitar ${producto.nombre}" title="Quitar de la lista">${icon('trash')}</button>
    </article>`;
  }
  function render() {
    const items = Cotizacion.itemsWithProducts();
    const units = items.reduce((sum, item) => sum + item.cantidad, 0);
    const known = items.filter(item => price(item.producto));
    const sum = known.reduce((n, item) => n + item.cantidad * item.producto.precio, 0);
    total.textContent = units + (units === 1 ? ' unidad' : ' unidades');
    main.classList.toggle('pd-is-empty', items.length === 0);
    list.innerHTML = items.length ? items.map(row).join('') : `
      <div class="pd-empty">
        ${icon('bag')}<h2>Tu lista está vacía.</h2>
        <p>Elige un producto y agrega tus preferencias para solicitar una cotización.</p>
        <a class="btn" href="index.html#productos">Explorar productos ${icon('arrow')}</a>
      </div>`;
    const subtotal = main.querySelector('.pd-subtotal');
    subtotal.innerHTML = known.length
      ? `<span>${items.length === known.length ? 'Total referencial' : 'Subtotal con precio'}</span><strong>${textoPrecio({ precio: sum })}</strong>`
      : '<span>Precio final</span><strong>Por cotizar</strong>';
    if (known.length && items.length !== known.length) {
      subtotal.insertAdjacentHTML('beforeend', '<small>El subtotal excluye los productos con precio por consultar.</small>');
    }
    updateMessage();
  }

  function offerUndo(item) {
    undo.innerHTML = `<span>Quitaste ${item.producto.nombre} de la lista.</span>
      <button type="button" class="text-link">Deshacer</button>
      <button type="button" aria-label="Cerrar aviso">${icon('close')}</button>`;
    const [restore, dismiss] = undo.querySelectorAll('button');
    restore.addEventListener('click', () => {
      if (Cotizacion.add(item.id, item.opciones, item.cantidad)) {
        undo.replaceChildren();
        toast('Producto recuperado.');
        list.querySelector('.pd-row:last-child a')?.focus({ preventScroll: true });
      } else toast('Revisa la cantidad. El máximo por combinación es de 99 unidades.');
    });
    dismiss.addEventListener('click', () => undo.replaceChildren());
    restore.focus({ preventScroll: true });
  }

  list.addEventListener('click', event => {
    const button = event.target.closest('[data-action]');
    if (!button) return;
    const action = button.dataset.action;
    const uid = button.closest('.pd-row').dataset.uid;
    const item = Cotizacion.itemsWithProducts().find(i => i.uid === uid);
    if (!item) return;
    if (action === 'delete') {
      Cotizacion.remove(uid);
      offerUndo(item);
      return;
    }
    Cotizacion.setQuantity(uid, item.cantidad + (action === 'more' ? 1 : -1));
    const updated = list.querySelector(`[data-uid="${uid}"]`);
    const target = updated?.querySelector(`[data-action="${action}"]:enabled`) || updated?.querySelector('.pd-qty button:enabled');
    target?.focus({ preventScroll: true });
  });
  notes.addEventListener('input', updateMessage);
  main.querySelector('#pd-print').addEventListener('click', () => window.print());
  main.querySelector('#pd-copy').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(draft.value);
      toast('Mensaje copiado.');
    } catch {
      preview.open = true;
      draft.focus();
      draft.select();
      toast('Selecciona “Copiar” o usa Ctrl + C para copiar el mensaje.');
    }
  });
  window.addEventListener('cotizacion:cambio', render);
  render();
})();
