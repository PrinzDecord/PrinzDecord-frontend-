const productos = [
  { id:'ripple-fold', nombre:'Ripple Fold', categoria:'Cortinas', detalle:'Sistema motorizado', foto:'assets/inicio.png' },
  { id:'barra-acero', nombre:'Cortina barra de acero', categoria:'Cortinas', detalle:'Barra de acero inoxidable', foto:'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=1000&q=80' },
  { id:'estores-plegables', nombre:'Estores plegables', categoria:'Cortinas', detalle:'Estores plegables', foto:'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1000&q=80' },
  { id:'roller-duo', nombre:'Roller Dúo', categoria:'Roller', detalle:'Sistema motor', foto:'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=1000&q=80' },
  { id:'roller-blackout-screen', nombre:'Roller Blackout y Screen', categoria:'Roller', detalle:'Sistema motorizado', foto:'https://images.unsplash.com/photo-1616486029423-aaa4789e8c9a?auto=format&fit=crop&w=1000&q=80' },
  { id:'roller-screen', nombre:'Roller Screen', categoria:'Roller', detalle:'Sistema motorizado', foto:'https://images.unsplash.com/photo-1600210491369-e753d80a41f3?auto=format&fit=crop&w=1000&q=80' },
  { id:'motor-cortinas', nombre:'Motor para cortinas', categoria:'Motorización', detalle:'Modelo NC50 w N2' },
  { id:'motor-tubular-roller', nombre:'Motor tubular para roller', categoria:'Motorización', detalle:'Modelo NR1/10-28' },
  { id:'alfombras', nombre:'Alfombras', categoria:'Alfombras y papel tapiz', detalle:'Todas las medidas' },
  { id:'papel-tapiz', nombre:'Papel tapiz', categoria:'Alfombras y papel tapiz', detalle:'Interiores y sobre pisos' },
  { id:'puerta-ducha', nombre:'Puerta de ducha', categoria:'Puertas de ducha', detalle:'Sistema deslizable' },
  { id:'toldo-aland', nombre:'Toldo Aland', categoria:'Toldos', detalle:'Sensores de viento y sol' }
];

// Fotos de referencia del catálogo de CodeCorsa; se pueden sustituir por archivos propios.
const imagenesReferencia = [
  'https://codecorsa.com/imagenes/09e6d3ab8d408cc86c526cb067602f88.jpg',
  'https://codecorsa.com/imagenes/685f44e40b628145776b084f1a7b068f.jpg',
  'https://codecorsa.com/imagenes/870309eb3003519db3b02c0617ac5c3b.jpg',
  'https://codecorsa.com/imagenes/ba521eb40b3d216f9a909e05e5a1028d.jpg',
  'https://codecorsa.com/imagenes/13b39644c6b45d5817c041467167ca68.jpg',
  'https://codecorsa.com/imagenes/d77f0eafb479903429e95646af82656f.jpg',
  'https://codecorsa.com/imagenes/b55b6867fce4c83ee6863847d4d429a7.jpg',
  'https://codecorsa.com/imagenes/d9fdd944df0d4a429de173f7f4dcbb7e.jpg',
  'https://codecorsa.com/imagenes/0e99b778d598435dbd43aca1e12d13ba.jpg',
  'https://codecorsa.com/imagenes/2a0d8853a088bcc8e5414531bdbd1c62.jpg',
  'https://codecorsa.com/imagenes/acb79ed669ebb727054263f52ad71c44.jpg',
  'https://codecorsa.com/imagenes/1b2309283ec97d4d30362329d2d667a4.jpg'
];
const imagenesAlternativas = [
  'assets/inicio.png',
  'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=1000&q=80',
  'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1000&q=80',
  'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=1000&q=80',
  'https://images.unsplash.com/photo-1616486029423-aaa4789e8c9a?auto=format&fit=crop&w=1000&q=80',
  'https://images.unsplash.com/photo-1600210491369-e753d80a41f3?auto=format&fit=crop&w=1000&q=80',
  'https://decorbell.com/wp-content/uploads/Motor-cortinero-db-radio-nc50-2-500x329.avif',
  'https://decorbell.com/wp-content/uploads/motor-tubular-db-radio-nr1-1-500x329.avif',
  'https://cdn.shopify.com/s/files/1/0700/4887/4681/files/ALTIMA_BEIGE_T-11423-U_06.webp?v=1751052883',
  'https://www.everwallpaper.co.uk/cdn/shop/products/uk-neutral-texture-photo-murals-living-room.jpg?v=1654066699',
  'https://aicasanitaire.fr/cache/images/1/1b6f4608a8b3a948452acd8486354f9e.image.550x550.jpg',
  'https://www.factoryfast.com.au/cdn/shop/files/fcffb1078e6cb162c92bce420044b950_1285x.jpg?v=1769500507'
];
productos.forEach((producto, i) => { producto.foto = imagenesReferencia[i]; producto.fotoAlternativa = imagenesAlternativas[i]; });

function gestionarImagenes(contenedor) {
  contenedor.querySelectorAll('img[data-alternativa]').forEach(imagen => {
    imagen.addEventListener('error', () => {
      if (imagen.dataset.alternativa) {
        const alternativa = imagen.dataset.alternativa;
        imagen.dataset.alternativa = '';
        imagen.src = alternativa;
      } else {
        imagen.style.display = 'none';
        const mensaje = document.createElement('span');
        mensaje.className = 'catalog-placeholder';
        mensaje.innerHTML = '<span>PRINZDECOR</span><small>Imagen no disponible</small>';
        imagen.parentElement.prepend(mensaje);
      }
    });
  });
}
