/**
 * Página principal del landing — flujo rediseñado.
 *
 * Server Component — fetchea el producto de Shopify en build/SSR (con ISR
 * cada 5 min) y le pasa los precios + variantId a los componentes de
 * conversión que sí son client (BuyButton, StickyATC).
 *
 * Si la Storefront API falla o el handle no existe, usa los fallbacks de
 * lib/config.ts para que el landing nunca quede roto.
 */
import type { Metadata } from 'next';
import ReactDOM from 'react-dom';
import { Navbar } from '@/components/layout/Navbar';
import { CountdownBanner } from '@/components/layout/CountdownBanner';
import { PromoBar } from '@/components/layout/PromoBar';
import { SubPromoBar } from '@/components/layout/SubPromoBar';
import { Hero } from '@/components/sections/Hero';
import { UseCases } from '@/components/sections/UseCases';
import { CarBrands } from '@/components/sections/CarBrands';
import { WhatsInBox } from '@/components/sections/WhatsInBox';
import { TechSpecs } from '@/components/sections/TechSpecs';
import { HowItWorks } from '@/components/sections/HowItWorks';
import { Reviews } from '@/components/sections/Reviews';
import { Pricing } from '@/components/sections/Pricing';
import { Surfaces } from '@/components/sections/Surfaces';
import { FAQ } from '@/components/sections/FAQ';
import { BackToPricingCTA } from '@/components/sections/BackToPricingCTA';
import { TrustBlock } from '@/components/sections/TrustBlock';
// import { FinalCTA } from '@/components/sections/FinalCTA'; // ← deshabilitado
import { Footer } from '@/components/layout/Footer';
import { StickyATC } from '@/components/commerce/StickyATC';
import { CartProvider } from '@/components/commerce/CartProvider';
import { CartDrawer } from '@/components/commerce/CartDrawer';
import { FloatingCartButton } from '@/components/commerce/FloatingCartButton';
import { WhatsAppFloat } from '@/components/overlays/WhatsAppFloat';
import { GuaranteeBadge } from '@/components/overlays/GuaranteeBadge';
import { PixelViewContent } from '@/components/analytics/MetaPixel';
import { KlaviyoViewedProduct } from '@/components/analytics/KlaviyoEvents';
import { getProduct, getBundlesData, type BundleData } from '@/lib/shopify';
import { BRAND, BUNDLES, FALLBACK_PRICING } from '@/lib/config';
import { ALL_UPSELL_CHAINS } from '@/lib/landings';

// Re-renderizamos cada 5 minutos para reflejar cambios de precio en
// Shopify sin tener que hacer build manual.
export const revalidate = 300;

export const metadata: Metadata = {
  title: 'Soporte Magnético PRO™ — CARMANIA',
  description:
    'El soporte para celular que no se cae. Imán N52 grado militar + base al vacío. Envío gratis desde $50.000 y 30 días de devolución.',
  // Next NO hace deep-merge de `openGraph` entre layout y page: el objeto
  // de la página REEMPLAZA al del layout. Por eso type/locale/siteName se
  // repiten acá aunque también estén en app/layout.tsx. No los borres.
  openGraph: {
    title: 'Soporte Magnético PRO™ — CARMANIA',
    description:
      'El soporte para celular que no se cae. Imán N52 + base al vacío. Envío gratis desde $50.000 y devolución 30 días.',
    type: 'website',
    locale: 'es_AR',
    siteName: 'CARMANIA',
    // Imagen para compartir (WhatsApp, Facebook): 1200×630, ver /public/og.
    images: [{ url: '/og/soporte.jpg', width: 1200, height: 630, alt: 'Soporte Magnético PRO™ de CARMANIA' }],
  },
  alternates: { canonical: '/' },
};

export default async function HomePage() {
  // El poster del video del hero es el elemento LCP de ESTA página. Vivía en
  // el layout raíz, pero desde ahí se precargaba también en /tienda, donde la
  // imagen no existe y competía contra el LCP real. `ReactDOM.preload()`
  // (vs. un <link> JSX manual) es lo que lo hoistea cerca del principio de
  // <head> — verificado: queda en la posición 2, justo después de
  // charset/viewport.
  ReactDOM.preload('/hero/VideoPrincipal-poster.webp', {
    as: 'image',
    fetchPriority: 'high',
    type: 'image/webp',
  });

  let productId = '';
  // Mapa { [productId]: { variantId, price, compareAtPrice } }
  let bundlesData: Record<string, BundleData> = {};

  // Precio base para PixelViewContent (single bundle)
  let price: number = FALLBACK_PRICING.price;

  try {
    const [product, data] = await Promise.all([
      getProduct(BRAND.productHandle),
      // ALL_UPSELL_CHAINS, no BUNDLES: incluye Pack x4/x5/x6 (que solo
      // existen para el upsell del carrito) y los tiers de las otras landings.
      // El carrito persiste entre páginas: una línea del parasol vista desde
      // acá necesita su precio y su chain para conservar el banner de upsell.
      // Sin esto, esos niveles dependen enteramente del refetch client-side
      // (que puede fallar en silencio) — ver lib/tiers.ts.
      // `filter(Boolean)`: el soplador todavía no existe en Shopify y un GID
      // vacío devuelve un error top-level, no un nodo null.
      getBundlesData(ALL_UPSELL_CHAINS.map((t) => t.productId).filter(Boolean)),
    ]);
    if (product) productId = product.id;
    bundlesData = data;

    const singleBundle = BUNDLES.find((b) => b.id === 'single')!;
    const singleData = data[singleBundle.productId];
    if (singleData) price = singleData.price;
  } catch (err) {
    console.error('[Shopify] No pude traer datos de bundles:', err);
  }

  // StickyATC usa el bundle recomendado (x2)
  const recommendedBundle = BUNDLES.find((b) => b.recommended)!;
  const stickyData = bundlesData[recommendedBundle.productId];
  const stickyVariantId = stickyData?.variantId ?? '';
  const stickyPrice = stickyData?.price ?? recommendedBundle.fallbackPrice;
  const stickyCompare = stickyData?.compareAtPrice ?? recommendedBundle.fallbackCompare;

  return (
    <CartProvider bundlesData={bundlesData} upsellChain={ALL_UPSELL_CHAINS}>
      {/* Header stack. Sólo el banner de oferta queda fijo arriba; la promo
          bar y el navbar scrollean con la página. */}
      <CountdownBanner />
      <PromoBar />
      <Navbar />
      {/* <SubPromoBar /> */}

      <main>
        {/* 1. Hero */}
        <Hero />

        {/* 2. Casos de uso (grid 6 cards) */}
        <UseCases />

        {/* 3. Marcas compatibles (strip) */}
        <CarBrands />

        {/* 4. Qué incluye / "Unpack it" */}
        <WhatsInBox />

        {/* 5. Cómo funciona (3 pasos con foto) */}
        <HowItWorks />

        {/* 7. Pricing (bloque de conversión principal) */}
        <Pricing
          productId={productId}
          bundlesData={bundlesData}
        />

        {/* 7.5 Superficies compatibles (strip lifestyle) */}
        <Surfaces />

        {/* 6. Specs técnicas / Nano-tech */}
        <TechSpecs />

        

        {/* 6. Reseñas */}
        <Reviews />

        {/* 9. Compra segura (devolución / MP / envío) */}
        <div id="trust">
          <TrustBlock />
        </div>

        {/* 8. FAQ */}
        <FAQ />

        {/* 10. CTA final — devuelve al pricing */}
        <BackToPricingCTA />

        {/* <FinalCTA /> */}
      </main>

      <Footer />

      {/* Overlays: sticky ATC — usa el bundle recomendado (x2) */}
      {/* {stickyVariantId && (
        <StickyATC
          variantId={stickyVariantId}
          productId={productId}
          price={stickyPrice}
          compareAtPrice={stickyCompare}
        />
      )} */}
      <WhatsAppFloat />
      {/* <GuaranteeBadge /> */}

      {/* Carrito flotante — aparece cuando el navbar se esconde */}
      <FloatingCartButton />

      {/* Drawer del carrito — se abre solo al agregar un producto */}
      <CartDrawer />

      {/* Tracking — fire-and-forget */}
      {productId && (
        <PixelViewContent productId={productId} name={BRAND.tagline} price={price} />
      )}
      {productId && (
        <KlaviyoViewedProduct productId={productId} name={BRAND.tagline} price={price} />
      )}
    </CartProvider>
  );
}
