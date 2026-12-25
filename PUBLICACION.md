# JAT: web principal y recursos gratuitos

- Web principal: https://jatestudio.com/
- Sección de acceso: https://jatestudio.com/#recursos-gratuitos
- Herramientas: https://recursosgratuitos.jatestudio.com/
- Reel vigente: `recursos-gratuitos/assets/videos/reel-jat-plan-de-pago-30s.mp4`.

## Archivos vigentes

La raíz contiene la página principal. `recursos-gratuitos/` contiene el sitio estático de las tres herramientas, sus tutoriales y plantillas públicas. No incluye datos reales de clientes ni las páginas locales de revisión.

Hostinger tiene conectada la rama `main` de este repositorio a la página principal, con implementación automática. Cada actualización de producción debe guardarse en GitHub, publicarse en el dominio que corresponda y verificarse en línea. Guardar un archivo local no crea por sí solo un commit ni una publicación.

El subdominio sirve los archivos de `recursos-gratuitos/` mediante el enlace de servidor `github-recursos`, apuntado a la carpeta publicada de la web principal. El archivo `.htaccess` de la raíz del subdominio dirige las rutas públicas a ese enlace. Su copia versionada está en `deploy/subdominio-recursos.htaccess`.

Por eso un push a `main` actualiza automáticamente la web principal y las herramientas: ambos accesos usan la misma versión desplegada desde GitHub. No hace falta mantener una segunda copia manual de los recursos. La carpeta anterior `revision-mora` y `.htaccess.antes-github` se conservaron como respaldo en Hostinger.

La comprobación debe hacerse después de que Hostinger termine la implementación. `recursos-gratuitos/VERSION.txt` permite verificar el vínculo en el subdominio. Los archivos guardados solamente en la PC requieren commit y push para publicarse.

## Videos

`video-fuentes/` conserva los componentes de Remotion y los recursos utilizados en las versiones actuales. Los MP4 publicados están en `recursos-gratuitos/assets/videos/`.

Para editar el reel: instalar dependencias con `npm ci` dentro de `video-fuentes` y abrir `npx remotion studio src/reel-con-musica.tsx`. La composición `ReelConMusica` dura 30 segundos e incluye la música aprobada. El tutorial ARCA conserva su audio aprobado en el MP4 publicado; cualquier edición de imagen debe conservar esa pista y los tiempos de subtítulos.

## Control de publicación

Revisar en escritorio y celular el acceso Recursos gratuitos, su enlace y la reproducción de los videos. Mantener las tasas editables y el carácter orientativo de las simulaciones. No reemplazar tasas o condiciones fiscales sin verificar las fuentes oficiales.
