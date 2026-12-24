// Ejecutar en Node con three y @napi-rs/canvas. Acepta una lista opcional
// de identificadores. No requiere navegador ni recursos externos.
import { mkdir, writeFile, readFile } from 'node:fs/promises';
import assert from 'node:assert/strict';
import { Canvas, ImageData, loadImage } from '@napi-rs/canvas';
import { Box3 } from 'three';
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { textiles } from './textiles.mjs';

// Adaptadores para la codificación de imágenes PNG y lectura de GLB en Node.
globalThis.self = globalThis;
globalThis.OffscreenCanvas = Canvas;
globalThis.ImageData = ImageData;
globalThis.FileReader = class FileReader {
  async readAsArrayBuffer(blob) {
    this.result = await blob.arrayBuffer();
    this.onloadend();
  }
};
globalThis.createImageBitmap = async blob => loadImage(Buffer.from(await blob.arrayBuffer()));

const fabrics = ['ripple-fold', 'barra-acero', 'estores-plegables', 'roller-duo',
  'roller-blackout-screen', 'roller-screen'];
const others = ['motor-cortinas', 'motor-tubular-roller', 'alfombras', 'papel-tapiz',
  'puerta-ducha', 'toldo-aland', 'cocina-melamina', 'closet-melamina'];
const requested = process.argv.slice(2);
const catalog = [...fabrics, ...others];
const dir = new URL('../modelos/', import.meta.url);
await mkdir(dir, {recursive: true});

// Reutilizar geometrías idénticas de anillas, tornillos y piezas simétricas.
// Se preservan los nodos individuales y sus transformaciones para la edición.
function compact(root) {
  const seen = new Map();
  root.traverse(mesh => {
    if (!mesh.isMesh) return;
    let geo = mesh.geometry.clone();
    const material = mesh.material;
    if (!material.map && !material.normalMap) geo.deleteAttribute('uv');
    if (!geo.index) geo = mergeVertices(geo, 1e-7);
    const attrs = [...Object.entries(geo.attributes), ['index', geo.index]];
    const key = attrs.map(([name, a]) => name + a.array.constructor.name + a.array.length).join(',');
    if (!seen.has(key)) seen.set(key, []);
    const bucket = seen.get(key);
    const bytes = attrs.map(([, a]) => Buffer.from(a.array.buffer, a.array.byteOffset, a.array.byteLength));
    const stored = bucket.find(o => o.bytes.every((buf, i) => buf.equals(bytes[i])));
    if (!stored) bucket.push({geo, bytes});
    mesh.geometry = stored?.geo || geo;
  });
}

function inspect(root) {
  let meshes = 0, triangles = 0, maps = 0;
  root.updateMatrixWorld(true);
  root.traverse(mesh => {
    if (!mesh.isMesh) return;
    ++meshes;
    assert(mesh.matrixWorld.elements.every(Number.isFinite));
    const {attributes, index} = mesh.geometry;
    const {position, normal, color} = attributes;
    assert(position.count > 2 && normal.count === position.count);
    for (const attribute of Object.values(attributes)) {
      assert.equal(attribute.count, position.count);
      assert(attribute.array.every(Number.isFinite), 'Atributo no finito');
    }
    if (color) assert(color.array.every(v => v >= 0 && v <= 1));
    const count = (index || position).count;
    assert.equal(count % 3, 0);
    if (index) assert(index.array.every(v => v >= 0 && v < position.count));
    triangles += count / 3;
    if (mesh.material.map) {
      ++maps;
      assert(attributes.uv);
      const image = mesh.material.map.image;
      assert(image.width && image.height);
    }
  });
  assert(meshes > 0 && triangles > 0);
  const bounds = new Box3().setFromObject(root, true);
  assert(!bounds.isEmpty());
  const dims = bounds.max.clone().sub(bounds.min);
  assert(dims.toArray().every(v => v > .001 && v < 20));
  return {meshes, triangles, maps, bounds};
}

async function checkGLB(bytes, input) {
  // Validar la cabecera, la tabla de vistas y la ausencia de URI externas.
  const u32 = offset => bytes.readUInt32LE(offset);
  assert.equal(u32(0), 0x46546c67);
  assert.equal(u32(4), 2);
  assert.equal(u32(8), bytes.length);
  assert.equal(u32(16), 0x4e4f534a);
  const end = 20 + u32(12);
  const json = JSON.parse(bytes.toString('utf8', 20, end));
  assert.equal(json.asset.version, '2.0');
  assert.equal(u32(end + 4), 0x004e4942);
  assert.equal(end + 8 + u32(end), bytes.length);
  assert.equal(json.buffers.length, 1);
  assert(!json.buffers[0].uri);
  for (const v of json.bufferViews) {
    assert.equal(v.buffer, 0);
    assert((v.byteOffset || 0) + v.byteLength <= json.buffers[0].byteLength);
  }
  for (const im of json.images || []) assert(!im.uri && json.bufferViews[im.bufferView]);
  // Reabrir el archivo con un cargador aparte y cotejar la escena reconstruida.
  const {scene} = await new GLTFLoader().parseAsync(
    bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.length), ''
  );
  const result = inspect(scene);
  assert.equal(result.meshes, input.meshes);
  assert.equal(result.triangles, input.triangles);
  assert.equal(result.maps, input.maps);
  assert(input.bounds.min.distanceTo(result.bounds.min) < .00001);
  assert(input.bounds.max.distanceTo(result.bounds.max) < .00001);
}

for (const id of requested.length ? requested : catalog) {
  assert(catalog.includes(id), 'Identificador desconocido');
  const factory = fabrics.includes(id) ? textiles : (await import('./objetos.mjs')).objetos;
  const { group, setOpen, initial } = factory(id, null);
  setOpen(initial);
  group.name ||= id;
  group.userData = { identificador: id, uso: 'Visualización ilustrativa de PrinzDecor. Medidas referenciales.' };
  compact(group);
  const original = inspect(group);
  const buffer = await new GLTFExporter().parseAsync(group, { binary: true });
  const path = new URL(id + '.glb', dir);
  await writeFile(path, new Uint8Array(buffer));
  const file = await readFile(path);
  await checkGLB(file, original);
  console.log(id, original.meshes, 'mallas,', original.triangles, 'triángulos,', file.length, 'bytes. OK');
}

