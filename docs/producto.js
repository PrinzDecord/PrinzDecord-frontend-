const selectedId = new URLSearchParams(window.location.search).get('id');
const selected = productos.find(product => product.id === selectedId);
const detailMain = document.getElementById('detail-main');
if (!selected) {
  detailMain.innerHTML = '<div class="detail-not-found"><p>Producto no encontrado.</p><a href="index.html#productos">Volver al catálogo →</a></div>';
} else {
  document.title = selected.nombre + ' | PrinzDecor';
  const benefits = [
    { icon: '<path d="M4 11 12 4l8 7M6 10v10h12V10M10 20v-6h4v6"/>', title: 'Visita gratuita', description: 'Coordinamos una visita a domicilio.' },
    { icon: '<rect x="4" y="4" width="7" height="7" rx="1"/><rect x="13" y="4" width="7" height="7" rx="1"/><rect x="4" y="13" width="7" height="7" rx="1"/><rect x="13" y="13" width="7" height="7" rx="1"/>', title: 'Materiales', description: 'Te ayudamos a elegir las opciones.' },
    { icon: '<path d="M12 20s7-4.7 7-10a7 7 0 1 0-14 0c0 5.3 7 10 7 10Z"/><circle cx="12" cy="10" r="2"/>', title: 'Atención en Lima', description: 'Asesoría coordinada en Lima.' },
    { icon: '<path d="M5 4h14v16H5zM8 8h8M8 12h8M8 16h5"/>', title: 'Cotización', description: 'Consulta el precio de tu proyecto.' },
    { icon: '<circle cx="12" cy="8" r="3"/><path d="M5 20c.6-4 3-6 7-6s6.4 2 7 6"/>', title: 'Asesoría personal', description: 'Cuéntanos sobre tu ambiente.' },
    { icon: '<path d="M4 5h16v11H9l-5 4V5zM8 9h8M8 12h5"/>', title: 'Por WhatsApp', description: 'Conversa directamente con nosotros.' }
  ];
  detailMain.innerHTML = `
    <section class="product-feature-hero" aria-labelledby="product-title">
      <img class="product-feature-bg" src="${selected.foto}" data-alternativa="${selected.fotoAlternativa || ''}" alt="Imagen referencial de ${selected.nombre}">
      <div class="product-feature-shade"></div>
      <div class="product-feature-content site-wrap"><a class="product-return" href="index.html#productos">← Volver a productos</a><p class="product-feature-kicker">${selected.categoria} · PRINZDECOR</p><h1 id="product-title">${selected.nombre}</h1><p class="product-feature-summary">${selected.detalle}</p><div class="product-feature-actions"><button class="product-add" type="button" data-add-product="${selected.id}">Agregar a mi lista <span aria-hidden="true">+</span></button><a href="carrito.html">Ver mi lista ↗</a></div></div>
      <span class="product-image-label">Imagen referencial</span>
    </section>
    <div class="site-wrap product-overlap"><section class="product-fact-strip" aria-label="Datos del producto"><div><small>Categoría</small><strong>${selected.categoria}</strong></div><div><small>Información</small><strong>${selected.detalle}</strong></div><div><small>Precio</small><strong>${textoPrecio(selected)}</strong></div><div><small>Atención</small><strong>Visita gratuita en Lima</strong></div></section></div>
    <section class="product-benefits"><div class="site-wrap product-benefits-grid"><div class="product-benefit-art"><img src="${selected.foto}" data-alternativa="${selected.fotoAlternativa || ''}" alt="Imagen referencial de ${selected.nombre}" loading="lazy"><span class="product-benefit-image-note">IMAGEN REFERENCIAL</span></div><div class="product-benefit-content"><p class="catalog-kicker">UNA SOLUCIÓN PENSADA PARA TI</p><h2>¿Cómo te acompañamos<br>con <em>${selected.nombre}</em>?</h2><div class="product-benefit-list">${benefits.map(benefit => `<div class="product-benefit"><svg viewBox="0 0 24 24" aria-hidden="true">${benefit.icon}</svg><strong>${benefit.title}</strong><p>${benefit.description}</p></div>`).join('')}</div></div></div></section>
    <section class="product-config-section" aria-labelledby="product-config-title"><div class="site-wrap product-config-layout"><figure class="product-config-visual"><div class="product-config-image" data-future-3d><img src="${selected.foto}" data-alternativa="${selected.fotoAlternativa || ''}" alt="Imagen referencial de ${selected.nombre}" loading="lazy"></div><figcaption>Imagen referencial · vista 3D próximamente</figcaption></figure><div class="product-config-details"><p class="catalog-kicker">CONOCE TU PRODUCTO</p><h2 id="product-config-title">Descubre <span>${selected.nombre}</span></h2><p class="product-config-intro">Prueba cómo se organizarán las opciones de este producto.</p><p class="product-config-demo-label">Opciones de demostración · disponibilidad por confirmar</p><form class="product-options" data-product-options><fieldset><legend>Color <small>· ejemplo</small></legend><div class="product-option-row"><label class="product-color-option"><input type="radio" name="color" value="Blanco" checked><span class="product-swatch product-swatch-white" aria-hidden="true"></span><span>Blanco</span></label><label class="product-color-option"><input type="radio" name="color" value="Beige"><span class="product-swatch product-swatch-beige" aria-hidden="true"></span><span>Beige</span></label><label class="product-color-option"><input type="radio" name="color" value="Gris"><span class="product-swatch product-swatch-gray" aria-hidden="true"></span><span>Gris</span></label></div></fieldset><fieldset><legend>Tipo <small>· ejemplo</small></legend><div class="product-option-row"><label class="product-choice"><input type="radio" name="tipo" value="Tipo 1" checked><span>Tipo 1</span></label><label class="product-choice"><input type="radio" name="tipo" value="Tipo 2"><span>Tipo 2</span></label></div></fieldset><fieldset><legend>Material <small>· ejemplo</small></legend><div class="product-option-row"><label class="product-choice"><input type="radio" name="material" value="Material 1" checked><span>Material 1</span></label><label class="product-choice"><input type="radio" name="material" value="Material 2"><span>Material 2</span></label></div></fieldset><p class="product-selection" data-product-selection aria-live="polite">Selección de prueba: Blanco · Tipo 1 · Material 1</p></form><p class="product-config-note">La imagen es referencial y no cambia todavía. Las opciones de prueba no se envían a la cotización. Cuando incorpores el modelo 3D y el catálogo real, se podrán conectar las selecciones con sus variantes.</p></div></div></section>
    <section class="product-inspiration site-wrap"><div class="product-inspiration-heading"><div><p class="catalog-kicker">INSPIRACIÓN</p><h2>Imagina tu espacio.</h2></div><p>Las fotografías son referenciales y se actualizarán con las imágenes de PrinzDecor.</p></div><div class="product-inspiration-grid"><img src="https://images.unsplash.com/photo-1615471618985-97108e2ba478?auto=format&fit=crop&w=1100&q=85" alt="Sala con cortinas, imagen referencial" loading="lazy"><img src="https://images.unsplash.com/photo-1757382546725-8d22975962b4?auto=format&fit=crop&w=1100&q=85" alt="Interior luminoso, imagen referencial" loading="lazy"></div></section>
`;
  gestionarImagenes(detailMain);
  const optionsForm = detailMain.querySelector('[data-product-options]');
  const selectionSummary = detailMain.querySelector('[data-product-selection]');
  optionsForm.addEventListener('change', () => {
    const values = new FormData(optionsForm);
    const config = { productId: selected.id, color: values.get('color'), tipo: values.get('tipo'), material: values.get('material') };
    selectionSummary.textContent = `Selección de prueba: ${config.color} · ${config.tipo} · ${config.material}`;
    // Cuando exista el visor 3D, puede escuchar este evento y actualizar el modelo.
    window.dispatchEvent(new CustomEvent('prinzdecor:config-change', { detail: config }));
  });
}
