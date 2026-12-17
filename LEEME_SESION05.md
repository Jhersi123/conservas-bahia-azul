# Conservas Bahía Azul — Sesión 05
Estudiante: Bernal Jhersi · Desarrollo Web I · Proyecto 12

## Integrar SIN reemplazar el proyecto
1. Desde VS Code, abre tu carpeta conservas-bahia-azul y ejecuta git status. Guarda los cambios previos con un commit si corresponde. No borres .git ni node_modules.
2. Descomprime este ZIP en una carpeta aparte. Copia el contenido de la carpeta SESION_05 en la raíz de tu proyecto existente (donde está index.html). Windows preguntará si deseas combinar carpetas: sí. Los cinco HTML pendientes se sustituyen. No sustituye styles.css, main.js, cotizador.js, productos.json, descuentos.json, pruebas ni package.json.
3. En la terminal, desde la raíz, ejecuta: node scripts/integrar-imagenes.cjs
   El script actualiza únicamente index.html, catalogo.html y js/catalogo.js. Está diseñado para los marcadores indicados en las sesiones 03 y 04. Si alguien los modificó y no se encuentran, muestra un error sin escribir los tres archivos. En ese caso comparte el mensaje.
4. Ejecuta npm run build y npm test.
5. Abre index.html con Live Server. Recorre todas las siete páginas y prueba el formulario, galería, FAQ y testimonios.
6. Revisa git diff y git status. Haz commits por bloques reales.

## Nuevos archivos
- nosotros.html, galeria.html, testimonios.html, faq.html y contacto.html.
- css/paginas.css: complementa styles.css y Tailwind; no edita la hoja anterior.
- js/componentes.js: acordeón, carrusel manual y lightbox.
- js/validacion.js: formulario de simulación con comprobaciones nativas y regex.
- scripts/integrar-imagenes.cjs: integración idempotente.
- img/empresa: 1 portada.
- img/productos: 12 imágenes de conservas y cajas.
- img/galeria: 8 escenas conceptuales.
- docs: bitácora, créditos y comprobaciones.

Las 21 imágenes base tienen 4 versiones: WebP y JPG, ancho principal y variante de 400 px (84 archivos en total). Se generaron cuatro composiciones y se recortaron las fotos individuales. Los productos, etiquetas y establecimiento son representaciones ficticias, no mercancía real ni documentación sanitaria.

## Verificación local
- FAQ: abrir una pregunta y luego otra; verificar que se cierre la anterior.
- Carrusel: avanzar 4 veces, retroceder y usar las flechas del teclado.
- Galería: abrir, navegar, cerrar con Escape, comprobar retorno del foco.
- Contacto: enviar vacío (errores); después usa razón social Bodega Ejemplo, RUC 12345678901, persona Ana Ejemplo, celular 900000000, Áncash, caja aceite, 2 cajas. No hay envío real.
- Probar 320, 768 y 1024 px; tomar capturas.
- Comprobar las 15 pruebas de la sesión 04.
- Las auditorías Lighthouse, WAVE/axe, W3C, prueba cruzada y despliegue siguen pendientes.

## Nota
La empresa ficticia no tiene un número comercial real; el enlace de WhatsApp permite abrir un borrador genérico sin destinatario fijo y no incluye datos del formulario. WhatsApp no envía el mensaje por sí solo.
