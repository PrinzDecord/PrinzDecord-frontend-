// Mobiliario en metros, Y vertical y frente hacia +Z. Las piezas móviles usan
// pivotes en el canto y guías independientes para mantener las holguras.
import * as THREE from 'three';
import { sub, material, mesh, box, cylinder, wire, model, randomSource, bitmap } from './piezas.mjs';

function acabados(color) {
  const rand = randomSource(19);
  // Un único mapa de poro para toda la carpintería. Se conserva la veta al cambiar de tono.
  const poro = bitmap(384, 384, (data, i, u, v) => {
    const x = 2 * Math.PI * u, y = 2 * Math.PI * v;
    const onda = x + .008 * Math.sin(5*x + .85*Math.sin(y)) + .004 * Math.cos(13*x + y);
    const trazo = Math.sin(42*onda + 2.8*Math.sin(6*x) + Math.cos(15*x + 2*y));
    const luz = 238 + 8*Math.cos(9*onda) + 4*Math.sin(62*onda) - 21*Math.max(0,trazo)**9
      + 8*Math.cos(130*onda + Math.sin(y)) + 18*(rand() - .5);
    data[i] = data[i+1] = data[i+2] = luz;
  });
  const madera = material(color || 0xdfb987, .51, 0, {map:poro, bumpMap:poro, bumpScale:.0003});
  const casco = material(0xb99b77, .65, 0, {map:poro});
  const fondo = material(0x705743, .86, 0, {map:poro});
  return {
    madera, casco, fondo, negro:material(0x272727,.35,.35), acero:material(0xb9baba,.28,.77),
    laton:material(0xc6a365,.29,.61), porcelana:material(0xf1e9da,.36), pizarra:material(0x464a4d,.58)
  };
}

function caja(g, m, x, y, w, h, d, repisas) {
  box(g, m.fondo, w-.036, h-.036, .012, x, y+h/2, .006);
  for (const lado of [-1,1]) {
    box(g,m.madera,.018,h,d,x+lado*(w-.018)/2,y+h/2,d/2,.001);
    box(g,m.casco,w-.036,.018,d,x,y+h/2+lado*(h-.018)/2,d/2,.001);
  }
  for (const pos of repisas) {
    box(g,m.casco,w-.036,.018,d-.04,x,pos,d/2-.006,.001);
    box(g,m.fondo,w-.036,.003,d-.045,x,pos-.01,d/2-.006);
  }
}

function cuenco(g, mat, x, y, z, r) {
  const perfil = [[0,0],[.53,0],[.56,.08],[.84,.19],[.99,.56],[1,.65],[.96,.65],
    [.95,.56],[.81,.23],[.5,.11],[0,.11]];
  const geo=new THREE.LatheGeometry(perfil.map(([u,v])=>new THREE.Vector2(u*r,v*r)),36);
  geo.normalizeNormals();
  mesh(g,geo,mat,x,y,z);
}

function cajon(g, m, x, y, w, h, z) {
  const frente=sub(g,x,y,z);
  box(frente,m.madera,w-.008,h-.025,.019,0,-.009,0,.002);
  box(frente,m.negro,w-.008,.016,.016,0,h/2-.016,-.008,.002);
  box(frente,m.casco,w-.074,.016,.467,0,-h/2+.042,-.246);
  for (const lado of [-1,1]) box(frente,m.casco,.015,h-.077,.45,lado*(w/2-.03),-.01,-.239);
  box(frente,m.casco,w-.074,h-.077,.016,0,-.01,-.472);
  return frente;
}

function lavadero(g,m) {
  const cuarzo = material(0xece4d5,.31);
  // Encimera con hueco real para la cubeta y el grifo.
  const x=-.96;
  for (const [a,b,c,d] of [[-1.45,-1.22,0,.65],[-.7,1.45,0,.65],
    [-1.22,-.7,0,.15],[-1.22,-.7,.53,.65]]) {
    box(g,cuarzo,b-a,.04,d-c,(a+b)/2,.89,(c+d)/2);
  }
  const sink=sub(g,x,.91,.34);
  box(sink,m.acero,.524,.008,.384,0,-.18,0,.003);
  for (const lado of [-1,1]) {
    box(sink,m.acero,.004,.18,.38,.258*lado,-.088,0);
    box(sink,m.acero,.52,.18,.004,0,-.088,.188*lado);
    box(sink,m.acero,.02,.004,.41,.26*lado,.002,0,.002);
    box(sink,m.acero,.52,.004,.02,0,.002,.19*lado,.002);
  }
  cylinder(sink,m.negro,.04,.002,0,-.175,-.08);
  cylinder(sink,m.acero,.03,.003,0,-.174,-.08);
  cylinder(sink,m.negro,.024,.125,0,.0625,-.238);
  wire(sink,m.negro,.012,[[0,.116,-.238],[0,.3,-.238],[0,.35,-.214],
    [0,.38,-.143],[0,.35,-.07],[0,.30,-.046],[0,.26,-.046]],36);
  cylinder(sink,m.laton,.014,.033,0,.249,-.046);
  cylinder(sink,m.negro,.018,.04,.023,.084,-.238,'x');
  cylinder(sink,m.negro,.004,.086,.041,.124,-.238);
  const rand=randomSource(43);
  const veteado=bitmap(640,128,(data,i,u,v)=>{
    const t=u*24+v*1.3+Math.sin(11*u+v*2)*.64+Math.sin(53*u+9*v)*.24
      + Math.sin(130*u-26*v)*.054 + rand()*.036;
    const sombra=20*Math.max(0,Math.cos(t))**180+10*Math.sin(t)+rand()*4;
    data[i]=251-sombra;data[i+1]=247-sombra;data[i+2]=242-sombra;
  });
  box(g,material(0xf4ebdc,.38,0,{map:veteado}),2.88,.63,.02,0,1.225,.01);
  box(g,m.laton,2.88,.015,.009,0,.918,.024);
}

function horno(g,m) {
  const cristal=material(0x14171b,.12,.36);
  const h=sub(g,.78,.568,.607);
  box(h,m.negro,.596,.596,.552,0,0,-.268,.003);
  box(h,cristal,.496,.34,.013,0,-.05,.008,.006);
  box(h,m.acero,.596,.102,.014,0,.244,.01,.003);
  box(h,m.negro,.158,.061,.01,0,.244,.017,.003);
  for (const lado of [-1,1]) {
    cylinder(h,m.negro,.031,.025,.206*lado,.244,.029,'z');
    cylinder(h,m.acero,.025,.006,.206*lado,.244,.042,'z');
    box(h,m.acero,.02,.023,.04,.23*lado,.153,.027,.002);
  }
  box(h,m.acero,.51,.024,.023,0,.153,.046,.004);
  box(h,cristal,.59,.009,.514,0,.347,-.279,.004);
  for (const [x,z,r] of [[-.135,-.41,.087],[.136,-.41,.097],[-.135,-.18,.108],[.136,-.18,.077]]) {
    mesh(h,new THREE.RingGeometry(r-.002,r,64),m.acero,x,.352,z).rotation.x=-Math.PI/2;
  }
}

export function cocina(color) {
  const g=new THREE.Group(), m=acabados(color), bisagras=[], guias=[];
  function puertas(x, y, w, h, d) {
    for (const lado of [-1,1]) {
      const hoja=sub(g,x+lado*(w/2-.004),y,d+.022);
      box(hoja,m.madera,w/2-.007,h-.007,.019,-lado*(w/4-.0035),h/2,-.0095,.002);
      // Los tiradores se acercan al canto accesible desde la zona de trabajo.
      const altura=y>1?.05:h-.05;
      box(hoja,m.negro,.165,.007,.027,-lado*(w/2-.135),altura,.013,.002);
      box(hoja,m.laton,.165,.012,.005,-lado*(w/2-.135),altura,.026,.002);
      for (const pos of [.092,h-.092]) {
        box(hoja,m.acero,.06,.032,.009,-lado*.037,pos,-.023,.002);
      }
      bisagras.push({hoja,lado});
    }
  }
  box(g,m.negro,2.792,.105,.508,0,.0525,.284,.003);
  caja(g,m,-.96,.105,.96,.765,.59,[]);
  puertas(-.96,.105,.96,.765,.59);
  caja(g,m,0,.105,.96,.765,.59,[]);
  for (let i=0;i<3;i++) {
    const frente=cajon(g,m,0,.2325+i*.255,.96,.255,.602);
    guias.push({frente,recorrido:.135+i*.125});
  }
  caja(g,m,.78,.105,.6,.765,.59,[]);
  box(g,m.madera,.592,.157,.02,.78,.187,.602,.002);
  caja(g,m,1.26,.105,.36,.765,.59,[.46]);
  box(g,m.madera,.352,.757,.02,1.26,.4875,.602,.002);
  lavadero(g,m);
  horno(g,m);
  // Módulos altos y nicho de vajilla.
  for (const x of [-.96,0,.96]) {
    caja(g,m,x,1.54,.96,.8,.33,[1.937]);
    if(x) puertas(x,1.54,.96,.8,.33);
    const led=material(0xffebc3,.45,0,{emissive:0xffe4ad,emissiveIntensity:.4});
    box(g,led,.93,.006,.022,x,1.536,.245);
  }
  for (const x of [-1.15,-.76,.94,.195]) {
    for(let i=0;i<5;i++) cylinder(g,m.porcelana,.116,.011,x,1.564+i*.014,.157);
  }
  for (const [x,y,r,mat] of [[-.19,1.558,.151,m.pizarra],[.26,1.946,.121,m.porcelana],[1.18,1.946,.102,m.pizarra],[-.85,1.946,.14,m.porcelana]]) {
    cuenco(g,mat,x,y,.172,r);
    cuenco(g,mat,x,y+.036,.172,r*.86);
  }
  for (const [x,h] of [[-.31,.226],[-.145,.16],[.024,.26]]) {
    cylinder(g,m.porcelana,.067,h,x,1.946+h/2,.16);
    cylinder(g,m.casco,.069,.021,x,1.956+h,.16);
  }
  // Tablas y cerámica sobre la encimera.
  for(const [x,w,h,z] of [[-.26,.245,.34,.073],[-.05,.195,.263,.155]]) {
    box(g,m.casco,w,h,.024,x,.91+h/2,z,.011).rotation.x=-.21;
  }
  cuenco(g,m.pizarra,.167,.91,.308,.142);
  // Conexión del desagüe a la pared trasera.
  wire(g,m.pizarra,.024,[[-.96,.731,.26],[-.96,.538,.26],[-.96,.479,.252],
    [-.96,.45,.206],[-.96,.48,.154],[-.96,.512,.107],[-.96,.512,.01]],29);
  cylinder(g,m.negro,.044,.037,-.96,.705,.26);
  return model(g, f => {
    for (const {hoja,lado} of bisagras) hoja.rotation.y=lado*f*1.4;
    for (const {frente,recorrido} of guias) frente.position.z=.602+recorrido*f;
  }, 'Puertas y cajones', .09);
}

// Tres hojas sobre rieles paralelos. Las exteriores se esconden sobre
// el módulo central y dejan libres el perchero y las repisas.
export function closet(color) {
  const g = new THREE.Group(), m = acabados(color);
  const hojas=[];
  box(g,m.negro,2.2,.073,.57,0,.0365,.315,.002);
  for(const x of [-.75,0,.75]) {
    caja(g,m,x,.073,.75,2.27,.56,x>0?[.54,.866,1.195,1.524,1.934]:[.54,1.934]);
    for (const y of [.203,.423]) cajon(g,m,x,y,.706,.22,.536);
    const etui = sub(g,x,1.943,.296);
    box(etui,m.pizarra,.542,.237,.374,0,.119,0,.009);
    box(etui,m.porcelana,.55,.031,.382,0,.246,0,.005);
    box(etui,m.laton,.124,.051,.004,0,.136,.188,.002);
    box(etui,m.porcelana,.106,.038,.004,0,.136,.191);
  }
  // Barra de colgar y perchas.
  for(const centro of [-.75,0]) {
    cylinder(g,m.laton,.015,.717,centro,1.839,.27,'x');
    for (const i of [-2,-1,0,1,2]) {
      const perchero=sub(g,centro+.108*i,1.839,.27);
      perchero.rotation.y=.12;
      if(i!==1) {
        // La tela sigue la pendiente de la percha y gana vuelo hacia el bajo.
        const trama=new THREE.CylinderGeometry(1,1,1,36,12,true);
        const p=trama.getAttribute('position');
        for(let k=0;k<p.count;k++) {
          const t=.5-p.getY(k), a=p.getX(k), b=p.getZ(k);
          const caida=.72+.06*i;
          const ancho=(.198+.015*t)*b;
          const pliegue=a*(.013+.020*t+.010*Math.cos(16*b+.68*t));
          p.setXYZ(k,pliegue,-.066-.079*Math.abs(b)-t*(caida-.079*Math.abs(b))
            -.012*Math.sin(10*b)*t*t,ancho);
        }
        trama.computeVertexNormals();
        const lino=material([0xded6c0,0x676e65,0xb57659,0xe6dac6,0x434857][i+2],.97,0,{side:THREE.DoubleSide});
        mesh(perchero,trama,lino);
      }
      wire(perchero,m.acero,.003,[[0,.004,-.025],[0,.026,0],[0,0,.025],
        [0,-.041,0],[0,-.065,0]],19);
      wire(perchero,m.casco,.011,[[0,-.144,-.207],[0,-.094,-.126],[0,-.064,0],
        [0,-.094,.126],[0,-.144,.207]],22);
      cylinder(perchero,m.casco,.007,.394,0,-.135,0,'z');
    }
  }
  const colores=[m.porcelana,material(0x95846c,.97),m.pizarra,material(0xd3c3ae,.97)];
  for(const [indice,y] of [.549,.875,1.204,1.533].entries()) {
    for (const lado of [-1,1]) {
      for (let j=0;j<2+(indice%2);j++) {
        box(g,colores[(j+indice+lado+1)%4],.293,.074,.372,
          .75+lado*.156, y+.037+j*.074,.304,.034);
      }
    }
  }
  for(const y of [.087,2.33]) {
    box(g,m.casco,2.25,.026,.104,0,y,.612);
    for(const z of [.582,.614,.646]) box(g,m.negro,2.228,.006,.006,0,y+(y<1?.015:-.015),z);
  }
  for(const lado of [-1,1]) box(g,m.madera,.016,2.215,.103,lado*1.117,1.208,.612,.002);
  for(const lado of [-1,0,1]) {
    const hoja=sub(g,lado*.728,1.209,.614+.032*lado);
    box(hoja,m.madera,.753,2.206,.02,0,0,0,.002);
    for(const borde of [-1,1]) {
      box(hoja,m.negro,.008,2.206,.022,borde*.375,0,0,.001);
    }
    if(lado) {
      box(hoja,m.negro,.027,.54,.003,lado*.327,-.129,.011,.001);
      box(hoja,m.laton,.008,.54,.008,lado*.335,-.129,.014,.002);
    }
    hojas.push({hoja,lado});
  }
  return model(g,f=>{
    for(const {hoja,lado} of hojas) hoja.position.x=lado*.728*(1-f);
  }, 'Apertura de puertas', .45);
}

