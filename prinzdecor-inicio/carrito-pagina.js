const cartItems = document.getElementById('cart-items');
const cartSend = document.getElementById('cart-send');
const cartHeadingCount = document.getElementById('cart-heading-count');
function renderCart() {
  const items = Cotizacion.itemsWithProducts();
  const total = items.reduce((sum, item) => sum + item.cantidad, 0);
  cartHeadingCount.textContent = total + (total === 1 ? ' producto' : ' productos');
  const url = Cotizacion.whatsappUrl();
  cartSend.setAttribute('aria-disabled', String(!url));
  if (url) cartSend.href = url; else cartSend.removeAttribute('href');
  document.getElementById('cart-storage-warning').hidden = Cotizacion.canPersist();
  if (!items.length) {
    cartItems.innerHTML = '<div class="cart-empty"><span class="cart-empty-icon" aria-hidden="true">＋</span><h2>Tu lista está vacía.</h2><p>Explora el catálogo y agrega los productos que te gusten.</p><a href="index.html#productos">Explorar productos ↗</a></div>';
    return;
  }
  cartItems.innerHTML = items.map(item => `<article class="cart-item"><a class="cart-item-image" href="producto.html?id=${encodeURIComponent(item.id)}"><img src="${item.producto.foto}" data-alternativa="${item.producto.fotoAlternativa || ''}" alt="" loading="lazy"></a><div class="cart-item-copy"><p>${item.producto.categoria}</p><h2><a href="producto.html?id=${encodeURIComponent(item.id)}">${item.producto.nombre}</a></h2><span>${item.producto.detalle}</span><strong class="cart-item-price">${textoPrecio(item.producto)}${tienePrecioFijo(item.producto) ? " por unidad" : ""}</strong><div class="cart-item-bottom"><div class="quantity-control" aria-label="Cantidad de ${item.producto.nombre}"><button type="button" data-decrease="${item.id}" aria-label="Reducir cantidad de ${item.producto.nombre}" ${item.cantidad === 1 ? 'disabled' : ''}>−</button><span aria-live="polite">${item.cantidad}</span><button type="button" data-increase="${item.id}" aria-label="Aumentar cantidad de ${item.producto.nombre}" ${item.cantidad === 99 ? 'disabled' : ''}>+</button></div><button class="remove-item" type="button" data-remove="${item.id}" aria-label="Quitar ${item.producto.nombre} de la lista">Quitar</button></div></div></article>`).join('');
  gestionarImagenes(cartItems);
}
cartItems.addEventListener('click', event => {
  const minus = event.target.closest('[data-decrease]');
  const plus = event.target.closest('[data-increase]');
  const remove = event.target.closest('[data-remove]');
  const button = minus || plus || remove;
  if (!button) return;
  const id = button.dataset.decrease || button.dataset.increase || button.dataset.remove;
  const item = Cotizacion.read().find(entry => entry.id === id);
  if (!item) return;
  if (remove) Cotizacion.remove(id);
  else Cotizacion.setQuantity(id, item.cantidad + (plus ? 1 : -1));
  const nextButton = cartItems.querySelector(`[${plus ? 'data-increase' : minus ? 'data-decrease' : 'data-remove'}="${id}"]`);
  if (nextButton && !nextButton.disabled) nextButton.focus(); else cartItems.querySelector('a, button:not(:disabled)')?.focus();
});
window.addEventListener('cotizacion:cambio', renderCart);
renderCart();
