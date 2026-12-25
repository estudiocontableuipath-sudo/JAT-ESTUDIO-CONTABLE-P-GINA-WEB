# JAT: web principal y recursos gratuitos

- Web principal: https://jatestudio.com/
- Sección de acceso: https://jatestudio.com/#recursos-gratuitos
- Herramientas: https://recursosgratuitos.jatestudio.com/
- Reel vigente: `recursos-gratuitos/assets/videos/reel-jat-plan-de-pago-30s.mp4`.

## Archivos vigentes

La raíz contiene la página principal. `recursos-gratuitos/` contiene el sitio estático de las tres herramientas, sus tutoriales y plantillas públicas. No incluye datos reales de clientes ni las páginas locales de revisión.

Hostinger tiene conectada la rama `main` de este repositorio a la página principal, con implementación automática. Cada actualización de producción debe guardarse en GitHub, publicarse en el dominio que corresponda y verificarse en línea. Guardar un archivo local no crea por sí solo un commit ni una publicación.

Los recursos funcionan como sitio independiente: su carpeta puede publicarse como raíz del subdominio. Las rutas y el acceso desde la página principal conservan ese subdominio como dirección pública.

## Videos

`video-fuentes/` conserva los componentes de Remotion y los recursos utilizados en las versiones actuales. Los MP4 publicados están en `recursos-gratuitos/assets/videos/`.

Para editar el reel: instalar dependencias con `npm ci` dentro de `video-fuentes` y abrir `npx remotion studio src/reel-con-musica.tsx`. La composición `ReelConMusica` dura 30 segundos e incluye la música aprobada. El tutorial ARCA conserva su audio aprobado en el MP4 publicado; cualquier edición de imagen debe conservar esa pista y los tiempos de subtítulos.

## Control de publicación

Revisar en escritorio y celular el acceso Recursos gratuitos, su enlace y la reproducción de los videos. Mantener las tasas editables y el carácter orientativo de las simulaciones. No reemplazar tasas o condiciones fiscales sin verificar las fuentes oficiales.
