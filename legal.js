const legalContent = document.getElementById('legal-content');
const legalSection = new URLSearchParams(window.location.search).get('seccion');
const contactLink = 'https://wa.me/51991099637?text=' + encodeURIComponent('Hola PrinzDecor, quisiera hacer una consulta.');
const legalPages = {
  reclamaciones: {
    title: 'Libro de reclamaciones',
    body: `<div class="legal-notice"><strong>Vista previa: libro virtual pendiente de habilitación.</strong><p>Este formulario es una maqueta y todavía no recibe ni registra reclamos. Los datos del negocio y el servicio de registro se completarán antes de publicar.</p></div><h2>Hoja de reclamación</h2><form class="claims-preview"><fieldset disabled><div class="claims-grid"><label>Nombre completo<input type="text" placeholder="Nombre y apellidos"></label><label>Correo electrónico<input type="email" placeholder="nombre@ejemplo.com"></label><label>Teléfono<input type="tel" placeholder="Número de contacto"></label><label>Tipo de solicitud<select><option>Selecciona una opción</option><option>Reclamo</option><option>Queja</option></select></label></div><label>Detalle<textarea rows="5" placeholder="Describe lo sucedido"></textarea></label><button type="button">Enviar reclamación</button></fieldset></form><h2>¿Necesitas contactarnos?</h2><p>Para consultas sobre productos y servicios puedes escribirnos por WhatsApp. Este canal de consulta no registra una hoja de reclamación.</p><a class="legal-action" href="${contactLink}" target="_blank" rel="noopener noreferrer">Consultar por WhatsApp ↗</a>`
  },
  terminos: {
    title: 'Términos y condiciones',
    body: `<div class="legal-notice"><strong>Texto provisional para revisión.</strong><p>La identificación del titular y las condiciones comerciales serán completadas con los datos de la empresa antes de publicar.</p></div><h2>Uso del sitio</h2><p>Este sitio presenta productos y servicios de decoración. Las imágenes referenciales se identificarán como tales y pueden diferir del producto final.</p><h2>Cotizaciones</h2><p>Los productos de la lista se envían por WhatsApp como una solicitud de cotización. Las características, disponibilidad, medidas y precios se confirman directamente con PrinzDecor.</p><h2>Visita a domicilio</h2><p>La visita de asesoría se coordina por WhatsApp y es gratuita. La atención se ofrece en Lima.</p><h2>Contacto</h2><p>Para consultas, escríbenos al <a href="${contactLink}" target="_blank" rel="noopener noreferrer">WhatsApp 991 099 637</a>.</p>`
  },
  privacidad: {
    title: 'Política de privacidad',
    body: `<div class="legal-notice"><strong>Texto provisional para revisión.</strong><p>Falta confirmar la razón social, el RUC y los datos del responsable del tratamiento antes de publicar esta política.</p></div><h2>Información al contactarnos</h2><p>Si eliges contactarnos por WhatsApp, compartirás voluntariamente la información que envíes en ese servicio, incluida la lista de productos que decidas consultar.</p><h2>Lista de cotización</h2><p>La selección y las cantidades de productos se guardan en el almacenamiento de tu navegador para que puedas consultarlas entre páginas. Puedes quitarlas desde la lista o borrar los datos del sitio en tu navegador.</p><h2>Servicios externos</h2><p>El sitio utiliza recursos externos, como Google Fonts e imágenes referenciales. Al abrir WhatsApp o redes sociales accederás a servicios con sus propias políticas de privacidad.</p><h2>Contacto</h2><p>Para consultas relacionadas con esta página, escríbenos al <a href="${contactLink}" target="_blank" rel="noopener noreferrer">WhatsApp 991 099 637</a>.</p>`
  }
};
const legalPage = legalPages[legalSection];
if (legalPage) {
  document.title = legalPage.title + ' | PrinzDecor';
  legalContent.innerHTML = `<p class="section-label">INFORMACIÓN · PRINZDECOR</p><h1>${legalPage.title}</h1>${legalPage.body}`;
} else {
  legalContent.innerHTML = '<h1>Información</h1><p>Selecciona una sección desde el pie de página.</p><a href="index.html">Volver al inicio</a>';
}
