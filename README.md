# PrinzDecor | Arquitectura y Diseño de Interiores

Esta carpeta reúne la identidad y las interacciones de PrinzDecor con el catálogo, la galería y el visor 3D de PrinzDecor V2. Los originales se mantienen separados. Se puede abrir **index.html** directamente en Chrome o servir la carpeta como sitio estático.

## Entrega

- **index.html** abre la web completa. En local, conserva la misma pestaña al navegar entre fichas.
- **entrega/PrinzDecor-web.zip** incluye únicamente el sitio y las licencias que necesita. Para alojarlo, extrae el contenido dejando el archivo `index.html` en la raíz pública.
- **[Pendientes](PENDIENTES.md)** reúne los datos comerciales y legales por completar.
- **[Guía del catálogo](GUIA-PRODUCTOS.md)** explica cómo editar las fichas, los tonos y las geometrías.
- **[Imágenes](entrega/Imagenes.md)** contiene los prompts de las seis nuevas visualizaciones. La carpeta de entrega incluye capturas de escritorio, celular y cocina en 3D.

## Recorrido

1. Usa las flechas o desliza sobre la portada. En servicios puedes elegir un tipo de proyecto y preparar una solicitud de visita.
2. En Proyectos encontrarás doce propuestas con paletas y productos sugeridos. El enlace a nuestra experiencia lleva a las empresas e instituciones con las que se trabajó. La galería conceptual y los relatos de ficción están separados de estas participaciones.
3. El catálogo filtra por categoría, permite buscar, guardar favoritos, comparar y abrir catorce modelos interactivos. Gira con el dedo o el ratón, cambia la apertura y el tono, y abre la ficha para conservar la selección. También puedes descargar el GLB en posición inicial. Para interactuar se necesita WebGL 2. Si no está disponible, se muestra la imagen del producto.
4. En la ficha elige ambiente, tono cuando corresponda y cantidad. En Mi cotización puedes editar, quitar, deshacer, copiar o imprimir. WhatsApp abre un borrador con la selección y las notas. El visitante decide si lo envía.
5. Las medidas se toman en la visita. Las consultas van al 991 099 637. El sitio no procesa pagos, gestiona reservas automáticas ni guarda solicitudes en un servidor.

## Mantenimiento

| Archivos | Función |
| --- | --- |
| index.html, inicio.js, inicio.css | Portada, servicios, carruseles, relatos y filtros |
| styles.css, app.js | Identidad, navegación, búsqueda, guía, visita y pie común |
| catalogo.js, comparar.js | Productos, imágenes, categorías y comparador |
| producto.html, producto.js, compra.css | Fichas, ayuda y selección |
| carrito.html, carrito.js, carrito-pagina.js | Preferencias, lista y mensaje de WhatsApp |
| proyectos.html, nosotros.html, editorial.js, editorial.css | Propuestas, experiencia, proceso y preguntas frecuentes |
| legal.html, legal.js | Borradores de documentos y acceso al libro cuando se configure |
| modelo.js, modelo.css, assets/visor-3d.js | Visor bajo demanda |
| modelos/ y fuente-3d/ | Exportaciones GLB y código editable de los objetos |
| Empaquetar.ps1 | Generación local del ZIP para alojamiento |

HTML, CSS y JavaScript funcionan sin instalación. Las fuentes, las fotos y Three.js se sirven localmente. Para probar el sitio por HTTP, ejecuta `python -m http.server 8000 --bind 127.0.0.1` desde la carpeta y abre [la portada local](http://127.0.0.1:8000/). Para detener el servidor usa Ctrl+C.

Los favoritos y la lista se guardan en el navegador. Cuando se utiliza el mismo origen y no existe lista de V2, se intenta recuperar la lista de V1. No se transfieren selecciones entre dominios o equipos. Las notas del proyecto no se almacenan en la lista.

Tras editar el contenido, ejecuta `.\Empaquetar.ps1` en PowerShell desde esta carpeta. El script produce una copia para publicación sin el código de construcción, las capturas, la documentación ni los archivos internos. No modifica Git ni envía archivos a internet.

## Créditos y referencias visuales

La versión de partida acredita a Salkida. El monograma se ha adaptado de la identidad de PrinzDecor. Las imágenes de ambientes ilustran propuestas y los retratos corresponden a historias de ficción. Se incluyen las licencias de DM Sans, Newsreader y Three.js en assets/. Las fichas enlazadas a continuación sirvieron como referencias de forma y mecanismo. No se redistribuyen mallas de esos sitios.

| Producto | Referencias |
| --- | --- |
| Ripple Fold | [Bandalux en BIMobject](https://www.bimobject.com/en-us/bandalux/product/curtains-draperies/download/bandalux/curtains-draperies), [Silent Gliss Wave](https://www.silentgliss.com.cn/encn/fabrics/fabric-specialties-1/wave/) |
| Cortina con barra | [Jela Perú](https://jelaperu.com/cortinas/cortinas-tradicionales/cortinas-con-ojales/cortinas-con-argollas/) |
| Estores plegables | [Kaaten](https://kaaten.com/collections/estores-con-varillas) |
| Dúo | [Decorbell](https://decorbell.com/productos/roller-duo-zebra/) |
| Blackout y Screen | [Decorjade](https://decorjade.com/cortinas-roller-dobles/) |
| Screen | [Decorbell](https://decorbell.com/categoria/roller/) |
| Motor de cortinas | [Decorbell](https://decorbell.com/productos/motor-cortinas-db-tecla/) |
| Motor tubular | [Decorbell](https://decorbell.com/productos/motor-tubular-db-tecla/) |
| Alfombra | [Beliani en Leroy Merlin](https://www.leroymerlin.es/productos/beliani-alfombra-atima-160-x-230-cm-yute-beige-88019318.html) |
| Papel tapiz | [Ever Wallpaper](https://www.everwallpaper.co.uk/products/neutral-texture-mural-wallpaper) |
| Puerta de ducha | [Cánovas](https://canovas.pe/puerta-de-ducha-serie-sliding/) |
| Toldo Aland | [Decorbell](https://decorbell.com/productos/toldo-aland/), [brazo articulado WAREMA en BIMobject](https://www.bimobject.com/en-au/warema/product/Articulated-arm-awning-Terrea-700S) |
