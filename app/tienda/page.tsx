/**
 * Home de tienda — grilla de productos de CARMANIA.
 *
 * Server Component. Lee el precio de cada producto de Shopify en el build y
 * cae al fallback de config si la API no responde, igual que `app/page.tsx`.
 *
 * Ojo con el gotcha del proyecto: en Cloudflare Pages no corre ISR, así que
 * estos precios se congelan en el build. Si cambiás un precio en Shopify,
 * hay que redeployar (ver CLAUDE.md → Gotchas).
 */
import type { Metadata } from 'next';
import { PromoBar } from '@/components/layout/PromoBar';
import { CyberBanner } from '@/components/layout/CyberBanner';
import { SubPromoBar } from '@/components/layout/SubPromoBar';
import { Navbar, storeLinks } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { StoreHero } from '@/components/sections/StoreHero';
import { ProductGrid } from '@/components/sections/ProductGrid';
import { ShopByActivity } from '@/components/sections/ShopByActivity';
import { StoreReviews } from '@/components/sections/StoreReviews';
import { StoreStats } from '@/components/sections/StoreStats';
import { InstagramFeed } from '@/components/sections/InstagramFeed';
import { WhatsAppFloat } from '@/components/overlays/WhatsAppFloat';
import { CartProvider } from '@/components/commerce/CartProvider';
import { CartDrawer } from '@/components/commerce/CartDrawer';
import { FloatingCartButton } from '@/components/commerce/FloatingCartButton';
import { getProduct, getBundlesData, type BundleData } from '@/lib/shopify';
import { STORE_PRODUCTS, STORE_PROMO_MESSAGES, showsDrafts, type StoreProduct } from '@/lib/config';
import { EBOOK_SOLO } from '@/lib/ebooks';
import { EventSwitch } from '@/components/ui/EventSwitch';
import { ALL_UPSELL_CHAINS } from '@/lib/landings';
import { SOPORTE } from '@/lib/landings/soporte';
import { PARASOL } from '@/lib/landings/parasol';
import { TORNADO } from '@/lib/landings/tornado';
import { INFLADOR } from '@/lib/landings/inflador';
import { TRABAVOLANTE } from '@/lib/landings/trabavolante';
import { BASURERO } from '@/lib/landings/basurero';
import type { LandingConfig } from '@/lib/landings/types';

export const metadata: Metadata = {
  title: 'Tienda — CARMANIA',
  description:
    'Accesorios premium para tu auto. Envío gratis desde $50.000, 3 cuotas sin interés y 30 días de devolución.',
  // Next NO hace deep-merge de `openGraph` entre layout y page: el objeto
  // de la página REEMPLAZA al del layout. Por eso type/locale/siteName se
  // repiten acá aunque también estén en app/layout.tsx. No los borres.
  openGraph: {
    title: 'Tienda — CARMANIA',
    description:
      'Accesorios premium para tu auto. Envío gratis desde $50.000 y 30 días de devolución.',
    type: 'website',
    locale: 'es_AR',
    siteName: 'CARMANIA',
    // Imagen para compartir (WhatsApp, Facebook): 1200×630, ver /public/og.
    images: [{ url: '/og/tienda.jpg', width: 1200, height: 630, alt: 'Accesorios para el auto de CARMANIA' }],
  },
  alternates: { canonical: '/tienda' },
};

// Re-renderizamos cada 5 minutos para reflejar cambios de precio en
// Shopify sin tener que hacer build manual. Mismo valor que app/page.tsx,
// por la misma razón (ver comentario ahí); de adorno mientras el ISR no
// corra en Cloudflare Pages.
export const revalidate = 300;

async function getProducts(): Promise<{ product: StoreProduct; price: number }[]> {
  // Un fetch por producto. Con 1-3 productos no justifica una query batch;
  // si la lista crece, conviene una sola query con `nodes`.
  return Promise.all(
    STORE_PRODUCTS.map(async (product) => {
      try {
        const live = await getProduct(product.handle);
        const amount = live?.priceRange.minVariantPrice.amount;
        return {
          product,
          price: amount ? parseFloat(amount) : product.fallbackPrice,
        };
      } catch (err) {
        console.error(`[Shopify] No pude traer el precio de ${product.handle}:`, err);
        return { product, price: product.fallbackPrice };
      }
    }),
  );
}

/**
 * "<CYBER.shortName> −X%" de la card: el descuento del pack de entrada de su landing
 * (precio contra tachado, mismos números que ve quien entra a la landing).
 */
/**
 * La landing de cada card, para sacar el descuento de su pack de entrada. Una
 * card cuya landing no esté acá sale sin el chip: al activar una landing nueva,
 * sumala. (Esto es Server Component: importar las configs no pesa en el JS.)
 */
const LANDING_BY_HREF: Record<string, LandingConfig> = {
  '/': SOPORTE,
  '/parasol': PARASOL,
  '/soplador-tornado': TORNADO,
  '/inflador': INFLADOR,
  '/trabavolante': TRABAVOLANTE,
  '/basurero': BASURERO,
};

function cyberPctOf(product: StoreProduct, bundlesData: Record<string, BundleData>): number {
  const landing = LANDING_BY_HREF[product.href];
  const single = landing?.bundles[0];
  if (!single) return 0;
  const live = bundlesData[single.productId];
  const price = live?.price ?? single.fallbackPrice;
  const compare = live?.compareAtPrice ?? single.fallbackCompare;
  return compare > price ? Math.round(((compare - price) / compare) * 100) : 0;
}

async function getBundles(): Promise<Record<string, BundleData>> {
  // El carrito se comparte con las landings (persiste entre páginas), así que
  // necesita los mismos precios y la misma chain. ALL_UPSELL_CHAINS, no
  // BUNDLES: incluye Pack x4/x5/x6 (solo alcanzables vía el upsell del
  // carrito) y los tiers del parasol. Sin esto, `buildTiers` igual funciona —
  // cae a los `fallbackVariantId`/`fallbackPrice` de config — pero mostraría
  // un precio desactualizado hasta que el refetch client-side lo corrija (y
  // ese refetch puede fallar en silencio, ver lib/tiers.ts).
  // `filter(Boolean)`: el soplador todavía no existe en Shopify y un GID
  // vacío devuelve un error top-level, no un nodo null.
  try {
    return await getBundlesData(ALL_UPSELL_CHAINS.map((t) => t.productId).filter(Boolean));
  } catch (err) {
    console.error('[Shopify] No pude traer datos de bundles:', err);
    return {};
  }
}

/**
 * Precio de los libros sueltos. null si no están activos en Shopify: la card no
 * se muestra (en dev y previews sí, con el precio de config).
 */
async function getLibros(): Promise<number | null> {
  try {
    const live = await getProduct(EBOOK_SOLO.handle);
    if (live) return parseFloat(live.priceRange.minVariantPrice.amount);
  } catch (err) {
    console.error('[Shopify] No pude traer los libros:', err);
  }
  return showsDrafts() ? EBOOK_SOLO.price : null;
}

export default async function TiendaPage() {
  // Los precios de STORE_PRODUCTS y los de BUNDLES no dependen entre sí —
  // los pedimos en paralelo en vez de esperar uno para arrancar el otro
  // (mismo criterio que app/page.tsx).
  const [products, bundlesData, libros] = await Promise.all([getProducts(), getBundles(), getLibros()]);

  return (
    <CartProvider bundlesData={bundlesData} upsellChain={ALL_UPSELL_CHAINS}>
      {/* Evento (CYBER, en sus fechas): el banner del evento (lleva a los
          productos) en vez de la barra negra. */}
      <EventSwitch
        on={<CyberBanner href="#productos" />}
        off={<PromoBar messages={STORE_PROMO_MESSAGES} />}
      />
      <Navbar
        links={storeLinks()}
        homeHref="/tienda"
        ctaHref="#productos"
        ctaLabel="Ver productos"
        // Ya estamos en la tienda: el acceso directo no tendría a dónde ir.
        storeHref={null}
      />
      <SubPromoBar href="#productos" />

      <main>
        {/* 1. Hero a sangre — incluye la franja de garantías como overlay */}
        <StoreHero />

        {/* 2. Grilla de productos */}
        <ProductGrid
          libros={libros}
          products={products.map((p) => ({ ...p, cyberPct: cyberPctOf(p.product, bundlesData) }))}
        />

        {/* 3. "Comprá por momento" — carrusel de casos de uso */}
        <ShopByActivity />

        {/* 4. Reseñas */}
        <StoreReviews />

        {/* 5. Banda de números */}
        <StoreStats />

        {/* 6. Instagram — grilla curada, misma posición que en CARMOUNT
            (pegada al footer). No es un feed en vivo: ver el bloque
            INSTAGRAM en lib/config.ts. */}
        <InstagramFeed />
      </main>

      <Footer />

      <WhatsAppFloat />
      <FloatingCartButton />
      <CartDrawer ctaHref="#productos" />
    </CartProvider>
  );
}
