// Catálogo común. Las fotografías, tonos y modelos son orientativos.
// Para indicar un precio unitario confirmado, añade precio: 150.00 (soles).
const productos = [
  { id:'cocina-melamina', nombre:'Cocina en melamina', categoria:'Melamina', detalle:'Módulos altos y bajos a medida',
    descripcion:'Organizamos los cajones, las repisas y los módulos alrededor de tu manera de cocinar. Al visitar el espacio revisamos las conexiones y la ubicación de los electrodomésticos para definir cada frente.' },
  { id:'closet-melamina', nombre:'Clóset en melamina', categoria:'Melamina', detalle:'Repisas, cajones y barras a medida',
    descripcion:'Un interior pensado para lo que guardas. Combinamos barras para prendas largas, cajones y repisas, y elegimos la apertura de las puertas según el espacio libre en tu dormitorio o vestidor.' },
  { id:'ripple-fold', nombre:'Ripple Fold', categoria:'Cortinas', detalle:'Ondas continuas · Sistema motorizado',
    descripcion:'Ondas regulares de techo a piso que enmarcan el ventanal. Al abrir la cortina, los pliegues se recogen en los extremos del riel y dejan libre la vista.' },
  { id:'barra-acero', nombre:'Cortina con barra de acero', categoria:'Cortinas', detalle:'Barra de acero inoxidable',
    descripcion:'La barra queda a la vista y aporta una línea de metal sobre los pliegues de la tela. Una opción para combinar el acabado de los herrajes con los detalles de la habitación.' },
  { id:'estores-plegables', nombre:'Estores plegables', categoria:'Cortinas', detalle:'Pliegues horizontales',
    descripcion:'La tela sube en pliegues horizontales que se apilan en la parte superior. Funciona especialmente bien sobre una repisa, un escritorio o un rincón de lectura.' },
  { id:'roller-duo', nombre:'Roller Dúo', categoria:'Roller', detalle:'Bandas alternas · Sistema motorizado',
    descripcion:'Dos capas con franjas translúcidas y opacas se deslizan una sobre otra. Al cambiar su posición, puedes regular la entrada de luz sin recoger todo el roller.' },
  { id:'roller-blackout-screen', nombre:'Roller Blackout y Screen', categoria:'Roller', detalle:'Doble tejido · Sistema motorizado',
    descripcion:'Combina dos telas en una misma ventana. El screen filtra la luz durante el día y el blackout ayuda a oscurecer el dormitorio a la hora de descansar.' },
  { id:'roller-screen', nombre:'Roller Screen', categoria:'Roller', detalle:'Filtro solar · Sistema motorizado',
    descripcion:'Una trama ligera suaviza la luz que recibe tu escritorio o sala. Elige la apertura del tejido con un asesor según la orientación de la ventana y la vista que quieras conservar.' },
  { id:'motor-cortinas', nombre:'Motor para cortinas', categoria:'Motorización', detalle:'Accionamiento para riel',
    descripcion:'Un accionamiento para desplazar la cortina sobre el riel. En la visita revisamos el riel, el peso de la tela y el recorrido para elegir un motor compatible.' },
  { id:'motor-tubular-roller', nombre:'Motor tubular para roller', categoria:'Motorización', detalle:'Accionamiento para tubo',
    descripcion:'El motor va dentro del tubo del roller y permite subir y bajar la tela. Para elegirlo revisamos contigo las dimensiones, el peso del tejido y el mecanismo existente.' },
  { id:'alfombras', nombre:'Alfombras', categoria:'Alfombras y papel tapiz', detalle:'Texturas a medida',
    descripcion:'Define el área de conversación o da calidez a los pies de la cama. Toma como referencia la posición de los muebles para elegir el largo y el ancho de tu alfombra.' },
  { id:'papel-tapiz', nombre:'Papel tapiz', categoria:'Alfombras y papel tapiz', detalle:'Revestimiento de interiores',
    descripcion:'Introduce textura o un motivo sutil en la pared principal. En la visita estudiamos la escala del dibujo y los encuentros con las puertas y ventanas.' },
  { id:'puerta-ducha', nombre:'Puerta de ducha', categoria:'Puertas de ducha', detalle:'Sistema corredizo',
    descripcion:'El panel se desliza en paralelo al vidrio fijo para aprovechar el espacio de paso. Revisamos el ancho del vano y el lado de apertura que mejor se adapta al baño.' },
  { id:'toldo-aland', nombre:'Toldo Aland', categoria:'Toldos', detalle:'Brazos articulados',
    descripcion:'Una cubierta retráctil para dar sombra a tu terraza. Los brazos articulados permiten extender o recoger la lona según el uso del espacio y el momento del día.' }
].map(p => ({foto: 'assets/' + p.id + '.webp', ...p}));

function tienePrecioFijo(p) { return Number.isFinite(p.precio) && p.precio >= 0; }
function textoPrecio(p) {
  return tienePrecioFijo(p) ? new Intl.NumberFormat('es-PE', {style:'currency', currency:'PEN'}).format(p.precio) : 'Consultar precio';
}
function gestionarImagenes(contenedor) {
  contenedor.querySelectorAll('img').forEach(img => {
    img.addEventListener('error', () => { img.src = img.dataset.alternativa || 'assets/lino.webp'; }, {once:true});
  });
}