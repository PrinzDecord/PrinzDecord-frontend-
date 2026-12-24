import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

// Modelos de referencia en metros. +Y vertical, +Z hacia la habitación.
// Se modifica la geometría existente para mover el tejido sin generar mallas
// ni texturas nuevas por cada paso del control de apertura.
const { sin, cos, PI, min, max } = Math;
const clamp = v => min(1, max(0, v));
const sides = [-1, 1];

function assembly(parent, name, x = 0, y = 0, z = 0) {
  const g = new THREE.Group();
  g.name = name;
  g.position.set(x, y, z);
  if (parent) parent.add(g);
  return g;
}

function mesh(parent, name, geo, mat, x, y, z) {
  const m = new THREE.Mesh(geo, mat);
  m.name = name;
  m.position.set(x, y, z);
  m.castShadow = !mat.transparent;
  m.receiveShadow = true;
  parent.add(m);
  return m;
}

function block(parent, name, mat, x, y, z, w, h, d, r = 0) {
  const geo = r ? new RoundedBoxGeometry(w, h, d, 1, r) : new THREE.BoxGeometry(w, h, d);
  return mesh(parent, name, geo, mat, x, y, z);
}

function spindle(parent, name, mat, x, y, z, radius, length, axis = 'x') {
  const c = mesh(parent, name, new THREE.CylinderGeometry(radius, radius, length, 28), mat, x, y, z);
  if (axis === 'x') c.rotation.z = PI / 2;
  if (axis === 'z') c.rotation.x = PI / 2;
  return c;
}

function hardware() {
  const surface = (color, metalness, roughness) => new THREE.MeshStandardMaterial({color, metalness, roughness});
  return {
    pearl: surface(0xf5f3ea, .13, .39),
    steel: surface(0xc5c2bb, .68, .24),
    pewter: surface(0x918d84, .60, .33),
    recess: surface(0x343432, .26, .49),
    linen: surface(0xc8c0b2, .04, .86)
  };
}

// Trama repetible. El gris varía con cada hilo, con algunas mechas largas.
// La variante de malla deja pasar la luz por una cuadrícula de pequeños poros.
function weave(screen) {
  const n = 256;
  const rgba = new Uint8Array(n * n * 4);
  let state = 3557;
  const random = () => (state = Math.imul(1664525, state) + 1013904223 >>> 0) / 4294967296;
  const warp = Array.from({ length: n }, () => 18 * random());
  const weft = Array.from({ length: n }, () => 21 * random());
  for (let y = 0; y < n; ++y) {
    for (let x = 0; x < n; ++x) {
      const i = 4 * (n * y + x);
      const thread = ((x >> 1) + (y >> 1)) % 2 ? x : y;
      const crease = thread % 2 ? 10 : 0;
      const light = 255 - warp[x] - weft[y] - crease - random() * 16;
      const pore = screen && (x % 4 < 2 && y % 4 < 2);
      rgba[i] = rgba[i + 1] = rgba[i + 2] = light - (pore ? 24 : 0);
      rgba[i + 3] = pore ? 0 : 255;
    }
  }
  const map = new THREE.DataTexture(rgba, n, n);
  map.name = screen ? 'Malla' : 'Lino';
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.generateMipmaps = true;
  map.minFilter = THREE.LinearMipmapLinearFilter;
  map.magFilter = THREE.LinearFilter;
  map.anisotropy = 4;
  map.colorSpace = THREE.SRGBColorSpace;
  map.needsUpdate = true;
  return map;
}

function linen(color, opacity = 1) {
  const screen = opacity < 1;
  const map = weave(screen);
  const mat = new THREE.MeshStandardMaterial({
    color, map, side: THREE.DoubleSide, vertexColors: true,
    roughness: .95, opacity, transparent: screen, depthWrite: !screen,
    bumpMap: map, bumpScale: .00055,
  });
  mat.name = screen ? 'Tejido translúcido' : 'Tejido tupido';
  mat.forceSinglePass = true;
  return mat;
}

function evenly(n, extra = []) {
  return [...new Set(Array.from({length: n + 1}, (_, i) => i / n).concat(extra))].sort((a, b) => a - b);
}

// Permite añadir hileras junto a las costuras sin aumentar la resolución
// en toda la tela. Los atributos de color simulan oclusión en las dobleces.
function sheet(parent, name, mat, us, vs) {
  const nu = us.length, nv = vs.length;
  const geo = new THREE.PlaneGeometry(1, 1, nu - 1, nv - 1);
  const { position, uv } = geo.attributes;
  const colors = new THREE.BufferAttribute(new Float32Array(nu * nv * 3), 3);
  geo.setAttribute('color', colors);
  mesh(parent, name, geo, mat, 0, 0, 0);
  let k = 0;
  function point(x, y, z, u, v, ao) {
    position.setXYZ(k, x, y, z);
    uv.setXY(k, u / .205, v / .205);
    const shade = clamp(ao);
    colors.setXYZ(k++, shade, shade, shade);
  }
  return function update(sample) {
    k = 0;
    for (let j = 0; j < nv; ++j) {
      for (let i = 0; i < nu; ++i) sample(point, us[i], vs[j], j);
    }
    position.needsUpdate = uv.needsUpdate = colors.needsUpdate = true;
    geo.computeVertexNormals();
    geo.computeBoundingBox();
    geo.computeBoundingSphere();
  };
}

function model(group, update, initial, action = 'Apertura') {
  function setOpen(f) { update(clamp(f)); }
  setOpen(initial);
  return { group, setOpen, initial, action };
}

function curtainRod(g, kit, half, y) {
  const {steel, pewter, recess} = kit;
  const pole = assembly(g, 'Barra de acero', 0, y);
  spindle(pole, 'Tubo pulido', steel, 0, 0, 0, .018, half * 2 + .18);
  for (const s of sides) {
    const x = (half + .095) * s;
    spindle(pole, 'Remate', steel, x, 0, 0, .029, .085);
    spindle(pole, 'Tope', pewter, x + s * .044, 0, 0, .027, .005);
    spindle(pole, 'Friso', recess, x - s * .026, 0, 0, .0295, .004);
    spindle(pole, 'Friso satinado', pewter, x - s * .035, 0, 0, .030, .005);
    const a = s * (half + .03);
    spindle(pole, 'Roseta', steel, a, 0, -.132, .044, .009, 'z');
    spindle(pole, 'Soporte', pewter, a, 0, -.070, .012, .12, 'z');
    spindle(pole, 'Sujeción', pewter, a, 0, 0, .024, .023);
    for (const t of sides) spindle(pole, 'Tornillo', recess, a, t * .031, -.127, .0034, .001, 'z');
  }
}

function motorTrack(g, kit, half, y) {
  const {pearl, steel, pewter, recess} = kit;
  const track = assembly(g, 'Riel motorizado', 0, y);
  const w = half * 2 + .056;
  block(track, 'Perfil', pearl, 0, 0, 0, w, .033, .045, .004);
  block(track, 'Canal de correderas', recess, 0, -.016, 0, w, .002, .014);
  block(track, 'Ranura', steel, 0, -.008, .0225, w, .002, .0009);
  for (const s of sides) {
    block(track, 'Terminal', pearl, s * (half + .029), 0, 0, .045, .036, .048, .006);
    for (const p of [.28, .85]) {
      block(track, 'Fijación al techo', pewter, s * p * half, .019, 0, .06, .005, .054, .002);
    }
  }
  const drive = assembly(track, 'Accionamiento', half + .018);
  block(drive, 'Engranaje', pearl, 0, -.006, -.05, .053, .049, .13, .006);
  block(drive, 'Motor vertical', pearl, 0, -.191, -.095, .047, .332, .046, .012);
  for (const y of [-.05, -.33]) block(drive, 'Junta', steel, 0, y, -.095, .0475, .002, .0465, .0007);
  spindle(drive, 'Indicador', recess, .0235, -.312, -.095, .003, .001);
}

function drapery(id, color) {
  const rod = id === 'barra-acero';
  const g = assembly(null, rod ? 'Cortinas con argollas' : 'Ripple Fold');
  const kit = hardware();
  const half = rod ? 1.17 : 1.29, top = 1.09, drop = 2.24;
  const waves = rod ? 6 : 8;
  const fabric = linen(color || (rod ? '#bda28a' : '#eadac3'));
  if (rod) curtainRod(g, kit, half, top + .068);
  else motorTrack(g, kit, half, top + .031);
  const edge = [.002, .009, .010, .011];
  const rows = evenly(34, [.002, .033, .034, .035, .963, .964, .965, .998]);
  const columns = evenly(24 * waves, edge.concat(edge.map(t => 1 - t)));
  const panels = sides.map(s => {
    const panel = assembly(g, s < 0 ? 'Paño izquierdo' : 'Paño derecho');
    const hooks = [];
    for (let i = 0; i <= waves * 2; ++i) {
      const hook = assembly(panel, rod ? 'Argolla' : 'Corredera', 0, top);
      if (rod) {
        const loop = mesh(hook, 'Aro satinado', new THREE.TorusGeometry(.028, .0042, 8, 32), kit.steel, 0, .062, 0);
        loop.rotation.y = PI / 2;
        const eye = mesh(hook, 'Anilla', new THREE.TorusGeometry(.007, .002, 6, 16), kit.pewter, 0, .026, 0);
        eye.rotation.z = .22;
        block(hook, 'Pinza', kit.pewter, 0, .007, 0, .012, .026, .009, .002);
      } else {
        block(hook, 'Guía', kit.pearl, 0, .011, 0, .013, .013, .011, .003);
        block(hook, 'Gancho', kit.steel, 0, -.001, 0, .005, .016, .004);
      }
      hooks.push(hook);
    }
    const surface = sheet(panel, 'Tela con dobladillo', fabric, columns, rows);
    return f => {
      const span = half * (1 - f * (rod ? .80 : .77));
      const sideAt = t => s * (half - t * span);
      hooks.forEach((h, i) => { h.position.x = sideAt(i / (2 * waves)); });
      surface((point, u, v) => {
        const t = s < 0 ? u : 1 - u;
        const phase = 2 * PI * waves * t;
        // La cabecera permanece sobre el riel. La base gana vuelo y varía
        // ligeramente la fase de cada onda por el peso de la tela.
        const drift = v * (.19 * sin(11 * t + 1.8 * v + s) + .11 * sin(18 * t - 3 * v));
        const theta = phase + drift;
        const wave = sin(theta);
        const fullness = (rod ? .058 : .064) + f * .017;
        const folds = wave + v * .045 * sin(theta * 2.1 + v * 2.2 + s);
        const texture = (.0037 + .0022 * v) * sin(3 * theta + 1.8 * v) * (.85 + .15 * s);
        const z = fullness * folds * (1 - .12 * v + v * .075 * sin(20 * t + s)) + texture;
        const bottom = sin(5 * t + s) * .008 + cos(phase + s) * .005 + .002 * sin(2 * theta);
        const loose = rod ? -.017 * wave * wave * (1 - v) : 0;
        const y = top - v * drop + bottom * v * v + loose;
        const x = sideAt(t) + s * (v * v * (.019 * (1 - 2 * t) + .0045 * sin(9 * t - v + s)) - t * f * .075 * v);
        const selvage = min(t, 1 - t);
        const band = v < .034 || v > .964 || selvage < .010;
        const seam = Math.abs(v - .034) < 1e-5 || Math.abs(v - .964) < 1e-5 || Math.abs(selvage - .010) < 1e-5;
        const ao = (.91 + .16 * wave - .055 * f + .035 * cos(theta * 2 + .25)) * (seam ? .55 : band ? .86 : 1);
        point(x, y, z + (seam ? -.001 : 0), t * 2.42, v * drop, ao);
      });
    };
  });
  return model(g, f => panels.forEach(update => update(f)), rod ? .28 : .16);
}

function roman(color) {
  const g = assembly(null, 'Estor plegable de varillas');
  const kit = hardware();
  const fabric = linen(color || '#e7d1b5');
  const width = 1.64, top = .966, count = 7, height = .28;
  const columns = evenly(40, [.002, .013, .014, .015, .985, .986, .987, .998]);
  const rows = evenly(22, [.008, .97, .98]);
  const frame = assembly(g, 'Mecanismo', 0, top, -.027);
  block(frame, 'Perfil', kit.pearl, 0, .014, 0, width - .012, .048, .05, .004);
  block(frame, 'Regleta', kit.pewter, 0, .014, .025, width, .035, .003);
  for (const s of sides) {
    block(frame, 'Tapa', kit.steel, s * (width - .012) / 2, .014, 0, .012, .049, .051, .003);
    block(frame, 'Anclaje', kit.pewter, s * width * .4, .04, 0, .072, .005, .055, .002);
  }
  const cords = [-.68, -.23, .23, .68];
  for (const x of cords) {
    block(frame, 'Pasacintas', kit.pearl, x, -.01, .008, .049, .021, .039, .003);
    spindle(frame, 'Rodillo', kit.pewter, x, -.016, .009, .009, .025);
  }
  const stages = [];
  for (let i = 0; i < count; i++) {
    const stage = assembly(g, 'Pliegue ' + (i + 1));
    const fabricPanel = sheet(stage, 'Lino', fabric, columns, rows);
    const lower = assembly(stage, 'Vaina y varilla');
    if (i === count - 1) {
      block(lower, 'Contrapeso', kit.linen, 0, .002, -.001, width, .026, .013, .004);
    } else {
      spindle(lower, 'Refuerzo transversal', kit.linen, 0, 0, -.004, .0046, width - .006);
    }
    const guides = cords.map(x => {
      const eye = mesh(lower, 'Anilla guía', new THREE.TorusGeometry(.006, .0015, 5, 14), kit.pearl, x, 0, -.014);
      eye.rotation.x = PI / 2;
      return block(stage, 'Cinta de recogida', kit.linen, x, 0, 0, .008, 1, .0013);
    });
    stages.push((amount, y0, z0) => {
      const pitch = height - amount * (height - .044);
      const offset = -.013 * amount;
      stage.position.set(0, y0, z0);
      lower.position.set(0, -pitch, offset);
      for (const tape of guides) {
        tape.position.y = -pitch / 2;
        tape.position.z = offset / 2 - .014;
        tape.rotation.x = Math.atan2(-offset, pitch);
        tape.scale.y = Math.hypot(pitch, offset);
      }
      fabricPanel((point, u, v) => {
        const arc = sin(PI * v);
        // La cara de la lazada cae sobre el refuerzo inferior. Al recogerla
        // la tela invierte el sentido y vuelve hacia la varilla por detrás.
        const fall = amount * (.133 * arc - .015 * sin(2 * PI * v));
        const belly = arc * (.020 + .003 * sin(8 * u + i * .5)) * (1 - amount);
        const loop = amount * (.082 * arc * (1 - v) ** 3 + .006 * sin(2 * PI * v));
        const slack = sin(10 * u + i) * .0015 + .0024 * sin(26 * u - i) + .0009 * sin(42 * u + 3 * v);
        const z = v * offset + belly + loop + arc * slack;
        const y = -pitch * v - fall - arc * slack * .8;
        const edge = min(u, 1 - u);
        const stitch = Math.abs(edge - .014) < 1e-4 || v === .97;
        const occlusion = .75 + .22 * arc + .035 * sin(4 * PI * u + v * .6 + i * .8);
        point((u - .5) * width, y, z, width * u, height * (i + v),
          occlusion * (stitch ? .56 : edge < .014 || v > .97 ? .85 : 1));
      });
      return [y0 - pitch, z0 + offset];
    });
  }
  return model(g, f => {
    let y = top, z = 0;
    stages.forEach((stage, i) => {
      // Las varillas inferiores se recogen primero.
      const s = clamp(count * f - (count - i - 1));
      [y, z] = stage(s, y, z);
    });
  }, .30);
}

// Fijaciones comunes a los tres rollers. En el doble hay dos ejes 
// independientes; en el dúo el mismo tejido pasa por un rodillo inferior.
function rollerHead(g, kit, width, top, double) {
  const body = assembly(g, 'Cabezal', 0, top);
  const depth = double ? .189 : .091;
  const interior = width + .058;
  block(body, 'Perfil de anclaje', kit.pewter, 0, .044, 0, interior, .006, depth, .002);
  block(body, 'Cenefa', kit.pearl, 0, .001, depth / 2, interior, .094, .011, .004);
  block(body, 'Junta longitudinal', kit.steel, 0, -.028, depth / 2 + .0055, interior, .002, .001);
  for (const s of sides) {
    const base = assembly(body, s < 0 ? 'Soporte izquierdo' : 'Soporte derecho', s * (interior / 2));
    block(base, 'Tapa', kit.pearl, 0, 0, .003, .013, .099, depth + .009, .005);
    for (const z of double ? [-.049, .049] : [0]) {
      spindle(base, 'Buje', kit.pewter, -s * .019, 0, z, .025, .033);
      spindle(base, 'Aro de cierre', kit.steel, s * .006, 0, z, .028, .004);
      spindle(base, 'Cubierta', kit.pearl, s * .009, 0, z, .023, .004);
      if (s > 0) {
        spindle(base, 'Testigo', kit.recess, .011, -.009, z, .0025, .002);
        block(base, 'Pulsador', kit.pewter, .011, .004, z, .002, .006, .013, .001);
      }
    }
    block(body, 'Escuadra', kit.steel, s * width * .38, .049, 0, .058, .005, depth - .001, .002);
  }
}

function counterweight(g, kit, width) {
  const bar = assembly(g, 'Barra inferior');
  block(bar, 'Contrapeso', kit.pearl, 0, 0, 0, width, .035, .017, .006);
  block(bar, 'Remate de aluminio', kit.steel, 0, -.013, .0069, width, .004, .002, .0009);
  block(bar, 'Junta', kit.pewter, 0, .015, -.005, width - .01, .004, .006);
  for (const side of sides) {
    block(bar, 'Tope', kit.pewter, side * width / 2, 0, 0, .008, .036, .018, .002);
  }
  return bar;
}

function rollerSurface(g, kit, width, top, z, color, opacity, maxDrop) {
  const surface = assembly(g, opacity < 1 ? 'Screen' : 'Blackout', 0, top, z);
  const mat = linen(color, opacity);
  const cylinder = new THREE.MeshStandardMaterial({ color, roughness: .91 });
  const batch = spindle(surface, 'Rollo de tejido', cylinder, 0, 0, 0, .031, width);
  const lower = counterweight(surface, kit, width);
  const body = sheet(surface, 'Paño enrollable', mat,
    evenly(18, [.003, .997]), evenly(16, [.02, .975, .995]));
  return (f) => {
    const drop = maxDrop - (maxDrop - .086) * f;
    const radius = .031 + f * .008;
    batch.scale.x = batch.scale.z = radius / .031;
    lower.position.set(0, -drop, radius);
    body((point, u, v) => {
      const edge = min(u, 1 - u);
      const z = radius + .0017 * sin(PI * v) * cos(3 * PI * u);
      const transmission = .88 + .09 * sin(PI * v) + .024 * sin(3 * u + v);
      const ao = transmission * (edge < .003 || v > .975 ? .90 : 1);
      point((u - .5) * width, -v * drop, z, width * u, maxDrop - drop * (1 - v), ao);
    });
  };
}

function roller(id, color) {
  const double = id === 'roller-blackout-screen';
  const g = assembly(null, double ? 'Roller Blackout y Screen' : 'Roller Screen');
  const kit = hardware();
  const top = .93;
  const width = double ? 1.70 : 1.48;
  rollerHead(g, kit, width, top, double);
  const screen = rollerSurface(g, kit, width, top, double ? -.049 : 0,
    double ? '#e3ddce' : color || '#bfae98', .82, 1.94);
  const blackout = double && rollerSurface(g, kit, width, top, .049, color || '#988173', 1, 1.94);
  return model(g, f => {
    // Al subir primero la tela opaca se descubre la malla posterior.
    if (double) {
      blackout(clamp(f / .65));
      screen(clamp((f - .65) / .35));
    } else screen(f);
  }, double ? .29 : .12);
}

function zebra(color) {
  const g = assembly(null, 'Roller Dúo');
  const kit = hardware(), width = 1.70, top = .98, gap = .071, stripe = .103;
  const period = gap + stripe, drop = 11 * period + .036;
  const clothColor = color || '#c0a489';
  const fabric = linen(clothColor);
  const sheer = linen('#f1e9d8', .44);
  const barrel = new THREE.MeshStandardMaterial({ color: clothColor, roughness: .88 });
  rollerHead(g, kit, width, top, false);
  spindle(g, 'Rollo superior', barrel, 0, top, 0, .027, width);
  const wheel = assembly(g, 'Rodillo inferior');
  spindle(wheel, 'Eje tensor', kit.pearl, 0, 0, 0, .023, width);
  block(wheel, 'Cubierta', kit.pearl, 0, -.009, .025, width, .034, .01, .004);
  block(wheel, 'Remate', kit.steel, 0, -.02, .030, width, .003, .001);
  for (const side of sides) spindle(wheel, 'Remate', kit.steel, side * width / 2, 0, 0, .025, .006);
  const layers = sides.map(side => {
    const layer = assembly(g, side > 0 ? 'Capa exterior' : 'Capa interior', 0, top, side * .024);
    const fine = sheet(layer, 'Velo continuo', sheer, evenly(6), evenly(14));
    const bands = Array.from({length: 12}, (_, index) => {
      const band = sheet(layer, 'Banda tupida', fabric, evenly(6), [0, .018, .04, .13, .5, .9, .96, .982, 1]);
      return (offset, h) => {
        const start = index * period - offset;
        const a = max(0, start), b = min(h, start + stripe);
        band((point, u, v) => {
          const y = a + (b - a) * v;
          const fade = min(v, 1 - v);
          const ao = fade < .024 ? .60 : fade < .05 ? .94 : .82 + .07 * sin(PI * v);
          point((u - .5) * width, -y, side * .0005, u * width, y + offset, ao);
        });
      };
    });
    return (offset, h) => {
      const shift = side > 0 ? offset : 0;
      fine((point, u, v) => point((u - .5) * width, -h * v, 0, u * width, v * h + shift, .94));
      for (const band of bands) band(shift, h);
    };
  });
  return model(g, f => {
    // La apertura corresponde a la luz entre franjas: desplazar el paño
    // delantero acorta el lazo completo y mueve media distancia el rodillo.
    const offset = (1 - f) * gap;
    const h = drop - offset * .5;
    wheel.position.y = top - h;
    layers.forEach(layer => layer(offset, h));
  }, .82, 'Paso de luz');
}

export function textiles(id, color) {
  switch (id) {
    case 'ripple-fold':
    case 'barra-acero': return drapery(id, color);
    case 'estores-plegables': return roman(color);
    case 'roller-duo': return zebra(color);
    case 'roller-blackout-screen':
    case 'roller-screen': return roller(id, color);
    default: throw new Error('Modelo textil desconocido: ' + id);
  }
}
