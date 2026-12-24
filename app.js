'use strict';
const icons = {
  arrow:'M3 12h18m-7-7 7 7-7 7', back:'M21 12H3m7-7-7 7 7 7', upRight:'M5 19 19 5M5 5h14v14',
  chevron:'m9 5 7 7-7 7', down:'m5 9 7 7 7-7', plus:'M4 12h16M12 4v16',minus:'M4 12h16',
  close:'m5 5 14 14M19 5 5 19', menu:'M2 8h20M2 16h20', check:'m4 12 5 5L20 6',
  heart:'M12 21S2 14.4 2 8.6A5.4 5.4 0 0 1 12 6a5.4 5.4 0 0 1 10 2.6C22 14.4 12 21 12 21Z',
  search:'M17.5 10a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0Zm-2.1 5.4L21.5 21.5',
  zoom:'M17.5 10a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0Zm-2.1 5.4L21.5 21.5M6.8 10h6.4M10 6.8v6.4',
  bag:'M4 7.5h16l1 14H3l1-14ZM8 9V6a4 4 0 0 1 8 0v3',
  cube:'m12 2 9 5v10l-9 5-9-5V7l9-5Zm0 20V12L3 7m9 5 9-5M7.5 4.5l9 5',
  trash:'M3 6h18m-12 0V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7',
  copy:'M8 8h13v13H8zM4 16H3V3h13v1',edit:'M4 20l1-5L17 3l4 4-12 12-5 1ZM14 6l4 4',
  print:'M6 9V3h12v6M6 17H2V9h20v8h-4M6 14h12v7H6zM17 11.5h1',
  share:'M12 15V2m-5 5 5-5 5 5M5 11H3v10h18V11h-2',
  pin:'M12 22S4 15 4 10a8 8 0 1 1 16 0c0 5-8 12-8 12Zm3-12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z',
  ruler:'M2 16 16 2l6 6L8 22ZM6 12l2.5 2.5M9 9l1.5 1.5M12 6l2.5 2.5',
  whatsapp:'M20.4 11.7a8.3 8.3 0 0 1-12.3 7.4L3 20.4l1.3-4.8a8.3 8.3 0 1 1 16.1-3.9ZM8 8l1.4 2.3-.8 1a7.5 7.5 0 0 0 4 4l1-1 2.4 1.2c-2 4-11.4-4.6-8-7.5Z',
  spark:'M10 4c0 6 2 9 8 9-6 0-8 3-8 9 0-6-2-9-8-9 6 0 8-3 8-9ZM19 2v6M16 5h6',
  reset:'M3 11a9 9 0 1 1 1.5 6M3 4v7h7', download:'M12 3v13m-5-5 5 5 5-5M3 16v5h18v-5'
};
function icon(name) {
  return `<svg class="ic" width="22" height="22" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="${icons[name] || icons.arrow}"/></svg>`;
}
const logo = `<a class="brand" href="index.html" title="Volver al inicio"><svg viewBox="0 0 46 48" fill="currentColor" aria-hidden="true"><path d="M1 17V1h27a16 16 0 0 1 0 32h-7L13 25l-6 6v10h14v-4h6v10H1V28l12-12 11 11h4a10 10 0 0 0 0-20H7v10Z"/></svg><span>PRINZDECOR <small>Arquitectura y Diseño de Interiores</small></span></a>`;
const categories = [...new Set(productos.map(p => p.categoria))];
const page = document.body.dataset.page;
const inHome = page === 'inicio';
const home = inHome ? '' : 'index.html';
const header = document.getElementById('header');
const cartKey = 'prinz-favs-v2';
const byId = id => productos.find(p => p.id === id);
const plain = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
const match = (p, s) => plain(s).split(/\s+/).every(word => plain([p.nombre,p.categoria,p.detalle,p.descripcion].join(' ')).includes(word));
const catUrl = cat => 'index.html?categoria='+encodeURIComponent(cat)+'#productos';
const categoryLinks = categories.map(c=>`<a href="${catUrl(c)}">${c} ${icon('upRight')}</a>`).join('');
document.querySelectorAll('[data-icon]').forEach(el => el.outerHTML=icon(el.dataset.icon));
header.insertAdjacentHTML('beforebegin','<a class="skip" href="#main">Ir al contenido</a>');
header.innerHTML = `<div class="nav-shell wrap">
  ${logo}
  <nav class="nav-main" aria-label="Principal">
    <a href="${home}#inicio" data-current="inicio">Inicio</a>
    <a href="${home}#servicios" data-current="servicios">Servicios</a>
    <a href="proyectos.html" data-current="proyectos">Proyectos</a>
    <div class="nav-products"><button id="catalog-nav" aria-controls="categories" aria-expanded="false" data-current="producto">Productos ${icon('down')}</button>
    <div id="categories" hidden><a href="${home}#productos">Ver todos ${icon('arrow')}</a>${categoryLinks}</div></div>
    <a href="nosotros.html" data-current="nosotros">Nosotros</a>
  </nav>
  <div class="nav-actions">
    <button data-search aria-label="Buscar productos">${icon('search')}</button>
    <a href="carrito.html" aria-label="Mi cotización" class="nav-bag">${icon('bag')}<b></b></a>
    <button class="btn nav-visit" data-visit aria-label="Agendar visita por WhatsApp">${icon('whatsapp')}<span>Agendar visita</span></button>
    <button data-menu aria-label="Abrir menú">${icon('menu')}</button>
  </div></div>`;
document.getElementById('footer').innerHTML = `<div class="wrap">
  <div class="footer-top"><div>${logo}<p>Diseño, remodelación y mobiliario<br>a medida para tu espacio.</p></div>
    <nav aria-label="Sitio"><a href="${home}#servicios">Servicios</a><a href="${home}#productos">Productos</a><a href="proyectos.html">Proyectos</a><a href="nosotros.html">Nosotros</a><a href="carrito.html">Mi cotización</a></nav>
    <nav aria-label="Ayuda"><button data-visit>Agendar visita ${icon('upRight')}</button><a href="nosotros.html#preguntas">Preguntas frecuentes</a><a href="proyectos.html#experiencia">Nuestra experiencia</a></nav>
    <nav aria-label="Contacto"><a class="footer-chat" href="https://wa.me/51991099637" rel="noopener" target="_blank">${icon('whatsapp')} 991 099 637</a><span>Visitas con cita previa</span></nav>
  </div>
  <div class="footer-bottom"><span>© ${new Date().getFullYear()} PrinzDecor</span><a href="legal.html?seccion=reclamaciones">Libro de reclamaciones</a><a href="legal.html?seccion=terminos">Términos y condiciones</a><a href="legal.html?seccion=privacidad">Privacidad</a></div>
</div>`;
function setHeader(){
  const scrolled=inHome && scrollY>28;
  header.classList.toggle('overlay',inHome && !scrolled);
  let area = page;
  if(inHome){
    for (const section of document.querySelectorAll('[data-nav]')) {
      if(section.getBoundingClientRect().top <= 128) area = section.dataset.nav;
    }
  }
  header.querySelectorAll('[data-current]').forEach(el=>el.classList.toggle('current',el.dataset.current===area));
}
setHeader();
if(inHome) addEventListener('scroll',setHeader,{passive:true});
const menuButton=document.getElementById('catalog-nav');
const categoriesBox=document.getElementById('categories');
function drop(show){
  categoriesBox.hidden=!show;
  menuButton.setAttribute('aria-expanded',String(show));
}
menuButton.onclick=()=>drop(categoriesBox.hidden);
document.addEventListener('click',e=>{if(!menuButton.contains(e.target))drop(false)});
document.addEventListener('focusin',e=>{if(!e.target.closest('.nav-products'))drop(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!categoriesBox.hidden){drop(false);menuButton.focus()}});

const notice=document.createElement('div');
notice.className='notice';
notice.setAttribute('role','status');
document.body.append(notice);
let noticeTimer;
function toast(message, link=''){
  clearTimeout(noticeTimer);
  notice.textContent=message;
  if(link) notice.insertAdjacentHTML('beforeend','<a href="carrito.html">Ver lista</a>');
  notice.classList.add('visible');
  noticeTimer=setTimeout(()=>notice.classList.remove('visible'),3800);
}
function savedIds(){
  const ids=Local.get(cartKey,[]);
  return Array.isArray(ids)?ids.filter(byId):[];
}
function syncFavs(){
  const fav=savedIds();
  document.querySelectorAll('[data-fav]').forEach(el=>{
    const id=el.dataset.fav, saved=fav.includes(id);
    el.setAttribute('aria-pressed',saved);
    el.setAttribute('aria-label',(saved?'Quitar de favoritos ':'Guardar en favoritos ')+byId(id)?.nombre);
  });
  const counter = document.querySelector('#saved span');
  if(counter)counter.textContent='Favoritos'+(fav.length?' ('+fav.length+')':'');
}
function syncCount(){
  const count=Cotizacion.read().reduce((a,b)=>a+b.cantidad,0);
  const bag=header.querySelector('.nav-bag');
  bag.querySelector('b').textContent=count;
  bag.setAttribute('aria-label','Mi cotización, '+count+(count===1?' unidad':' unidades'));
}
addEventListener('cotizacion:cambio',syncCount);
for(const e of ['storage','pageshow'])addEventListener(e,()=>{syncCount();syncFavs();});
syncCount();
function productCard(p){
  const url='producto.html?id='+p.id;
  return `<article class="item">
    <div class="item-picture">
      <a href="${url}" tabindex="-1" aria-hidden="true"><img src="${p.foto}" alt="" loading="lazy" width="617" height="617"></a>
      <button class="round" data-fav="${p.id}" aria-label="Guardar en favoritos">${icon('heart')}</button>
      <button class="item-3d" data-model="${p.id}" aria-label="Ver ${p.nombre} en 3D">${icon('cube')} 3D</button>
    </div>
    <div class="item-body"><div><p>${p.categoria}</p><h3><a href="${url}">${p.nombre}</a></h3><span>${tienePrecioFijo(p)?textoPrecio(p):p.detalle}</span></div>
      <button data-add-product="${p.id}" class="round" title="Añadir a mi cotización" aria-label="Añadir ${p.nombre} a mi cotización">${icon('plus')}</button></div>
    </article>`;
}

const panel=document.createElement('dialog');
panel.className='panel';
panel.setAttribute('aria-labelledby','panel-title');
document.body.append(panel);
function openPanel(title,html){
  if(panel.open)panel.close();
  panel.innerHTML=`<div class="panel-top"><h2 id="panel-title">${title}</h2><button class="round" data-dismiss aria-label="Cerrar">${icon('close')}</button></div>${html}`;
  panel.showModal();
  panel.scrollTop=0;
}
panel.addEventListener('click',e=>{
  if(e.target.closest('a, [data-dismiss]')||e.clientX<panel.getBoundingClientRect().left && e.target===panel)panel.close();
});
function menuPanel(){
  openPanel('Menú',`<nav class="menu-list" aria-label="Navegación móvil"><a href="${home}#inicio">Inicio</a>
  <a href="${home}#servicios">Servicios</a><a href="proyectos.html">Proyectos</a><a href="${home}#productos">Productos</a><a href="nosotros.html">Nosotros</a>
  <a href="index.html?favoritos=1#productos">Favoritos</a><a href="carrito.html">Mi cotización</a></nav>
  <button class="text-link menu-search" data-search>${icon('search')} Buscar productos</button>
  <button class="btn" data-visit>Agendar visita ${icon('upRight')}</button>`);
}
function visitPanel(serviceIndex=0){
  openPanel('Agenda tu visita',`<p class="panel-text">Cuéntanos qué tienes en mente. Por WhatsApp te confirmaremos la cobertura, el costo y el horario de la visita. Nuestro equipo tomará las medidas.</p>
  <form id="visit-form">
    <label>Servicio<select name="service"><option value="">Quiero asesoría</option><option>Arquitectura y diseño de interiores</option><option>Mobiliario en melamina</option><option>Remodelación</option><option>Cortinas, rollers y persianas</option><option>Mantenimiento</option></select></label>
    <label>Distrito o ciudad <input name="district" autocomplete="off" maxlength="60" placeholder="Ej. San Borja"></label>
    <label>¿Qué ambiente quieres renovar?<select name="room"><option value="">Por definir</option>${Cotizacion.rooms.map(r=>'<option>'+r+'</option>').join('')}</select></label>
    <label>Horario de preferencia<select name="time"><option value="">Por coordinar</option><option>Mañana</option><option>Tarde</option></select></label>
    <a id="visit-link" class="btn" target="_blank" rel="noopener">${icon('whatsapp')} Coordinar por WhatsApp</a>
    <p>Podrás revisar el mensaje antes de enviarlo. La visita queda sujeta a confirmación.</p>
  </form>`);
  const form=panel.querySelector('form');
  const piece=byId(document.querySelector('#pd-order')?.dataset.product);
  form.elements.service.selectedIndex=serviceIndex || (piece?.categoria==='Melamina'?2:['Cortinas','Roller'].includes(piece?.categoria)?4:0);
  const update=()=>{
    const {district, room,time,service}=Object.fromEntries(new FormData(form));
    const msg=['Hola PrinzDecor, quisiera coordinar una visita para evaluar mi proyecto.',service?'Servicio: '+service:'',piece?'Producto: '+piece.nombre:'',district.trim()?'Ubicación: '+district.trim():'',room?'Ambiente: '+room:'',time?'Horario: '+time:''].filter(Boolean);
    form.querySelector('a').href='https://wa.me/51991099637?text='+encodeURIComponent(msg.join('\n'));
  };
  form.oninput=update;
  form.onsubmit=e=>{e.preventDefault();form.querySelector('a').click()};
  update();
}
function productRows(items){
  return items.map(p=>`<a class="pick" href="producto.html?id=${p.id}"><img src="${p.foto}" alt=""><span>${p.nombre}<small>${p.categoria}</small></span>${icon('upRight')}</a>`).join('');
}
function searchPanel(){
  openPanel('Buscar productos',`<label class="search-field">${icon('search')}<input autofocus type="search" aria-label="Nombre o categoría" placeholder="¿Qué estás buscando?" maxlength="60"></label><div id="matches"></div>`);
  const field=panel.querySelector('input');
  const update=()=>{
    const hits=productos.filter(p=>match(p,field.value));
    panel.querySelector('#matches').innerHTML=`<p role="status">${hits.length?hits.length+' resultado'+(hits.length===1?'':'s'):'Sin coincidencias. Prueba con «roller» o «cortina».'}</p>${productRows(hits)}`;
  };
  field.oninput=update;
  field.onkeydown=e=>{if(e.key==='Escape'){e.preventDefault();panel.close()}else if(e.key==='Enter') panel.querySelector('#matches a')?.click()};
  field.focus();
  update();
}
function guidePanel(){
  const choices=[
    ['Ordenar mi cocina','Piensa en lo que usas todos los días. Podemos distribuir los módulos para que los utensilios queden al alcance y la encimera quede libre.',['cocina-melamina']],
    ['Aprovechar el dormitorio','Un clóset de piso a techo permite reservar la parte alta para lo que usas en otra temporada y dejar lo diario a mano.',['closet-melamina']],
    ['Suavizar la luz','Para conservar parte de la vista, prueba un screen. Si buscas una caída más suave, compara las ondas de una cortina.',['roller-screen','ripple-fold']],
    ['Dormir con menos luz','Combina un blackout para la noche con un screen para el día. Consulta con el asesor cómo reducir la luz que entra por los laterales.',['roller-blackout-screen']],
    ['Regular la privacidad','Las bandas del Dúo se superponen para graduar la vista. Un estor se recoge desde abajo y deja libre la parte inferior.',['roller-duo','estores-plegables']],
    ['Automatizar una ventana','El tipo de mecanismo depende de si la tela se desplaza por un riel o gira sobre un tubo.',['motor-cortinas','motor-tubular-roller']],
    ['Añadir textura','Usa la pared para enmarcar una zona o delimita el espacio con una alfombra.',['papel-tapiz','alfombras']],
    ['Dar sombra a una terraza','Para elegir el tamaño del toldo, observa dónde cae el sol a la hora en que sueles usar la terraza.',['toldo-aland']]
  ];
  openPanel('¿Qué necesitas?',`<p class="panel-text">Elige una prioridad para descubrir qué productos comparar.</p><div class="guide-options">${choices.map(([title],i)=>`<button data-option="${i}">${title} ${icon('arrow')}</button>`).join('')}</div>`);
  panel.querySelectorAll('[data-option]').forEach(btn=>btn.onclick=()=>{
    const [t,s,ids]=choices[+btn.dataset.option];
    openPanel(t,`<p class="panel-text">${s}</p>${productRows(ids.map(byId))}<button class="text-link again" data-guide>${icon('back')} Elegir otra prioridad</button>`);
  });
}
document.addEventListener('click',e=>{
  const btn=e.target.closest('button');
  if(!btn)return;
  const d=btn.dataset;
  if('search' in d)searchPanel();
  if('visit' in d)visitPanel(Number(d.visit)||0);
  if('menu' in d)menuPanel();
  if('guide' in d)guidePanel();
  if(d.addProduct){
    if(Cotizacion.add(d.addProduct)){
      Cotizacion.flyToBag(btn,d.addProduct);
      toast('Producto añadido a tu cotización.',true);
    }
    else toast('Puedes añadir hasta 99 unidades por selección.');
  }
  if(d.fav){
    const ids=new Set(savedIds()), had=ids.has(d.fav);
    if(had)ids.delete(d.fav);else ids.add(d.fav);
    Local.set(cartKey,[...ids]);
    syncFavs();
    dispatchEvent(new Event('favoritos:cambio'));
    toast(had?'Producto eliminado de favoritos.':'Producto guardado en favoritos.');
  }
});

