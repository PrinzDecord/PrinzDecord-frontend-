/*
 * Geometrías ilustrativas de PrinzDecor. Las dimensiones, materiales y detalles
 * se usan para visualizar el movimiento. No son planos de instalación.
 * Ejes del visor: Y vertical, Z hacia el observador. Unidades en metros.
 */
import * as THREE from 'three';
import { sub, material, mesh, box, cylinder, wire, model, randomSource, bitmap } from './piezas.mjs';
import { cocina, closet } from './melamina.mjs';

const PI = Math.PI, tau = 2 * PI;
const { sin, cos, sqrt, max, min, abs } = Math;

function fabric(color, shape, width, height, variance, emboss = .003) {
  const rand = randomSource();
  const base = new THREE.Color(color).convertLinearToSRGB().toArray().map(c => c * 255);
  const warp = Float32Array.from({ length: width }, () => variance * (rand() - .5));
  const woof = Float32Array.from({ length: height }, () => variance * (rand() - .5));
  const map = bitmap(width, height, (data, i, u, v, x, y) => {
    const fiber = variance * (rand() * 1.8 - .9 + .45 * cos(y * PI / 2 + x * PI / 2)) + warp[x] + woof[y];
    const shade = shape(u, v);
    for (let j = 0; j < 3; j++) data[i + j] = base[j] * (1 + shade * .5) + shade * (145 - j * 8) + fiber;
  });
  return material(0xffffff, .94, 0, { map, bumpMap: map, bumpScale: emboss });
}

// El texto de identificación se genera en memoria con un pequeño alfabeto
// de matriz. No depende de fuentes instaladas, imágenes de marcas ni red.
function badge(text) {
  const font = {
    '0':[14,17,19,21,25,17,14], '1':[4,12,4,4,4,4,14],
    '2':[14,17,1,2,4,8,31], '5':[31,16,30,1,1,17,14],
    '8':[14,17,17,14,17,17,14], C:[14,17,16,16,16,17,14],
    N:[17,25,25,21,19,19,17], R:[30,17,17,30,20,18,17],
    W:[17,17,17,21,21,21,10], '/':[1,1,2,4,8,16,16], '-':[0,0,0,31,0,0,0]
  };
  const map = bitmap(384, 96, (data, i, u, v) => {
    const x = Math.floor(u * (text.length * 6 + 6)) - 3;
    const y = Math.floor((1 - v) * 16) - 4;
    const bits = font[text[Math.floor(x / 6)]]?.[y] || 0;
    const ink = (x % 6 < 5) && (bits & (16 >> (x % 6)));
    data[i] = ink ? 44 : 225;
    data[i + 1] = ink ? 49 : 225;
    data[i + 2] = ink ? 53 : 221;
  });
  return material(0xffffff, .58, 0, { map });
}

function motor(forRoller) {
  const group = new THREE.Group();
  const shell = material('#f1f0ea', .29, .14);
  const gasket = material('#545551', .56, .15);
  const chrome = material('#c6c5be', .25, .65);
  const soft = material('#e1ded8', .46);
  const black = material('#24282c', .4, .18);
  const signal = material('#b45e3f', .31);
  const bronze = material('#b09366', .32, .63);
  const head = sub(group);

  if (forRoller) {
    // Tubo, corona, horquilla lateral, collarines y adaptador de arrastre.
    cylinder(group, shell, .0225, .41, 0, 0, 0, 'x', 80);
    cylinder(group, chrome, .0227, .005, -.184, 0, 0, 'x');
    cylinder(group, chrome, .0227, .005, .184, 0, 0, 'x');
    const band = new THREE.CylinderGeometry(.02255, .02255, .088, 60, 1, true, PI / 2 - .5, 1);
    const decal = mesh(group, band, badge('NR1/10-28'), -.108, 0, 0);
    // Desarrollar la etiqueta siguiendo la curvatura del motor.
    const uv = band.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getY(i), 1 - uv.getX(i));
    decal.rotation.z = -PI / 2;
    decal.rotation.x = -PI / 2;
    for (const s of [-1, 1]) {
      cylinder(group, black, .0227, .008, s * .201, 0, 0, 'x');
      cylinder(group, gasket, .0213, .017, s * .213, 0, 0, 'x');
      cylinder(group, chrome, .0166, .005, s * .222, 0, 0, 'x');
      for (let i = 0; i < 10; i++) {
        const a = tau * i / 10;
        box(group, black, .013, .004, .006, s * .212, cos(a) * .0214, sin(a) * .0214, .001).rotation.x = a;
      }
      for (let i = 0; i < 4; i++) {
        const bolt = sub(group, s * .168, 0, 0);
        bolt.rotation.x = i * PI / 2;
        cylinder(bolt, gasket, .0022, .00075, 0, 0, .0225, 'z', 14);
        cylinder(bolt, chrome, .0017, .0007, 0, 0, .02266, 'z', 6);
      }
    }
    box(group, black, .016, .058, .052, -.232, 0, 0, .006);
    box(group, gasket, .003, .047, .042, -.241, 0, 0, .001);
    box(group, chrome, .018, .01, .01, -.251, 0, 0, .0008);
    for (const s of [-1, 1]) {
      cylinder(group, chrome, .0038, .003, -.232, s * .018, .026, 'z', 20);
      cylinder(group, s > 0 ? signal : soft, .0031, .004, -.232, s * .018, .027, 'z', 20);
      box(group, gasket, .0032, .0008, .001, -.232, s * .018, .0288);
    }
    cylinder(group, black, .005, .012, -.232, -.034, 0);
    wire(group, soft, .0032, [[-.232,-.035,0],[-.232,-.075,0],[-.211,-.095,-.002],
      [-.156,-.098,0],[-.051,-.09,.013],[.05,-.086,.014],[.093,-.074,0],
      [.084,-.052,-.009],[.008,-.049,-.01],[-.087,-.054,-.009],[-.129,-.055,-.006],
      [-.144,-.070,-.005],[-.127,-.085,.003],[.038,-.094,.002],[.162,-.103,-.004]], 128);
    cylinder(group, soft, .0042, .022, .169, -.103, -.004, 'x');
    box(group, shell, .019, .011, .016, .183, -.103, -.004, .0018);
    head.position.x = .236;
    cylinder(head, chrome, .009, .029, -.004, 0, 0, 'x', 8);
    cylinder(head, black, .0189, .017, 0, 0, 0, 'x');
    cylinder(head, bronze, .0078, .004, .01, 0, 0, 'x');
    cylinder(head, black, .004, .0045, .011, 0, 0, 'x', 6);
    for (let i = 0; i < 8; i++) {
      const a = i * tau / 8;
      box(head, black, .023, .0072, .012, 0, cos(a) * .021, sin(a) * .021, .001).rotation.x = a;
    }
  } else {
    // Carcasa alta del motor para riel. Eje vertical, retén y pestañas de liberación.
    box(group, shell, .054, .275, .049, 0, 0, 0, .009);
    for (const s of [-1, 1]) {
      box(group, gasket, .051, .004, .046, 0, s * .135, 0, .001);
      box(group, soft, .053, .029, .048, 0, s * .148, 0, .006);
      box(group, chrome, .001, .25, .003, s * .027, 0, -.008, .00025);
      box(group, soft, .001, .24, .002, s * .027, 0, -.012);
      for (const y of [-.147, .147]) {
        cylinder(group, chrome, .0027, .001, s * .014, y, -.024, 'z', 18);
        cylinder(group, gasket, .0014, .00065, s * .014, y, -.0246, 'z', 6);
      }
    }
    for (let i = 0; i < 7; i++) {
      box(group, gasket, .020, .0011, .002, 0, -.118 + i * .0038, -.024, .0004);
    }
    box(group, black, .010, .0065, .002, 0, -.149, .0234, .001);
    box(group, signal, .005, .0019, .001, 0, -.149, .0245, .0004);
    box(group, chrome, .039, .031, .0015, 0, -.103, .0246, .0006);
    mesh(group, new THREE.PlaneGeometry(.037, .0093), badge('NC50 W N2'), 0, -.101, .0255);
    box(group, gasket, .024, .0007, .0006, -.003, -.110, .02545);
    box(group, signal, .003, .0007, .0006, .013, -.110, .02545);
    cylinder(group, chrome, .0214, .006, 0, .162, 0);
    cylinder(group, black, .0199, .0094, 0, .167, 0);
    cylinder(group, chrome, .0159, .0032, 0, .172, 0);
    for (const s of [-1, 1]) {
      box(group, soft, .005, .02, .016, .0226 * s, .165, 0, .0018);
      box(group, chrome, .01, .006, .016, .021 * s, .175, 0, .0015);
    }
    head.position.y = .18;
    cylinder(head, bronze, .0085, .015, 0, 0, 0, 'y', 12);
    box(head, chrome, .012, .014, .012, 0, .007, 0, .001);
    cylinder(head, gasket, .0027, .001, 0, .014, 0, 'y', 6);
    for (let i = 0; i < 4; i++) {
      const a = i * PI / 2;
      box(head, chrome, .004, .009, .005, sin(a) * .01, 0, cos(a) * .01).rotation.y = a;
    }
    cylinder(group, soft, .0056, .015, -.008, -.168, 0);
    for (let k = 0; k < 4; k++) cylinder(group, shell, .006, .001, -.008, -.164 - .003 * k, 0);
    wire(group, soft, .00335, [[-.008,-.175,0],[-.007,-.196,0],[.022,-.218,-.004],
      [.062,-.205,-.01],[.072,-.14,-.012],[.073,-.045,-.01],[.09,-.025,-.004],
      [.108,-.045,.002],[.105,-.136,.004],[.089,-.19,.007],
      [.063,-.165,.006],[.056,-.087,.006],[.06,.012,.005],[.065,.048,.005]]);
    box(group, soft, .014, .024, .012, .065, .056, .005, .0024);
    box(group, gasket, .01, .002, .008, .065, .068, .005);
  }
  return model(group, f => { head.rotation[forRoller ? 'x' : 'y'] = f * tau; }, 'Giro del eje', 0);
}

function rug(color) {
  const group = new THREE.Group();
  const length = 2.3, width = 1.55, thick = .014;
  const pile = fabric(color || '#c5b19a', (u, v) => {
    const x = length * u, z = width * v;
    const border = min(x, z, length - x, width - z);
    if (border < .013) return -.21;
    if (border < .062) return .095;
    if (border < .067 || abs(border - .101) < .003) return -.25;
    if (border < .105) return -.044;
    // Dos cuartos de círculo concéntricos tejidos desde esquinas opuestas.
    const a = sqrt(x * x + (width - z) ** 2);
    const b = sqrt((length - x) ** 2 + z * z);
    const d = min(a, b) + sin(33 * u + 25 * v) * .002;
    if (d < .485) return a < b ? -.19 : .122;
    if (d < .58) return a < b ? .065 : -.17;
    if (d < .98) return sin(101 * d) < -.28 ? -.19 : .14;
    if (d < 1.13) return .11;
    if (d < 1.155) return -.17;
    return -.017 + .05 * sin(76 * v);
  }, 1024, 704, 31, .011);
  const edge = material('#927e68', .93);
  const back = fabric('#b8a58d', (u, v) => .045 * cos(v * tau * 130), 512, 384, 22);
  const yarn = material('#d4c5af', .95);

  // Una malla para todas las borlas de cada extremo.
  function fringe(sign) {
    const rand = randomSource(), positions = [], indices = [];
    for (let i = 0; i < 184; i++) {
      const offset = positions.length / 3;
      const z = width * ((i + .5) / 184 - .5);
      const size = .036 + .016 * rand();
      const tilt = .015 * (rand() - .5);
      for (let k = 0; k <= 3; k++) {
        const t = k / 3, r = [.0034,.0039,.003,.0015][k];
        for (let j = 0; j < 6; j++) {
          const a = j * tau / 6;
          positions.push(sign * size * t, -.003 * t + r * cos(a), z + tilt * t * t + r * sin(a));
          if (k === 3) continue;
          const p = offset + k * 6 + j, q = offset + k * 6 + (j + 1) % 6;
          indices.push(...(sign > 0 ? [p,q,p+6, q,q+6,p+6] : [q,p,p+6,q,p+6,q+6]));
        }
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    g.setIndex(indices);
    g.computeVertexNormals();
    return mesh(group, g, yarn);
  }
  const front = fringe(-1), tail = fringe(1);
  // Sección cerrada de la alfombra. Bordes duplicados para separar normales.
  const steps = 260;
  const surfaces = [pile, back, edge, edge].map((mat, side) => {
    const geo = new THREE.PlaneGeometry(1, 1, steps, 1);
    mesh(group, geo, mat);
    return geo;
  });
  const capStart = box(group, edge, .002, thick, width, 0, 0, 0);
  const capEnd = box(group, edge, .002, thick, width, 0, 0, 0);
  function unroll(f) {
    // Integración a lo largo de la fibra. El radio varía una capa por vuelta.
    const flat = length * (.24 + .76 * f), ds = length / steps;
    let angle = 0, x = -flat * .5, y = 0;
    capStart.position.x = front.position.x = x;
    for (let i = 0; i <= steps; i++) {
      const c = cos(angle), s = sin(angle);
      for (let side = 0; side < 4; side++) {
        const {position, normal} = surfaces[side].attributes;
        const direction = side % 2 ? -1 : 1;
        for (let k = 0; k < 2; k++) {
          const row = 2 * k - 1, index = k * (steps + 1) + i;
          const dh = (side < 2 ? direction : -row * direction) * thick / 2;
          const z = (side < 2 ? row * direction : direction) * width / 2;
          position.setXYZ(index, x - s * dh, y + c * dh, z);
          if (side < 2) normal.setXYZ(index, -s * direction, c * direction, 0);
          else normal.setXYZ(index, 0, 0, direction);
        }
      }
      if (i === steps) break;
      const curved = max(0, min(ds, (i + 1) * ds - flat));
      const radius = sqrt(.073 ** 2 + (length - (i + .5) * ds) * (thick + .002) / PI);
      const step = curved / radius;
      x += (ds - curved) + curved * cos(angle + step * .5);
      y += curved * sin(angle + step * .5);
      angle += step;
    }
    for (const geo of surfaces) {
      geo.attributes.position.needsUpdate = geo.attributes.normal.needsUpdate = true;
      geo.computeBoundingSphere();
      geo.computeBoundingBox();
    }
    capEnd.position.set(x, y, 0);
    tail.position.copy(capEnd.position);
    tail.rotation.z = capEnd.rotation.z = angle;
  }
  return model(group, unroll, 'Despliegue', .835);
}

function wallpaper(color) {
  const group = new THREE.Group(), roll = sub(group);
  const height = .53, radius = .056;
  const ivory = material('#f5f0e6', .89);
  const inner = material('#896a4c', .94, 0, { side: THREE.DoubleSide });
  const band = material('#b5a28d', .8);
  const linen = fabric(color || '#cbb7a1', (u, v) => {
    // Módulo de hojas dibujado sobre una trama de lino.
    const rx = 5 * u, ry = 2 * v;
    const stem = .50 + .11 * sin(tau * ry);
    const X = rx - Math.floor(rx) - stem;
    const Y = (ry * 6) % 1;
    const dir = Math.floor(ry * 6) % 2 ? 1 : -1;
    const t = X * dir / .363;
    const grain = .034 * sin(431 * v + sin(14 * u)) + .016 * cos(405 * u);
    if (abs(X) < .008) return -.27;
    if (t > 0 && t < 1) {
      const vein = Y - .07 - .87 * t;
      const leaf = abs(vein) - .265 * sin(PI * t);
      if (leaf < .016) {
        if (leaf > -.013 || abs(vein) < .013) return -.225;
        return grain + (dir === 1 ? -.102 : .128) + .036 * sin(89 * t - 11 * abs(vein));
      }
    }
    return grain;
  }, 1024, 640, 18, .0011);
  const sheet = box(group, ivory, 1, height, .0016, 0, 0, 0);
  const print = mesh(group, new THREE.PlaneGeometry(1, height), linen, 0, 0, .00085);
  const core = .024;
  mesh(roll, new THREE.CylinderGeometry(radius, radius, height, 80, 1, true), ivory);
  mesh(roll, new THREE.CylinderGeometry(core, core, height, 60, 1, true), inner);
  for (const sign of [-1, 1]) {
    const end = sub(roll, 0, sign * height * .5, 0);
    end.rotation.x = -sign * PI / 2;
    mesh(end, new THREE.RingGeometry(core, radius, 80), ivory);
    mesh(end, new THREE.RingGeometry(core, core + .0025, 80), inner, 0, 0, .00012);
    for (let r = .029; r < radius; r += .002) {
      mesh(end, new THREE.RingGeometry(r, r + .00028, 80), band, 0, 0, .00017);
    }
  }
  const seam = box(roll, band, .00035, height, .001, 0, 0, radius, .0001);
  seam.rotation.y = .2;
  return model(group, f => {
    const width = .09 + .82 * f;
    roll.position.set(width / 2, 0, radius + .00086);
    roll.rotation.y = width / radius;
    sheet.scale.x = print.scale.x = width;
    const uv = print.geometry.attributes.uv;
    uv.setX(1, width / .91);
    uv.setX(3, width / .91);
    uv.needsUpdate = true;
  }, 'Despliegue', .83);
}

function shower() {
  const group = new THREE.Group(), slider = sub(group);
  const frame = material('#343331', .3, .46);
  const trim = material('#80776a', .27, .55);
  const steel = material('#cbc7bd', .22, .72);
  const rubber = material('#191815', .65);
  const edge = material('#779893', .22, .21, { transparent: true, opacity: .77, depthWrite: false });
  const gasket = material('#b5c8c3', .37, .07, { transparent: true, opacity: .59, depthWrite: false });
  // Reflejos de una ventana en el vidrio, independientes del entorno del visor.
  const map = bitmap(192, 384, (data, i, u, v) => {
    const t = (u + .54 * (1 - v)) % 1;
    const reflected = sin(t * PI) ** 8 * .65 + .24 * v + (t > .73 && t < .76 ? .31 : 0);
    data[i] = 100 + reflected * 159;
    data[i + 1] = 149 + reflected * 110;
    data[i + 2] = 156 + reflected * 102;
  });
  const glass = material(0xffffff, .12, .14, { map, transparent: true, opacity: .37, depthWrite: false });
  const glassWidth = .813;
  function pane(parent, x, z) {
    const obj = sub(parent, x, 0, z);
    box(obj, glass, glassWidth, 1.946, .010, 0, .001, 0);
    for (const s of [-1, 1]) {
      box(obj, edge, .003, 1.946, .0105, s * glassWidth / 2, .001, 0, .001);
      box(obj, edge, glassWidth, .0035, .0105, 0, .001 + s * .973, 0, .001);
    }
    box(obj, gasket, glassWidth, .011, .019, 0, -.975, 0, .002);
  }
  pane(group, -.377, -.025);
  pane(slider, .377, .034);
  box(group, frame, 1.61, .018, .087, 0, -.991, .005, .003);
  box(group, trim, 1.59, .005, .008, 0, -.984, .045);
  box(group, frame, 1.614, .039, .029, 0, .846, .003, .004);
  box(group, trim, 1.59, .005, .016, 0, .866, .003, .0015);
  box(group, frame, .082, .024, .028, .054, -.969, .034, .003);
  for (const s of [-1, 1]) {
    const x = s * .79;
    box(group, frame, .025, 1.975, .034, x, .001, s < 0 ? -.025 : .034, .004);
    box(group, frame, .036, .066, .093, x, .846, .004, .004);
    cylinder(group, trim, .011, .004, x, .846, .051, 'z');
    cylinder(group, rubber, .004, .004, x, .846, .053, 'z', 6);
    const stop = s * .675;
    box(group, rubber, .016, .034, .02, stop, .882, .004, .003);
    cylinder(group, steel, .004, .003, stop, .881, .014, 'z', 12);
  }
  const wheels = [];
  for (const x of [.113, .641]) {
    const wheel = sub(slider, x, .901, .004);
    wheels.push(wheel);
    // Las ruedas apoyan en la guía. El casquillo interior queda unido a la hoja.
    cylinder(wheel, rubber, .0325, .019, 0, 0, 0, 'z');
    cylinder(wheel, trim, .028, .024, 0, 0, 0, 'z');
    cylinder(wheel, frame, .013, .047, 0, 0, .019, 'z');
    cylinder(wheel, frame, .029, .014, 0, 0, .043, 'z');
    cylinder(wheel, trim, .022, .004, 0, 0, .051, 'z');
    cylinder(wheel, frame, .018, .004, 0, 0, .052, 'z');
    cylinder(wheel, steel, .006, .004, 0, 0, .054, 'z', 6);
    cylinder(slider, frame, .011, .042, x, .812, .024, 'z');
    cylinder(slider, trim, .014, .006, x, .812, .046, 'z');
    cylinder(group, frame, .016, .050, -x, .846, -.014, 'z');
    cylinder(group, trim, .011, .005, -x, .846, .019, 'z');
    cylinder(group, rubber, .004, .005, -x, .846, .020, 'z', 6);
  }
  for (const y of [-.175, .175]) {
    cylinder(slider, rubber, .023, .022, .683, y, .034, 'z');
    cylinder(slider, trim, .02, .026, .683, y, .034, 'z');
    cylinder(slider, frame, .0095, .059, .683, y, .072, 'z');
    cylinder(slider, frame, .017, .006, .683, y, .019, 'z');
  }
  cylinder(slider, frame, .012, .415, .683, 0, .099);
  for (const s of [-1, 1]) cylinder(slider, trim, .0121, .004, .683, s * .20, .099);
  return model(group, f => {
    slider.position.x = -.737 * f;
    for (const wheel of wheels) wheel.rotation.z = -slider.position.x / .0325;
  }, 'Apertura', .12);
}

function awning(color) {
  const group = new THREE.Group();
  const black = material('#242627', .37, .42);
  const aluminum = material('#515558', .33, .51);
  const joint = material('#37383a', .39, .49);
  const trim = material('#928977', .29, .60);
  const steel = material('#d2d0c9', .22, .72);
  const hem = material(color || '#bd9c77', .72);
  const woven = fabric(color || '#c8aa85', (u, v) => {
    const x = Math.min(u, 1 - u);
    if (x < .008) return -.14;
    if ((x > .02 && x < .029) || abs(x - .037) < .002) return .2;
    if (abs(x - .333) < .0015) return -.074;
    return .025 * cos(v * tau * 49);
  }, 1024, 512, 13, .004);
  woven.side = THREE.DoubleSide;
  const shell = sub(group, 0, .29, -1.018);
  const panel = sub(shell);
  panel.rotation.x = .245;
  box(shell, joint, 3.8, .234, .039, 0, 0, -.096, .01);
  box(shell, aluminum, 3.8, .044, .263, 0, .106, 0, .012);
  box(shell, black, 3.8, .026, .236, 0, -.111, 0, .009);
  cylinder(panel, hem, .066, 3.68, 0, .008, -.005, 'x', 60);
  for (const s of [-1, 1]) {
    const x = s * 1.872;
    box(shell, joint, .065, .251, .258, x, 0, .003, .014);
    box(shell, black, .014, .229, .239, x + s * .032, 0, .003, .007);
    box(shell, aluminum, .143, .216, .035, s * 1.52, 0, -.13, .006);
    for (const z of [-.087,.087]) {
      cylinder(shell, trim, .0095, .004, x + .04 * s, .073, z, 'x');
      cylinder(shell, black, .005, .004, x + .041 * s, .073, z, 'x', 6);
    }
  }
  const front = sub(panel);
  box(front, joint, 3.788, .194, .082, 0, -.014, .03, .019);
  box(front, black, 3.725, .013, .011, 0, -.077, .069, .002);
  box(front, trim, 3.658, .0045, .003, 0, -.077, .075);
  for (const s of [-1,1]) box(front, black, .035, .196, .086, s * 1.88, -.014, .03, .014);
  // La tela se apoya en el cilindro trasero y el perfil frontal. Una flecha
  // central muy leve evita el aspecto de una placa rígida a plena extensión.
  const canopy = new THREE.PlaneGeometry(3.67, 1, 48, 24);
  const surface = mesh(panel, canopy, woven);
  const pos = canopy.attributes.position, uv = canopy.attributes.uv;
  for (let i = 0; i < pos.count; i++) {
    const u = uv.getX(i), v = uv.getY(i);
    const sag = sin(PI * v) * (.013 + .003 * sin(3 * u * PI) ** 2 + .001 * cos(70 * u * PI));
    pos.setXYZ(i, 3.67 * (u - .5), .074 - sag, 1 - v);
  }
  canopy.computeVertexNormals();
  const arms = [];
  const length = 1.137, anchor = .102;
  function pivot(parent, x, z) {
    const hinge = sub(parent, x, -.046, z);
    cylinder(hinge, black, .055, .07, 0, 0, 0);
    cylinder(hinge, aluminum, .043, .076, 0, 0, 0);
    cylinder(hinge, steel, .021, .079, 0, 0, 0);
    cylinder(hinge, joint, .012, .082, 0, 0, 0, 'y', 6);
    return hinge;
  }
  for (const sign of [-1, 1]) {
    const x = sign * 1.52;
    pivot(panel, x, anchor);
    pivot(front, x, -.034);
    const elbow = pivot(panel, x, 0);
    const bars = [0, 1].map(k => {
      const arm = sub(panel);
      box(arm, aluminum, .066, .048, length - .057, 0, 0, 0, .01);
      box(arm, black, .032, .006, length - .12, 0, -.024, 0, .003);
      box(arm, trim, .009, .003, length - .15, 0, -.027, 0, .001);
      for (const e of [-1, 1]) {
        box(arm, joint, .078, .054, .092, 0, 0, e * (length * .5 - .072), .007);
      }
      arm.position.y = -.046 + (k ? .006 : -.006);
      return arm;
    });
    arms.push({sign, x, elbow, bars});
  }
  return model(group, f => {
    const reach = .237 + 2.114 * f;
    front.position.z = reach;
    surface.scale.z = reach;
    const delta = (reach - .034 - anchor) / 2;
    // Intersección de dos circunferencias de igual radio. Las barras mantienen
    // su longitud real tanto al recogerse como al desplegarse.
    const inset = sqrt(length ** 2 - delta ** 2);
    for (const {sign, x, elbow, bars} of arms) {
      elbow.position.x = x - sign * inset;
      elbow.position.z = anchor + delta;
      bars.forEach((bar, i) => {
        bar.position.x = x - sign * inset / 2;
        bar.position.z = anchor + (i + .5) * delta;
        bar.rotation.y = (i === 0 ? -sign : sign) * Math.atan2(inset, delta);
      });
    }
  }, 'Apertura', .91);
}

export function objetos(id, color = null) {
  switch (id) {
    case 'cocina-melamina': return cocina(color);
    case 'closet-melamina': return closet(color);
    case 'motor-cortinas': return motor(false);
    case 'motor-tubular-roller': return motor(true);
    case 'alfombras': return rug(color);
    case 'papel-tapiz': return wallpaper(color);
    case 'puerta-ducha': return shower();
    case 'toldo-aland': return awning(color);
    default: return null;
  }
}
