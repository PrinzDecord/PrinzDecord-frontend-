// Usa la colección visible como punto de partida y permite cambiar ambos lados.
(() => {
  const trigger=document.getElementById('compare');
  const tips={
    'cocina-melamina':['Cocinas lineales y ambientes integrados','Combina módulos altos y bajos para dejar libre la zona de trabajo','Ubicación de tomas, electrodomésticos y conexiones de agua'],
    'closet-melamina':['Dormitorios y vestidores','Distribuye la ropa entre barras, cajones y repisas','Espacio de apertura y prendas que prefieres colgar o doblar'],
    'ripple-fold':['Salas con ventanales amplios','Se recoge a los lados del riel','Espacio lateral para los pliegues'],
    'barra-acero':['Ventanas con barra a la vista','Se desliza sobre la barra','Dónde fijar los soportes y cómo combinar el metal'],
    'estores-plegables':['Ventanas sobre muebles o repisas','Se pliega hacia arriba','Altura libre para apilar la tela'],
    'roller-duo':['Comedores y salas de uso diario','Superpone bandas de dos telas','Cuánta privacidad necesitas de noche'],
    'roller-blackout-screen':['Dormitorios y salas de TV','Combina dos telas enrollables','Espacio para ambos mecanismos y entradas de luz laterales'],
    'roller-screen':['Escritorios con reflejos','Se enrolla hacia arriba','Orientación de la ventana y apertura del tejido'],
    'motor-cortinas':['Cortinas sobre riel','Mueve los paños en horizontal','Compatibilidad del riel y peso de la tela'],
    'motor-tubular-roller':['Rollers y toldos compatibles','Hace girar el tubo','Diámetro del tubo y dimensiones del tejido'],
    'alfombras':['Zonas de estar y dormitorios','Cubre y delimita el piso','Contorno de los muebles y paso de las puertas'],
    'papel-tapiz':['Muros principales y cabeceras','Reviste la pared','Estado del muro y escala del motivo'],
    'puerta-ducha':['Baños con paso reducido','El vidrio se desliza en paralelo','Ancho libre y sentido de apertura'],
    'toldo-aland':['Terrazas y patios','Los brazos extienden la lona','Dirección del sol y profundidad de sombra']
  };
  const box=document.createElement('dialog');
  box.className='compare-box';
  box.setAttribute('aria-labelledby','compare-title');
  box.innerHTML=`<div class="compare-head"><h2 id="compare-title">Compara productos</h2><button class="round" aria-label="Cerrar comparación">${icon('close')}</button></div>
    <div class="compare-items"><section></section><section></section></div>`;
  document.body.append(box);
  const sides=[...box.querySelectorAll('section')];
  let pair=[];
  function show(){
    sides.forEach((el,i)=>{
      const p=pair[i];
      const facts=tips[p.id] || [p.categoria,p.detalle,'Materiales y acabados disponibles'];
      el.innerHTML=`<label><select aria-label="Elegir producto ${i+1}">${productos.map(q=>
        `<option value="${q.id}" ${p===q?'selected':''} ${pair[1-i]===q?'disabled':''}>${q.nombre}</option>`).join('')}</select>${icon('down')}</label>
        <button data-model="${p.id}" class="compare-img" aria-label="Ver ${p.nombre} en 3D"><img src="${p.foto}" alt=""><span>${icon('cube')} 3D</span></button>
        <h3>${p.nombre}</h3>
        ${['Para qué espacio','Cómo funciona','Qué conviene revisar'].map((label,n)=>`<div class="compare-row"><b>${label}</b>${facts[n]}</div>`).join('')}
        <a class="text-link" href="producto.html?id=${p.id}">Ver ficha ${icon('arrow')}</a>`;
      el.querySelector('select').onchange=e=>{
        pair[i]=byId(e.target.value);
        show();
        el.querySelector('select').focus({preventScroll:true});
      };
    });
  }
  trigger.onclick=()=>{
    const visible=[...document.querySelectorAll('#grid [data-model]')].map(btn=>byId(btn.dataset.model));
    const first=visible[0]||productos[0];
    const second=visible[1]||productos.find(p=>p!==first&&p.categoria===first.categoria)||productos.find(p=>p!==first);
    pair=[first,second];
    show();box.showModal();box.scrollTop=0;
  };
  box.querySelector('.round').onclick=()=>box.close();
  box.addEventListener('click',e=>{if(e.target===box){
    const r=box.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)box.close();
  }});
})();
