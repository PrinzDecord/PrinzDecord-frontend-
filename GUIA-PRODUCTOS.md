# Cómo actualizar los productos de PrinzDecor

El catálogo está en `catalogo.js`, dentro de la lista `productos`. Cada producto tiene un identificador (`id`) único, nombre, categoría, descripción breve y fotografía. Las fotos actuales son referenciales.

Para agregar uno, copia un producto existente dentro de la lista y modifica sus datos. Ejemplo de formato (los datos son de demostración):

```js
{ id:'ejemplo-cortina', nombre:'Cortina de ejemplo', categoria:'Cortinas', detalle:'Descripción del producto', foto:'assets/foto-ejemplo.jpg', precio:150.00 },
```

- `id`: debe ser único y sin espacios; no cambies los ID actuales sin necesidad, porque la lista de cotización usa esos identificadores.
- `foto`: guarda la imagen en la carpeta `assets` e indica su ruta, o utiliza una URL autorizada.
- `precio`: escríbelo como número en soles, sin `S/` ni comillas. Si el precio es a consultar, elimina `precio` o escribe `precio:null`.
- `categoria`: usa una de las categorías ya existentes para que funcionen los filtros. Si necesitas una categoría nueva, también habrá que agregar su filtro en la página.
- Cada producto debe ir separado del siguiente por una coma.

El precio aparecerá en el catálogo, la página del producto, la lista y el mensaje de WhatsApp. La lista es para solicitar una cotización; no procesa pagos. Guarda los cambios y actualiza la página para comprobarlos. Para que los visitantes vean los cambios en la página publicada, también tendrás que actualizar los archivos en el hosting.
