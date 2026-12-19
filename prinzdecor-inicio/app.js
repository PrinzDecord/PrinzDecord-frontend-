const menuButton = document.getElementById('menu-button');
const menu = document.getElementById('menu');
const closeButton = document.getElementById('drawer-close');
const backdrop = document.getElementById('menu-backdrop');
const headerInner = document.querySelector('.header-inner');
const pageContent = document.getElementById('inicio');
const whatsapp = document.querySelector('.whatsapp');
function setMenu(open, returnFocus = false) {
  menuButton.setAttribute('aria-expanded', String(open));
  menuButton.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
  menu.setAttribute('aria-hidden', String(!open));
  menu.inert = !open;
  pageContent.inert = open;
  whatsapp.inert = open;
  document.body.classList.toggle('menu-open', open);
  if (open) {
    closeButton.focus();
    headerInner.inert = true;
  } else {
    headerInner.inert = false;
  }
  if (returnFocus) menuButton.focus();
}
menuButton.addEventListener('click', () => {
  setMenu(menuButton.getAttribute('aria-expanded') !== 'true');
});
closeButton.addEventListener('click', () => setMenu(false, true));
backdrop.addEventListener('click', () => setMenu(false, true));
menu.addEventListener('click', event => {
  if (event.target.closest('a')) {
    setMenu(false, true);
  }
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menuButton.getAttribute('aria-expanded') === 'true') {
    setMenu(false, true);
  }
  if (event.key === 'Tab' && menuButton.getAttribute('aria-expanded') === 'true') {
    const controls = [...menu.querySelectorAll('a, button')];
    if (event.shiftKey && document.activeElement === controls[0]) {
      event.preventDefault();
      controls.at(-1).focus();
    } else if (!event.shiftKey && document.activeElement === controls.at(-1)) {
      event.preventDefault();
      controls[0].focus();
    }
  }
});
const slides = [...document.querySelectorAll('.slide')];
const dots = [...document.querySelectorAll('.dot')];
let current = 0;
function showSlide(index) {
  current = (index + slides.length) % slides.length;
  slides.forEach((slide, i) => {
    const active = i === current;
    slide.classList.toggle('active', active);
    slide.setAttribute('aria-hidden', String(!active));
    slide.inert = !active;
  });
  dots.forEach((dot, i) => {
    dot.classList.toggle('active', i === current);
    dot.setAttribute('aria-pressed', String(i === current));
  });
}
document.getElementById('previous').addEventListener('click', () => showSlide(current - 1));
document.getElementById('next').addEventListener('click', () => showSlide(current + 1));
dots.forEach((dot, i) => dot.addEventListener('click', () => showSlide(i)));

const catalogGrid = document.getElementById('catalog-grid');
const catalogCount = document.getElementById('catalog-count');
const catalogSearch = document.getElementById('catalog-search');
const catalogFilters = [...document.querySelectorAll('.catalog-filter')];
let activeCategory = 'Todos';
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
let catalogObserver;
function animateCatalog() {
  const cards = [...catalogGrid.querySelectorAll('.catalog-card')];
  if (catalogObserver) catalogObserver.disconnect();
  if (prefersReducedMotion.matches || !('IntersectionObserver' in window)) {
    cards.forEach(card => card.classList.add('is-visible'));
    return;
  }
  catalogObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.08, rootMargin: '0px 0px -20px 0px' });
  cards.forEach((card, index) => { card.style.setProperty('--card-delay', `${(index % 3) * 100}ms`); catalogObserver.observe(card); });
}
function showProducts() {
  const query = catalogSearch.value.trim().toLocaleLowerCase('es');
  const items = productos.filter(product => (activeCategory === 'Todos' || product.categoria === activeCategory) && (!query || (product.nombre + ' ' + product.categoria + ' ' + product.detalle).toLocaleLowerCase('es').includes(query)));
  catalogCount.textContent = items.length + (items.length === 1 ? ' producto' : ' productos');
  catalogGrid.innerHTML = items.map((product, index) => `<article class="catalog-card catalog-reveal"><a href="producto.html?id=${encodeURIComponent(product.id)}" class="catalog-media" aria-label="Ver ${product.nombre}"><img src="${product.foto}" data-alternativa="${product.fotoAlternativa || ''}" alt="" loading="lazy"><span class="catalog-image-note">Imagen referencial</span><span class="catalog-card-arrow" aria-hidden="true">↗</span></a><div class="catalog-card-meta"><span>${product.categoria}</span><span>${String(index + 1).padStart(2, '0')}</span></div><h3><a href="producto.html?id=${encodeURIComponent(product.id)}">${product.nombre}</a></h3><p>${product.detalle}</p><div class="catalog-card-actions catalog-actions-three">${tienePrecioFijo(product) ? `<span class="catalog-price">${textoPrecio(product)}</span>` : `<a class="price-consult" href="https://wa.me/51991099637?text=${encodeURIComponent(`Hola PrinzDecor, quisiera consultar el precio de ${product.nombre}.`)}" target="_blank" rel="noopener noreferrer">Consultar precio</a>`}<a class="catalog-card-link" href="producto.html?id=${encodeURIComponent(product.id)}">Ver producto <span aria-hidden="true">↗</span></a><button class="add-product" type="button" data-add-product="${product.id}" aria-label="Comprar: agregar ${product.nombre} a la lista de cotización"><span aria-hidden="true">+</span> Comprar</button></div></article>`).join('');
  if (!items.length) catalogGrid.innerHTML = '<p class="catalog-empty">No encontramos productos con esa búsqueda. Prueba con otro nombre.</p>';
  gestionarImagenes(catalogGrid);
  animateCatalog();
}
catalogFilters.forEach(button => button.addEventListener('click', () => {
  activeCategory = button.dataset.filter;
  catalogFilters.forEach(item => { const selected = item === button; item.classList.toggle('active', selected); item.setAttribute('aria-pressed', String(selected)); });
  showProducts();
}));
catalogSearch.addEventListener('input', showProducts);
showProducts();
document.querySelectorAll('[data-year]').forEach(element => { element.textContent = new Date().getFullYear(); });

// El movimiento de los logotipos se puede pausar.
const brandMarquee = document.querySelector('[data-brand-marquee]');
const brandToggle = document.querySelector('[data-brand-toggle]');
if (brandMarquee && brandToggle) {
  const brandReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  function syncBrandMotion() {
    const paused = brandMarquee.classList.contains('is-paused');
    brandToggle.hidden = brandReducedMotion.matches;
    brandToggle.textContent = paused ? 'Reanudar movimiento' : 'Pausar movimiento';
    brandToggle.setAttribute('aria-pressed', String(paused));
  }
  brandToggle.addEventListener('click', () => {
    brandMarquee.classList.toggle('is-paused');
    syncBrandMotion();
  });
  brandReducedMotion.addEventListener?.('change', syncBrandMotion);
  syncBrandMotion();
}

// Animación progresiva: el contenido sigue visible si no hay JavaScript o se reduce el movimiento.
const aboutLight = document.querySelector('[data-about-light]');
if (aboutLight) {
  const aboutReduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (!aboutReduced.matches && 'IntersectionObserver' in window) {
    aboutLight.classList.add('about-motion-ready');
    const aboutObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) { aboutLight.classList.add('about-is-visible'); observer.unobserve(entry.target); }
      });
    }, { threshold: .08 });
    aboutObserver.observe(aboutLight);
  }
  aboutLight.querySelectorAll('[data-about-photo]').forEach(photo => {
    photo.addEventListener('error', () => {
      if (!photo.dataset.fallbackUsed) { photo.dataset.fallbackUsed = 'true'; photo.alt = 'Ambiente con cortinas; imagen de muestra'; photo.src = 'assets/inicio.png'; }
    });
  });
}
