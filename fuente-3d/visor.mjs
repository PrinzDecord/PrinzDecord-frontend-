import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { textiles } from './textiles.mjs';
import { objetos } from './objetos.mjs';

function release(group) {
  const resources = new Set();
  group.traverse(node=>{
    if(node.geometry) resources.add(node.geometry);
    if(node.shadow) resources.add(node.shadow);
    for(const mat of [].concat(node.material||[])){
      if(!mat)continue;
      for(const key of ['map','bumpMap','normalMap','roughnessMap','alphaMap']) if(mat[key])resources.add(mat[key]);
      resources.add(mat);
    }
  });
  resources.forEach(r=>r.dispose());
}

function lighting(scene, furniture){
  scene.add(new THREE.HemisphereLight(0xfff9f2,0xe5d5c0,1.47));
  for(const [x,y,z,power,color] of [[-4,4,3,2.18,0xfff4e5],[3,1,1,.67,0xf6fbff],[1,4,-3,1.72,0xfff7eb]]){
    const light = new THREE.DirectionalLight(color,power);
    light.position.set(x,y,z);
    if(furniture && x===-4){
      light.castShadow=true;
      light.target.position.set(0,1.14,.34);
      scene.add(light.target);
      light.shadow.mapSize.set(1024,1024);
      light.shadow.normalBias=.003;
      light.shadow.bias=-.0003;
      Object.assign(light.shadow.camera,{near:1,far:10,left:-2.35,right:2.35,top:2.35,bottom:-2.35});
      light.shadow.camera.updateProjectionMatrix();
    }
    scene.add(light);
  }
  // Reflejos de estudio para las barras, perfiles y motores metálicos.
  const surface=document.createElement('canvas');
  surface.width=256;surface.height=128;
  const ctx=surface.getContext('2d');
  ctx.fillStyle='#706b65';ctx.fillRect(0,0,256,128);
  ctx.fillStyle='#dad6d2';ctx.fillRect(0,0,256,56);
  ctx.fillStyle='#fff';ctx.fillRect(40,18,42,70);ctx.fillRect(174,18,24,64);
  ctx.fillStyle='#332e2c';ctx.fillRect(125,34,18,65);
  const env=new THREE.CanvasTexture(surface);
  env.mapping=THREE.EquirectangularReflectionMapping;
  env.colorSpace=THREE.SRGBColorSpace;
  scene.environment=env;
  scene.environmentIntensity=.48;
}

window.montarModelo=function(stage,id,color){
  const renderer=new THREE.WebGLRenderer({antialias:true,alpha:true,powerPreference:'low-power'});
  const canvas=renderer.domElement;
  renderer.setPixelRatio(Math.min(devicePixelRatio,2));
  stage.replaceChildren(canvas);
  canvas.tabIndex=0;
  canvas.setAttribute('aria-label','Modelo 3D. Usa las flechas para girar y las teclas más y menos para acercar o alejar.');
  const camera=new THREE.PerspectiveCamera(32,1,.001,1000);
  const scene=new THREE.Scene();
  const furniture=id.endsWith('-melamina');
  renderer.shadowMap.enabled=furniture;
  renderer.shadowMap.type=THREE.PCFSoftShadowMap;
  lighting(scene,furniture);
  const controls=new OrbitControls(camera,canvas);
  controls.enablePan=true;
  controls.screenSpacePanning=true;
  controls.rotateSpeed=.75;
  controls.zoomSpeed=.8;

  let current,position,closed=false,frame=0;
  const build=tone=>objetos(id,tone)||textiles(id,tone);
  const draw=()=>{if(!closed)renderer.render(scene,camera)};
  function requestDraw(){
    if(!frame && !closed)frame=requestAnimationFrame(()=>{frame=0;draw()});
  }
  controls.addEventListener('change',requestDraw);
  current=build(color);
  scene.add(current.group);
  const bounds=new THREE.Box3();
  for(const amount of [0,1,.5]){
    current.setOpen(amount);
    current.group.updateMatrixWorld(true);
    bounds.union(new THREE.Box3().setFromObject(current.group,true));
  }
  position=current.initial;
  current.setOpen(position);
  const center=bounds.getCenter(new THREE.Vector3());
  const size=bounds.getSize(new THREE.Vector3());
  const [azimuth,elevation]=({
    'alfombras':[19,54],'papel-tapiz':[21,12],'toldo-aland':[27,22],
    'motor-cortinas':[24,28],'motor-tubular-roller':[29,16],
    'puerta-ducha':[22,7], 'cocina-melamina':[20,13], 'closet-melamina':[19,8]
  })[id] || [19,8];
  function reset(){
    const rad=Math.PI/180;
    const a=azimuth*rad, b=elevation*rad;
    const horizontal=Math.cos(a)*size.x + Math.sin(a)*size.z;
    const depth=Math.sin(a)*size.x + Math.cos(a)*size.z;
    const tall=Math.cos(b)*size.y+Math.sin(b)*depth;
    const distance=.57*Math.max(tall,horizontal/camera.aspect)/Math.tan(camera.fov*rad/2)+.36*depth;
    camera.position.setFromSphericalCoords(distance,Math.PI/2-b,a).add(center);
    camera.near=distance*.008;
    camera.far=distance*25;
    camera.updateProjectionMatrix();
    controls.minDistance=distance*.18;
    controls.maxDistance=distance*3.4;
    controls.target.copy(center);
    controls.update();
    requestDraw();
  }
  function resize(){
    const {clientWidth:w,clientHeight:h}=stage;
    if(!w||!h)return;
    renderer.setSize(w,h,false);
    camera.aspect=w/h;
    reset();
  }
  function zoom(factor){
    camera.position.sub(controls.target).multiplyScalar(factor).add(controls.target);
    controls.update();
  }
  canvas.onkeydown=e=>{
    if(e.key==='+'||e.key==='=') zoom(.82);
    else if(e.key==='-')zoom(1.22);
    else if(e.key.startsWith('Arrow')){
      const s=new THREE.Spherical().setFromVector3(camera.position.clone().sub(controls.target));
      s.theta+=({ArrowRight:.18,ArrowLeft:-.18})[e.key]||0;
      s.phi+=({ArrowDown:.18,ArrowUp:-.18})[e.key]||0;
      camera.position.setFromSpherical(s.makeSafe()).add(controls.target);
      controls.update();
    } else return;
    e.preventDefault();
  };
  resize();draw();
  const observer=new ResizeObserver(resize);
  observer.observe(stage);
  return {
    initial:position,action:current.action,reset,zoom,
    open(value){position=value;current.setOpen(value);requestDraw()},
    recolor(tone){
      const updated=build(tone);
      updated.setOpen(position);
      scene.remove(current.group);
      release(current.group);
      current=updated;
      scene.add(current.group);
      requestDraw();
    },
    dispose(){
      closed=true;
      cancelAnimationFrame(frame);
      observer.disconnect();
      controls.dispose();
      release(scene);
      scene.environment.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      canvas.remove();
    }
  };
};