const selectedId = new URLSearchParams(window.location.search).get('id');
const selected = productos.find(product => product.id === selectedId);
const detailMain = document.getElementById('detail-main');
if (!selected) {
  detailMain.innerHTML = '<div class="detail-not-found"><p>Producto no encontrado.</p><a href="index.html#productos">Volver al catálogo →</a></div>';
} else {
  document.title = selected.nombre + ' | PrinzDecor';
  const quote = 'https://wa.me/51991099637?text=' + encodeURIComponent('Hola PrinzDecor, quisiera solicitar una cotización para ' + selected.nombre + '.');
  detailMain.innerHTML = `<div class="detail-wrap"><div class="detail-breadcrumb"><a href="index.html#productos">Productos</a><span>/</span><span>${selected.nombre}</span></div><section class="detail-hero"><div class="detail-picture"><img src="${selected.foto}" data-alternativa="${selected.fotoAlternativa}" alt="Imagen referencial de ${selected.nombre}"><span class="detail-picture-note">Imagen referencial</span></div><div class="detail-copy"><p class="catalog-kicker">${selected.categoria}</p><h1>${selected.nombre}</h1><p>${selected.detalle}</p><a class="detail-quote" href="${quote}" target="_blank" rel="noopener noreferrer">Solicitar cotización <span aria-hidden="true">↗</span></a><a class="detail-secondary" href="index.html#productos">← Ver todos los productos</a></div></section><section class="detail-facts" aria-label="Información del producto"><div><small>Categoría</small><strong>${selected.categoria}</strong></div><div><small>Información</small><strong>${selected.detalle}</strong></div><div><small>Precio</small><strong>A cotizar</strong></div><div><small>Atención</small><strong>Visita gratuita en Lima</strong></div></section><section class="detail-help"><p class="catalog-kicker">ASESORÍA A DOMICILIO</p><h2>Lo elegimos contigo.</h2><p>Agenda una visita gratuita para conversar sobre tu espacio, revisar materiales y solicitar tu cotización.</p><a href="${quote}" target="_blank" rel="noopener noreferrer">Consultar por WhatsApp ↗</a></section></div>`;
  gestionarImagenes(detailMain);
}
