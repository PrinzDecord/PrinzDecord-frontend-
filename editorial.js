(() => {
  document.querySelectorAll('[data-ed-icon]').forEach(el => { el.innerHTML = icon(el.dataset.edIcon); });
  const grid = document.querySelector('.ed-gallery');
  if (!grid) return;

  const rooms = {
    todos: 'Todos', cocina: 'Cocina', sala: 'Sala', closet: 'Vestidor', dormitorio: 'Dormitorio',
    estudio: 'Estudio', comedor: 'Comedor', bano: 'Baño', terraza: 'Terraza'
  };
  const palette = {
    Marfil: '#eee9dc', Arena: '#cdb99c', Lino: '#d9c9b3', Topo: '#8a7764',
    Nogal: '#65412d', Oliva: '#777c51', Piedra: '#a69886', Bronce: '#835637',
    Niebla: '#b7bdbe', Roble: '#bd966b', Grafito: '#4c4946', Arcilla: '#ac7359'
  };

  // Los enlaces ?ambiente= identifican propuestas. Los enlaces ?filtro= eligen una categoría.
  const ideas = [
    {
      id: 'cocina', room: 'cocina', image: 'cocina-melamina', wide: true,
      title: 'Roble y luz de mañana', alt: 'Cocina con frentes de melamina en tonos roble y crema',
      text: 'Una superficie clara une la zona de preparación con la de lavado. Frente a los cajones de melamina en tono roble, la isla ofrece un lugar para desayunar junto a la ventana.',
      colors: ['Marfil', 'Roble', 'Piedra'], products: ['cocina-melamina']
    },
    {
      id: 'closet', room: 'closet', image: 'closet-melamina',
      title: 'Un lugar para cada prenda', alt: 'Vestidor con espacios para colgar y doblar ropa',
      text: 'La barra y los cajones reúnen las prendas de uso diario a una altura cómoda. Una columna de repisas separa las piezas dobladas y deja un lugar para los accesorios.',
      colors: ['Marfil', 'Roble', 'Arcilla'], products: ['closet-melamina']
    },
    {
      id: 'sala-principal', room: 'sala', image: 'interior', wide: true,
      title: 'La sala se abre a la luz', alt: 'Sala con ventanal y mobiliario de melamina a medida',
      text: 'El mueble sigue la línea del muro y deja libre el paso hacia la ventana. Las ondas de la cortina suavizan la luz y contrastan con los frentes lisos de melamina.',
      colors: ['Marfil', 'Nogal', 'Arcilla'], products: ['ripple-fold']
    },
    {
      id: 'estudio', room: 'estudio', image: 'estudio', wide: true,
      title: 'Trabajar con vistas', alt: 'Estudio con roller screen frente al mar',
      text: 'El escritorio aprovecha la luz natural del ventanal. Un roller screen ayuda a filtrar el sol de la tarde y conserva parte de la vista al mar.',
      colors: ['Marfil', 'Niebla', 'Nogal'], products: ['roller-screen', 'motor-tubular-roller']
    },
    {
      id: 'descanso', room: 'dormitorio', image: 'roller-blackout-screen',
      title: 'Del día al descanso', alt: 'Dos capas de roller frente a una cama con manta verde oliva',
      text: 'Dos tejidos en la misma ventana acompañan el ritmo del dormitorio. El screen suaviza la claridad durante el día y el blackout ayuda a oscurecer la habitación al descansar.',
      colors: ['Lino', 'Topo', 'Oliva'], products: ['roller-blackout-screen']
    },
    {
      id: 'lectura', room: 'sala', image: 'estores-plegables',
      title: 'Un rincón de lectura', alt: 'Estor plegable de tono natural sobre un sillón junto a una biblioteca',
      text: 'El estor se recoge hacia arriba y deja libre el espacio junto al sillón. El tono de la tela se repite en el asiento y el verde del cojín recoge el color del jardín.',
      colors: ['Marfil', 'Oliva', 'Roble'], products: ['estores-plegables', 'alfombras']
    },
    {
      id: 'vidrio', room: 'bano', image: 'puerta-ducha',
      title: 'Continuidad en vidrio', alt: 'Puerta de vidrio corrediza en un baño con muros de piedra clara',
      text: 'La puerta corrediza deja libre el paso frente a la ducha. A través del vidrio, la textura de la pared se extiende de un extremo al otro del baño.',
      colors: ['Arena', 'Piedra', 'Grafito'], products: ['puerta-ducha']
    },
    {
      id: 'terraza', room: 'terraza', image: 'terraza', wide: true,
      title: 'Una mesa a la sombra', alt: 'Patio con un toldo retráctil sobre el área de reunión',
      text: 'El toldo cubre la mesa y las sillas durante el almuerzo. Cuando baja el sol, la lona se recoge y la terraza vuelve a quedar abierta al cielo.',
      colors: ['Lino', 'Roble', 'Oliva'], products: ['toldo-aland']
    },
    {
      id: 'sobremesa', room: 'comedor', image: 'roller-duo',
      title: 'Luz de sobremesa', alt: 'Roller de franjas horizontales junto a una mesa de madera',
      text: 'Las bandas del roller permiten regular la luz que llega a la mesa. Una tela cercana al color de la pared deja que destaque la veta de la madera.',
      colors: ['Lino', 'Bronce', 'Nogal'], products: ['roller-duo']
    },
    {
      id: 'botanico', room: 'dormitorio', image: 'papel-tapiz',
      title: 'Un fondo natural', alt: 'Papel tapiz con ramas finas sobre una consola de madera',
      text: 'Un motivo botánico recorre la pared detrás de la consola. La combinación con madera y cortinas lisas concentra la atención en el dibujo de las ramas.',
      colors: ['Marfil', 'Arena', 'Arcilla'], products: ['papel-tapiz', 'barra-acero']
    },
    {
      id: 'ventanal', room: 'sala', image: 'sala', wide: true,
      title: 'De techo a piso', alt: 'Sala con cortinas largas, sofá claro y mesa redonda',
      text: 'Una cortina continua une los paños de un ventanal amplio. A los lados queda espacio para recoger los pliegues y abrir la vista al jardín.',
      colors: ['Marfil', 'Arena', 'Roble'], products: ['ripple-fold', 'motor-cortinas']
    },
    {
      id: 'textura', room: 'sala', image: 'alfombras',
      title: 'Textura bajo los pies', alt: 'Alfombra tejida en relieve entre el sofá y la mesa de centro',
      text: 'Una alfombra delimita la zona de conversación. El relieve del tejido aporta textura entre las superficies lisas de la mesa de centro y el sofá.',
      colors: ['Lino', 'Piedra', 'Nogal'], products: ['alfombras']
    }
  ];

  const controls = document.querySelector('.ed-filters');
  const viewer = document.querySelector('.ed-viewer');
  const picture = viewer.querySelector('.ed-picture');
  const image = picture.querySelector('img');
  const pad = value => String(value).padStart(2, '0');
  const motion = matchMedia('(prefers-reduced-motion: no-preference)');
  let visible = ideas;
  let current = 0;
  let selected = 'todos';

  controls.innerHTML = Object.entries(rooms).map(([slug, room]) =>
    `<button type="button" data-room="${slug}">${room}</button>`).join('');

  function updateURL(id) {
    const url = new URL(location.href);
    if (selected === 'todos') url.searchParams.delete('filtro');
    else url.searchParams.set('filtro', selected);
    if (id) url.searchParams.set('ambiente', id);
    else url.searchParams.delete('ambiente');
    url.hash = '';
    try { history.replaceState(history.state, '', url); } catch { /* Algunos navegadores restringen las URL locales. */ }
  }

  function showRoom(slug) {
    selected = Object.hasOwn(rooms, slug) ? slug : 'todos';
    controls.querySelectorAll('button').forEach(button =>
      button.setAttribute('aria-pressed', String(button.dataset.room === selected)));
    visible = selected === 'todos' ? ideas : ideas.filter(idea => idea.room === selected);
    grid.classList.toggle('ed-filtered', selected !== 'todos');
    grid.classList.toggle('ed-one', visible.length === 1);
    document.querySelector('.ed-count').textContent = visible.length + (visible.length === 1 ? ' idea' : ' ideas');
    grid.innerHTML = visible.map((idea, i) => `
      <article class="ed-tile ${idea.wide ? 'ed-tile-wide' : ''}">
        <button type="button" data-idea="${i}" aria-haspopup="dialog"
          aria-label="${rooms[idea.room]} · ${idea.title}">
          <span class="ed-frame">
            <img src="assets/${idea.image}.webp" loading="${i < 2 ? 'eager' : 'lazy'}" alt="${idea.alt}">
            <span class="round">${icon('zoom')}</span>
          </span>
          <span class="ed-tile-caption">
            <span class="eyebrow">${rooms[idea.room]}</span>
            <span class="ed-tile-title">${idea.title}</span>
            ${icon('upRight')}
          </span>
        </button>
      </article>`).join('');
    gestionarImagenes(grid);
  }

  function showIdea(position) {
    current = (position + visible.length) % visible.length;
    const idea = visible[current];
    viewer.classList.toggle('ed-wide', !!idea.wide);
    image.src = 'assets/' + idea.image + '.webp';
    image.alt = idea.alt;
    viewer.querySelector('.ed-room').textContent = 'Propuesta · ' + rooms[idea.room];
    viewer.querySelector('#ed-idea-name').textContent = idea.title;
    viewer.querySelector('.ed-idea-text').textContent = idea.text;
    viewer.querySelector('.ed-index').textContent = pad(current + 1) + ' / ' + pad(visible.length);
    viewer.querySelector('.ed-nav').hidden = visible.length < 2;
    viewer.querySelector('.ed-colors').innerHTML = idea.colors.map(color =>
      `<span><i style="background:${palette[color]}"></i>${color}</span>`).join('');
    const related = idea.products.map(byId).filter(Boolean);
    viewer.querySelector('.ed-links').innerHTML = related.map(p => `
      <div>
        <a href="producto.html?id=${encodeURIComponent(p.id)}">${p.nombre} ${icon('upRight')}</a>
        <button type="button" data-model="${p.id}" aria-label="Ver ${p.nombre} en 3D">${icon('cube')} 3D</button>
        <button type="button" data-fav="${p.id}" aria-label="Guardar ${p.nombre}">${icon('heart')}</button>
      </div>`).join('');
    const message = 'Hola, PrinzDecor. Me interesa la propuesta «' + idea.title + '» de la galería. Quisiera consultar por ' + related.map(p => p.nombre).join(' y ') + ' para mi espacio.';
    viewer.querySelector('.ed-consult').href = 'https://wa.me/51991099637?text=' + encodeURIComponent(message);
    syncFavs();
    updateURL(idea.id);
    if (!viewer.open) viewer.showModal();
    if (motion.matches && image.animate) {
      image.animate([{ opacity: .4, transform: 'scale(1.02)' }, { opacity: 1, transform: 'none' }], { duration: 320, easing: 'ease-out' });
      viewer.querySelector('.ed-info').animate([{ opacity: .4, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], { duration: 250, easing: 'ease-out' });
    }
    viewer.scrollTop = 0;
  }

  controls.addEventListener('click', event => {
    const filter = event.target.closest('[data-room]');
    if (!filter) return;
    showRoom(filter.dataset.room);
    updateURL();
  });
  grid.addEventListener('click', event => {
    const tile = event.target.closest('[data-idea]');
    if (tile) showIdea(Number(tile.dataset.idea));
  });
  viewer.addEventListener('click', event => {
    if (event.target === viewer || event.target.closest('.ed-close')) viewer.close();
    const step = event.target.closest('[data-ed-step]');
    if (step) showIdea(current + Number(step.dataset.edStep));
  });
  viewer.addEventListener('close', () => {
    updateURL();
    if (document.activeElement === document.body) {
      grid.querySelector('[data-idea="' + current + '"]')?.focus();
    }
  });
  viewer.addEventListener('keydown', event => {
    if (!['ArrowLeft', 'ArrowRight'].includes(event.key) || visible.length < 2) return;
    event.preventDefault();
    showIdea(current + (event.key === 'ArrowRight' ? 1 : -1));
  });

  // Un único gesto para ratón, lápiz y dedo. Mantiene el desplazamiento vertical y el zoom.
  let start;
  picture.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0 || event.target.closest('button') || visible.length < 2) {
      start = null;
      return;
    }
    start = { id: event.pointerId, x: event.clientX, y: event.clientY };
    picture.setPointerCapture(event.pointerId);
  });
  picture.addEventListener('pointerup', event => {
    if (event.pointerId !== start?.id) return;
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    start = null;
    if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy) * 1.35) showIdea(current + (dx < 0 ? 1 : -1));
  });
  picture.addEventListener('lostpointercapture', () => { start = null; });

  const params = new URLSearchParams(location.search);
  const target = params.get('ambiente');
  const idea = ideas.find(item => item.id === target);
  const filter = params.get('filtro');
  showRoom(idea ? (filter === idea.room ? filter : 'todos') : filter || target);
  if (idea) showIdea(visible.indexOf(idea));
})();
