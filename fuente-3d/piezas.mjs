import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const PI = Math.PI;
const { max, min } = Math;
const clamp = x => max(0, min(1, x));
const vec = (x, y, z) => new THREE.Vector3(x, y, z);

function part(parent, object, x = 0, y = 0, z = 0) {
  object.position.set(x, y, z);
  parent.add(object);
  return object;
}
function sub(parent, ...args) {
  return part(parent, new THREE.Group(), ...args);
}
function material(color, roughness = 0.5, metalness = 0, props = {}) {
  return new THREE.MeshStandardMaterial({ color, roughness, metalness, ...props });
}
function mesh(parent, geometry, mat, ...args) {
  const m = part(parent, new THREE.Mesh(geometry, mat), ...args);
  m.castShadow = !mat.transparent;
  m.receiveShadow = true;
  return m;
}
function box(parent, mat, w, h, d, x, y, z, r = 0) {
  const geo = r ? new RoundedBoxGeometry(w, h, d, r > .004 ? 2 : 1, r) : new THREE.BoxGeometry(w, h, d);
  return mesh(parent, geo, mat, x, y, z);
}
function cylinder(parent, mat, radius, height, x, y, z, axis = 'y', segments = 40) {
  const m = mesh(parent, new THREE.CylinderGeometry(radius, radius, height, segments), mat, x, y, z);
  if (axis === 'x') m.rotation.z = -PI / 2;
  if (axis === 'z') m.rotation.x = PI / 2;
  return m;
}
function wire(parent, mat, radius, points, steps = 60) {
  const curve = new THREE.CatmullRomCurve3(points.map(p => vec(...p)));
  return mesh(parent, new THREE.TubeGeometry(curve, steps, radius, 10), mat);
}
function model(group, setOpen, action, initial) {
  const animate = value => setOpen(clamp(value));
  animate(initial);
  return { group, setOpen: animate, action, initial };
}

// Generación determinista para mantener la misma trama al cambiar el tono.
function randomSource(seed = 78) {
  let s = seed;
  return () => ((s = (Math.imul(1664525, s) + 1013904223) >>> 0) / 4294967296);
}
function bitmap(width, height, pixel) {
  const data = new Uint8ClampedArray(width * height * 4);
  for (let j = 0, i = 0; j < height; j++) {
    for (let k = 0; k < width; k++, i += 4) {
      pixel(data, i, k / width, j / height, k, j);
      data[i + 3] = 255;
    }
  }
  const texture = new THREE.DataTexture(new Uint8Array(data.buffer), width, height, THREE.RGBAFormat);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.generateMipmaps = true;
  texture.magFilter = THREE.LinearFilter;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.anisotropy = 8;
  texture.needsUpdate = true;
  return texture;
}
export { sub, material, mesh, box, cylinder, wire, model, randomSource, bitmap };
