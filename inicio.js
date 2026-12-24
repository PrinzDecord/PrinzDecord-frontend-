(() => {
  const $ = s=>document.querySelector(s);
  const reduceMotion=matchMedia('(prefers-reduced-motion: reduce)');
  const scenes=[
    ['ripple-fold','Cortina Ripple Fold','Espacios que','inspiran.','Diseñamos y renovamos hogares, oficinas y locales con mobiliario de melamina hecho a medida.'],
    ['cocina-melamina','Cocina en melamina','Cocinas a','tu medida.','Diseñamos cada módulo para que tengas a mano lo que más usas y espacio para cocinar en compañía.'],
    ['roller-screen','Roller Screen','Una luz','más suave.','Combinamos rollers, persianas y cortinas para cuidar tu privacidad sin perder las vistas.']
  ];
  let scene=0;
  function swap(dir){
    scene=(scene+dir+scenes.length)%scenes.length;
    const [id,label,title,ital,desc]=scenes[scene];
    document.querySelectorAll('.scenes img').forEach((img,i)=>img.classList.toggle('show',scene===i));
    $('.hero h1').innerHTML=title+'<br><em>'+ital+'</em>';
    $('.hero-description').textContent=desc;
    $('.hero-actions button').dataset.model=id;
    $('.position b').textContent='0'+(scene+1);
    $('.position span').style.setProperty('--step',scene);
    $('.featured').href='producto.html?id='+id;
    $('.featured strong').textContent=label;
    $('.featured img').src=byId(id).foto;
    if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
      for(const s of ['.hero h1','.hero-description','.featured'])$(s).animate([{opacity:.25,transform:'translateY(8px)'},{opacity:1,transform:'none'}],{duration:480,easing:'ease-out'});
    }
  }
  $('[data-next]').onclick=()=>swap(1);
  $('[data-previous]').onclick=()=>swap(-1);
  $('.hero').onkeydown=e=>{if(e.key==='ArrowLeft')swap(-1);if(e.key==='ArrowRight')swap(1)};

  function swipes(el,move){
    let origin;
    el.addEventListener('pointerdown',e=>{
      if (!e.isPrimary || e.button!==0 || e.target.closest('a,button')) {origin=null;return}
      origin={id:e.pointerId,x:e.clientX,y:e.clientY};
      el.setPointerCapture(e.pointerId);
    });
    el.addEventListener('pointerup',e=>{
      if (!origin || origin.id!==e.pointerId) return;
      const dx=e.clientX-origin.x,dy=e.clientY-origin.y;
      if(Math.abs(dx)>42 && Math.abs(dx)>1.35*Math.abs(dy))move(dx<0?1:-1);
      origin=null;
    });
    el.onpointercancel=()=>{origin=null};
  }
  swipes($('.hero'),swap);

  const filters=['Todos',...categories];
  const params=new URLSearchParams(location.search);
  let category=filters.includes(params.get('categoria')) ? params.get('categoria'):'Todos';
  let favs=params.get('favoritos')==='1', limit=params.has('todo')?Infinity:6;
  const field=$('#search'),grid=$('#grid');
  field.value=(params.get('buscar')||'').slice(0,60);
  $('.filters').innerHTML=filters.map((name,i)=>`<button data-category="${i}">${name}</button>`).join('');
  function filter(save=true){
    const ids=savedIds();
    const matches=productos.filter(p=>(category==='Todos'||p.categoria===category)&&(!favs||ids.includes(p.id))&&match(p,field.value));
    document.querySelectorAll('[data-category]').forEach(b=>b.setAttribute('aria-pressed',filters[b.dataset.category]===category));
    $('#saved').setAttribute('aria-pressed',favs);
    $('#count').textContent=matches.length+(matches.length===1?' producto':' productos');
    grid.innerHTML=matches.length?matches.slice(0,limit).map(productCard).join(''):`<div class="no-results"><h3>${favs&&!ids.length?'Aún no tienes favoritos.':'Sin resultados.'}</h3><p>${favs&&!ids.length?'Pulsa el corazón para guardar un producto.':'Prueba otra palabra o cambia la categoría.'}</p><button class="text-link" id="reset">Ver todos los productos ${icon('arrow')}</button></div>`;
    $('.show-more').hidden=matches.length<=limit;
    syncFavs();
    if(save){
      const url=new URL(location.href);
      url.search='';
      if(category!=='Todos')url.searchParams.set('categoria',category);
      if(favs)url.searchParams.set('favoritos','1');
      if(field.value)url.searchParams.set('buscar',field.value);
      if(limit===Infinity)url.searchParams.set('todo','1');
      url.hash='productos';
      try{history.replaceState(null,'',url)}catch{/* Navegación local restringida. */}
    }
  }
  function setCategory(name){
    category=name; favs=false; field.value='';limit=6;
    filter();
  }
  document.addEventListener('click',e=>{
    const cat=e.target.closest('[data-category]');
    if(cat)setCategory(filters[cat.dataset.category]);
    if(e.target.closest('#reset')||e.target.closest('a[href="#productos"]'))setCategory('Todos');
  });
  $('#saved').onclick=()=>{favs=!favs;category='Todos';field.value='';limit=Infinity;filter()};
  field.oninput=()=>{limit=Infinity;filter()};
  $('#more').onclick=()=>{limit=Infinity; filter();grid.children[6]?.querySelector('h3 a').focus({preventScroll:true});grid.children[6]?.scrollIntoView({block:'nearest'})};
  addEventListener('favoritos:cambio',()=>{if(favs)filter()});
  addEventListener('pageshow',()=>{if(favs)filter(false)});
  filter(false);

  // Desplazamiento nativo en pantalla táctil, arrastre con ratón y navegación por teclado.
  const track=$('.gallery-track'),meter=$('.gallery-progress');
  const step=()=>track.children[1].offsetLeft-track.children[0].offsetLeft;
  function updateMeter(){
    const total=track.scrollWidth, visible=track.clientWidth;
    meter.style.setProperty('--size',visible*100/total+'%');
    meter.style.setProperty('--start',track.scrollLeft*100/total+'%');
    $('[data-gallery="-1"]').disabled=track.scrollLeft<=1;
    $('[data-gallery="1"]').disabled=track.scrollLeft+visible>=total-1;
  }
  function scrollByCard(dir){
    track.scrollBy({left:dir*step(),behavior:reduceMotion.matches?'instant':'smooth'});
  }
  track.onkeydown=e=>{
    if(['ArrowRight','ArrowLeft'].includes(e.key)){
      e.preventDefault();
      scrollByCard(e.key==='ArrowRight'?1:-1);
    }
  };
  document.querySelectorAll('[data-gallery]').forEach(btn=>btn.onclick=()=>scrollByCard(Number(btn.dataset.gallery)));
  track.addEventListener('scroll',updateMeter,{passive:true});
  new ResizeObserver(updateMeter).observe(track);
  let drag;
  track.ondragstart=e=>e.preventDefault();
  track.onpointerdown=e=>{
    if(e.pointerType==='mouse' && e.button===0)drag={id:e.pointerId,x:e.clientX,pos:track.scrollLeft};
  };
  track.onpointermove=e=>{
    if(!drag || drag.id!==e.pointerId || !(e.buttons&1))return;
    const delta=e.clientX-drag.x;
    if(!track.classList.contains('dragging') && Math.abs(delta)>6){
      track.setPointerCapture(e.pointerId);
      track.classList.add('dragging');
    }
    if(track.classList.contains('dragging'))track.scrollLeft=drag.pos-delta;
  };
  function finishDrag(){
    drag=null;
    if(!track.classList.contains('dragging'))return;
    const left=Math.round(track.scrollLeft/step())*step();
    track.classList.remove('dragging');
    track.scrollTo({left,behavior:reduceMotion.matches?'instant':'smooth'});
  }
  track.onpointerup=track.onpointercancel=track.onlostpointercapture=finishDrag;

  const marquee=$('.partner-track'),pause=$('[data-pause]');
  const copy=marquee.firstElementChild.cloneNode(true);
  copy.setAttribute('aria-hidden','true');
  marquee.append(copy);
  marquee.classList.add('is-ready');
  pause.onclick=()=>{
    const stopped=marquee.classList.toggle('paused');
    pause.setAttribute('aria-label',stopped?'Reanudar movimiento':'Pausar movimiento');
    pause.querySelector('path').setAttribute('d',stopped?'M4 2l10 6-10 6Z':'M4 3h3v10H4zm5 0h3v10H9z');
  };

  // Los relatos son ficción editorial. No se usan como reseñas ni en datos estructurados.
  const stories=[
    ['lectura','Clara leyendo junto al ventanal','Clara','El rincón de lectura',$('.story-text blockquote').textContent],
    ['sobremesa','Miguel junto a la barra de la cocina','Miguel','Una cocina abierta','Antes, cuando cocinaba, me perdía la mitad de la conversación. Ahora mis hijos se sientan en la barra y me cuentan su día mientras pico la cebolla.'],
    ['taller','Inés en el escritorio junto a su ventana','Inés','Un estudio en casa','Moví el escritorio a la ventana. Bajo el roller lo justo para que el sol no me dé en los ojos y todavía veo las copas de los árboles.']
  ];
  const story=$('.story-layout'),portrait=$('.story-image img'),storyText=$('.story-text');
  const dots=[...document.querySelectorAll('.story-dots button')];
  let current=0,queued=0;
  async function showStory(next){
    current=(next+stories.length)%stories.length;
    const index=current, token=++queued;
    const [asset,alt,who,what,quote]=stories[index];
    const img=new Image();
    img.src='assets/'+asset+'.webp';
    if(!reduceMotion.matches){
      const out=storyText.animate([{opacity:1},{opacity:0}],{duration:135,fill:'forwards'});
      await Promise.allSettled([img.decode(),out.finished]);
      out.cancel();
      if(token!==queued)return;
    }
    portrait.src=img.src;
    portrait.alt=alt;
    storyText.querySelector('blockquote').textContent=quote;
    storyText.querySelector('p').firstChild.nodeValue=who+' ';
    storyText.querySelector('span').textContent=what;
    $('.story-count').textContent='0'+(index+1)+' / 03';
    dots.forEach((el,i)=>el.setAttribute('aria-pressed',i===index));
    if(!reduceMotion.matches){
      revealPhoto(portrait);
      [...storyText.children].forEach((el,i)=>el.animate([{transform:'translateY(9px)',opacity:0},{transform:'none',opacity:1}],{duration:350,delay:i*80,fill:'backwards'}));
    }
  }
  const turn=dir=>showStory(current+dir);
  swipes(story,turn);
  document.querySelectorAll('[data-story]').forEach(b=>b.onclick=()=>turn(Number(b.dataset.story)));
  dots.forEach((el,i)=>el.onclick=()=>{if(i!==current)showStory(i)});
  story.onkeydown=e=>{
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
      e.preventDefault();
      turn(e.key==='ArrowLeft'?-1:1);
    }
  };
  function revealPhoto(img){
    img.animate([{clipPath:'ellipse(0% 90% at 0 50%)',filter:'brightness(1.24)'},{clipPath:'ellipse(126% 100% at 0 50%)',filter:'brightness(1)'}],{duration:610,easing:'cubic-bezier(.25,.74,.25,1)'});
  }
  if(!reduceMotion.matches && 'IntersectionObserver' in window){
    const observe=new IntersectionObserver(entries=>{
      for(const {isIntersecting,target} of entries){
        if(!isIntersecting)continue;
        observe.unobserve(target);
        if(reduceMotion.matches)continue;
        if(target===story){revealPhoto(portrait);continue}
        if(target.matches('.about-visual')){
          revealPhoto($('.about-photo img'));
          $('.about-detail').animate([{opacity:0,transform:'translateY(12px)'},{opacity:1,transform:'none'}],{duration:420,delay:220,fill:'backwards'});
        }else{
          let n=0;
          const words=document.createTreeWalker(target,NodeFilter.SHOW_TEXT);
          const nodes=[];
          while(words.nextNode())nodes.push(words.currentNode);
          for(const node of nodes){
            const frag=document.createDocumentFragment();
            for(const token of node.nodeValue.split(/(\s+)/)){
              if(!token.trim()){frag.append(token);continue}
              const span=document.createElement('span');
              span.style.display='inline-block';
              span.textContent=token;
              frag.append(span);
              span.animate([{opacity:.15,transform:'translateY(.28em)'},{opacity:1,transform:'none'}],{duration:365,delay:45*n++,fill:'backwards'});
            }
            node.replaceWith(frag);
          }
        }
      }
    },{threshold:.12});
    ['#about-title','.about-visual','.story-layout'].forEach(key=>observe.observe($(key)));
  }
})();
