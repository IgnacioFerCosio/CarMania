/**
 * Config global de marca + de `/tienda`, y re-export de compat de la data del
 * soporte.
 *
 * La data product-específica de la landing `/` (copy, precios fallback,
 * bundles, reviews, FAQ, marcas…) se mudó a `lib/landings/soporte.ts`. Acá
 * quedan los símbolos globales (marca, envío, pagos, WhatsApp, tracking, promo
 * bars) y los de `/tienda`, más un bloque de re-export que mantiene andando
 * los ~32 imports que todavía leen estos nombres desde `@/lib/config`.
 */
import { EBOOK_SOLO } from './ebooks';
import {
  SOPORTE,
  FALLBACK_PRICING,
  HEADLINES,
  CAR_BRANDS,
  STEPS_V2,
  BENEFITS,
  REVIEWS,
  RATING_BREAKDOWN,
  FAQ,
  QUALITY_BADGES,
  CERTIFICATIONS,
  TRUST_PILLARS,
  BUNDLES,
  UPSELL_CHAIN,
} from './landings/soporte';

// ─────────────────────────────────────────────────────────────────────────
// Re-export de compatibilidad. Los componentes migran de a poco a leer la
// config por prop; mientras tanto estos nombres mantienen andando los imports
// que todavía no se tocaron. NO agregues símbolos nuevos acá: lo que es de un
// producto va en `lib/landings/<producto>.ts`.
// ─────────────────────────────────────────────────────────────────────────
export type { TierId } from './landings/types';
export {
  FALLBACK_PRICING,
  HEADLINES,
  CAR_BRANDS,
  STEPS_V2,
  BENEFITS,
  REVIEWS,
  RATING_BREAKDOWN,
  FAQ,
  QUALITY_BADGES,
  CERTIFICATIONS,
  TRUST_PILLARS,
  BUNDLES,
  UPSELL_CHAIN,
};

/**
 * `name` es global de marca; el resto sale de la config del soporte. Así lo
 * consumen `Navbar`, `Hero`, `Pricing`, `Reviews` y `CartProvider` hoy.
 */
export const BRAND = {
  name: 'CARMANIA',
  ...SOPORTE.brand,
} as const;

export const URGENCY = {
  countdownHours: 24,
  stockLabel: 'STOCK BAJO',
} as const;

export const SHIPPING = {
  /** Desde este total (con descuentos) Shopify no cobra el envío. Espejo de la tarifa de Shopify. */
  freeFrom: 50000,
  message: 'Envío gratis desde $50.000',
} as const;

export const PAYMENTS = {
  installments: 3,
  installmentsLabel: 'cuotas sin interés',
  provider: 'MercadoPago',
} as const;

/**
 * Logos de medios de pago. Vivían dentro de Hero.tsx; se subieron acá porque
 * ahora también los usa la grilla de /tienda.
 *
 * `w`/`h` son las dimensiones intrínsecas del SVG: el tamaño pintado lo define
 * el CSS, pero los atributos le dan al navegador el aspect-ratio para reservar
 * el ancho antes de que cargue. `lg` marca los que necesitan ir más grandes
 * para leerse parejo (el de Mercado Pago es apaisado).
 */
export const PAYMENT_LOGOS = [
  { name: 'Visa', src: '/payments/visa.svg', lg: false, w: 1000, h: 325 },
  { name: 'Mastercard', src: '/payments/Mastercard-mono.svg', lg: true, w: 152, h: 94 },
  { name: 'Mercado Pago', src: '/payments/Mercado_Pago-mono.svg', lg: true, w: 1049, h: 425 },
  { name: 'American Express', src: '/payments/american-express-stacked.svg', lg: false, w: 100, h: 28 },
  { name: 'Naranja X', src: '/payments/NaranjaX-logo.svg', lg: false, w: 200, h: 60 },
] as const;

export const RETURNS = {
  days: 30,
  label: 'Devolución 30 días sin preguntas',
} as const;

export const WHATSAPP = {
  number: '5492612460642', // formato internacional sin + ni espacios
  display: '+54 9 261 245-3172',
  prefilled: 'Hola CARMANIA! Estuve navegando por su tienda y quería consultar sobre...',
} as const;

export const TRACKING = {
  metaPixelId: '877870938398833',
  tiktokPixelId: 'DBNHTT3C77UASCMH8E90',
} as const;

/**
 * ─────────────────────────────────────────────────────────────────────────
 * CYBER — ambientación temporal del evento de compra del momento (hoy Black
 * Friday 2026; el nombre quedó del CyberMonday, el primero que se armó). Es un
 * solo interruptor:
 *
 *  - `enabled: true`  → el build trae las DOS versiones de la página y el
 *    reloj del visitante elige: entre `startsAt` y el cierre se ve el banner
 *    del evento con su cuenta (en vez del de 8 h), el logo, los packs con
 *    "<shortName> −X%", la card del pack x6, el carrito con los colores del
 *    evento y las barras de promo del evento; fuera de esas fechas, la página
 *    de siempre. Prende y apaga SOLO, sin redeploy (ver `lib/cyber.ts`).
 *    En dev y previews, `?evento=on` / `?evento=off` lo fuerza para probar.
 *  - Los COLORES no viven acá: salen de `lib/event-theme.ts` (Tailwind los
 *    lee de ahí). Cambiar de evento = cambiar `EVENT_THEME_ID` allá y los
 *    textos y fechas de acá.
 *  - Las fases pasan SOLAS según la hora del visitante (ver `lib/cyber.ts`):
 *      antes de `startsAt`           → página normal (sin "Empieza en")
 *      hasta `endsAt`                → evento, "Termina en"
 *      hasta `extensionEndsAt`       → evento, "Extensión" (si no es null)
 *      después                       → página normal otra vez
 *    La cuenta del banner es siempre de hasta 24 h: vence a la medianoche de
 *    Argentina y se reinicia sola cada día (ver `cyberTargetOf`).
 *  - Ningún texto lleva la fecha: sólo la cuenta regresiva. Así la extensión
 *    no obliga a reescribir nada.
 *  - `enabled: false` → todo vuelve a como era, sin tocar componentes.
 *
 * Pasado el evento todo se apaga solo; igual conviene poner `enabled: false`
 * en el próximo deploy, para no seguir mandando el HTML doble.
 *
 * Las fechas llevan el offset de Argentina (-03:00) para que el conteo no
 * dependa de la zona del visitante. `extensionEndsAt` es decisión de la marca.
 * ─────────────────────────────────────────────────────────────────────────
 */
export const CYBER = {
  enabled: true,
  name: 'NAVIDAD',
  extensionName: 'EXTENSIÓN NAVIDAD',
  /** En píldoras, chips y el combo del carrito: "Navidad −30%". */
  shortName: 'Navidad',
  /** Texto del botón del hero durante el evento. */
  heroCta: 'Aprovechá la Navidad',
  /** Badge del pack x3 durante el evento (en Black Friday: "El mejor precio del año"). */
  bestPackBadge: 'El mejor regalo',
  /** Se prende solo el martes 1/12 a las 00:00 y se apaga solo al cerrar el 24/12. */
  startsAt: '2026-12-01T00:00:00-03:00',
  endsAt: '2026-12-24T23:59:59-03:00',
  /** Extensión opcional después de `endsAt` (banner dice "Extensión"). `null` = sin extensión. */
  extensionEndsAt: null as string | null,
  /**
   * Logo del evento (banner, packs, cards, carrito). `null` → se usa el
   * dibujado en SVG (`EventBadge` en components/ui/CyberLogo.tsx), con los
   * colores del tema. Cuando exista el archivo, va en
   * `public/cyber/` (ya excluida en `_routes.json`), exportado a ~2x del alto
   * en que se ve (h-16 → 128 px de alto alcanza). El del Cyber era
   * `{ src: '/cyber/cyber-week-logo-sm.webp', width: 160, height: 118 }`.
   * Navidad usa una imagen del badge SVG (`NavidadBadge`) rasterizado en
   * Chrome: en Safari de iPhone el texto SVG ignora `textLength` y "NAVIDAD"
   * salía más ancha, tapada por el gorro y cortada ("IAVIDAL").
   */
  logo: { src: '/cyber/navidad-badge.webp', width: 360, height: 217 } as {
    src: string;
    width: number;
    height: number;
  } | null,
  /**
   * Beneficios que viajan DENTRO del banner (en el evento se saca la barra
   * negra de abajo, `PromoBar`, y su contenido pasa acá).
   */
  benefits: ['3 cuotas sin interés', 'Envío gratis desde $50.000', 'El regalo ideal para tu auto'],
  /**
   * En `npm run dev` y en las previews el evento se ve SIEMPRE, aunque no esté
   * en fecha, para ir revisándolo (`?evento=off` lo apaga en esa pestaña).
   * Producción no lo lee: ahí manda sólo la fecha. Pasado el evento, `false`.
   */
  previewOn: true,
  /** Card propia para el pack x6 debajo de los 3 packs (landings con `pack6Card`). */
  pack6Card: true,
} as const;

/**
 * Urgencia de stock debajo del botón de compra de cada pack (`Pricing`). Es un
 * mensaje de escasez: tiene que ser CIERTO (stock real corto). Si no lo es,
 * `enabled: false`. Va en el hueco de arriba de la garantía, sin estirar la card.
 */
export const STOCK_URGENCY = {
  enabled: true,
  text: 'Últimas unidades disponibles',
} as const;

/**
 * Banner superior tipo "promo strip".
 * Lo dejamos en config para que lo puedas apagar/cambiar sin tocar el componente.
 */
export const PROMO_BARS = {
  /** Beneficios que viajan dentro del banner de oferta especial (`CountdownBanner`). */
  benefits: ['Envío gratis desde $50.000', '3 cuotas sin interés', 'Garantía de 30 días'],
  top: {
    enabled: true,
    text: 'Envío gratis desde $50.000 · 3 cuotas sin interés',
  },
  sub: {
    enabled: true,
    text: '« OFERTA POR TIEMPO LIMITADO »',
    /** Mientras se ve el evento (ver CYBER). */
    eventText: `« ${CYBER.name} CARMANIA »`,
  },
} as const;

/**
 * Medios donde apareció la marca (logo strip "Como se vio en").
 * Si todavía no tenés menciones reales, dejá ENABLED en false.
 * Cuando tengas logos, agregálos en /public/media/ y cambialos acá.
 */
export const MEDIA_FEATURED = {
  enabled: false,
  items: [
    { name: 'Clarín', logo: '/media/clarin.svg' },
    { name: 'La Nación', logo: '/media/lanacion.svg' },
    { name: 'Infobae', logo: '/media/infobae.svg' },
    { name: 'TikTok', logo: '/media/tiktok.svg' },
    { name: 'Instagram', logo: '/media/instagram.svg' },
  ],
} as const;

/**
 * Superficies compatibles — strip horizontal de 6 fotos lifestyle
 * mostrando dónde se adhiere el soporte. Sección "Un soporte, cualquier
 * superficie" que va debajo de Pricing.
 */
export const SURFACES = [
  { label: 'VIDRIO', image: '/surfaces/glass.jpg' },
  { label: 'CUERO', image: '/surfaces/leather.jpg' },
  { label: 'METAL', image: '/surfaces/metal.jpg' },
  { label: 'PLÁSTICO', image: '/surfaces/Plastic.jpg' },
  { label: 'MADERA', image: '/surfaces/wood.jpg' },
  { label: 'PIEDRA', image: '/surfaces/Stone2.jpg' },
] as const;

/**
 * Carrusel de la sección WhatsInBox. Todas las imágenes viven en
 * /public/what-includes/ y conviene que sean cuadradas (o casi): el carrusel
 * usa un contenedor 1:1 con `object-contain`, así ninguna infografía queda
 * con el texto cortado.
 *
 * Para sumar o sacar slides, editá este array — el componente se adapta solo.
 *
 * Nombres en kebab-case a propósito: el optimizador de imágenes de Next
 * cachea por URL, así que reemplazar un archivo con el mismo nombre deja la
 * imagen vieja en dev. Si renovás una infografía, renombrala.
 */
export const WHATS_IN_BOX_GALLERY = [
  {
    src: '/what-includes/QueIncluye.webp',
    alt: 'Contenido de la caja del Soporte Magnético PRO™',
  },
  {
    src: '/what-includes/compatibilidad-universal.webp',
    alt: 'Compatibilidad universal: si tu celular no tiene MagSafe, limpiá la funda, pegá el aro magnético y dejalo reposar 60 minutos',
  },
  {
    src: '/what-includes/funciona-con-todos-los-celulares.webp',
    alt: 'Funciona con todos los celulares: iPhone 12 en adelante y fundas MagSafe directo; el resto con el aro metálico incluido',
  },
  {
    src: '/what-includes/guia-instalacion.webp',
    alt: 'Guía de instalación en 4 pasos: limpiá la superficie, apoyá el soporte, girá el seguro en la dirección de la flecha, y girá hacia Open para sacarlo',
  },
  {
    src: '/what-includes/cuantos-lugares.webp',
    alt: '¿Cuántos lugares podés contar? El soporte en el parabrisas, el tablero, la consola, el espejo y la puerta de un mismo auto',
  },
] as const;

/**
 * "Qué incluye la caja" — para el bloque WhatsInBox.
 */
export const WHATS_IN_BOX = [
  'Soporte Magnético PRO™',
  'Aro metálico magnético',
  'Adhesivo de alto rendimiento',
  'Kit de limpieza',
] as const;

export const PAIN_POINTS = {
  before: [
    'Soportes que se sueltan en cada pozo',
    'Pegamentos que dejan marcas en el torpedo',
    'Brazos articulados que vibran y caen',
  ],
  after: [
    'Vacío industrial que se queda firme en cualquier superficie',
    'Lo levantás cuando quieras: cero residuos, cero marcas',
    'Imán N52 grado militar que no se mueve ni en ripio',
  ],
} as const;

export const HOW_IT_WORKS = [
  {
    n: 1,
    title: 'Pegás la base al vacío',
    desc: 'Apoyala en cualquier superficie lisa del torpedo y bajás la palanca. Listo en 3 segundos. Sin pegamento, sin marcas, sin tornillos.',
  },
  {
    n: 2,
    title: 'Acoplás la chapita magnética',
    desc: 'Pegás la chapita finita que viene incluida en tu celular o atrás de la funda. Ni se nota. Cargá inalámbrico igual.',
  },
  {
    n: 3,
    title: 'Manejá tranquilo',
    desc: 'Acercás el celular y se queda imantado al instante. Lo girás 360°, lo despegás cuando quieras, y vuelve a su lugar de un toque.',
  },
] as const;

/**
 * Specs técnicas del producto — sección "Nano-tech".
 * Las medidas las usamos visualmente alrededor del producto.
 */
export const TECH_SPECS = {
  eyebrow: 'PENSADO PARA AGARRAR EN CUALQUIER LUGAR',
  title: 'NANO-TECH QUE FUNCIONA',
  titleAccent: 'FUNCIONA',
  description:
    'Una base de succión al vacío con nano-tecnología que crea miles de micro-sellos para sujetarse a casi cualquier superficie. Al fin, podés concentrarte en manejar en lugar de pelearte con dónde poner el celular.',
  // Las dimensiones se muestran como callouts alrededor de la foto del producto.
  dimensions: [
    { label: 'Aro MagSafe', value: 'Compatible' },
    { label: 'Altura', value: '113 mm', sub: '4.44 in' },
    { label: 'Diámetro base', value: '60 mm', sub: '2.36 in' },
    { label: 'Altura base', value: '40 mm', sub: '1.57 in' },
  ],
} as const;

/**
 * ─────────────────────────────────────────────────────────────────────────
 * STORE_PRODUCTS — la grilla de /tienda.
 *
 * Lista CURADA a propósito: pedirle "todos los productos" a Shopify traería
 * el soporte tres veces, porque los packs x2 y x3 son productos separados y
 * no variantes (ver CLAUDE.md). Acá va un item por producto DISTINTO.
 *
 * `href` es a dónde linkea la card: el soporte manda a `/`, que es su
 * landing y la URL de las campañas. Cada producto nuevo manda a la suya.
 * ─────────────────────────────────────────────────────────────────────────
 */
export type StoreProduct = {
  handle: string;        // handle en Shopify — sirve para leer el precio vivo
  title: string;
  blurb: string;
  image: string;         // ruta en /public
  /** Foto alternativa mientras se ve el evento (CYBER), p. ej. la navideña. */
  eventImage?: string;
  href: string;
  fallbackPrice: number; // ARS, si la Storefront API no responde
  /** Tag de spec arriba de la foto ("MAGSAFE + REGULABLE"). */
  specTag: string;
  /** Badge destacado arriba a la derecha de la foto ("TOP VENTAS"). */
  badge: string;
  /** Le agrega el ícono de fuego al badge. Reservado para el más vendido. */
  badgeHot?: boolean;
  /**
   * La landing existe en el repo pero todavía no se publica: en producción
   * no hay card en /tienda (nada de "Próximamente", para no anunciar un
   * producto que se pueda copiar), la ruta responde 404 y no va al sitemap.
   * En dev y en las previews se ve todo, como link. Es UN solo flag para que
   * no quede a medio ocultar.
   */
  comingSoon?: boolean;
  /**
   * Producto pausado, fuera de TODOS lados: sin card en /tienda y con la ruta
   * en 404 también en dev y en las previews. La landing y su config NO se
   * borran: para retomarlo, sacar el flag.
   */
  hidden?: boolean;
};

/**
 * true en `npm run dev` y en las previews de Cloudflare (ramas que no son
 * `main`, ver `env` en next.config.js): ahí se ve lo que todavía no se
 * publica — landings con `comingSoon` y secciones que esperan material real.
 * En el build de producción es false.
 */
export function showsDrafts(): boolean {
  return process.env.NODE_ENV === 'development' || process.env.CARMANIA_PREVIEW === '1';
}

/**
 * Las cards que sí se pueden abrir. En dev y en las previews todo cuenta como
 * publicado, para poder armar y navegar una landing con `comingSoon` (card,
 * nav de /tienda y la ruta). En producción el flag manda.
 */
export function isPublished(product: StoreProduct): boolean {
  if (product.hidden) return false;
  return !product.comingSoon || showsDrafts();
}

export const STORE_PRODUCTS: readonly StoreProduct[] = [
  {
    handle: 'soporte-magnetico-pro',
    title: 'Soporte Magnético PRO™',
    blurb:
      'Imán N52 grado militar y base al vacío. Se adhiere al auto, al espejo o al escritorio, y no se cae.',
    image: '/bundles/BundleX1.webp',
    eventImage: '/bundles/BundleX1-navidad.webp',
    href: '/',
    // Referencia a FALLBACK_PRICING en vez de repetir el número: ya había dos
    // copias de este precio (acá y en BUNDLES); una tercera copia suelta es
    // justo el tipo de desfase que el commit "sincronizar fallbacks con
    // Shopify" vino a limpiar.
    fallbackPrice: FALLBACK_PRICING.price,
    specTag: 'MAGSAFE + IMÁN N52',
    badge: 'TOP VENTAS',
    badgeHot: true,
  },
  {
    // Con ™: es el handle que Shopify generó a partir del título. Sin el ™
    // `getProduct` devuelve null y la card cae al fallback.
    handle: 'parasol-pro™',
    title: 'Parasol PRO™',
    blurb:
      'Se abre como un paraguas y cubre todo el parabrisas en 3 segundos. Bloquea los UV y mantiene el interior fresco.',
    image: '/parasol/hero/parasol-hero-oscuro.webp',
    eventImage: '/parasol/bundles/ParasolX1-navidad.webp',
    href: '/parasol',
    fallbackPrice: 44990, // espejo de PARASOL.fallbackPricing.price
    specTag: 'ABRE EN 3 SEGUNDOS',
    badge: 'UNIVERSAL',
  },
  {
    // ⚠️ La landing está incompleta y el producto NO existe en Shopify (la
    // card cae al `fallbackPrice` provisorio, ver los TODOs en
    // lib/landings/soplador.ts). Por eso `comingSoon`: se muestra en el
    // catálogo como "Próximamente" y /soplador da 404 hasta sacar el flag.
    handle: 'soplador-turbo-pro',
    title: 'Soplador Turbo PRO™',
    blurb:
      'Motor turbo del tamaño de tu mano. Saca el polvo de las rejillas, los tapizados y cada rincón donde no llega el trapo.',
    image: '/soplador/hero/soplador-hero.webp',
    href: '/soplador',
    fallbackPrice: 24990, // TODO PRECIO REAL — espejo de SOPLADOR.fallbackPricing.price
    specTag: 'RECARGABLE USB',
    badge: 'NUEVO',
    comingSoon: true,
    // Pausado (2026-11-12, confirmado 2026-11-21: no se vende por ahora):
    // fuera de /tienda y 404 incluso en dev. Para retomarlo, sacar `hidden`.
    hidden: true,
  },
  {
    // Reemplaza al Turbo. En Shopify desde el 2026-12-17 y publicado ese día
    // (hay stock). Plan de material: docs/superpowers/specs/soplador-tornado-assets.md.
    handle: 'soplador-tornado-pro',
    title: 'Soplador Tornado PRO™',
    blurb:
      'Soplador inalámbrico de alta potencia con batería desmontable. Hojas, agua del auto, polvo del taller y el fuego de la parrilla.',
    image: '/tornado/hero/tornado-hero.webp',
    href: '/soplador-tornado',
    fallbackPrice: 99990, // espejo de TORNADO.fallbackPricing.price
    specTag: 'INALÁMBRICO · 35.000\u00a0Pa', // sin corte entre número y unidad
    badge: 'NUEVO',
  },
  {
    // ⚠️ El producto NO existe en Shopify y la landing usa material de
    // TitanLock que hay que regenerar (ver los TODOs de
    // lib/landings/trabavolante.ts y docs/superpowers/specs/trabavolante-assets.md).
    // Por eso `comingSoon`: "Próximamente" en el catálogo y 404 en producción.
    handle: 'trabavolante-titan-pro',
    title: 'Trabavolante Titan PRO™',
    blurb:
      'Se envuelve en el volante y se engancha al cinturón de seguridad. Acero de 5 mm y cerradura anti-taladro, puesto en 3 segundos.',
    image: '/trabavolante/hero/trabavolante-oscuro.webp',
    href: '/trabavolante',
    fallbackPrice: 39990, // TODO PRECIO REAL — espejo de TRABAVOLANTE.fallbackPricing.price
    specTag: 'ANCLA AL CINTURÓN',
    badge: 'NUEVO',
    comingSoon: true,
  },
  {
    // En Shopify desde el 2026-12-17 y publicado ese día (hay stock).
    // Material: docs/superpowers/specs/inflador-assets.md.
    handle: 'inflador-pulse-pro',
    title: 'Inflador Pulse PRO™',
    blurb:
      'Inflador inalámbrico con pantalla digital: elegís la presión, apretás y se corta solo. Para auto, moto, bici y pelotas.',
    image: '/inflador/hero/inflador-oscuro.webp',
    href: '/inflador',
    fallbackPrice: 99990, // espejo de INFLADOR.fallbackPricing.price
    specTag: '150 PSI · SIN CABLES',
    badge: 'NUEVO',
  },
  {
    // ⚠️ El producto NO existe en Shopify, las specs son las de CarMount sin
    // verificar y las fotos son placeholders "FOTO PENDIENTE" (ver
    // docs/superpowers/specs/basurero-assets.md). Por eso `comingSoon`: 404
    // en producción, fuera de /tienda.
    handle: 'basurero-elegance-pro', // TODO SHOPIFY — espejo de BASURERO.brand.productHandle
    title: 'Basurero Elegance PRO™',
    blurb:
      'Basurero de metal que entra en el portavasos. Apretás la tapa, tirás y listo: el auto siempre limpio.',
    image: '/basurero/hero/basurero-oscuro.webp',
    href: '/basurero',
    fallbackPrice: 29990, // TODO PRECIO REAL — espejo de BASURERO.fallbackPricing.price
    specTag: 'ENTRA EN EL PORTAVASOS',
    badge: 'NUEVO',
    comingSoon: true,
  },
  {
    // La foto es la del llavero solo (unidad), no el pack x2. Sin lanzar:
    // 404 en producción desde el 2026-12-17 (antes se abría con la URL).
    // Publicarlo es sacar `comingSoon`.
    handle: 'pack-x2-llavero-rescate-pro',
    title: 'Llavero Rescate PRO™',
    blurb:
      'Rompevidrios a resorte y corta cinturón en el llavero. Lo apoyás, apretás y salís. Con vidrio de prueba incluido.',
    image: '/rompevidrios/tienda/llavero-unidad.webp',
    href: '/llavero-rescate',
    fallbackPrice: 49990, // espejo de ROMPEVIDRIOS.fallbackPricing.price (pack 2x)
    specTag: 'ROMPEVIDRIOS + CORTA CINTURÓN',
    badge: 'NUEVO',
    comingSoon: true,
  },
  {
    // Digital, sin envío ni packs: su landing no usa `LandingConfig` (lib/landings/libros.ts).
    handle: EBOOK_SOLO.handle,
    title: EBOOK_SOLO.title,
    blurb: 'Tres libros digitales para vender, arreglar y comprar un auto sin perder plata.',
    image: EBOOK_SOLO.image,
    href: '/libros',
    fallbackPrice: EBOOK_SOLO.price,
    specTag: EBOOK_SOLO.specTag,
    badge: EBOOK_SOLO.badge,
  },
] as const;

/**
 * Beneficios de precio, en una fila de chips arriba de la grilla.
 *
 * Todo lo de acá tiene que ser verificable. El 3x2 lo es: el pack x3 sale
 * $74.990 y dos unidades sueltas $79.980 (ver BUNDLES en landings/soporte.ts),
 * así que llevarse tres sale menos que pagar dos. Si alguna vez cambian esos
 * precios y deja de cumplirse, hay que sacar el chip.
 */
export const STORE_PRICE_PERKS = [
  { icon: 'fire', label: '3x2 en packs' },
  { icon: 'mp', label: '3 cuotas sin interés' },
  { icon: 'truck', label: 'Envío gratis desde $50.000' },
  { icon: 'shield', label: 'Garantía de 30 días' },
] as const;

/** Copy del encabezado de /tienda. */
export const STORE_HEADLINES = {
  eyebrow: 'Tienda oficial',
  title: 'Accesorios que resuelven',
  titleAccent: 'problemas reales',
  sub: 'Productos elegidos de a uno, probados en la calle argentina. Envío gratis desde $50.000 y 30 días para devolverlo si no te convence.',
  // Heading de la grilla — existe para que la página no salte de h1 (StoreHero)
  // a h3 (título de cada ProductCard) sin un h2 en el medio.
  // ProductGrid le concatena `STORE_SECTIONS.gridTitleAccent` en rojo, así que
  // acá va sólo la primera parte.
  gridTitle: 'Nuestros',
} as const;

/**
 * Mensajes de la barra de anuncios de /tienda. Rotan en un marquee, como los
 * 3 de CARMOUNT. `/` y `/parasol` siguen con el mensaje único de PROMO_BARS.
 */
export const STORE_PROMO_MESSAGES: readonly string[] = [
  'Envío gratis desde $50.000',
  'Garantía de 30 días',
  '3 cuotas sin interés',
];

/**
 * Franja de 4 garantías, justo debajo del hero. Cada item se parte en dos
 * líneas: `top` grande en blanco, `bottom` chico en accent.
 */
export const STORE_TRUST_STRIP = [
  { icon: 'truck', top: 'Envío gratis', bottom: 'Desde $50.000' },
  { icon: 'rotate-left', top: '30 días', bottom: 'Devolución' },
  { icon: 'lock', top: 'Pago', bottom: 'Seguro' },
  { icon: 'whatsapp', top: 'Soporte', bottom: 'Real' },
] as const;

/**
 * Tiles de "Para cada lugar" — el carrusel horizontal debajo de la grilla.
 * Reusa las fotos lifestyle del soporte que ya viven en /public/use-cases.
 * `href` manda a la landing del producto que resuelve ese caso.
 */
export const STORE_ACTIVITIES = [
  { label: 'AUTO', image: '/use-cases/auto.jpg', href: '/' },
  { label: 'VIAJES', image: '/use-cases/viajes.jpg', href: '/' },
  { label: 'CASA', image: '/use-cases/cocina.jpg', href: '/' },
  { label: 'GYM', image: '/use-cases/gym.jpg', href: '/' },
  { label: 'TRABAJO', image: '/use-cases/trabajo.jpg', href: '/' },
  { label: 'ESPEJO', image: '/use-cases/espejo.jpg', href: '/' },
  { label: 'VERANO', image: '/parasol/use-cases/calor.webp', href: '/parasol' },
  { label: 'TABLERO', image: '/parasol/use-cases/tablero.webp', href: '/parasol' },
] as const;

/**
 * Reseñas de la tienda — formato CARMOUNT: un título corto en mayúsculas que
 * resume la reseña, después la cita y la firma.
 *
 * Son las reseñas REALES del soporte (SOPORTE.reviews), con el título
 * agregado acá. Si sumás reseñas de otro producto, aclaralo en `product`.
 */
export const STORE_REVIEWS = [
  {
    title: 'NO SE MUEVE NI EN RIPIO',
    text: 'Anduve por camino de ripio en Bariloche y el celular ni se movió. Los otros soportes que tuve se caían en el primer pozo.',
    name: 'Diego',
    location: 'NEUQUÉN',
  },
  {
    title: 'CERO MARCAS',
    text: 'Lo que más me gustó es que lo saco y lo vuelvo a poner sin que quede pegote ni marca. En el auto de laburo eso me importa.',
    name: 'Lucía',
    location: 'ROSARIO',
  },
  {
    title: 'PARECE DE FÁBRICA',
    text: 'Queda tan prolijo que un amigo me preguntó si venía con el auto. Es chiquito y no tapa nada del tablero.',
    name: 'Martín',
    location: 'CÓRDOBA',
  },
  {
    title: 'UNO EN CADA AUTO',
    text: 'Compré el pack de tres. Uno en la camioneta, uno en el auto de mi mujer y uno en el escritorio. Ya no busco dónde apoyar el celular.',
    name: 'Sebastián',
    location: 'MENDOZA',
  },
  {
    title: 'EL IMÁN ES OTRA COSA',
    text: 'Pensé que sin el aro no iba a agarrar y agarra igual. Tengo un iPhone 16 Pro Max y lo pongo de cualquier manera que se queda firme. Muy bueno.',
    name: 'Carolina',
    location: 'LA PLATA',
  },
  {
    title: 'LLEGÓ ANTES DE LO QUE PENSABA',
    text: 'Lo pedí un martes y el viernes lo tenía. Vino bien embalado. Nada que reprochar.',
    name: 'Federico',
    location: 'SALTA',
  },
] as const;

/** Copy de las secciones nuevas de /tienda. */
export const STORE_SECTIONS = {
  heroTitle: 'REINVENTÁ',
  heroTitleAccent: 'TU AUTO',
  heroSub: 'Los accesorios que tu auto necesitaba, elegidos de a uno.',
  heroCta: 'Ver los productos',
  gridEyebrow: 'El catálogo completo',
  gridTitleAccent: 'productos',
  // CARMOUNT cierra la grilla con "SHOP ALL PRODUCTS" → /shop. Nosotros no
  // tenemos una segunda página de catálogo (esta ES el catálogo) y cada card
  // ya linkea a su landing, así que el cierre son los medios de pago.
  paymentsLabel: 'Pagá como quieras',
  activityTitle: 'Comprá por',
  activityTitleAccent: 'momento',
  reviewsEyebrow: 'Miles de conductores en toda la Argentina 🇦🇷',
  reviewsTitle: 'No nos creas a nosotros.',
} as const;

/**
 * ─────────────────────────────────────────────────────────────────────────
 * INSTAGRAM — grilla curada, NO un feed en vivo.
 *
 * Por qué estática y no la API:
 *  - La CSP de `_headers` no habilita Instagram en `connect-src` ni ningún
 *    proveedor de widgets en `script-src`, así que un feed client-side no
 *    carga. Abrirla en la página que cobra no vale la pena.
 *  - La Basic Display API de Instagram se apagó en dic. 2024. El reemplazo
 *    pide cuenta profesional + app de Meta + token de 60 días, y este repo
 *    no tiene dónde guardar un secreto: las 4 env vars son `NEXT_PUBLIC_*`.
 *  - Sin ISR en Cloudflare Pages el feed quedaría congelado hasta el deploy
 *    igual, y las URLs de cdninstagram.com van firmadas y expiran.
 *
 * Si algún día se automatiza: un script pre-build que DESCARGUE las fotos a
 * `/public/instagram/` y reescriba este array. El componente no cambia.
 *
 * PARA ACTUALIZAR: subí la foto a /public/instagram/ y poné el permalink del
 * post en `href`. Los slots sin archivo muestran el placeholder con el
 * glifo de Instagram, así que la grilla nunca se rompe.
 * ─────────────────────────────────────────────────────────────────────────
 */
/**
 * Email de contacto: es el de la tienda de Shopify (Ajustes → General). Va en
 * el footer, que es compartido por todas las landings.
 */
export const CONTACT = {
  email: 'carmania.ar@gmail.com',
} as const;

export const INSTAGRAM = {
  handle: '@carmania.ar',
  url: 'https://www.instagram.com/carmania.ar/',
  // Línea de arriba de la grilla. Con `count` cargado se arma
  // "Sumate a los 12K que nos siguen en @handle"; con `count` en '' cae a
  // `leadPlain`. Dejalo vacío hasta tener el número real de seguidores.
  count: '', // TODO: seguidores reales, si querés publicarlos
  leadBefore: 'Sumate a los',
  leadAfter: 'que nos siguen en',
  leadPlain: 'Seguinos en',
  /**
   * Los archivos salen de las fotos del perfil, recortadas a 600x600 con el
   * smart-crop de sharp y pasadas a webp. Van de la más nueva a la más vieja.
   *
   * `href` vacío = el tile manda al perfil. Si querés que cada foto abra su
   * post, pegá acá el permalink (`https://www.instagram.com/p/XXXX/`).
   */
  posts: [
    {
      image: '/instagram/01.webp',
      alt: 'Soporte con el celular pegado al vidrio de la ventanilla del auto',
      href: '',
    },
    {
      image: '/instagram/02.webp',
      alt: 'Celular montado en el soporte en la mesa de un café en la vereda',
      href: '',
    },
    {
      image: '/instagram/03.webp',
      alt: 'Ala del avión sobre la cordillera',
      href: '',
    },
    {
      image: '/instagram/04.webp',
      alt: 'Colocando el celular con el GPS en el soporte, adentro del auto',
      href: '',
    },
    {
      image: '/instagram/05.webp',
      alt: 'Entrenando en el gimnasio con el celular montado filmando',
      href: '',
    },
    {
      image: '/instagram/06.webp',
      alt: 'Celular sujetado al espejo del baño para maquillarse',
      href: '',
    },
    {
      image: '/instagram/07.webp',
      alt: 'Manejando una Jeep con el celular montado mostrando el GPS',
      href: '',
    },
    {
      image: '/instagram/08.webp',
      alt: 'Soporte adherido a la ventanilla del avión con el celular puesto',
      href: '',
    },
    {
      image: '/instagram/09.webp',
      alt: 'Acercando el celular al soporte pegado al parabrisas',
      href: '',
    },
    {
      image: '/instagram/10.webp',
      alt: 'Honda Civic estacionado bajo un árbol',
      href: '',
    },
    {
      image: '/instagram/11.webp',
      alt: 'Elongando al lado de una camioneta blanca frente al río',
      href: '',
    },
    {
      image: '/instagram/12.webp',
      alt: 'Apoyado en una Jeep Compass en un parque',
      href: '',
    },
  ],
} as const;

/**
 * Banda de números, debajo de las reseñas.
 *
 * ⚠️ PLACEHOLDERS — no hay fuente para estos números todavía. Antes de
 * publicar: sacar los reales del panel de Shopify (clientes y unidades) o
 * bajar el claim a algo verificable. Publicar cifras infladas es riesgo de
 * ley de defensa del consumidor.
 */
export const STORE_STATS = [
  // Mismo número que `BRAND.socialProofCount`, que ya se publica en la landing.
  { value: '3.500', prefix: '+', label: 'Clientes felices' },
  // ESTIMADO, no medido: sale de los ~3.500 clientes por un promedio de 2
  // unidades por compra (se vende en packs de 1, 2 y 3). Redondeado hacia
  // abajo a propósito. TODO: reemplazar por las unidades reales del panel de
  // Shopify cuando estén a mano.
  { value: '7.000', prefix: '+', label: 'Productos vendidos' },
  // 23 provincias + CABA. Sin "+": es el total, no un piso.
  { value: '24', prefix: '', label: 'Provincias con envío' },
] as const;
