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
    headerInner.inert = false;   dw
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
  catalogGrid.innerHTML = items.map((product, index) => `<article class="catalog-card catalog-reveal"><a href="producto.html?id=${encodeURIComponent(product.id)}" class="catalog-media" aria-label="Ver ${product.nombre}"><img src="${product.foto}" data-alternativa="${product.fotoAlternativa}" alt="" loading="lazy"><span class="catalog-image-note">Imagen referencial</span><span class="catalog-card-arrow" aria-hidden="true">↗</span></a><div class="catalog-card-meta"><span>${product.categoria}</span><span>${String(index + 1).padStart(2, '0')}</span></div><h3><a href="producto.html?id=${encodeURIComponent(product.id)}">${product.nombre}</a></h3><p>${product.detalle}</p><a class="catalog-card-link" href="producto.html?id=${encodeURIComponent(product.id)}">Ver producto <span aria-hidden="true">↗</span></a></article>`).join('');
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
