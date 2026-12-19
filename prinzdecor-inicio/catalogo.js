// Agrega `precio: 120.00` para mostrar un precio fijo en soles.
// Si no existe precio o es null, se mostrará 'Consultar precio'.
const productos = [
  { id:'ripple-fold', nombre:'Ripple Fold', categoria:'Cortinas', detalle:'Sistema motorizado', foto:'https://images.unsplash.com/photo-1754613389131-ea9b5f234cda?auto=format&fit=crop&w=1300&q=85', fotoAlternativa:'assets/inicio.png' },
  { id:'barra-acero', nombre:'Cortina barra de acero', categoria:'Cortinas', detalle:'Barra de acero inoxidable', foto:'https://images.unsplash.com/photo-1615471618985-97108e2ba478?auto=format&fit=crop&w=1300&q=85', fotoAlternativa:'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=1000&q=80' },
  { id:'estores-plegables', nombre:'Estores plegables', categoria:'Cortinas', detalle:'Estores plegables', foto:'https://images.unsplash.com/photo-1757382546725-8d22975962b4?auto=format&fit=crop&w=1300&q=85', fotoAlternativa:'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1000&q=80' },
  { id:'roller-duo', nombre:'Roller Dúo', categoria:'Roller', detalle:'Sistema motor', foto:'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=1300&q=85', fotoAlternativa:'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=1000&q=80' },
  { id:'roller-blackout-screen', nombre:'Roller Blackout y Screen', categoria:'Roller', detalle:'Sistema motorizado', foto:'https://images.unsplash.com/photo-1515521761069-02158f96cac7?auto=format&fit=crop&w=1300&q=85', fotoAlternativa:'https://images.unsplash.com/photo-1616486029423-aaa4789e8c9a?auto=format&fit=crop&w=1000&q=80' },
  { id:'roller-screen', nombre:'Roller Screen', categoria:'Roller', detalle:'Sistema motorizado', foto:'https://images.unsplash.com/photo-1616486029423-aaa4789e8c9a?auto=format&fit=crop&w=1300&q=85', fotoAlternativa:'https://images.unsplash.com/photo-1600210491369-e753d80a41f3?auto=format&fit=crop&w=1000&q=80' },
  { id:'motor-cortinas', nombre:'Motor para cortinas', categoria:'Motorización', detalle:'Modelo NC50 w N2', foto:'https://decorbell.com/wp-content/uploads/Motor-cortinero-db-radio-nc50-2-500x329.avif' },
  { id:'motor-tubular-roller', nombre:'Motor tubular para roller', categoria:'Motorización', detalle:'Modelo NR1/10-28', foto:'https://decorbell.com/wp-content/uploads/motor-tubular-db-radio-nr1-1-500x329.avif' },
  { id:'alfombras', nombre:'Alfombras', categoria:'Alfombras y papel tapiz', detalle:'Todas las medidas', foto:'https://cdn.shopify.com/s/files/1/0700/4887/4681/files/ALTIMA_BEIGE_T-11423-U_06.webp?v=1751052883' },
  { id:'papel-tapiz', nombre:'Papel tapiz', categoria:'Alfombras y papel tapiz', detalle:'Interiores y sobre pisos', foto:'https://www.everwallpaper.co.uk/cdn/shop/products/uk-neutral-texture-photo-murals-living-room.jpg?v=1654066699' },
  { id:'puerta-ducha', nombre:'Puerta de ducha', categoria:'Puertas de ducha', detalle:'Sistema deslizable', foto:'https://aicasanitaire.fr/cache/images/1/1b6f4608a8b3a948452acd8486354f9e.image.550x550.jpg' },
  { id:'toldo-aland', nombre:'Toldo Aland', categoria:'Toldos', detalle:'Sensores de viento y sol', foto:'https://www.factoryfast.com.au/cdn/shop/files/fcffb1078e6cb162c92bce420044b950_1285x.jpg?v=1769500507' }
];

// Las imágenes son referenciales; cámbialas por fotografías autorizadas.

function tienePrecioFijo(producto) {
  return Number.isFinite(producto.precio) && producto.precio >= 0;
}
function textoPrecio(producto) {
  return tienePrecioFijo(producto)
    ? new Intl.NumberFormat('es-PE', { style: 'currency', currency: 'PEN' }).format(producto.precio)
    : 'Consultar precio';
}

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
