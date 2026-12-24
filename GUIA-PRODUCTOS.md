# Guía de productos y modelos

## Cambiar una ficha

1. Edita la entrada correspondiente en **catalogo.js**. Conserva su identificador. Es la clave de los enlaces, cotizaciones, favoritos, imágenes y modelos.
2. Modifica nombre, categoría, detalle y descripción. Usa texto de confianza. Si necesitas comillas simples dentro de una cadena, escápalas. Las categorías del menú y los filtros se calculan automáticamente.
3. Si conoces el precio unitario en soles, añade la propiedad numérica `precio` al objeto. Al omitirla o usar `null`, la web pide consultar el precio. Una combinación de productos con y sin precio solo suma el subtotal de las unidades con precio.
4. Para cambiar la imagen reemplaza el WebP del mismo identificador en **assets/**. También puedes especificar una propiedad `foto` con una ruta relativa. Prefiere encuadres cuadrados, con el producto centrado para que admita recorte en móvil.
5. Revisa los consejos de **comparar.js**, las recomendaciones de **app.js**, la galería de **editorial.js** y los tres ambientes de **inicio.js** cuando cambie la oferta.

Los controles de preferencias que corresponden a cada pieza se definen en **carrito.js**. La función `colorsFor` distingue los tonos de melamina, con Roble y Nogal, de la paleta general. El tono elegido se transfiere a la ficha al aplicar el cambio. El asesor toma las medidas en la visita. El formulario incluye el ambiente y, cuando corresponde, el tono. Se admiten de 1 a 99 unidades por combinación.

## Modificar los modelos

El visor usa geometrías paramétricas de Three.js. El archivo GLB es una exportación independiente de la pose inicial. Para cambiar lo que aparece al mover el deslizador, edita la geometría en **fuente-3d/**.

- **melamina.mjs** construye la cocina y el clóset con sus mecanismos de apertura. **piezas.mjs** contiene utilidades para construir las piezas.
- **textiles.mjs** construye las cortinas, los estores y los rollers.
- **objetos.mjs** construye los motores, la alfombra, el papel, la corredera y el toldo.
- **visor.mjs** controla la cámara, luces, encuadre, órbita, zoom y uso de memoria.
- **exportar.mjs** genera y vuelve a leer los GLB para verificar la geometría, los materiales y las dimensiones.

Para reconstruir con Node.js 24 y npm, abre una terminal en **fuente-3d/** y ejecuta lo siguiente.

```powershell
npm ci
npm run build
npm run exportar
```

El primer comando descarga dependencias de desarrollo. La compilación actualiza **assets/visor-3d.js**. La exportación actualiza **modelos/**. Para exportar solo una pieza usa, por ejemplo, `npm run exportar -- ripple-fold`. El sitio ya incluye los resultados. Si compartes la web tras recompilar, excluye la carpeta de dependencias node_modules.

Para una pieza nueva, añade su identificador al catálogo, una fotografía local, sus preferencias y la función que construye el grupo 3D. Registra el identificador en el exportador y en el visor y en el módulo de geometría correspondiente. Usa el eje Y vertical y el eje Z positivo hacia el observador. Devuelve el grupo, la posición inicial de 0 a 1, el texto del control y una función que ajuste la apertura o acción.

## Prueba rápida

Comprueba escritorio y móvil. Revisa los filtros, el comparador, la carga de la foto y el modelo, la edición de preferencias, la variante reflejada en la lista y el borrador de WhatsApp antes de compartir cambios. En el visor puedes usar las flechas del teclado y los signos más y menos con el lienzo enfocado. Esc cierra la ventana.
