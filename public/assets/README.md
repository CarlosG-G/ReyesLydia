# Material visual del proyecto

Cuando te lo pida, pega aquí las fotografías que quieras incluir. Puedes usar nombres como `recuerdo-01.webp` o `recuerdo-02.jpg`; no hace falta preparar nada más por ahora.

Como el sitio publicado será accesible mediante un enlace público, evita imágenes íntimas o información que no quieras que otras personas puedan ver.

Las fotos reales viven en `assets-src/` como texto base64 (los `.mp4` grandes partidos en `.b64.partN`). `npm run dev` y `npm run build` ejecutan antes `scripts/decode-assets.mjs`, que las genera en `public/assets/trips/` y `public/assets/recuerdos/` (ignoradas por Git).

Las fotos de `recuerdos/` alimentan la galería «El expositor de nuestros mejores momentos»; sus títulos y textos están en `src/content/memories.ts`. Las fotos del quiz están referenciadas desde `src/content/trips.ts` y `src/components/TravelQuiz.tsx`.

La página de regalos usa ilustraciones SVG originales en `gifts/` para el spa capilar, El Barrio, el análisis de ADN, Antoñito Molina, las entradas para ver el Falla en Sevilla y la Mystery Box. Los regalos se abren al retirar al menos el 80 % del envoltorio arrastrando con el ratón pulsado o deslizando el dedo. Las imágenes no son fotografías oficiales. En la web solo se muestra el exterior de la Mystery Box.
