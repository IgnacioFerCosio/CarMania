# Integración en el repo, tests y revisión

## Archivos que toca una landing nueva

Es exactamente el set del commit que creó `/basurero` (`git show 33ef92f
--stat`). Si falta uno, algún chequeo lo marca.

| Archivo | Qué |
|---|---|
| `lib/landings/<slug>.ts` | La config. Importa sólo de `./types` y `./soporte` (nunca de `lib/config.ts`: cierra un ciclo). |
| `app/<slug>/page.tsx` | La página. Copiá `app/basurero/page.tsx` y ajustá el orden de secciones. |
| `lib/config.ts` → `STORE_PRODUCTS` | La card de /tienda, con `comingSoon: true`. El test exige mismo `handle` y precio que la landing. |
| `lib/landings/index.ts` | Import y `...X.upsellChain` en `ALL_UPSELL_CHAINS`, **antes** de `ROMPEVIDRIOS_UPSELL_CHAIN` (que va última). Sumá el producto al comentario "no entran" de los cross-sells. |
| `_routes.json` | Una entrada por subcarpeta de `public/<slug>/` (`"/<slug>/hero/*"`, `use-cases`, `how-to-use`, `whats-in-box`, `bundles`, `comparativa`…). **Nunca** `"/<slug>/*"`: la ruta es página y carpeta a la vez. `check:routes` falla si falta una. |
| `scripts/prerender-gate.sh` | Sumá `<slug>` a `ROUTES`. |
| `tests/unit/landings.test.ts` | Import y `'/<slug>': X` en `LANDINGS`. |
| `tests/contract/shopify.test.ts` | Import y `['/<slug>', X]`. |
| `public/<slug>/**` | Imágenes y videos (placeholders al principio). |
| `docs/superpowers/specs/<slug>-referentes.md`, `-assets.md`, `-prompts.md` | Investigación, checklist (specs a verificar, tabla de imágenes con ID/archivo/brief/medida) y prompts. |

La página, en lo que no es el orden de secciones, es siempre igual:
`generateMetadata` condicionado a `isPublished` (si no, el título se filtra
en el 404), `notFound()` si no está publicada, `ReactDOM.preload` del LCP (el
poster del hero), los ids de Shopify filtrados (`.filter(Boolean)`: un GID
vacío rompe la query entera), `CartProvider` con `ALL_UPSELL_CHAINS`,
`CountdownBanner` + `PromoBar` + `Navbar`, y al final `Footer`,
`WhatsAppFloat`, `FloatingCartButton`, `CartDrawer` y los eventos de pixel
(`PixelViewContent`, `KlaviyoViewedProduct`) sólo si hay `productId`.

## Placeholders

`scripts/placeholders.py <slug> <spec.json>` genera las cajas "FOTO
PENDIENTE" (ID, brief, medida y ruta) en `public/<slug>/`. El spec es una
lista `[["ID","carpeta/archivo.webp",ancho,alto,"brief"], …]`. Con eso
`check:assets` pasa desde el primer commit y cada imagen se reemplaza
subiendo el archivo con el mismo nombre.

## Tests

`npm test` corre: tipos, unit (escalera de upsell, promesas de precio,
rótulos de use cases, card de /tienda), assets, CSP + routes, contrato de
Shopify (se saltea con productos vacíos), build en `.next-verify` (no toca el
`.next` de Ignacio) y el gate de prerender.

- El gate compara el HTML de cada ruta contra `tests/baseline/`. Una landing
  nueva en `comingSoon` prerenderiza el 404 en producción: su baseline es ese
  404, y las demás páginas cambian sólo porque sus packs entran en la escalera
  del carrito (datos serializados, nada visible). Revisá el diff (`diff <(tr
  '",' '\n\n' < tests/baseline/X.html) <(tr '",' '\n\n' < /tmp/gate-X.html)`)
  y recién entonces `npm run gate:capture`.
- Si `tsc` falla por `.next/types/app/<otra>/page.ts` (stub viejo del dev
  server de otra rama), borrá sólo esa carpeta generada si no hay dev server
  corriendo.

## Revisión en el navegador

`preview_start` con `carmania-dev` (puerto propio si el 3000 está ocupado;
nunca matar el de Ignacio). Navegá a `/<slug>`.

- **Desktop y mobile** (`resize_window` preset `mobile`, 375 px): bajá por
  toda la página de a una pantalla para que carguen las imágenes lazy, y
  medí con JavaScript `document.documentElement.scrollWidth === innerWidth`
  (sin scroll horizontal), imágenes rotas (`complete && naturalWidth === 0`)
  y requests con error (`performance.getEntriesByType('resource')` con
  `responseStatus >= 400`). Después capturas sección por sección.
- Qué mirar en mobile, por experiencia: el badge del hero (y también a
  ~800 y 1024 px, donde se corta antes que en mobile), los rótulos de use cases (dos renglones iguales), barras
  "/" sueltas en reseñas sin ciudad, la animación (que no desborde), la tabla
  (figuras arriba de la tarjeta) y los packs.
- Si reemplazaste imágenes y el dev sigue mostrando las viejas: es la cache
  de `/_next/image`. Pará tu preview, borrá `.next-preview/cache/images` y
  arrancalo de nuevo (nunca toques `.next`, es del dev server de Ignacio).
- Si una imagen queda "cargando" para siempre en la pestaña pero `curl` la
  devuelve bien, es un request colgado del navegador del panel (pasa después
  de reiniciar el server): abrí una pestaña nueva, no es un problema de la
  landing.
- Los errores de CORS de `cloudflareinsights.com` en dev son ruido.
- Las landings traen el HTML de las dos variantes del evento de compra
  (Black Friday, etc.; ver `CYBER` en CLAUDE.md). Mirá la página con
  `/<slug>?evento=on` y con `?evento=off` (en dev queda guardado en la
  pestaña; `?evento=clear` lo vuelve a automático).
- Al terminar, volvé el viewport a `desktop`.

## Commits

- Después de usar el dev server, `git status`: si aparece `tsconfig.json`
  modificado, `git checkout -- tsconfig.json` (lo reescribe Next).
- `git add` con rutas explícitas, nunca `-A` (puede haber otra sesión
  trabajando en el mismo checkout).
- Mensajes en español, con el formato del repo (`feat(<slug>): …`,
  `perf(<slug>): …`, `docs(<slug>): …`) y el cuerpo explicando el porqué.
- Push sólo con orden de Ignacio. "Pushear a preview" = `git push -u origin
  feat/<slug>` (Cloudflare buildea la preview de la rama, donde las
  `comingSoon` se ven). `main` no se pushea sin orden explícita.

## Cuando Ignacio crea los productos en Shopify

Te pasa los 3 GIDs (producto y variante) y el handle. Cargalos en
`bundles`, sacá los `TODO SHOPIFY`, corré `npm test` (el contrato verifica
que sean visibles desde el canal "Carmania Headless" y que el precio y el
tachado coincidan con el fallback: actualizá los `fallbackPrice/Compare` a
los reales). Publicar = `comingSoon` fuera, y avisar que el precio se congela
en el build (CLAUDE.md → Gotchas).
