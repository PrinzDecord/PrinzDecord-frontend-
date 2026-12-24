// Solo preferencias del catálogo. Las notas de la solicitud nunca se guardan aquí.
const Local = (() => {
  const memory = new Map();
  const file = location.protocol === 'file:';
  const prefix = 'prinzdecor-v2:';
  let persistent = true;
  function tabState() {
    try {
      if (file && window.name.startsWith(prefix)) {
        const value = JSON.parse(window.name.slice(prefix.length));
        if (value && typeof value === 'object' && !Array.isArray(value)) return value;
      }
    } catch { /* Estado incompleto, podemos seguir usando localStorage. */ }
    return {};
  }
  function get(key, fallback) {
    // Algunos navegadores dan un almacén distinto a cada HTML local.
    if (file) {
      const state = tabState();
      if (Object.hasOwn(state, key)) return state[key];
    }
    if (persistent) {
      try {
        const raw = localStorage.getItem(key);
        if (raw !== null) return JSON.parse(raw);
      } catch (error) {
        if (!(error instanceof SyntaxError)) persistent = false;
      }
    }
    return memory.get(key) ?? fallback;
  }
  function set(key, value) {
    memory.set(key, value);
    try { localStorage.setItem(key, JSON.stringify(value)); }
    catch { persistent = false; }
    if (file && ['prinz-favs-v2', 'prinz-cart-v2'].includes(key)) {
      const state = tabState();
      state[key] = value;
      try { window.name = prefix + JSON.stringify(state); } catch { /* Solo memoria */ }
    }
    return persistent;
  }
  return { get, set, canPersist: () => persistent };
})();

const Cotizacion = (() => {
  const key = 'prinz-cart-v2';
  const rooms = ['Sala', 'Comedor', 'Dormitorio', 'Estudio', 'Cocina', 'Baño', 'Terraza', 'Oficina', 'Otro'];
  const colors = { Marfil: '#f2ebdc', Arena: '#cbb79b', 'Gris perla': '#b7b6b0', Terracota: '#b87253', Oliva: '#7c8161', Grafito: '#525352' };
  const melamina = { Marfil: colors.Marfil, Roble: '#bd966b', Nogal: '#65412d', Terracota: colors.Terracota, Oliva: colors.Oliva, Grafito: colors.Grafito };
  const colorsFor = id => findProduct(id)?.categoria === 'Melamina' ? melamina : colors;
  const validQuantity = value => Number.isInteger(value) && value > 0 && value <= 99;
  const findProduct = id => productos.find(product => product.id === id);
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 9);
  const hasColor = id => !id.startsWith('motor-') && id !== 'puerta-ducha';

  function sanitizeOptions(id, options = {}) {
    const result = {};
    if (rooms.includes(options?.ambiente)) result.ambiente = options.ambiente;
    if (hasColor(id) && typeof options?.tono === 'string' && Object.hasOwn(colorsFor(id), options.tono)) result.tono = options.tono;
    return result;
  }

  function currentOptions(id) {
    const form = document.getElementById('pd-order');
    if (!form || form.dataset.product !== id) return {};
    const values = new FormData(form);
    return sanitizeOptions(id, { ambiente: values.get('ambiente'), tono: values.get('tono') });
  }

  function describe({ opciones = {} }) {
    const { ambiente, tono } = opciones;
    const parts = [];
    if (ambiente) parts.push(ambiente);
    if (tono) parts.push('Tono ' + tono.toLowerCase());
    return parts.join(' · ');
  }
  function read() {
    let saved = Local.get(key, null);
    // Recuperamos una sola vez la lista del sitio anterior, sin sobrescribir la de V2.
    if (saved === null) {
      const previous = Local.get('prinzdecor-lista-cotizacion-v1', []);
      if (!Array.isArray(previous) || !previous.length) return [];
      saved = previous.filter(i => i && findProduct(i.id) && validQuantity(i.cantidad))
        .map(i => ({id:i.id, cantidad:i.cantidad, uid:uid(), opciones:{}}));
      Local.set(key, saved);
    }
    const seen = new Set();
    if (!Array.isArray(saved)) return [];
    return saved.flatMap(item => {
      if (!item || !findProduct(item.id) || !validQuantity(item.cantidad) ||
          typeof item.uid !== 'string' || !/^[a-z0-9]{1,40}$/.test(item.uid) || seen.has(item.uid)) return [];
      seen.add(item.uid);
      return [{ id: item.id, uid: item.uid, cantidad: item.cantidad, opciones: sanitizeOptions(item.id, item.opciones) }];
    });
  }
  function notify() { window.dispatchEvent(new Event('cotizacion:cambio')); }
  function write(items) {
    Local.set(key, items);
    notify();
  }

  // Solo se suman unidades si coinciden tanto el producto como sus preferencias.
  function add(id, options = {}, quantity = 1, editUid) {
    if (!findProduct(id) || !validQuantity(quantity)) return false;
    const items = read();
    const opciones = sanitizeOptions(id, options);
    const edited = items.find(item => item.uid === editUid && item.id === id);
    if (editUid && !edited) return false;
    const same = items.find(item => item !== edited && item.id === id &&
      JSON.stringify(item.opciones) === JSON.stringify(opciones));
    if (same) {
      if (!validQuantity(same.cantidad + quantity)) return false;
      same.cantidad += quantity;
      if (edited) items.splice(items.indexOf(edited), 1);
    } else if (edited) {
      Object.assign(edited, { opciones, cantidad: quantity });
    } else {
      items.push({ id, uid: uid(), cantidad: quantity, opciones });
    }
    write(items);
    return true;
  }
  function setQuantity(itemUid, quantity) {
    const items = read();
    const item = items.find(i => i.uid === itemUid);
    if (!item || !validQuantity(quantity)) return;
    item.cantidad = quantity;
    write(items);
  }
  function remove(itemUid) { write(read().filter(item => item.uid !== itemUid)); }
  function itemsWithProducts() {
    return read().map(item => ({ ...item, producto: findProduct(item.id) }));
  }
  function message(notes = '') {
    const items = itemsWithProducts();
    if (!items.length) return '';
    const lines = items.map(item => {
      const details = describe(item);
      const price = Number.isFinite(item.producto.precio) && item.producto.precio >= 0
        ? ` · ${textoPrecio(item.producto)} por unidad` : '';
      return `• ${item.cantidad} × ${item.producto.nombre}${price}${details ? '\n  ' + details : ''}`;
    });
    return [
      'Hola, PrinzDecor. Quisiera cotizar los siguientes productos para mi proyecto.',
      lines.join('\n'),
      notes.trim() ? 'Notas del proyecto\n' + notes.trim() : '',
      '¿Podrían confirmarme los precios y la disponibilidad? Gracias.'
    ].filter(Boolean).join('\n\n');
  }
  function whatsappUrl(notes = '') {
    const text = message(notes);
    return text ? 'https://wa.me/51991099637?text=' + encodeURIComponent(text) : '';
  }
  function flyToBag(button, id) {
    const bag = document.querySelector('.nav-bag');
    const product = findProduct(id);
    if (!button || !product || !bag?.animate || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const target = bag.getBoundingClientRect();
    if (!target.width || target.bottom <= 0 || target.top >= innerHeight) return;
    const photo = button.closest('.item, .pd-split')?.querySelector('img')?.getBoundingClientRect();
    const from = photo && photo.width && photo.bottom > target.bottom + 40 && photo.top < innerHeight - 40
      ? photo : button.getBoundingClientRect();
    const x = from.left + from.width / 2;
    const y = Math.min(innerHeight - 40, Math.max(target.bottom + 40, from.top + from.height / 2));
    const dx = target.left + target.width / 2 - x;
    const dy = target.top + target.height / 2 - y;
    const thumb = new Image(72, 72);
    thumb.src = product.foto;
    thumb.alt = '';
    Object.assign(thumb.style, {
      position:'fixed', zIndex:'95', left:x - 36 + 'px', top:y - 36 + 'px', objectFit:'cover',
      borderRadius:'50%', border:'2px solid var(--paper)', pointerEvents:'none', boxShadow:'0 6px 25px #111b3b44'
    });
    document.body.append(thumb);
    const flight = thumb.animate([
      {transform:'scale(.72)', opacity:0},
      {transform:'translateY(-12px) scale(1)', opacity:1, offset:.16},
      {transform:`translate(${dx * .48}px,${dy * .62 - 12}px) scale(.8)`, opacity:1, offset:.55},
      {transform:`translate(${dx}px,${dy}px) scale(.16)`, opacity:0}
    ], {duration:660, easing:'cubic-bezier(.26,.16,.28,1)', fill:'forwards'});
    flight.oncancel = () => thumb.remove();
    flight.onfinish = () => {
      thumb.remove();
      bag.animate([{transform:'scale(1)'},{transform:'scale(1.16)'},{transform:'scale(1)'}], {duration:240});
    };
  }
  window.addEventListener('storage', event => {
    if (event.key === key || event.key === null) notify();
  });
  window.addEventListener('pageshow', event => { if (event.persisted) notify(); });

  return { add, read, remove, setQuantity, clear: () => write([]), describe, itemsWithProducts,
    currentOptions, message, whatsappUrl, colorsFor, rooms, hasColor, flyToBag };
})();
