# PrinzDecor | Información para el lanzamiento

La web funciona como catálogo y canal de cotización. Estos puntos requieren una decisión de la empresa antes del lanzamiento comercial.

## Información que debe facilitar PrinzDecor

- **Titular del negocio.** Razón social, RUC y domicilio de PrinzDecor. Los RUC de ROCKAS y American Realty identifican a esas empresas y no deben usarse aquí.
- **Libro de Reclamaciones.** Enlace HTTPS al servicio operativo y persona encargada de recibir los reclamos. El apartado actual informa que no registra hojas ni emite constancias. WhatsApp solo atiende consultas.
- **Privacidad y condiciones comerciales.** Textos finales aprobados, contacto para consultas sobre datos personales, uso y conservación de datos, condiciones de presupuestos, garantías, pagos, modificaciones y cancelaciones. Los documentos incluidos son borradores sobre el funcionamiento de la web.
- **Atención.** Cobertura, horarios, costo de la visita y condiciones de instalación. Hoy se coordinan por WhatsApp al **991 099 637**. Si se desea incluir correo, perfil de redes o una versión nueva del logo, enviar los archivos y enlaces oficiales.
- **Catálogo.** Validar los productos que se ofrecen actualmente y sus acabados. El sitio muestra 14 modelos y recoge preferencias de color. La empresa confirma las opciones y el precio al cotizar. El equipo toma las medidas.
- **Experiencia.** Revisar la mención de Clínica ConfíaSalud y precisar el trabajo realizado si se quiere describir. Confirmar también qué hizo PrinzDecor en Savannah y con ROCKAS y Atlantis si se desea añadir detalle. Se han usado nombres, sin presentar alianzas ni mostrar logotipos ajenos. Conservar el respaldo de las autorizaciones.
- **Imágenes y relatos.** Aprobar las visualizaciones conceptuales y los relatos de ficción. Para usar casos reales, aportar fotos, videos y comentarios autorizados, junto con el nombre visible y el servicio prestado. Los ambientes de la galería no se atribuyen a los clientes mencionados.

## Al recibir la información

1. Sustituir los borradores en `legal.js`, configurar `libroURL` y probar el acceso al servicio del libro. Retirar los avisos de revisión únicamente de los documentos finalizados.
2. Actualizar el catálogo, los textos de servicio y el pie según la información aprobada. Usar [la guía de productos](GUIA-PRODUCTOS.md).
3. Regenerar el ZIP con `Empaquetar.ps1` desde PowerShell. Subir el contenido extraído al directorio público del alojamiento. Conservar `index.html` al primer nivel.
4. Con el dominio elegido, configurar el alojamiento, DNS y HTTPS. Verificar las páginas directas, el visor, las fuentes, el libro y el destino de WhatsApp desde un celular. Con el dominio definitivo también se pueden añadir la dirección canónica y la imagen social absoluta.

La carpeta de trabajo y el ZIP son copias locales. No se ha contratado un dominio, publicado la fusión en GitHub ni activado un servicio externo de reclamaciones.
