const aboutTabs = [...document.querySelectorAll('[data-about-tab]')];
if (aboutTabs.length) {
  const panel = document.getElementById('about-tab-content'), photo = document.querySelector('[data-about-image]');
  const panels = [
    {title:'Espacios para<br>sentirse en casa.', text:'Imaginamos ambientes agradables que acompañen la forma de vivir de cada persona.', image:'assets/inicio.png'},
    {title:'Cada detalle,<br>pensado para ti.', text:'Te acompañamos a elegir cortinas y soluciones decorativas para tu espacio.', image:'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=1200&q=80'},
    {title:'Una historia que<br>seguimos creando.', text:'Nuestra historia se construye con cada idea, cada ambiente y cada persona que confía en PrinzDecor.', image:'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1200&q=80'}
  ];
  function selectTab(index) {
    aboutTabs.forEach((tab,i) => { tab.setAttribute('aria-selected',String(i===index)); tab.tabIndex = i===index?0:-1; });
    panel.innerHTML = `<h2>${panels[index].title}</h2><p>${panels[index].text}</p>`;
    photo.src = panels[index].image;
    panel.classList.remove('tab-enter'); photo.classList.remove('tab-enter');
    void panel.offsetWidth;
    panel.classList.add('tab-enter'); photo.classList.add('tab-enter');
  }
  aboutTabs.forEach((tab,i)=>{ tab.tabIndex=i===0?0:-1; tab.addEventListener('click',()=>selectTab(i)); tab.addEventListener('keydown',event=>{if(event.key==='ArrowDown'||event.key==='ArrowRight'||event.key==='ArrowUp'||event.key==='ArrowLeft'){event.preventDefault();const next=(i+(event.key==='ArrowDown'||event.key==='ArrowRight'?1:2))%3;selectTab(next);aboutTabs[next].focus();}}); });
}
// Carrusel de proyectos: arrastre con ratón o dedo, rueda y botones.
document.querySelectorAll('[data-project-carousel]').forEach(grid => {
 const cards=[...grid.querySelectorAll('.project-card')]; if(cards.length<3)return;
 grid.classList.add('project-carousel');
 const controls=document.createElement('div');controls.className='project-carousel-controls';
 controls.innerHTML='<button type="button" data-prev aria-label="Proyecto anterior">←</button><button type="button" data-pause aria-label="Pausar movimiento automático">Pausar</button><button type="button" data-next aria-label="Proyecto siguiente">→</button>';
 grid.after(controls);
 let current=1,drag=0,startX=0,startY=0,tracking=false,dragging=false,paused=matchMedia('(prefers-reduced-motion: reduce)').matches,visible=true,hover=false,lastWheel=0;
 const pause=controls.querySelector('[data-pause]');
 function render(animate=true){
  grid.classList.toggle('is-dragging',!animate);
  cards.forEach((card,i)=>{let offset=i-current+drag;while(offset>cards.length/2)offset-=cards.length;while(offset< -cards.length/2)offset+=cards.length;let d=Math.abs(offset);card.style.setProperty('--slide-x',`${offset*105}%`);card.style.setProperty('--slide-y',`${Math.min(d,2)*42}px`);card.style.setProperty('--slide-rotation',`${Math.max(-18,Math.min(18,offset*10))}deg`);card.classList.add('revealed');card.classList.toggle('project-card-center',d<.5);card.classList.toggle('project-card-out',d>1.55);card.inert=d>1.55;});
  pause.textContent=paused?'Reproducir':'Pausar';pause.setAttribute('aria-label',paused?'Reproducir movimiento automático':'Pausar movimiento automático');
 }
 function step(n){current=(current+n+cards.length)%cards.length;drag=0;render();}
 controls.querySelector('[data-prev]').addEventListener('click',()=>step(-1));controls.querySelector('[data-next]').addEventListener('click',()=>step(1));pause.addEventListener('click',()=>{paused=!paused;render();});
 grid.addEventListener('dragstart',e=>e.preventDefault());
 // Ratón y lápiz: captura el puntero solo al reconocer un arrastre horizontal.
 grid.addEventListener('pointerdown', e => {
  if (e.pointerType === 'touch' || e.target.closest('button,a')) return;
  startX = e.clientX; startY = e.clientY; tracking = true; dragging = false;
 });
 grid.addEventListener('pointermove', e => {
  if (e.pointerType === 'touch' || !tracking) return;
  const dx = e.clientX - startX, dy = e.clientY - startY;
  if (!dragging && Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(dy)) {
   dragging = true;
   try { grid.setPointerCapture(e.pointerId); } catch { /* No impide usar las flechas. */ }
  }
  if (dragging) { drag = Math.max(-1, Math.min(1, dx / Math.max(160, grid.clientWidth * .32))); render(false); }
 });
 function finish() {
  if (!tracking) return;
  tracking = false;
  if (dragging && Math.abs(drag) > .18) step(drag < 0 ? 1 : -1);
  else { drag = 0; render(); }
  dragging = false;
 }
 grid.addEventListener('pointerup', e => { if (e.pointerType !== 'touch') finish(); });
 grid.addEventListener('pointercancel', e => { if (e.pointerType !== 'touch') finish(); });
 grid.addEventListener('lostpointercapture', e => { if (e.pointerType !== 'touch') finish(); });
 // Táctil: reconoce el gesto horizontal sin bloquear el desplazamiento vertical.
 let touchId = null, touchAxis = null;
 function findTouch(list) { return Array.from(list).find(touch => touch.identifier === touchId); }
 grid.addEventListener('touchstart', e => {
  if (e.touches.length !== 1) return;
  const touch = e.touches[0];
  touchId = touch.identifier; touchAxis = null; startX = touch.clientX; startY = touch.clientY;
  tracking = true; dragging = false; drag = 0;
 }, { passive: true });
 grid.addEventListener('touchmove', e => {
  if (!tracking || touchId === null) return;
  const touch = findTouch(e.touches); if (!touch) return;
  const dx = touch.clientX - startX, dy = touch.clientY - startY;
  if (!touchAxis && Math.max(Math.abs(dx), Math.abs(dy)) > 8) touchAxis = Math.abs(dx) > Math.abs(dy) ? 'horizontal' : 'vertical';
  if (touchAxis === 'vertical') { tracking = false; touchId = null; return; }
  if (touchAxis === 'horizontal') {
   if (e.cancelable) e.preventDefault();
   dragging = true; drag = Math.max(-1, Math.min(1, dx / Math.max(160, grid.clientWidth * .32))); render(false);
  }
 }, { passive: false });
 grid.addEventListener('touchend', e => {
  if (touchId === null || !findTouch(e.changedTouches)) return;
  if (dragging && e.cancelable) e.preventDefault();
  touchId = null; touchAxis = null; finish();
 }, { passive: false });
 grid.addEventListener('touchcancel', () => { touchId = null; touchAxis = null; tracking = false; dragging = false; drag = 0; render(); });
 grid.addEventListener('wheel',e=>{if(Date.now()-lastWheel<500)return;const delta=Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY;if(Math.abs(delta)>8){lastWheel=Date.now();step(delta>0?1:-1);}},{passive:true});
 grid.addEventListener('mouseenter',()=>hover=true);grid.addEventListener('mouseleave',()=>hover=false);
 if('IntersectionObserver'in window)new IntersectionObserver(es=>visible=es[0].isIntersecting,{threshold:.1}).observe(grid);
 setInterval(()=>{if(!paused&&visible&&!hover&&!tracking&&!grid.contains(document.activeElement)&&!document.hidden)step(1);},5000);render();
});
const journey=document.querySelector('.journey-scroll');
if(journey){journey.addEventListener('dragstart',e=>e.preventDefault());let down=false,x=0,scroll=0;journey.addEventListener('pointerdown',e=>{if(e.pointerType==='touch')return;down=true;x=e.clientX;scroll=journey.scrollLeft;journey.setPointerCapture(e.pointerId);journey.classList.add('dragging');});journey.addEventListener('pointermove',e=>{if(down)journey.scrollLeft=scroll-(e.clientX-x);});['pointerup','pointercancel','lostpointercapture'].forEach(type=>journey.addEventListener(type,()=>{down=false;journey.classList.remove('dragging');}));journey.addEventListener('wheel',e=>{journey.scrollLeft+=Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY;},{passive:true});}
// Historias: presentación editorial con controles accesibles y contenido de ejemplo.
const stories = document.querySelector('[data-stories]');
if (stories) {
 const examples = [
  { name:'María R.', quote:'El espacio se siente más cálido y la luz entra de una forma hermosa.', image:'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=1000&q=85' },
  { name:'Lucía M.', quote:'Me encantó descubrir cómo unos detalles pueden cambiar por completo un ambiente.', image:'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=1000&q=85' },
  { name:'Daniel P.', quote:'Elegir una solución para la sala fue una experiencia sencilla y agradable.', image:'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=1000&q=85' }
 ];
 const image = stories.querySelector('[data-stories-image]');
 const quote = stories.querySelector('[data-stories-quote]');
 const name = stories.querySelector('[data-stories-name]');
 const number = stories.querySelector('[data-stories-number]');
 const status = stories.querySelector('[data-stories-status]');
 const dots = [...stories.querySelectorAll('[data-stories-dot]')];
 const gesture = stories.querySelector('[data-stories-gesture]');
 const reduced = matchMedia('(prefers-reduced-motion: reduce)');
 let selected = 0, desired = 0, swapTimer, finishTimer, pointerStart = null;
 function updateContent(index, announce = true) {
  selected = index;
  image.src = examples[index].image;
  quote.textContent = examples[index].quote;
  name.textContent = examples[index].name;
  number.textContent = String(index + 1).padStart(2, '0');
  dots.forEach((dot, i) => dot.setAttribute('aria-pressed', String(i === index)));
  if (announce) status.textContent = `Testimonio de ejemplo ${index + 1} de ${examples.length}: ${examples[index].name}.`;
 }
 function show(index) {
  desired = (index + examples.length) % examples.length;
  clearTimeout(swapTimer); clearTimeout(finishTimer);
  stories.classList.remove('stories-changing', 'stories-entering', 'stories-transitioning');
  if (reduced.matches) { updateContent(desired); return; }
  void stories.offsetWidth;
  stories.classList.add('stories-changing', 'stories-transitioning');
  swapTimer = setTimeout(() => {
   updateContent(desired);
   stories.classList.remove('stories-changing');
   stories.classList.add('stories-entering');
   finishTimer = setTimeout(() => stories.classList.remove('stories-entering', 'stories-transitioning'), 520);
  }, 220);
 }
 stories.querySelector('[data-stories-prev]').addEventListener('click', () => show(desired - 1));
 stories.querySelector('[data-stories-next]').addEventListener('click', () => show(desired + 1));
 dots.forEach((dot, i) => dot.addEventListener('click', () => { if (i !== desired) show(i); }));
 gesture.addEventListener('keydown', event => {
  if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') { event.preventDefault(); show(desired + (event.key === 'ArrowRight' ? 1 : -1)); }
 });
 gesture.addEventListener('pointerdown', event => {
  if (event.target.closest('button')) return;
  pointerStart = {x:event.clientX, y:event.clientY};
 });
 gesture.addEventListener('pointerup', event => {
  if (!pointerStart) return;
  const dx = event.clientX - pointerStart.x, dy = event.clientY - pointerStart.y;
  pointerStart = null;
  if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) show(desired + (dx < 0 ? 1 : -1));
 });
 gesture.addEventListener('pointercancel', () => { pointerStart = null; });
 if (!reduced.matches && 'IntersectionObserver' in window) {
  stories.classList.add('stories-awaiting');
  const observer = new IntersectionObserver((entries, obs) => entries.forEach(entry => {
   if (entry.isIntersecting) { stories.classList.add('stories-visible'); obs.unobserve(entry.target); }
  }), {threshold:0.08});
  observer.observe(stories);
 }
}
