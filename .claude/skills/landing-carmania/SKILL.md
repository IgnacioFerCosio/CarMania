---
name: landing-carmania
description: Arma de punta a punta (one-shot) una landing de producto nueva para la tienda CARMANIA en este repo (Next.js + Shopify headless), con la misma estructura y estética que las demás: investigación del producto y la competencia, copy, config, página, imágenes generadas con Gemini, videos, animaciones propias, registro en tests y gate, y revisión en mobile. Usala siempre que Ignacio pida una landing nueva, "armar la landing de <producto>", "nuevo producto para la tienda", "landing para testear X", o pase una carpeta/links de un producto para venderlo, aunque no diga "landing" ni "skill". También sirve para rehacer o completar una landing a medio armar con la plantilla.
---

# Landing CARMANIA one-shot

Esta skill convierte "quiero vender este producto" en una landing completa,
lista para revisar en `npm run dev` y en la preview de Cloudflare, oculta en
producción hasta que Ignacio la publique. Sale de cómo se armaron las 9
landings del repo, y en particular de `/basurero` (Basurero Elegance PRO™),
que se hizo con este mismo flujo y es **la referencia canónica**: ante la duda
de cómo se escribe algo, copiá de `lib/landings/basurero.ts`,
`app/basurero/page.tsx` y `docs/superpowers/specs/basurero-*.md`.

Leé `CLAUDE.md` del repo antes de empezar: tiene las reglas de arquitectura,
seguridad (CSP), Cloudflare y tests que esta skill da por sabidas.

## Qué entregás

- Una rama `feat/<slug>` desde `main` con la landing en `/<slug>`.
- Todas las secciones con contenido real del producto (nada de "texto
  provisorio" salvo lo que de verdad falte), imágenes generadas y exportadas
  al tamaño de cada slot, video si hay material, y la animación propia.
- Los docs del producto en `docs/superpowers/specs/<slug>-{referentes,assets,prompts}.md`.
- `npm test` en verde, gate revisado y aceptado, revisión en mobile hecha.
- La revisión final de rendimiento (carga, optimización y visualización en
  mobile y desktop) con sus números.
- Commits locales. **Push sólo si Ignacio lo pide** (cada push a `main`
  redeploya producción; ver la memoria `no-pushear-sin-orden`).
- Un resumen final con lo que se agregó, sacó o reemplazó de la plantilla y
  por qué, lo que queda pendiente y lo que hay que verificar.

## Reglas que no se negocian

1. **Secciones fijas** en toda landing de producto: Hero, Packs (Pricing),
   Reseñas, FAQ, Garantía (TrustBlock) y CTA final (BackToPricingCTA). El
   resto se elige por producto (ver "Plantilla").
2. **Oculta en producción**: `comingSoon: true` en `STORE_PRODUCTS` hasta que
   Ignacio diga. Se ve en dev y en las previews (`isPublished`).
3. **Precios placeholder**. El precio real lo pone Ignacio al crear los
   productos en el panel de Shopify; hasta entonces son provisorios, marcados
   `// TODO PRECIO REAL`, y tienen que cumplir las promesas del copy (el test
   las vigila): x2 = 1,5 × x1 ("2ª al 50%"), x3 = 2 × x1 ("3ª GRATIS"),
   tachado mayor que el real. Sin productos en Shopify, `productId: ''`.
4. **Nada inventado que el cliente lea como prueba**. Reseñas sólo las que
   pase Ignacio como reales, con sus datos (sin inventar ciudad ni fecha), y
   **nunca fotos generadas presentadas como de clientes**: una foto de IA en
   una reseña es prueba falsa, más allá de que el texto sea real. Specs que no
   confirmaste con una unidad o la ficha del proveedor van marcadas
   `// TODO VERIFICAR (dato de <fuente>)`. Por qué: Meta rechaza anuncios y
   castiga cuentas por testimonios falsos, y en Argentina la publicidad
   engañosa es infracción (Ley de Defensa del Consumidor).
5. **Material de la competencia = referencia**. Sus fotos y videos (con su
   logo) sirven para que Gemini copie la forma del producto, no para
   publicarse. Si Ignacio decide usar algo igual, se respeta, pero queda
   anotado en el código y en el doc como provisorio y decisión suya.
6. **No matar el dev server del puerto 3000** (memoria
   `no-matar-el-dev-server`). Para ver la landing, `preview_start` con
   `carmania-dev` (usa `.next-preview` y otro puerto si el 3000 está ocupado).

## El flujo

Usá la lista de tareas de la app para que Ignacio siga el avance. El orden
importa: las preguntas van primero, la investigación antes del copy, el copy
antes de las imágenes (los prompts salen del copy), y la verificación al final.

### 1. Preguntas (antes de tocar nada)

Leé primero todo lo que Ignacio haya pasado (carpeta, links, fotos) y
preguntá **sólo lo que falte**, en un solo `AskUserQuestion` o mensaje. Lo que
necesitás saber:

- Nombre comercial (marca CARMANIA, sufijo `PRO™`: "Inflador Pulse PRO™") y
  ruta (`/<slug>` en español, corta: `/inflador`, `/basurero`). Si no lo dice,
  proponelo vos.
- Carpeta con material del producto (fotos reales, videos, ficha del
  proveedor, capturas de competidores). Si hay, es la fuente más valiosa.
- Links de referencia: tienda que lo vende bien, publicaciones de Alibaba /
  AliExpress, anuncios que vio.
- Proveedor y ficha: medidas, material, capacidad, qué trae la caja. Sin
  proveedor, las specs salen de la competencia y quedan `TODO VERIFICAR`.
- Reseñas reales, si ya hay (texto, nombre, ciudad, fecha, fotos de clientes).
- Ángulo que quiere empujar, si tiene uno (seguridad, estética, ahorro…).

No preguntes el precio: va placeholder (regla 3).

### 2. Rama

`git fetch`, verificá que `main` local tenga todo `origin/main` (y avisá qué
ramas `feat/*` tienen trabajo sin mergear), y `git switch -c feat/<slug> main`.

### 3. Investigación → `docs/superpowers/specs/<slug>-referentes.md`

Seguí `references/investigacion.md`. En corto: la página del competidor
principal (specs, packs, FAQ, ángulos, objeciones), su origen de fábrica
(Google Lens con su foto: el "CarMount" resultó ser un Baseus), proveedores
en Alibaba con precio y medidas, demanda en AliExpress (vendidos, precio en
ARS), quién lo pauta en Meta Ad Library (frase exacta, y país AR), y si lo
venden en Mercado Libre Argentina. El doc termina con ángulos para la landing
y para creativos, y con la comparación de precio contra AliExpress (si
nuestro placeholder queda cerca, decilo: la landing tiene que vender lo que
AliExpress no da).

### 4. Esqueleto e integración

Seguí `references/integracion.md`: config, página, `STORE_PRODUCTS`, escalera
de upsell, `_routes.json`, gate, tests. Arrancá con placeholders "FOTO
PENDIENTE" (`scripts/placeholders.py`) para que `npm test` pase desde el
principio y cada imagen se reemplace por nombre después.

### 5. Copy y secciones

Elegí las secciones (ver "Plantilla") y escribí todo el copy en la config,
sección por sección con `references/secciones.md`. Copy en español
rioplatense, propio (parafraseá a la competencia, nunca traduzcas sus
frases), concreto y sin specs inventadas.

### 6. Imágenes, video y animación

Con el copy cerrado, escribí `<slug>-prompts.md` y generá las imágenes con
la skill `generar-imagenes-gemini:generar-imagenes-gemini` (nombre exacto;
ver `references/imagenes-y-video.md` para qué partes de su procedimiento se
usan y cuáles cambian):
imagen maestra primero, un prompt por slot, retoque hasta que queden
realistas y del tamaño real del producto. El video sale del material real si
hay; si no, de Gemini (Veo) a partir de las fotos aprobadas. La animación
propia se programa en CSS (ver "Animación propia" en `secciones.md`).

Generar ~15 imágenes lleva un buen rato (unos 5 min cada una con retoques) y
puede chocar con el límite diario del plan de Gemini (~15): priorizá lo que
más se ve y avisá lo que quede.
Si Ignacio quiere, delegalas a una sesión aparte en el mismo checkout,
limitada a `public/<slug>/**` y sin commitear lo que no sea suyo, mientras vos
seguís con el código.

### 7. Verificación

1. `npm test` (7 pasos). Si el gate marca `DIFF` en otras páginas, mirá el
   diff: lo esperable al sumar una landing es que aparezcan sus packs en la
   escalera del carrito serializada (datos, nada visible). Si es eso, `npm run
   gate:capture`; si aparece algo visible en otra landing, se coló algo.
2. Revisión en el navegador con `preview_start` (`carmania-dev`), en desktop
   y en **mobile (375 px)**: recorré todas las secciones, medí
   `scrollWidth === innerWidth`, buscá imágenes rotas y requests ≥ 400, y mirá
   cada sección con captura. Detalle en `integracion.md` → "Revisión".
3. Optimización: imágenes en webp q80 (`scripts/optimizar_imagenes.py`),
   video ≤ ~600 KB, nada pesado arriba del pliegue salvo el poster.

### 8. Commit

Commits por etapa (esqueleto, copy, imágenes, animación…), con
`git add` de rutas explícitas (nunca `-A`) y restaurando `tsconfig.json` si
el dev server lo reescribió.

### 9. Revisión final de rendimiento y resumen

Con todo terminado, medí la landing como la va a ver el cliente: build de
producción local (y PageSpeed Insights sobre la preview de Cloudflare si la
rama está pusheada), en **mobile y desktop**: LCP y cuál es el elemento LCP,
CLS, peso de la carga inicial y total, requests, imágenes sobredimensionadas,
errores, y una pasada visual. Corregí lo que esté fuera de rango y volvé a
medir. Receta, script y rangos objetivo en `references/rendimiento.md`.

Cerrá con el resumen de "Qué entregás": la tabla de rendimiento (mobile y
desktop, lo que corregiste y lo que queda fuera de rango), y **cada sección
agregada, sacada o reemplazada y por qué**.

## Plantilla

Este es el orden de `/basurero` e `/inflador`, el estándar de hoy. Fondos
alternados: `#24262A` (gris), `ink-950` (negro) e `ink-900` (gris oscuro, el
de la garantía).

| # | Sección | Componente | Fija | Fondo |
|---|---|---|---|---|
| 1 | Hero | `Hero` | **sí** | negro |
| 2 | Beneficios en 6 cuadros | `UseCases` | estándar | gris |
| 3 | Compatibilidad / marcas | `CarBrands` | si el producto es universal | negro |
| 4 | Qué incluye | `WhatsInBox` | estándar | negro |
| 5 | Cómo funciona (3 pasos) | `HowItWorks` | estándar | gris |
| 6 | Packs | `Pricing` | **sí** | negro |
| 7 | Comparativa | `ComparisonTable bg="ink"` | estándar | gris oscuro |
| 8 | Animación propia | `TimeRace` / `FitCheck` / nueva | estándar | gris oscuro |
| 9 | Reseñas | `Reviews` + `ReviewsExpandable` | **sí** | gris |
| 10 | Garantía + medios de pago | `TrustBlock` | **sí** | gris oscuro |
| 11 | FAQ | `FAQ` | **sí** | gris |
| 12 | CTA final | `BackToPricingCTA` | **sí** | negro |

Secciones opcionales que ya existen (ver `secciones.md`): `PitchBlock` (el
problema, en grande), `BenefitsShowcase` (producto con beneficios flotando),
`VideoShowcase` (varios videos verticales), `BeforeAfter` (comparador
deslizable), `TechSpecs`, `Surfaces` y el formato advertorial de
`/llavero-rescate` (`StoryBlock`, `StepsGrid`, `SpecsBlock`, `ClosingBlock`).

Cuándo cambiar la plantilla: si una sección no tiene nada verdadero que decir
para este producto, sacala; si el producto tiene una objeción o un "wow" que
ninguna sección cubre, sumá una (reusando un componente si se puede, o uno
nuevo con la estética de las demás). La animación propia (8) siempre se
piensa de cero: tiene que ser útil para **este** cliente (la del basurero
contesta "¿entra en mi portavasos?"; la del trabavolante, "¿cuánto tardo en
ponerlo?"). Todo cambio a la plantilla se avisa en el resumen.

## Referencias

- `references/secciones.md` — cómo se hace cada sección: qué dice, campos de
  la config, medidas de imagen, límites de texto y errores ya vividos.
- `references/integracion.md` — archivos a tocar, tests, gate, revisión en
  mobile y gotchas del entorno (cache de imágenes, `tsconfig`, puertos).
- `references/imagenes-y-video.md` — flujo con Gemini, bloque de tamaño,
  slots y medidas, exportación, video con ffmpeg y con Veo.
- `references/investigacion.md` — cómo investigar producto, competencia,
  proveedores y anuncios, y qué hacer cuando un sitio bloquea.
- `references/rendimiento.md` — la revisión final: build de producción con
  la landing visible, PageSpeed, script de métricas y rangos objetivo.
- `scripts/placeholders.py` — genera los "FOTO PENDIENTE" de todos los slots.
- `scripts/optimizar_imagenes.py` — recomprime los webp de `public/<slug>/`.
