// Completar y revisar con la empresa antes del lanzamiento comercial.
// URL HTTPS del servicio de reclamaciones una vez contratado y probado.
const libroURL = '';
const article = document.getElementById('legal-content');
const section = new URLSearchParams(location.search).get('seccion');
const contact = 'https://wa.me/51991099637?text=' + encodeURIComponent('Hola, PrinzDecor. Quisiera realizar una consulta.');
const draft = '<div class="legal-notice"><strong>Documento en revisión.</strong><p>Esta versión describe el funcionamiento del sitio. Falta incorporar los datos del titular y su aprobación final.</p></div>';
const questions = '<a href="' + contact + '" target="_blank" rel="noopener noreferrer">WhatsApp 991 099 637</a>';
const pages = {
  reclamaciones: {
    title: 'Libro de Reclamaciones',
    body: libroURL.startsWith('https://')
      ? '<p>Accede al libro virtual para presentar tu reclamo o queja.</p><a class="btn" href="' + libroURL + '">Abrir Libro de Reclamaciones ↗</a>'
      : '<div class="legal-notice"><strong>El libro virtual aún no está habilitado.</strong><p>Esta página no registra reclamos ni emite constancias.</p></div><h2>Consultas de atención al cliente</h2><p>Puedes comunicarte con nuestro equipo por ' + questions + '. La conversación por WhatsApp no genera una hoja de reclamación.</p>'
  },
  terminos: {
    title: 'Términos y condiciones',
    body: draft + `<h2>Propuestas y productos</h2>
      <p>PrinzDecor presenta servicios de arquitectura y diseño de interiores, mobiliario de melamina y soluciones para el control de la luz. Las visualizaciones de la galería y los modelos 3D muestran posibilidades de diseño. La sección de relatos reúne personajes y escenas de ficción.</p>
      <h2>Solicitud de cotización</h2>
      <p>La lista reúne productos, cantidades y preferencias. Al seleccionar «Cotizar por WhatsApp» puedes revisar el mensaje y decidir si lo envías. Agregar productos a la lista no genera un pedido ni un cobro.</p>
      <h2>Visitas y acabados</h2>
      <p>Coordinamos por WhatsApp la zona de atención, el horario y el costo de la visita. El equipo toma las medidas en el lugar. Los tonos en pantalla pueden variar según el dispositivo. Confirmamos los acabados y la disponibilidad al preparar el presupuesto.</p>
      <h2>Alcance del trabajo</h2>
      <p>El precio depende de las dimensiones, los materiales y la instalación que requiere el espacio. Antes de aceptar una propuesta, revisa qué incluye, los plazos y las condiciones de pago.</p>
      <h2>Contacto</h2><p>Escríbenos por ${questions}.</p>`
  },
  privacidad: {
    title: 'Política de privacidad',
    body: draft + `<h2>Información que compartes</h2>
      <p>Al consultar por WhatsApp puedes facilitarnos tu nombre, número de contacto, ubicación general y detalles del proyecto. El personal autorizado de PrinzDecor usa esta información para atender tu consulta, coordinar una visita y preparar una cotización.</p>
      <h2>Datos en tu dispositivo</h2>
      <p>Guardamos en el navegador tus favoritos y la lista de productos, cantidades, ambientes y tonos. Puedes quitarlos uno a uno o borrar los datos del sitio en tu navegador. Al abrir archivos locales, la pestaña también conserva estas selecciones durante la navegación.</p>
      <h2>Enlaces a WhatsApp</h2>
      <p>Al abrir WhatsApp, el servicio recibe el texto del borrador en el enlace, incluidas las notas, el distrito o el horario que hayas añadido. Tú decides si envías el mensaje a PrinzDecor. WhatsApp aplica sus propias condiciones de privacidad.</p>
      <h2>Consultas sobre tus datos</h2>
      <p>Si tienes alguna pregunta sobre el uso de tus datos, puedes contactarnos por ${questions}.</p>`
  }
};
if (Object.hasOwn(pages,section)) {
  const selected = pages[section];
  document.title = selected.title + ' | PrinzDecor';
  article.innerHTML = '<p class="eyebrow">PrinzDecor</p><h1>' + selected.title + '</h1>' + selected.body;
  document.querySelector('.legal nav a[href$="=' + section + '"]')?.setAttribute('aria-current','page');
} else {
  article.innerHTML = '<h1>Información</h1><p>Elige el documento que deseas consultar.</p><a class="text-link" href="index.html">Volver al inicio</a>';
}
