# Nuestro pequeño universo

Experiencia web interactiva, mobile-first y estática para un regalo de Reyes.

## Desarrollo

```sh
npm install
npm run dev
```

Validaciones:

```sh
npm run lint
npm run build
```

## Publicación gratuita

La web no necesita servidor propio. [Cloudflare Pages](https://developers.cloudflare.com/pages/get-started/direct-upload/#drag-and-drop) sirve el sitio estático aunque el ordenador esté apagado y proporciona una URL HTTPS en `pages.dev`.

1. Ejecuta `npm run build` para generar `dist/`.
2. En [Workers & Pages](https://dash.cloudflare.com/?to=/:account/workers-and-pages), elige **Create application → Get started → Drag and drop your files**.
3. Pon nombre al proyecto, sube la carpeta `dist/` y pulsa **Deploy site**. Comparte la URL principal del proyecto, no la de una vista previa.

Para actualizar la web, genera `dist/` de nuevo y crea un despliegue de producción en el mismo proyecto. El enlace es público: revisa la dedicatoria y las fotos antes de publicar.

## Contenido

- `src/App.tsx`: bienvenida.
- `src/components/MemoryAlbum.tsx`: tarjetas accesibles para el álbum.
- `src/content/memories.ts`: datos de recuerdos, separados de la presentación.
- `src/content/story.ts`: capítulos de «Nuestra historia» y fecha de inicio del contador de días juntos.
- `public/assets/`: imágenes seleccionadas para el sitio.

Los archivos de `public/assets/` se servirán directamente en la web publicada. Añade solo material que pueda compartirse mediante un enlace público; no subas fotos íntimas ni secretos.

Al abrir la web se activan las campanillas y el navegador empieza a cargar el MP3 local de «Palillos y Panderos» (Niña Pastori), sin vídeo ni reproductores externos. Si el navegador bloquea el inicio automático, pulsa «Reproducir villancico». El botón flotante silencia tanto la música como las campanillas, sin pausar la pista ni cambiar su volumen.

Canción de fondo: «Palillos y Panderos», Niña Pastori, en `public/assets/music/palillos-y-panderos.mp3`.

Al entrar se muestra una intro tipo tráiler (`src/components/IntroLoader.tsx`) mientras la página termina de cargar y se precargan las fotos. La primera visita acaba con el «Contrato de Reyes»: al aceptarlo se guarda la cookie `reyeslydia_contrato` y, en siguientes visitas, solo aparece el botón «Entrar». Pulsar ese botón también arranca la música. `public/_headers` configura la caché de Cloudflare Pages: los bundles con hash de `/static/` se cachean un año y los recursos de `/assets/` un día, con revalidación en segundo plano.

Los nombres de la cabecera lanzan fuegos artificiales por toda la pantalla. Los botones y enlaces muestran chispas pequeñas al pasar el ratón o tocarlos. Estos efectos se desactivan con la preferencia de movimiento reducido.

Al abrir la portada, el fondo nocturno se funde con el verde navideño sin mover el texto. El abeto aparece más abajo, antes de «Pequeños momentos». Con movimiento reducido se muestra directamente el acabado final.

Al lanzar un deseo, la chimenea se ilumina y sus letras cruzan la pantalla entre chispas antes de que aparezca el cartel. Los deseos nuevos no se guardan. Con movimiento reducido, el cartel aparece de inmediato.

El cielo de invierno muestra las tres estrellas del reto: se encienden al encontrarlas y se unen al completar la constelación.
