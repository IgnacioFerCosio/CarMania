# Cómo se hace cada sección

Todo el copy vive en la config del producto (`lib/landings/<slug>.ts`,
`export const <PRODUCTO> = {…} satisfies LandingConfig`); los componentes
sólo lo dibujan. El tipo está en `lib/landings/types.ts`. Ejemplo completo y
al día: `lib/landings/basurero.ts`.

Convenciones de copy para todas las secciones:

- Español rioplatense, tuteo con voseo ("elegí", "apretá", "tirás").
- Frases cortas, concretas, con el beneficio antes que la característica.
- Mayúsculas sólo donde el componente las pone (rótulos, badges).
- En títulos con acento de color, el campo `accent` / `accentWord` es una
  **subcadena literal** del título: si no coincide, el color no aparece.
- Ninguna spec sin fuente; las de la competencia, `// TODO VERIFICAR (dato de X)`.

## Índice

1. Hero · 2. Beneficios en 6 cuadros · 3. Compatibilidad · 4. Qué incluye ·
5. Cómo funciona · 6. Packs · 7. Comparativa · 8. Animación propia ·
9. Reseñas · 10. Garantía · 11. FAQ · 12. CTA final · Opcionales · Card de
/tienda · Metadata y WhatsApp

---

## 1. Hero (`Hero`) — fija

Lo primero que ve el que llega desde un anuncio: qué es, para qué sirve y por
qué ahora (el banner del evento, si hay uno activo, lo pone el layout).

- `headlines.heroLine1` + `heroLine2`: el beneficio principal en dos tramos
  (la segunda línea va en rojo). Corto: entre las dos, ~35 caracteres.
  "Chau basura / en el piso del auto", "La presión justa / sin moverte del auto".
- `headlines.heroSub`: una o dos frases que dicen cómo lo logra.
  `heroSubHighlights`: 1–3 **subcadenas literales** de `heroSub` que van en rojo.
- `heroMedia`: video cuadrado si hay (preferido) o imagen.
  - Video: `kind: 'video'`, `src` mp4 540×540 sin audio, `poster` webp del
    primer frame, `width/height: 540`. La página precarga el **poster** (es el
    LCP): `ReactDOM.preload(X.heroMedia.poster, …)`.
  - Imagen: `kind: 'image'`, 1080×1080, y la página precarga `src`.
  - `badgeLine1/2`: el sello sobre el media, dos renglones cortos. Medido en
    `/inflador` (2026-11-28): a 375 px entra hasta ~11 caracteres por
    renglón; a 1024 px, "DE METAL" (8) entra y "SIN CABLES" (10) ya pasa a
    tres renglones; a 1440 px entra ~12. **Entre ~768 y ~1000 px** el
    componente pone la letra a 48 px con ~200 px de lugar y sólo entran ~6
    caracteres: ahí se cortan casi todos (problema del componente `Hero`,
    no del copy). Usá palabras cortas (≤ 8 caracteres por renglón) y
    revisá el badge en esos tres anchos.
- Prueba social y carrusel de reseñas salen solos de `brand` y `reviews` (sólo
  5★, cortadas con "…"). Sin reseñas, el carrusel no aparece.

## 2. Beneficios en 6 cuadros (`UseCases`)

Seis fotos verticales con un rótulo cada una: el "qué gano" escaneable.

- `sectionCopy.useCasesTitle`: tres golpes con punto, el último en rojo
  ("Apretá. Tirá. Listo.", "Un soplador. Mil usos."). `useCasesPrefix: ''`
  (sólo el soporte usa "Para").
- `useCases`: 6 × `{ label, image, alt }`. Imágenes 400×600 en
  `public/<slug>/use-cases/<nombre>.webp`, nombre por beneficio (no
  `beneficio-1`).
- **Rótulos: siempre dos renglones de hasta 10 caracteres.** El componente
  pone todo menos la última palabra arriba (blanco) y la última abajo (rojo),
  con el mismo tamaño en todas las landings. El test de config falla si un
  renglón pasa de 10 o si el rótulo tiene una sola palabra. Ejemplos que
  entran: "EN EL / PORTAVASOS", "CORTE / AUTOMÁTICO", "CERO / GOTAS".
- Si el producto tiene un caso que lo diferencia (autos nuevos con perilla en
  el basurero), dale un cuadro.

## 3. Compatibilidad (`CarBrands`)

Tira de logos de marcas de auto: "Entra en cualquier auto". Va si el producto
es universal (soporte, parasol, trabavolante, inflador, basurero); no va si
no depende del auto.

- `sectionCopy.carBrandsTitle` + `carBrandsTitleAccent` ("Entra en" +
  "cualquier auto"). `carBrands: SOPORTE.carBrands` (los logos ya existen).
- En la página, antes de "Qué incluye".

## 4. Qué incluye (`WhatsInBox`)

Lo que llega en la caja, con una foto, la lista y una mini reseña.

- `whatsInBox.headline` (la última palabra va en rojo), `lead` (arranque en
  negrita roja), `body` (sigue pegado a `lead`: empezá con espacio), `note`
  (línea chica), `items` (lo que trae la caja, uno por renglón, sin inventar
  cantidades: `TODO VERIFICAR` si no hay ficha).
- `gallery`: `[{ src: '/<slug>/whats-in-box/que-incluye.webp' (1024²), alt }]`.
  La caja lleva el logo de CARMANIA grande y realista (ver imágenes).
- `testimonial`: una de las reseñas reales (`<X>_REVIEWS[n]`), la que mejor
  hable de lo que trae la caja. En la página:
  `<WhatsInBox data={{ ...X.whatsInBox, testimonialPhoto: X.whatsInBox.testimonial?.image }} />`.
  Sin reseñas todavía, sin `testimonial`.

## 5. Cómo funciona (`HowItWorks`) — 3 pasos

- `headlines.howItWorksLabel` ("Listo en 3 pasos") y `howItWorksTitle`
  ("¿Cómo funciona?").
- `steps`: 3 × `{ n, title, desc, image | video | scene }`. Títulos en
  imperativo ("Ponelo en el portavasos", "Apretá y tirá", "Cambiá la
  bolsita"); `desc` de 1–2 frases con el detalle que saca la duda.
- Media por paso, en orden de preferencia: `video` (mp4 cuadrado 540² sin
  audio, loop, ~150–400 KB, real o de Veo), `image` (1200×1000 webp; en mobile
  se ve a lo ancho en 16:9, en desktop 6:5), o `scene` (escena animada en
  código, como `InflatorScene` del inflador).

## 6. Packs (`Pricing`) — fija

Tres packs: x1, x2 ("2ª al 50%", el recomendado) y x3 ("3ª GRATIS", 3X2).

- `bundles`: copiá la estructura de `BASURERO_BUNDLES`. Campos que se
  escriben por producto: `subtitle` del x1 (una promesa corta), `bonus` de
  cada pack (lo que suma: bolsitas, accesorios… sólo si es verdad), `image`
  (900×900, `public/<slug>/bundles/<Producto>X1/X2/X3.webp`, mostrando 1, 2 y
  3 unidades con su caja CARMANIA).
- Precios placeholder (`// TODO PRECIO REAL`): x2 = 1,5 × x1 redondeado,
  x3 = 2 × x1, tachados mayores. `fallbackPricing` es espejo del x1.
- `productId: ''` y `fallbackVariantId: ''` hasta que Ignacio cree los
  productos en Shopify (el botón queda deshabilitado: es lo esperado).
- `upsellChain`: se deriva de `bundles` (copiá el `map` del basurero).
- `sectionCopy.pricingTitle` ("Probá tu <Nombre corto>") +
  `pricingTitleAccent` ("30 días gratis").

## 7. Comparativa (`ComparisonTable`)

Por qué el nuestro y no lo que la gente usa hoy. Va después de los packs, con
`bg="ink"` (el gris oscuro de la garantía).

- `comparison.title` + `accent` ("No es un basurero más." + "más.").
- `columns`: nosotros + 1 o 2 alternativas **reales** que el cliente usa hoy
  (la bolsita colgada, el compresor de 12 V, el bastón). Cada columna lleva un
  recorte **sin fondo** (webp con alfa): el nuestro 235×420, los otros
  336×378, en `public/<slug>/comparativa/` (sumar la carpeta a `_routes.json`).
- `rows`: 5–7 filas, cada una un beneficio concreto. `values` por columna:
  `true`, `false` o un texto corto ("a veces"). Nada que no podamos sostener.

## 8. Animación propia (debajo de la comparativa)

La sección que hace única a cada landing: algo **útil para el cliente**,
animado y bien visual, que conteste la duda o el "wow" principal del
producto. No tiene que ser una comparación.

- Ejemplos: `TimeRace` (trabavolante: cuánto tarda cada traba, paso a paso);
  `FitCheck` (basurero: una lata entra en el portavasos y después el
  producto, con sus medidas, y tres datos para decidir). Para un producto
  nuevo, pensá cuál es su objeción número uno y dibujala.
- Patrón técnico (copiá `components/sections/FitCheck.tsx`): `'use client'`,
  SVG + keyframes CSS sobre un ciclo fijo (**sin re-renders**: TimeRace tuvo
  que dejar de re-renderizar porque se comía el hilo principal), pausa con
  `IntersectionObserver` fuera de pantalla, estado final quieto con
  `prefers-reduced-motion`, proporciones reales si dibuja el producto, y CTA
  `CtaLink` a `#pricing`. Sección propia con el mismo fondo de la tabla y
  `-mt-*` para pegarse a ella. Datos en la config (tipo nuevo en `types.ts`,
  campo opcional en `LandingConfig`).
- Probala en mobile: que no desborde, que se lea y que el loop no salte.

## 9. Reseñas (`Reviews` + `ReviewsExpandable`) — fija

- Sólo reseñas reales que pase Ignacio (regla 4). Formato
  `{ name, location, stars, text, date, verified, image? }`: nombre con
  apellido abreviado ("Laura M."); `location` y `date` vacíos si no vinieron
  (el componente no deja barras sueltas); `verified: true` cuando Ignacio
  confirma que son de compras; `image` sólo con fotos de clientes reales (sin
  foto, la tarjeta es sólo texto).
- `ratingBreakdown` con los conteos reales y `brand.reviewsCount: X_REVIEWS.length`.
- `sectionCopy.reviewsTitle/Accent` ("Opiniones de" + "clientes") y
  `reviewsFooter` ("de autos siempre limpios.").
- En la página: `{X.reviews.length > 0 && (<Reviews config={X}><ReviewsExpandable reviews={X.reviews} collapseAfter={8} /></Reviews>)}`.
  Sin reseñas todavía, la sección no sale; avisá que es la única fija que
  queda pendiente y pedíselas.

## 10. Garantía (`TrustBlock`) — fija

- `qualityBadges`: los tres de siempre (DEVOLUCIÓN 30 DÍAS, GARANTÍA 1 AÑO,
  PROBADO POR CLIENTES REALES); adaptá la descripción de la garantía al
  producto. `trustPillars: SOPORTE.trustPillars`. `certifications.enabled: false`
  salvo certificación real.

## 11. FAQ (`FAQ`) — fija

- 7–10 preguntas: las objeciones reales del producto (compatibilidad,
  medidas, cómo se usa/limpia/carga, qué trae, para qué más sirve), más las
  dos fijas del final: "¿Cuánto tarda en llegar?" (con el `TODO` de plazos de
  Andreani) y "¿Puedo devolverlo si no me convence?". Las de la competencia
  son un buen punto de partida: parafraseadas y verificadas.
- `sectionCopy.faqEyebrow` ("Dudas frecuentes") y `faqTitle`.

## 12. CTA final (`BackToPricingCTA`) — fija

Texto fijo del componente ("¿Listo para tener tu CARMANIA?") con la prueba
social; no se configura. Completá igual `headlines.finalCta` (lo pide el tipo).

## Opcionales

- `PitchBlock` (`pitchBlocks[n]`): el problema en grande, entre secciones
  (parasol). Útil si el dolor es fuerte y visual.
- `BenefitsShowcase` (`benefits` + `benefitsImage`): el producto con cuatro
  beneficios flotando (parasol, tornado). Alternativa a "Cómo funciona" si el
  producto no tiene pasos.
- `VideoShowcase` (`videoShowcase`): varios videos verticales del producto en
  acción (tornado). Sólo con material real o de Veo bueno.
- `BeforeAfter` (`beforeAfter`): comparador deslizable antes/después.
- Advertorial (`/llavero-rescate`): nota larga para productos que se venden
  con una historia (seguridad, emergencias). Plantilla distinta; usala sólo
  si Ignacio lo pide.

Los campos que la página no usa igual se completan (los pide el tipo):
`benefits`, `pitchBlocks`, `carBrands`, `headlines.benefits*`.

## Card de /tienda (`STORE_PRODUCTS` en `lib/config.ts`)

`handle` (= `brand.productHandle`), `title`, `blurb` (1–2 frases),
`image` (`/<slug>/hero/<slug>-oscuro.webp`, 1200², producto sobre fondo
negro con borde rojo), `href`, `fallbackPrice` (= x1), `specTag` (2–3 palabras
en mayúscula), `badge: 'NUEVO'`, `comingSoon: true`, y un comentario arriba
que diga qué falta para publicarla.

## Metadata y WhatsApp

`metadata.title` y `ogTitle`: "<Nombre> — CARMANIA". `description` y
`ogDescription`: qué es + beneficio + "Envío gratis y 30 días de devolución".
`canonical: '/<slug>'`. `whatsappPrefilled`: "Hola CARMANIA! Quería consultar
por el <Nombre>...".
