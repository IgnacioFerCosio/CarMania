# Investigación del producto

El resultado va a `docs/superpowers/specs/<slug>-referentes.md` (ejemplo:
`basurero-referentes.md`). Lo importante es salir con: qué es exactamente el
producto (y quién lo fabrica), sus specs con fuente, cuánto cuesta en origen
y al público, si alguien lo pauta, qué valora la gente y qué objeta.

## Herramientas

- **Navegador**: Claude in Chrome (el de Ignacio) para sitios que bloquean
  fetch automático (carmount.com, Alibaba, Meta Ad Library dan 403 o piden
  sesión). Abrí una pestaña propia y cerrala al terminar.
- **Búsqueda web** para encontrar tiendas, reviews y listados.
- **No resuelvas CAPTCHAs** (TikTok pide uno en la búsqueda): avisá y dejá
  las búsquedas sugeridas para que Ignacio las haga a mano.
- No descargues archivos sin permiso; anotá los links.
- JavaScript en páginas con datos sensibles a veces devuelve
  "BLOCKED: Cookie/query string data": sacá las URLs con query del resultado
  o usá `get_page_text`.

## Qué buscar, en orden

1. **La referencia que pasó Ignacio** (la tienda que mejor lo vende): nombre,
   precio y packs, specs (medidas, capacidad, material, qué trae), estructura
   de la página, FAQ completa (abrí cada acordeón), reseñas (para leer
   objeciones, no para copiarlas), ángulos de marketing.
2. **Origen de fábrica con Google Lens**: `https://lens.google.com/uploadbyurl?url=<URL de la foto>`.
   Muchas veces el producto "de marca" es otro rebrandeado (el de CarMount era
   el Baseus Gentleman Style CRLJT-01). Eso cambia todo: hay una marca
   conocida vendiéndolo, quizás en Argentina.
3. **Proveedores** (Alibaba / 1688): precio por cantidad, mínimo, material,
   medidas (comparalas contra la referencia), colores, si trae accesorios, si
   sale sin logo. Anotá qué preguntarles antes de pedir.
4. **Demanda y precio al público**: AliExpress ordenado por pedidos
   (vendidos, valoración, precio en ARS), tiendas dropshipping en inglés (el
   mismo producto en muchos dominios con reseñas copiadas: sirven para ver
   qué se dice, no como prueba), Mercado Libre Argentina.
5. **Anuncios**: Meta Ad Library con **frase exacta**
   (`search_type=keyword_exact_phrase`) en inglés y en español, y con
   `country=AR`. Anotá quién pauta, desde cuándo, si es catálogo o creativo
   propio, y si en Argentina nadie lo pauta (categoría libre). YouTube para
   ver si hay reviews con vistas.

## Cómo se usa lo encontrado

- **Specs**: las de la competencia entran con `// TODO VERIFICAR (dato de X)`
  y una tabla en `-assets.md` (dato, qué dice la fuente, dónde lo usamos,
  estado). Las que no coinciden entre fuentes, no se prometen.
- **Copy**: parafraseado, en rioplatense; nunca traducido de su página.
- **Fotos y videos**: referencia para Gemini, no se publican (regla 5).
- **Reseñas ajenas**: sólo para entender qué valora y qué objeta la gente.
- **Precio**: comparalo con el de AliExpress en ARS y decilo en el doc: si el
  placeholder queda cerca, la landing tiene que justificar la diferencia
  (llega en días, garantía, devolución, marca).
- Cerrá el doc con **ángulos para la landing y para creativos**.
