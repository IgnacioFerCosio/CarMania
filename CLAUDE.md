# CARMANIA Landing — Guía del proyecto

## Qué es esto
Landing page de conversión para el **Soporte Magnético PRO™** de CARMANIA.
Es el único producto de la marca por ahora — esta landing es toda la
presencia web del producto.

## Arquitectura
- **Next.js 14** (App Router, TypeScript, Tailwind CSS). Código propio.
- **Hosting:** Cloudflare Pages. Dominio: `oferta.carmaniaoficial.com`.
  (Antes era Vercel — la migración ya está hecha; no quedan paquetes ni
  config de Vercel en el repo.)
- **Headless de Shopify:** la landing lee precios/variantes vía Storefront
  API y, al comprar, redirige al checkout nativo de Shopify (donde está
  configurado MercadoPago como pasarela).
- La tienda online de Shopify se va a **ocultar** (tema vaciado + redirect
  a la landing). NO se protege con contraseña porque eso rompería el
  checkout.

## Decisiones importantes
- **Hosting en Cloudflare Pages** — se evaluó migrar la landing a Shopify y
  se descartó (implicaría un rewrite completo en Liquid). El costo de estar
  en Cloudflare es que **no hay ISR** (ver Gotchas).
- **SEO: la landing SÍ se indexa** (`robots`/`sitemap` + `index: true` en
  metadata). Es la única presencia web del producto, no hay tienda general
  que compita en los resultados de Google. La excepción son las guías de
  instalación (abajo): `noindex` y fuera del sitemap.
- **Guías de instalación post-compra:** `/soporte/instalacion` es a donde
  lleva el QR de la caja. No es una página de venta: estática (sin Shopify
  en el build), `noindex`, sin ViewContent (sólo el PageView del layout).
  Plantilla `components/install/InstallGuide.tsx` + una config por producto
  en `lib/landings/instalacion/<producto>.ts`; para el parasol es sumar esa
  config y `app/parasol/instalacion/page.tsx`. Assets en
  `/public/instalacion/<producto>/` (una sola carpeta excluida en
  `_routes.json`, sin chocar con ninguna página). `/soporte` no tiene página:
  301 a `/` desde `redirects()` de `next.config.js`.
- **Sonidos de los ebooks:** `/guias/sonidos` es a donde llevan los botones
  "Escuchar" de los PDF (`docs/ebook/`). Post-compra: estática, `noindex`, fuera
  del sitemap y del embudo. Copy en `lib/guias/sonidos.ts`; los `id` son anclas
  impresas en los PDF vendidos: **no se cambian ni se borran**. Los audios van en
  `/public/sonidos/`, sólo con licencia libre o permiso escrito del autor para
  uso comercial, anotado en `fuente`.
- **Planillas de los ebooks:** `/guias/planillas/vender`, `/mecanico` y
  `/comprar` (una por libro) son a donde llevan los botones "Completala en el
  celular" de los PDF. Post-compra: estáticas, `noindex`, fuera del sitemap y del
  embudo. Preguntas en `lib/guias/planillas.ts`, cuentas en
  `planillas-calculo.ts`. Las rutas y los `id` están impresos en los PDF
  vendidos: **no se cambian ni se borran**. Lo que escribe el cliente vive sólo
  en su `localStorage`: nada a un servidor, a la URL ni a un link (los pixels
  leen el destino de los links), por eso todo son botones. Un test compara los
  30 puntos con los `.md` de `docs/ebook/` (se saltea si no están). **`docs/ebook/`
  está en `.gitignore` y nunca se commitea:** el repo es público y ahí están los
  libros que se venden.
- **Los 3 libros digitales, solos o sumados:** `lib/ebooks.ts`. Son dos
  productos de Shopify (app Digital Products, sin envío; los PDF llegan por
  mail) con los mismos PDF: `EBOOK_SOLO` ($39.990, con landing propia en
  `/libros`: copy en `lib/landings/libros.ts`, sin `LandingConfig` ni packs) y `EBOOK_COMBO` ($19.990, la card
  del carrito, `EbookCard.tsx`, con el precio del solo tachado). El carrito
  tiene siempre uno de los dos y una sola unidad: con otro producto adentro va
  el de $19.990 y si quedan solos vuelve a $39.990 (`planLibros`, lo aplica
  `CartProvider` al agregar, quitar y rehidratar). No es un descuento
  automático porque competiría con el del combo soporte + parasol. La card del
  carrito aparece sola cuando su producto está activo y publicado en "Carmania
  Headless"; en borrador sólo en dev y previews. `/libros` es la venta y
  `/guias/libros` la descarga: no confundirlas. Suman para el mínimo de envío
  gratis (lo calcula Envíalo), por eso la card dice "Y tu envío sale gratis" sólo
  cuando es lo que lo destraba. Los PDF se cargan en la app en LOS DOS productos;
  el cargador del conector reemplaza el archivo anterior.
  El mail de esa app es sólo texto y con varios archivos manda un .zip, así que
  lleva a `/guias/libros#<clave>` (`lib/guias/descargas.ts`): un botón por PDF,
  más las planillas y los sonidos. `/api/libros` (edge) lo baja como adjunto.
  Los PDF van en los archivos de Shopify con esa clave al azar en el nombre.
  **La clave no se escribe en el repo** (es público): vive en la plantilla del mail.
- **`/llavero-rescate` es un advertorial**, no una landing de producto: una nota
  larga (situaciones → qué incluye → cómo funciona → comparativa → packs →
  medidas → reseñas → garantía → FAQ → cierre; historia y mito están
  comentados en la página), con la estética de las otras landings (mismo Countdown,
  PromoBar, Navbar y `Hero`; fondos negro y `#24262A` alternados; títulos
  `heading-display`). Sus assets siguen en `public/rompevidrios/` (excluida entera en
  `_routes.json`) y el código interno conserva ese nombre. Componentes en `components/advertorial/`, todo el copy en `ROMPEVIDRIOS.advertorial`
  (`lib/landings/rompevidrios.ts`). Cada foto/video es un **`MediaSlot`**:
  con `pending: true` se ve un placeholder que dice qué va (ID `RV-xx`,
  brief, spec, ruta); subido el archivo, se pasa a `false`. `check:assets`
  lee los slots pendientes de la config y falla si un `pending: false` no
  tiene archivo o si un `pending: true` ya lo tiene. En `npm run dev`, un
  archivo en `public/mock/<ID>.*` (gitignored, nunca se deploya) se dibuja
  encima del placeholder, para maquetar con referencias. **No hay pack de 1**:
  los ids `single`/`double`/`triple` son 2, 4 y 6 unidades. Checklist en
  `docs/superpowers/specs/rompevidrios-assets.md`. El carrito importa sólo
  `lib/landings/rompevidrios.bundles.ts`: la config completa
  (`rompevidrios.ts`) la importan la página y los tests, para que el copy del
  advertorial no cargue en el JS de las otras páginas. Las imágenes se exportan
  al tamaño en que se ven: en Cloudflare `/_next/image` devuelve el original.
- **`comingSoon` y las previews:** una landing con `comingSoon` da 404 en
  producción (también `/llavero-rescate`, que hasta el 2026-12-17 se abría
  con la URL), pero se ve en `npm run dev` y en las previews de Cloudflare
  (cualquier rama que no sea `main`: `next.config.js` arma
  `CARMANIA_PREVIEW` con `CF_PAGES_BRANCH`). `showsDrafts()` en
  `lib/config.ts` es esa misma regla, para secciones que esperan material
  real (las reseñas de `/llavero-rescate`). **Activar una landing = sacarle
  `comingSoon` en `STORE_PRODUCTS`** (y que sus productos estén en Shopify):
  pasa a 200, entra en `/tienda` y en el sitemap. Para que una landing oculta
  no se filtre, el carrito (que carga en todas las páginas) importa
  `lib/landings/crossSells.ts`, **nunca** `lib/landings` (el index): el index
  trae la config entera de todas las landings y el copy de las que no se
  venden terminaba en el JS de cada página.
- **`/tienda` en producción muestra sólo lo que se vende:** nada de cards
  "Próximamente" (anunciar un producto antes de tiempo es regalarlo para que
  lo copien). Fuera las que tienen `comingSoon` o `hidden`. En dev y en las
  previews (`showsDrafts()`) se ven las `comingSoon`, como links, para entrar
  a editar cada landing. `hidden` = pausado: fuera de todos lados, ruta en 404
  también en dev (hoy `/soplador`, el Turbo; el código queda intacto). La
  grilla se angosta y centra sola con 2 o 3 cards.
- **Bundles = productos Shopify separados** (no variantes). Los 3 product
  IDs viven en `lib/config.ts` → `BUNDLES`.
- **Combo soporte + parasol:** con los dos productos en el carrito, en el
  pack que sea, el total baja $20.000. Lo cobra Shopify con dos descuentos
  automáticos "Comprá X, llevá Y" ("Combo Soporte + Parasol" / "Combo
  Parasol + Soporte"), no combinables entre sí y **con el mismo monto**. El
  repo sólo lo espeja (`CROSS_SELLS` en `lib/landings/index.ts`) para la card
  "Completá tu auto" del carrito. Si cambiás el monto en Shopify, cambiá
  `CROSS_SELL_DISCOUNT`; si agregás un pack, sumalo a los dos descuentos.
  `check:shopify` falla si quedan desfasados.
- **Pixel de Meta:** los eventos `PageView` / `ViewContent` / `AddToCart` /
  `InitiateCheckout` se disparan desde el código de la landing. El evento
  **`Purchase` ocurre en el checkout de Shopify** y debe configurarse del
  lado de Shopify (canal de ventas de Meta), NO en este repo.
- **Pixel de TikTok:** mismo esquema que Meta. `components/analytics/TikTokPixel.tsx`
  carga el snippet (ID en `TRACKING.tiktokPixelId`) y `lib/tracking.ts` manda
  `ViewContent` / `AddToCart` / `InitiateCheckout` a los dos pixels; TikTok los
  recibe en un array `contents`. `Purchase` también se configura en Shopify, una
  sola vez, para no contar la compra doble. El `Pageview` de las navegaciones
  internas lo manda solo el pixel (mira el history); no hay que dispararlo a mano.

- **Los links internos (`#pricing`, `#faq`, `#productos`...) NO cambian la
  URL.** Los dos pixels miran el history: cada cambio de `#` era un PageView
  falso en Meta (más su copia por CAPI) y en TikTok, y además sumaba tiempo al
  click (el CTA del hero era el peor elemento del INP en Cloudflare).
  `components/layout/InPageAnchors.tsx` (en el layout) intercepta todo
  `<a href="#...">` y baja con `scrollIntoView`; el HTML de los links queda
  igual. Para un link o botón nuevo que baje a una sección alcanza con un
  `href="#id"` común. Nunca bajar con `location.hash = ...`,
  `history.pushState`/`replaceState`, `router.push('#...')` ni un `<Link>`
  que se saltee ese componente. Los pixels no se tocan: ni
  `fbq.disablePushState` (rompe el PageView de las navegaciones entre páginas)
  ni apagar eventos automáticos de ninguna plataforma.

- **Atribución en el carrito:** el carrito lleva atributos ocultos (claves con
  `_`, el cliente no los ve) que Shopify copia a la orden: `_landing` (desde
  dónde se fue a pagar), `_entrada`, `_fuente`, `_campana` y `_sid` (id al azar
  de la visita, en `sessionStorage`; nunca datos personales). La visita se
  anota en la primera página; los arma `lib/atribucion.ts` y los pone
  `CartProvider` (en `cartCreate` y, si cambian, con `cartAttributesUpdate` en
  segundo plano: un pedido al cambiar de landing con el carrito lleno, ninguno
  con el carrito vacío). No toca los pixels. Los lee el
  sync de Shopify de carmania-sistema para su página Embudo.

- **Embudo por sesión (beacon `/api/e`):** `lib/embudo.ts` avisa cada paso una
  sola vez por pestaña y landing, con el mismo `_sid`: `visita` (con la pestaña a
  la vista), `packs` (`#pricing` en pantalla), `carrito` y `checkout` (al lado de
  `track.addToCart` / `track.initiateCheckout`). Todo sale de `CartProvider`,
  nunca de `lib/tracking.ts`: el layout también carga tracking y el beacon
  terminaría dos veces en el JS. Sale con `sendBeacon` y no demora nada.
  `app/api/e/route.ts` (edge) descarta bots y rutas que no están en
  `LANDINGS_EMBUDO` (el test falla si sumás una landing y no la agregás) y guarda
  en Workers Analytics Engine: binding **`EMBUDO`** → dataset `carmania_embudo`,
  en *Settings → Bindings* del proyecto de Pages, **sólo Production**. Sin el
  binding o fuera de `oferta.carmaniaoficial.com` no guarda; el header
  `x-embudo: on|off` lo dice. `?interno=1` marca el navegador para no contarlo
  (`?interno=0` lo desmarca). Lo lee el sync de carmania-sistema
  (`worker/embudo/beacon.ts`).

- **Eventos de compra (hoy Navidad 2026, del martes 1/12 00:00 al jueves
  24/12 23:59:59, rama `feat/navidad`; antes Black Friday y Cyber Week):** todo cuelga
  del bloque `CYBER` de `lib/config.ts` (el nombre quedó del primer evento).
  **Prende y apaga solo, sin redeploy:** con `enabled: true` el HTML trae las
  dos versiones de la página; un script inline del `<head>`
  (`eventGateScript` en `lib/cyber.ts`) pone `data-event="on"|"off"` en
  `<html>` según la hora del visitante, y todo lo del evento cuelga de la
  variante `event:` de Tailwind (`EventSwitch` para bloques enteros). Fuera de
  fechas (antes o después) se ve la página de siempre. En dev y previews,
  `?evento=on` / `?evento=off` / `?evento=clear` lo fuerza (queda en la
  pestaña); en prod ese código no se incluye. En el evento se ve el
  banner fijo del evento (`CyberBanner`, reemplaza al contador de 8 h; en
  `/tienda` lleva a `#productos`), los logos, "<shortName> −X%" en packs y
  cards, la card propia del pack x6 de soporte y parasol (`pack6Card`), el carrito con
  los colores del evento ("Combo <shortName>") y saca la barra negra de las
  landings. **Los colores salen de `lib/event-theme.ts`** (paletas del manual
  de marca, página "Eventos"): Tailwind arma la escala `cyber-*`, `text-cyber-on`
  (texto sobre el color: negro en Black Friday, el manual prohíbe blanco sobre
  dorado) y las variables `--cyber-glow`/`--cyber-glow-soft` de las sombras.
  Cambiar de evento = `EVENT_THEME_ID` + nombre, textos y fechas en `CYBER`.
  Navidad suma decoración propia que sólo aparece con el tema `navidad`, en
  `public/navidad/` (las fotos, de Gemini y recortadas): la cortina de luces
  cálidas minimalista (`XmasLights`, un tile SVG de 1080px en `repeat-x` con
  seis grupos de LEDs al azar que titilan a distinto ritmo; sólo de punta a
  punta bajo el banner: fotos, packs y cards no llevan, quedaban recargados), la nieve sutil (`XmasSnow`), el logo de la marca con gorro (`logo-navidad.webp`, una sola imagen),
  el logo del evento en SVG con gorrito (`NavidadBadge`), la esquina de pino
  (`XmasCorner`), los regalos (`XmasGifts`), la nieve acumulada (`XmasSnowCap`
  sobre el borde de arriba de packs y cards de `/tienda`, un SVG por ancho de
  card porque se estira; `XmasSnowDrift` al pie del hero, con muñeco de nieve, reno y trineo parados
  encima: `XmasSnowman`, `XmasReindeer`, `XmasSleigh`) y las fotos navideñas de los packs
  (`eventImage` en bundles y en `STORE_PRODUCTS`; todas de Gemini, a 800px).
  Las fotos van exportadas al tamaño en que se ven (logo 480px, pino 300px,
  regalos 240px), porque en Cloudflare `/_next/image` devuelve el original. Nada de bastones de
  caramelo ni luces de colores: a Ignacio no le gustan.
  `CYBER.logo` en `null` dibuja un logo de texto (`EventMark`); el archivo va en
  `public/cyber/`. Fases: "Termina en" hasta `endsAt` y "Extensión" hasta
  `extensionEndsAt` (opcional, `null` = sin extensión). La cuenta del banner es
  siempre de hasta 24 h: vence a la medianoche argentina y se reinicia sola
  cada día. **Ojo con los precios:** esto sólo cambia lo visual. Si el
  descuento se hace cambiando precios en Shopify, la landing los muestra
  congelados hasta el próximo deploy (ver Gotchas): hay que redeployar al
  empezar y al terminar. Pasado el evento conviene `CYBER.enabled = false` en
  el próximo deploy (para no mandar el HTML doble). Ningún texto lleva fecha;
  las fechas viven sólo en `CYBER` y `tests/unit/cyber.test.ts` las vigila.

## Datos de producto (¡importante para el copy!)
- El kit nuevo trae **2 aros metálicos adhesivos** (uno de repuesto) y 2
  toallitas (1 húmeda + 1 seca); ya no trae el adhesivo que muestra
  `what-includes/QueIncluye.webp`. Así lo dice la guía de instalación
  (`lib/landings/instalacion/soporte.ts`); el copy de venta de `/` todavía
  no se revisó contra esto.
- Compatible con MagSafe nativo; si el celular o la funda no son MagSafe, se
  pega el aro del lado de afuera de la funda, centrado (nunca entre la funda
  y el celular).

## Archivos clave
- `lib/config.ts` — ~90% del copy editable: textos, precios fallback,
  bundles, reviews, FAQ, marcas. **Editar acá antes de tocar componentes.**
- `lib/shopify.ts` — cliente de la Storefront API (`getProduct`,
  `getBundlesData`, `createCheckout`).
- `app/page.tsx` — Server Component; fetchea Shopify **en el build**
  (ver Gotchas: los precios NO se actualizan solos).
- `components/commerce/BuyButton.tsx` — único punto que crea el carrito
  (`cartCreate`) y redirige al checkout de Shopify.

## Variables de entorno
4 variables, todas con prefijo `NEXT_PUBLIC_*` → son **públicas** (se
compilan en el JS del cliente). No hay secretos en el proyecto. Ver
`.env.example`. En Cloudflare Pages hay que cargarlas a mano en
*Settings → Environment variables* para Production y Preview. Como los
precios se resuelven en el build, si estas variables faltan el build sale
con los precios fallback de `lib/config.ts` en vez de fallar.

## Seguridad
- **Los headers de producción salen del `headers()` de `next.config.js`**:
  CSP, HSTS, X-Frame-Options, X-Content-Type-Options, Referrer-Policy,
  Permissions-Policy. **No hay `vercel.json`.** `next-on-pages` los compila
  en la Function, así que llegan a todas las páginas y a todo lo que pasa por
  ella.
- **El `_headers` de la raíz NO se aplica en prod.** Cloudflare sólo lee un
  `_headers` dentro del directorio de salida, y el build copia `/public`,
  no la raíz. Verificado en producción (2026-10-22): los assets estáticos
  traen sólo los defaults de Pages (`Referrer-Policy`, `nosniff`,
  `Access-Control-Allow-Origin`) y `/_next/static` el `Cache-Control` que
  autogenera `next-on-pages`, no el de `_headers`. El archivo queda como
  espejo de la CSP para `check:csp`; si cambiás un header, el que manda es
  `next.config.js`.
- Desde `_routes.json`, `/public` se sirve como estático, fuera de la
  Function: imágenes y videos llegan **sin** CSP/HSTS/X-Frame-Options. No es
  un riesgo (esos headers protegen el HTML, y las páginas los tienen), pero
  no esperes verlos en un asset.
- **El dev server necesita `'unsafe-eval'`; producción NO.** Fast Refresh de
  Next compila con `eval`, así que sin ese flag el `npm run dev` tira un
  `EvalError` que mata el bundle del cliente entero: se cae la hidratación y
  los componentes `'use client'` dejan de montarse (los `<video>` de
  `LazyVideo` desaparecen sin dejar rastro en el DOM). Por eso el
  `headers()` de `next.config.js` lo agrega **solo** cuando
  `NODE_ENV === 'development'` — en el build de producción no entra. No lo
  copies a `_headers`: fuera de esa condición, la CSP de ambos archivos
  tiene que quedar espejada byte a byte.
- La CSP tiene `media-src 'self'`: **los videos tienen que estar en
  `/public`.** Apuntar un `<video>` a un CDN externo los rompe en
  producción.
- La CSP permite explícitamente `connect.facebook.net` / `facebook.com`
  (Meta Pixel), `analytics.tiktok.com` y `analytics-ipv6.tiktokw.us` (TikTok
  Pixel: el segundo es el que le suma la IPv6 a cada evento para cruzar mejor a
  los usuarios; sin él la consola tira un error de CSP y TikTok atribuye menos)
  y `*.myshopify.com` (el `cartCreate` corre client-side).
- Los dos hosts raros de `connect-src` (`…ecs.us-east-2.on.aws` y
  `…us-central1.run.app`) son el **Conversions API Gateway** del pixel: la
  config del pixel (`connect.facebook.net/signals/config/<id>`, clave
  `openbridge`) le dice al navegador que mande una copia de cada evento ahí.
  Sin permitirlos, el pixel clásico anda igual pero la copia por servidor se
  descarta en silencio (sólo se ve en la consola). Si Meta rota esos hosts,
  hay que actualizarlos: se leen de esa misma URL de config.
- `form-action` permite `https://www.facebook.com` a propósito: cuando la URL
  de un evento del pixel pasa los 2048 caracteres (le pasa a `AddToCart` y a
  los `SubscribedButtonClick` automáticos), Chrome lo manda como POST de un
  `<form>` a `facebook.com/tr/` en un iframe oculto. Sin ese permiso la CSP
  lo bloquea y el pixel recién reintenta por `fetch` 5 s después — si el
  usuario navega antes (p. ej. `InitiateCheckout` → checkout), se pierde.
- Tras un deploy, verificar el Pixel con la extensión **Meta Pixel Helper**
  por si la CSP bloqueó algo.

## Comandos
- `npm run dev` — entorno de desarrollo
- `npm run build` — build de producción
- `npx tsc --noEmit` — chequeo de tipos
- **`npm test`** — verificación completa, ver abajo

## Testing

`npm test` corre siete pasos y corta al primer fallo. **Correlo antes de dar
cualquier cambio por bueno.** La única dependencia es Vitest (dev), porque
Node no resuelve los imports sin extensión de `lib/`.

| Paso | Qué protege |
|---|---|
| `tsc` | tipos |
| `test:unit` | la escalera de upsell (`lib/tiers.ts`) y los invariantes de la config |
| `check:assets` | que exista en `/public` todo lo que el código pide |
| `check:csp` | que las dos copias de la CSP digan lo mismo |
| `check:shopify` | que cada producto de la config exista **desde el canal de la landing**, y que el combo descuente lo que dice la config |
| `build` | que compile |
| `gate` | que ninguna página haya cambiado sin querer |

**Lo que NO cubre:** el carrito en el browser (agregar, upsell, persistir entre
páginas). Eso es client-side contra Shopify en vivo y hoy se prueba a mano.

Buildea en `.next-verify`, así que **no le rompe el cache al `next dev`** que
tengas levantado.

**El gate de prerender** es el que más vale. Compara el HTML prerenderizado de
las 6 rutas contra un baseline en `tests/baseline/`. Existe porque acá casi
todo es compartido: tocar el Navbar, `lib/config.ts` o el `CartProvider` mueve
las cuatro páginas a la vez, y `/` es la que factura.

Un `DIFF` **no es necesariamente un error**. Si el cambio era a propósito:
mirá el diff que te imprime, confirmá que es lo que querías, y aceptalo con
`npm run gate:capture`. Lo que el gate impide es que algo se cuele sin que
nadie lo haya mirado.

**`check:assets`** compara contra el `readdir` real y no con `existsSync`,
porque Cloudflare distingue mayúsculas y Windows no: `/Parasol/foto.webp`
contra una carpeta `parasol/` anda en local y tira 404 en producción. Ya pasó.
Los archivos que todavía no existen viven en la lista `PENDIENTES` del script,
cada uno con su motivo.

**`check:csp`** compara `_headers` contra `next.config.js`. La que se sirve en
producción es la de `next.config.js` (ver Seguridad); el chequeo existe para
que nadie edite sólo `_headers` creyendo que cambia prod, y falla si
`'unsafe-eval'` se cuela en el build de producción.

**`test:unit`** (`tests/unit/`) prueba `nextTierOf` y compañía con una chain
de mentira — en particular que el último nivel de un producto no ofrezca el
primero del siguiente como upsell — y que la config cierre: precios tachados
mayores que los reales, unidades que suben en cada nivel, GIDs sin repetir
entre productos, `fallbackPricing` espejo del x1, la card de `/tienda` con el
mismo handle y precio que su landing, y que las promesas del copy ("2ª al
50%", "3ª GRATIS", "3x2 en packs") cierren contra los números, con $10 de
tolerancia por el redondeo de Shopify.

**`check:shopify`** (`tests/contract/`) pega a la Storefront API con el mismo
token público que usa la página. Verifica que cada `productId` cargado sea
visible desde ese canal, que su variante sea el `fallbackVariantId`, que el
precio y el tachado coincidan con el fallback, y que `productHandle` resuelva.
Existe porque un producto puede estar activo en el admin y no publicado al
canal "Carmania Headless" — la API lo devuelve `null` y el botón falla con
"No pudimos agregar el producto"; pasó con los packs del parasol (bundles,
que el admin publica sólo desde el listado). Necesita red y `.env.local`; sin
eso se saltea avisando, para que `npm test` siga sirviendo offline.

Si agregás una landing: sumá su ruta a `ROUTES` en `scripts/prerender-gate.sh`
y su config a `LANDINGS` en los dos tests. Para armar una landing de producto
completa (investigación, copy, imágenes, integración y revisión) está la skill
del proyecto `landing-carmania` (`.claude/skills/landing-carmania/`). Una guía de instalación va sólo a
`ROUTES` (`parasol/instalacion`; el baseline se aplana a
`parasol-instalacion.html`): no tiene bundles que testear.

## Gotchas
- **`_routes.json` decide qué pasa por la Function de Cloudflare.** Cada
  request que entra al `_worker.js` cuenta contra el límite del plan de
  Workers; sin este archivo entraba todo /public (logos, fotos, videos) y una
  visita a / sumaba ~35 requests. Ahora las carpetas de /public se sirven
  como estáticos. Si agregás una carpeta a /public, sumala a `exclude`
  (`check:routes` falla si no). **No excluyas** las páginas ni
  `/_next/image`: esas las resuelve la Function. Ojo con `/parasol`,
  `/tienda` y `/soplador`, que son página y carpeta a la vez: se excluyen
  sus subcarpetas, nunca `/parasol/*`. `check:routes` busca páginas en todo
  `app/` (anidadas incluidas, como `/soporte/instalacion`) y también protege
  los `redirects()` de `next.config.js`.
  Ignora `public/mock/` (referencias de maquetado, nunca se deploya) mientras
  git no la trackee; si alguien la commitea, vuelve a fallar.
- **Los precios de Shopify se congelan en el build.** `app/page.tsx` declara
  `revalidate = 300` y `lib/shopify.ts` pasa `next: { revalidate: 300 }`,
  pero **el ISR no corre en Cloudflare Pages**: las rutas con `revalidate` se
  prerenderizan durante el build y se sirven como assets estáticos. O sea que
  el `revalidate = 300` queda de adorno.
  Consecuencia: **si cambiás un precio en Shopify, la landing lo sigue
  mostrando viejo hasta el próximo deploy.** El checkout sí lo toma en vivo,
  así que quedan desfasados entre sí.
  Verificado en producción (2026-07-30): mismo `ETag` entre requests con
  cache-buster y cero headers de revalidación (`age`, `cf-cache-status`,
  `x-nextjs-cache`).
  Arreglo rápido: redeploy. Arreglo durable pendiente: webhook
  `products/update` de Shopify → Deploy Hook de Cloudflare Pages.
- Ojo con la dirección del desfase: si SUBÍS un precio, el cliente ve el
  viejo (más barato) y el checkout le cobra el nuevo. Redeployá siempre
  después de tocar precios.
- Si editás una imagen en `/public` y no se actualiza en dev, borrá la
  carpeta `.next` (cache de Next.js) y reiniciá el server.
