const Cotizacion = (() => {
  const key = 'prinzdecor-lista-cotizacion-v1';
  let memory = [];
  let canPersist = true;
  function read() {
    if (!canPersist) return memory;
    try {
      const raw = localStorage.getItem(key);
      const parsed = raw ? JSON.parse(raw) : [];
      if (!Array.isArray(parsed)) return [];
      memory = parsed.filter(item => item && typeof item.id === 'string' && Number.isInteger(item.cantidad) && item.cantidad > 0 && item.cantidad <= 99 && productos.some(product => product.id === item.id));
      return memory;
    } catch { canPersist = false; return memory; }
  }
  function write(items) {
    memory = items;
    try { localStorage.setItem(key, JSON.stringify(items)); }
    catch { canPersist = false; }
    updateCounts();
    window.dispatchEvent(new Event('cotizacion:cambio'));
  }
  function updateCounts() {
    const count = read().reduce((total, item) => total + item.cantidad, 0);
    document.querySelectorAll('[data-cart-count]').forEach(el => { el.textContent = count; el.setAttribute('aria-label', count + (count === 1 ? ' producto en tu lista' : ' productos en tu lista')); });
  }
  function add(id) {
    const product = productos.find(item => item.id === id);
    if (!product) return false;
    const items = read();
    const existing = items.find(item => item.id === id);
    if (existing && existing.cantidad >= 99) { announce('La cantidad máxima por producto es 99.'); return false; }
    if (existing) existing.cantidad += 1; else items.push({ id, cantidad: 1 });
    write(items);
    announce(canPersist ? product.nombre + ' se agregó a tu lista.' : product.nombre + ' se agregó, pero tu navegador no permite guardar la lista al cambiar de página.');
    return true;
  }
  function setQuantity(id, amount) {
    const items = read();
    const item = items.find(entry => entry.id === id);
    if (!item) return;
    const quantity = Number(amount);
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 99) return;
    item.cantidad = quantity;
    write(items);
  }
  function remove(id) { write(read().filter(item => item.id !== id)); }
  function clear() { write([]); }
  function itemsWithProducts() {
    return read().map(item => ({ ...item, producto: productos.find(product => product.id === item.id) })).filter(item => item.producto);
  }
  function whatsappUrl() {
    const items = itemsWithProducts();
    if (!items.length) return '';
    const lines = items.map(item => `• ${item.producto.nombre} — cantidad: ${item.cantidad} — precio unitario: ${textoPrecio(item.producto)}`);
    const message = ['Hola PrinzDecor, quisiera solicitar una cotización para:', '', ...lines, '', 'Me gustaría recibir información y coordinar una visita gratuita.'].join('\n');
    return 'https://wa.me/51991099637?text=' + encodeURIComponent(message);
  }
  let toastTimer;
  function announce(message) {
    let toast = document.getElementById('cart-notice');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'cart-notice';
      toast.className = 'cart-notice';
      toast.setAttribute('role', 'status');
      toast.setAttribute('aria-live', 'polite');
      document.body.append(toast);
    }
    toast.textContent = message;
    toast.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('is-visible'), 3500);
  }
  // Feedback visual opcional: la lista funciona también sin animación.
  let flyTargetTimer;
  function animateAdd(button) {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || typeof Element.prototype.animate !== 'function') return;
    const card = button.closest('.catalog-card');
    const image = card ? card.querySelector('.catalog-media img') : document.querySelector('.product-feature-bg');
    const imageUsable = image && image.complete && image.naturalWidth > 0 && image.getBoundingClientRect().width > 0;
    const origin = imageUsable ? image : button;
    const rect = origin.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    let target = document.querySelector('.quote-cart-link, .detail-cart');
    let targetRect = target && target.getBoundingClientRect();
    if (!targetRect || targetRect.bottom <= 0 || targetRect.top >= window.innerHeight || targetRect.right <= 0 || targetRect.left >= window.innerWidth) {
      target = document.getElementById('cart-fly-target');
      if (!target) {
        target = document.createElement('div');
        target.id = 'cart-fly-target';
        target.className = 'cart-fly-target';
        target.setAttribute('aria-hidden', 'true');
        document.body.append(target);
      }
      target.textContent = 'Mi lista · ' + read().reduce((total, item) => total + item.cantidad, 0);
      clearTimeout(flyTargetTimer);
      flyTargetTimer = setTimeout(() => target.remove(), 2200);
      targetRect = target.getBoundingClientRect();
    }
    const thumb = document.createElement(imageUsable ? 'img' : 'span');
    thumb.className = 'cart-fly-thumbnail';
    thumb.setAttribute('aria-hidden', 'true');
    if (thumb.tagName === 'IMG') { thumb.src = image.currentSrc || image.src; thumb.alt = ''; }
    else thumb.textContent = '+';
    const size = Math.min(90, rect.width, rect.height);
    const x = Math.max(0, Math.min(window.innerWidth - size, rect.left + rect.width / 2 - size / 2));
    const y = Math.max(0, Math.min(window.innerHeight - size, rect.top + rect.height / 2 - size / 2));
    Object.assign(thumb.style, { left: x + 'px', top: y + 'px', width: size + 'px', height: size + 'px' });
    document.body.append(thumb);
    const dx = targetRect.left + targetRect.width / 2 - (x + size / 2);
    const dy = targetRect.top + targetRect.height / 2 - (y + size / 2);
    const flight = thumb.animate([
      { transform: 'translate(0,0) scale(1)', opacity: 1, offset: 0 },
      { transform: `translate(${dx * .48}px,${dy * .48 - 45}px) scale(.7)`, opacity: 1, offset: .5 },
      { transform: `translate(${dx}px,${dy}px) scale(.15)`, opacity: .1, offset: 1 }
    ], { duration: 750, easing: 'cubic-bezier(.4,0,.2,1)', fill: 'forwards' });
    flight.finished.catch(() => {}).finally(() => { thumb.remove(); target.classList.remove('cart-fly-pulse'); void target.offsetWidth; target.classList.add('cart-fly-pulse'); });
  }
  document.addEventListener('click', event => {
    const button = event.target.closest('[data-add-product]');
    if (button && add(button.dataset.addProduct)) {
      try { animateAdd(button); } catch { /* La confirmación y la lista siguen funcionando. */ }
    }
  });
  window.addEventListener('storage', event => { if (event.key === key) { updateCounts(); window.dispatchEvent(new Event('cotizacion:cambio')); } });
  updateCounts();
  return { read, add, remove, clear, setQuantity, itemsWithProducts, whatsappUrl, canPersist: () => canPersist };
})();
