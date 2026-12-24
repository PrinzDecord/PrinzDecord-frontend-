(() => {
  let loaded;
  function loadViewer(){
    if(!loaded)loaded=new Promise((resolve,reject)=>{
      const script=document.createElement('script');
      script.src='assets/visor-3d.js';
      script.onload=resolve;
      script.onerror=()=>{loaded=null;reject(new Error('Visor no disponible'))};
      document.head.append(script);
    });
    return loaded;
  }

  async function openViewer(p){
    const id=p.id;
    const dialog=document.createElement('dialog');
    dialog.className='viewer';
    dialog.setAttribute('aria-labelledby','viewer-title');
    const currentForm=document.getElementById('pd-order')?.dataset.product===id;
    let tone=Cotizacion.currentOptions(id).tono || '';
    const tones=[['','transparent'],...Object.entries(Cotizacion.colorsFor(id))];
    const options=Cotizacion.hasColor(id);
    dialog.innerHTML=`
      <div class="v-frame">
        <button class="round v-close" autofocus aria-label="Cerrar vista 3D">${icon('close')}</button>
        <div class="v-left">
          <div class="v-stage" role="group" aria-label="Vista interactiva"><p role="status">Preparando el modelo…</p></div>
          <div class="v-tools" hidden>
            <button class="round" aria-label="Alejar" title="Alejar">${icon('minus')}</button>
            <button class="round" aria-label="Restablecer vista" title="Restablecer vista">${icon('reset')}</button>
            <button class="round" aria-label="Acercar" title="Acercar">${icon('plus')}</button>
          </div>
        </div>
        <div class="v-info">
          <p class="eyebrow">Vista interactiva 3D</p>
          <h2 id="viewer-title">${p.nombre}</h2>
          <p class="v-help">Arrastra para girar. Usa la rueda o dos dedos para acercarte.</p>
          <div class="v-slider" hidden>
            <label for="v-range"><span id="v-action"></span><output for="v-range" aria-hidden="true"></output></label>
            <input id="v-range" type="range" min="0" max="100" aria-labelledby="v-action">
          </div>
          ${options?`<div class="v-colors" hidden>
            <p>Tono de preferencia <span aria-live="polite"></span></p>
            <div role="group" aria-label="Elegir tono">${tones.map(([name,hex])=>`<button data-tone="${name}" style="--tone:${hex}" aria-label="${name||'Por definir'}" title="${name||'Por definir'}"></button>`).join('')}</div>
          </div>`:''}
          <button class="btn v-confirm">${currentForm?'Volver a la ficha':'Personalizar y cotizar'} ${icon('arrow')}</button>
          <a download class="v-download" href="modelos/${id}.glb">${icon('download')} Descargar modelo base (.glb)</a>
          <p class="v-note">El archivo conserva el modelo original. Durante la visita revisamos contigo las medidas y los acabados.</p>
        </div>
      </div>`;
    const $=s=>dialog.querySelector(s);
    document.body.append(dialog);
    dialog.showModal();
    let viewer;
    $('.v-close').onclick=()=>dialog.close();
    dialog.onclick=e=>{if(e.target===dialog)dialog.close()};
    dialog.onclose=()=>{viewer?.dispose();dialog.remove()};
    $('.v-confirm').onclick=()=>{
      if(currentForm){
        if(options) dispatchEvent(new CustomEvent('modelo:tono',{detail:{id,tono:tone}}));
        dialog.close();
      }else{
        location.href='producto.html?id='+id+(tone?'&tono='+encodeURIComponent(tone):'');
      }
    };
    function setTone(){
      if(!options)return;
      $('.v-colors p span').textContent=tone||'Por definir';
      dialog.querySelectorAll('[data-tone]').forEach(btn=>btn.setAttribute('aria-pressed',btn.dataset.tone===tone));
      if(currentForm)$('.v-confirm').innerHTML=(tone===(Cotizacion.currentOptions(id).tono||'')?'Volver a la ficha':'Aplicar tono')+' '+icon('arrow');
    }
    try{
      await loadViewer();
      if(!dialog.open)return;
      viewer=window.montarModelo($('.v-stage'),id,Cotizacion.colorsFor(id)[tone]||null);
      const slider=$('#v-range');
      slider.value=Math.round(viewer.initial*100);
      $('.v-slider label span').textContent=viewer.action;
      function showValue(){
        $('.v-slider output').textContent=slider.value+' %';
        slider.setAttribute('aria-valuetext',slider.value+' %');
      }
      showValue();
      slider.oninput=()=>{
        showValue();
        viewer.open(+slider.value/100);
      };
      $('.v-slider').hidden=false;
      $('.v-tools').hidden=false;
      const [out,reset,zoom]=dialog.querySelectorAll('.v-tools button');
      out.onclick=()=>viewer.zoom(1.22);
      reset.onclick=viewer.reset;
      zoom.onclick=()=>viewer.zoom(.82);
      if(options){
        setTone();
        $('.v-colors').hidden=false;
        dialog.querySelectorAll('[data-tone]').forEach(btn=>btn.onclick=()=>{
          tone=btn.dataset.tone;
          setTone();
          viewer.recolor(Cotizacion.colorsFor(id)[tone]||null);
        });
      }
    }catch(error){
      if(!dialog.open)return;
      $('.v-stage').innerHTML=`<img src="${p.foto}" alt="${p.nombre}">`;
      $('.v-help').textContent='Tu navegador no pudo abrir el visor 3D. Puedes descargar el archivo GLB o probar un navegador con WebGL 2.';
    }
  }
  document.addEventListener('click',e=>{
    const id=e.target.closest('button[data-model]')?.dataset.model;
    if(id&&byId(id))openViewer(byId(id));
  });
})();
