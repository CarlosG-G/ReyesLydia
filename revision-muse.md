# Revisión Muse — ReyesLydia

> Documento de estudio generado el 2026-12-29 por Muse (Chus) a petición de Carlos.
> **No se ha modificado código**: solo se ha creado este archivo.
> Está orientado a que otra IA (o Carlos) lo analice y decida qué corregir.
> Cada hallazgo se marca como **[Verificado]** (comprobado en el código o ejecutando
> comprobaciones) o **[Hipótesis]** (inferencia a confirmar en navegador/dispositivo real).

## Contexto

- Web sorpresa de Reyes para Lydia: React 19 + Vite + TypeScript + Tailwind 4 + motion.
- Repo público `CarlosG-G/ReyesLydia`, rama `main`, HEAD revisado: `0f9ff54`
  («feat: cada Rey baila solo al tocarlo, sin musica»).
- Despliegue: Cloudflare Pages en `reyeslydia.pages.dev` (QR de la postal apunta ahí).
- Los binarios (fotos, vídeos) se guardan como base64 en `assets-src/` y
  `scripts/decode-assets.mjs` los materializa en `public/assets/` en `predev`/`prebuild`.
  Archivos grandes pueden venir partidos en `.b64.part1`, `.part2`, ...
- ~4.900 líneas en `src/`; 103 archivos versionados; ~22 MB de repo.

## Comprobaciones ejecutadas (2026-12-29)

- `npm ci` + `npm run lint`: **0 warnings, 0 errores** (oxlint, 19 archivos).
- `npm test`: **23 tests en verde** (vitest, 5 archivos de test).
- `npm run build`: correcto. `dist/` ≈ **17 MB**, 68 archivos.
  - `dist/assets/trips/` 6,6 MB (vídeo Canarias 4,4 MB).
  - `dist/assets/recuerdos/` 5,8 MB (24 fotos).
  - `dist/assets/animacion/` 3,1 MB (caravana PNG 1 MB + 3 vídeos de Reyes).
  - `dist/tarjeta/` 548 KB (postal QR PDF+PNG).
  - JS inicial: `index-*.js` 360,86 KB (gzip 118,72 KB), un solo bundle.
- Web en `reyeslydia.pages.dev` comprobada desde fuera el 2026-12-29 12:24 CET: no
  coincidía con `main`. **Aclarado por Carlos el mismo día: la web aún no está en
  producción**, así que la diferencia es esperada y no un fallo de despliegue (M1).
- Fotos decodificadas **sin EXIF/GPS** [Verificado].

## Resumen ejecutivo

La base es buena: accesibilidad cuidada en general, `focus-visible` consistente,
`loading="lazy"`, `aspect-ratio` en imágenes, localStorage protegido con try/catch,
sin secretos ni trackers. Los problemas serios son de **contenido/privacidad** y de
**dos trampas de UX**, no de arquitectura. El hallazgo más importante: **el álbum de
24 recuerdos no se renderiza en la web** (A1).

---

## 🔴 Severidad alta

### A1. El álbum de 24 recuerdos no se renderiza nunca [Verificado]
`src/components/MemoryAlbum.tsx` y `src/content/memories.ts` (24 recuerdos con foto y
texto) existen y tienen tests, pero `src/App.tsx` no importa ni monta `MemoryAlbum`
en ninguna pantalla. La galería no se ve en la web, pero sus 24 fotos (~5,8 MB) sí
se despliegan y son accesibles por URL directa.
**Acción sugerida:** montar el álbum en la bienvenida (p. ej. tras «Pequeños
momentos») o retirar sus assets del despliegue. Añadir test de integración en
`App.test.tsx` que falle si el álbum deja de renderizarse.

### A2. Privacidad: repo público + web pública + sin `noindex` [Verificado]
Repo público y web en `reyeslydia.pages.dev` sin `robots.txt`, sin
`<meta name="robots" content="noindex">` en `index.html` y sin `public/_headers`.
Todo es accesible e indexable: fotos familiares (incluidas fotos con menores en
bañador, recuerdos 13 y 14), respuestas del quiz, descripción y caducidad de los
regalos (`GiftSelection.tsx`), la postal QR en `public/tarjeta/`. La meta description
nombra a Lydia, visible en buscadores y previsualizaciones.
**Acción sugerida:** valorar repo privado (comprobar impacto en Cloudflare Pages
según plan), añadir `noindex` + `robots.txt`, retirar del repo lo que no deba ser
público. Carlos ya decidió conscientemente subir las fotos con el repo público el
2026-12-29; esto es un recordatorio, no una corrección automática.

### A3. El premio final muestra imágenes «provisionales» [Verificado]
`TravelQuiz.tsx`: las tres tarjetas del premio (Praga/Viena) usan SVG provisionales
y el pie dice literalmente «Imagen provisional». Es el momento culminante del quiz.
**Acción sugerida:** fotos reales o reescribir el texto para que no parezca placeholder.

### A4. Pantalla de fallo del quiz: trampa sin salida y modal incompleto [Verificado]
Al fallar, la única salida es tocar 10 veces en 3 segundos. Sin botón de volver ni
reintento con calma: quien no pueda tocar rápido queda atrapado salvo recargando.
Declara `role="alertdialog"` + `aria-modal="true"` pero sin trampa de foco ni
`inert`: con Tab se llega a controles tras el overlay.
**Acción sugerida:** salida visible («Volver a intentarlo» / «Salir»), alternativa
sin límite de tiempo, trampa de foco real o retirar `aria-modal`.

### A5. Spoiler de regalos para lectores de pantalla [Verificado]
`GiftSelection.tsx`: el `aria-label` de la barra de progreso nombra el regalo
(«Papel retirado del regalo Spa capilar») antes de rascar.
**Acción sugerida:** etiqueta genérica («Papel retirado de este regalo») hasta revelar.

### A6. `prefers-reduced-motion`: la caravana queda fija sobre el contenido [Verificado por CSS]
`App.css` pone `animation: none` a `.winter-magic__caravan`, pero su posición natural
es `left: 0; top: 13%` con imagen de hasta 38rem: sin animación queda estática
tapando el hero (no bloquea clics, pero tapa visualmente). Igual los copos de nieve.
**Acción sugerida:** en reduced-motion, `display: none` para caravana y nieve.

---

## 🟠 Severidad media

### M1. `reyeslydia.pages.dev` no coincide con `main` — aclarado, no es un fallo
El 2026-12-29 12:24 CET la web servida en ese dominio no mostraba la sección de Reyes
bailando (en `main` desde las 12:11) y sí secciones («Nuestra historia», contador de
días) que no existen en este HEAD. **Carlos aclaró el mismo día que la web aún no
está en producción**, así que no hay discrepancia que investigar: simplemente el
dominio sirve otra versión previa/de trabajo.
**Acción sugerida:** cuando se pase a producción, documentar en el README qué rama y
commit despliega Cloudflare Pages (hoy no lo menciona, ni tampoco `assets-src/`), y
comprobar entonces que lo servido coincide con `main`.

### M2. `scripts/decode-assets.mjs` sin validación [Verificado]
- `Buffer.from(text, 'base64')` ignora caracteres inválidos: un `.b64` corrupto o una
  parte `.partN` ausente produce archivo truncado sin error; build verde, imagen rota.
- Orden de partes lexicográfico: `part10` iría antes que `part2` con >9 partes.
- No limpia `public/assets/`: un asset borrado de `assets-src/` sigue desplegándose.
- Un archivo suelto en la raíz de `assets-src/` rompe el build con error poco claro.
- Assets de `public/` sin hash: sustituir una foto con el mismo nombre puede seguir
  sirviendo la versión cacheada.
**Acción sugerida:** validar tamaño/hash, ordenar partes numéricamente, limpiar
destino antes de decodificar, fallar si falta una parte.

### M3. CI no detecta assets rotos ni ausentes [Verificado]
`.github/workflows/ci.yml` (lint + tests + build): las rutas `/assets/...` son strings
en `public/` y Vite no las comprueba. Borrar una foto referenciada deja CI en verde.
Sin tests de `ReyesBailando` ni de `decode-assets`. Actions por tag (`@v4`), no SHA.
**Acción sugerida:** paso CI que verifique que cada ruta `/assets/...` referenciada en
`src/` existe tras `prebuild`; tests de `ReyesBailando` (solo baila uno) y del script.

### M4. Gestión de foco al cambiar de pantalla [Verificado]
Bienvenida → quiz → regalos: el foco se pierde al `body`; solo la pantalla de fallo
lo mueve. **Acción sugerida:** enfocar el `h1` de cada pantalla al montarla.

### M5. `ReyesBailando`: `<video>` dentro de `<button>`, `play()` sin red [Verificado]
Contenido interactivo dentro de un botón es HTML inválido; funciona por
`pointer-events: none` en el vídeo, pero es frágil. `void video.play()` ignora el
rechazo: si el navegador bloquea, el estado dice «bailando» y no baila nada.
Reiniciar otros vídeos con `currentTime = 0` puede parpadear al póster.
**Acción sugerida:** `div` + botón superpuesto; `video.play().catch(...)` y sincronizar
estado con eventos `play`/`pause`.

### M6. Audio: `AudioContext` nunca se reanuda [Hipótesis]
`src/lib/christmasEffects.ts`: se crea el contexto pero nunca `audioContext.resume()`.
En iOS/Safari puede nacer `suspended` y los cascabeles no sonar pese a activar sonido.
**Acción sugerida:** `void audioContext.resume()` antes de programar osciladores;
probar en iPhone real.

### M7. Rascado de regalos: rendimiento en móvil [Patrón verificado; impacto Hipótesis]
`GiftSelection.tsx`: cada `pointermove` concatena al string del path SVG (crece sin
límite), `setState` y repinta la máscara completa. El % de progreso sobreestima lo
retirado y revela antes de lo que sugiere el umbral del 50%.
**Acción sugerida:** puntos en ref + `requestAnimationFrame`, o canvas; calibrar.

### M8. Peso total y carga inicial [Verificado]
`dist/` ≈ 17 MB. Vídeo Canarias 4,4 MB sin `poster`/`preload` acotado. Caravana PNG
de 1 MB cargada siempre (también en quiz/regalos y reduced-motion, sin lazy). JS en
un solo bundle: quiz y regalos podrían ir con `React.lazy`. Los vídeos de Reyes con
`preload="metadata"` + póster: correcto.
**Acción sugerida:** comprimir vídeo Canarias + póster; WebP para la caravana o solo
en bienvenida; code-splitting; no desplegar assets no usados (ver A1).

### M9. Progreso no persistente e inconsistente [Verificado]
Estrellas y deseos persisten en localStorage; quiz y regalos abiertos se pierden al
recargar, y «Volver al inicio» desde regalos resetea el quiz: para rever los regalos
hay que rehacer el quiz entero. Sin rutas/deep-linking.
**Acción sugerida:** persistir quiz/regalos o no resetear el quiz al salir de regalos.

### M10. MP3 comercial sin usar en la raíz del repo [Verificado]
«Niña Pastori - Palillos y Panderos - NinaPastoriVEVO.mp3» (6,6 MB) versionado en
repo público, sin referencias en código. No se despliega (no está en `public/`).
Riesgo de derechos de autor y peso innecesario. Carlos decidió que la animación de
los Reyes vaya **sin música** (2026-12-29), así que no hace falta para eso.
**Acción sugerida:** retirarlo del repo (e historial si se quiere limpiar de verdad).

### M11. Sin cabeceras de seguridad/caché [Verificado]
Sin `public/_headers`: sin CSP, `X-Content-Type-Options`, `Referrer-Policy` ni caché
para assets sin hash. Riesgo bajo en web estática; gratis en Cloudflare Pages.

---

## 🟡 Severidad baja / deuda técnica

- **Nombre inconsistente** [Verificado]: «LYDIA» en portada, «Lidia» en textos de
  `memories.ts`/`trips.ts` y alts. Unificar.
- **Año hardcodeado** [Verificado]: «REYES · 2027» y quiz «durante 2026» caducarán.
- **README desactualizado** [Verificado]: no documenta `assets-src/`, despliegue ni
  `npm test`; presenta `MemoryAlbum` como parte de la web (ver A1).
  `public/assets/README.md` habla del Big Ben y buggies ya sustituidos.
- **SVG provisionales huérfanos** [Verificado]: `big-ben-canarias.svg`,
  `canarias-01/02/03.svg`, `marruecos-01/02/03.svg`, `polonia-01/02/03.svg`,
  `praga-tren.svg` sin referencias pero desplegados.
- **Lógica del quiz acoplada** [Verificado]: etapas con ternarios por índice; añadir
  pregunta toca 4 sitios. Mover a configuración en `src/content/`. Datos de regalos
  incrustados en el componente frente al patrón `content/`.
- **CSS reduced-motion duplicado** [Verificado]: regla global + bloques por componente
  con criterios distintos; `ReyesBailando.css` sin ninguno.
- **Tipografía declarada no cargada** [Verificado]: `index.css` pide Inter sin
  importarla; cae a system-ui.
- **`index.html`** [Verificado]: sin Open Graph; `theme-color #17151e` no coincide con
  el verde de postal/animación. Decidir previsualización bonita vs discreción (A2).
- **Sin error boundary** [Verificado]: un error de render = pantalla en blanco.
- **`MagicCursor`** [Verificado]: escribe `--snow-shift` en cada `pointermove`
  (también táctil) con transición de 900 ms; coste continuo de repintado.
- **Botón de sonido fijo** [Hipótesis]: puede tapar «Empezar el quiz» en pantallas bajas.
- **Deseos en claro** [Verificado]: localStorage sin opción de borrar.
- **Dependencias** [Verificado]: Tailwind en `dependencies` en vez de
  `devDependencies`; pocas utilidades para su coste en CSS.
- **Contraste de textos atenuados** [Hipótesis]: `rgb(247 240 229 / 58%)` en ~0.72rem
  puede quedarse corto de AA; medir.

---

## ✅ Lo que está bien (mantener)

- Accesibilidad: `aria-label`/`aria-pressed`/`aria-expanded`, `role="progressbar"`,
  `aria-live`, foco visible, alternativa de teclado para rascar y reintento del quiz.
- Imágenes con `aspect-ratio` (sin saltos), lazy en quiz/álbum, fallback si falla una.
- localStorage con try/catch y validación; deseos con límite de longitud y cantidad.
- Sin secretos, analytics ni peticiones a terceros; fotos sin EXIF.
- CI con `permissions: contents: read`; TypeScript estricto; oxlint con hooks.

## Orden sugerido de actuación

1. **Antes de entregar el regalo:** A1 (álbum), A3 (provisionales), A4 (salida del
   fallo), A6 (reduced-motion), M1 (confirmar despliegue al pasar a producción).
2. **Privacidad:** A2 (noindex/repo), A5 (spoiler aria), M10 (MP3).
3. **Robustez:** M2 + M3 (assets y CI), M5, M6.
4. **Pulido:** M4, M7–M9, M11 y lista baja.

## Notas para la IA que lo analice

- Es una web de un solo uso (Reyes 2027) para una persona concreta; prioriza que
  funcione en su móvil la noche de Reyes sobre la pureza arquitectónica.
- No rompas el flujo: bienvenida → estrellas/árbol/chimenea → quiz → regalos.
- Los assets binarios NO se suben directos: van en `assets-src/` como `.b64`
  (partidos si son grandes) y se decodifican a `public/assets/`.
- La animación de Reyes bailando es **sin música** por decisión de Carlos.
- Antes de tocar nada, confirma con Carlos los puntos A1, A2 y M1: implican
  decisiones suyas (qué se ve, qué es público).
