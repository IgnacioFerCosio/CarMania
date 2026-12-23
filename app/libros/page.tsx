/**
 * Landing de los 3 libros digitales: hero → cada libro con su contratapa →
 * planillas → cómo llega → compra → FAQ. Corta a propósito.
 *
 * No usa el banner de 8 h ni "Oferta": los libros solos no tienen descuento.
 * No confundir con /guias/libros, que es la descarga (post-compra).
 */
import type { Metadata } from 'next';
import ReactDOM from 'react-dom';
import { Navbar } from '@/components/layout/Navbar';
import { CyberBanner } from '@/components/layout/CyberBanner';
import { PromoBar } from '@/components/layout/PromoBar';
import { Footer } from '@/components/layout/Footer';
import { FAQ } from '@/components/sections/FAQ';
import { SectionHeading, SECTION_Y } from '@/components/advertorial/SectionHeading';
import { ComprarLibros } from '@/components/libros/ComprarLibros';
import { Libro3D } from '@/components/libros/Libro3D';
import { CartProvider } from '@/components/commerce/CartProvider';
import { CartDrawer } from '@/components/commerce/CartDrawer';
import { FloatingCartButton } from '@/components/commerce/FloatingCartButton';
import { WhatsAppFloat } from '@/components/overlays/WhatsAppFloat';
import { PixelViewContent } from '@/components/analytics/MetaPixel';
import { KlaviyoViewedProduct } from '@/components/analytics/KlaviyoEvents';
import { EventSwitch } from '@/components/ui/EventSwitch';
import { Icon } from '@/components/ui/Icon';
import { XmasSnow, XmasSnowDrift } from '@/components/ui/XmasLights';
import { PAYMENTS, PAYMENT_LOGOS, STORE_PROMO_MESSAGES } from '@/lib/config';
import { EBOOK_COMBO, EBOOK_SOLO } from '@/lib/ebooks';
import { ALL_UPSELL_CHAINS } from '@/lib/landings';
import { LIBROS_LANDING as L } from '@/lib/landings/libros';
import { formatARS, getBundlesData, getProduct, type BundleData } from '@/lib/shopify';

export const revalidate = 300;

export const metadata: Metadata = {
  title: L.metadata.title,
  description: L.metadata.description,
  // Next NO hace deep-merge de `openGraph` con el layout: por eso va completo.
  openGraph: {
    title: L.metadata.title,
    description: L.metadata.description,
    type: 'website',
    locale: 'es_AR',
    siteName: 'CARMANIA',
    images: [{ url: '/og/libros.jpg', width: 1200, height: 630, alt: 'Los 3 libros digitales de CARMANIA' }],
  },
  alternates: { canonical: L.metadata.canonical },
};

const HERO_IMG = '/ebooks/combo-3-libros-hero.webp';
const CTA =
  'inline-flex h-14 w-full items-center justify-center gap-2 rounded-full bg-accent px-8 font-display text-base font-black uppercase italic tracking-wider text-white shadow-[0_8px_24px_rgba(215,7,7,0.4)] transition hover:bg-accent-600 md:text-lg';

export default async function LibrosPage() {
  ReactDOM.preload(HERO_IMG, { as: 'image', fetchPriority: 'high', type: 'image/webp' });

  const [bundlesData, price] = await Promise.all([
    getBundlesData(ALL_UPSELL_CHAINS.map((t) => t.productId).filter(Boolean)).catch((err) => {
      console.error('[Shopify] No pude traer datos de bundles:', err);
      return {} as Record<string, BundleData>;
    }),
    getProduct(EBOOK_SOLO.handle)
      .then((p) => (p ? parseFloat(p.priceRange.minVariantPrice.amount) : EBOOK_SOLO.price))
      .catch((err) => {
        console.error('[Shopify] No pude traer los libros:', err);
        return EBOOK_SOLO.price;
      }),
  ]);

  return (
    <CartProvider bundlesData={bundlesData} upsellChain={ALL_UPSELL_CHAINS} productName={EBOOK_SOLO.title}>
      <EventSwitch on={<CyberBanner href="/tienda#productos" />} off={<PromoBar messages={STORE_PROMO_MESSAGES} />} />
      <Navbar
        links={[
          { href: '#libros', label: 'Los libros' },
          { href: '#planillas', label: 'Planillas' },
          { href: '#pricing', label: 'Precio' },
          { href: '#faq', label: 'FAQ' },
        ]}
        ctaLabel="Comprar"
      />

      <main>
        {/* 1. Hero */}
        <section className="relative overflow-hidden bg-ink-950">
          <div aria-hidden="true" className="pointer-events-none absolute -left-32 top-16 h-96 w-96 rounded-full bg-accent/15 blur-3xl" />
          <div className="relative mx-auto grid max-w-6xl items-center gap-7 px-4 pb-16 pt-6 sm:pt-10 md:grid-cols-2 md:gap-12 md:px-6 md:pb-24 md:pt-16">
            {/* eslint-disable-next-line @next/next/no-img-element -- LCP: el mismo archivo que el preload */}
            <img
              src={HERO_IMG}
              alt="Los tres libros digitales de CARMANIA con sus planillas"
              width={1000}
              height={1000}
              fetchPriority="high"
              decoding="async"
              className="h-auto w-full rounded-2xl ring-1 ring-white/5 md:order-2"
            />
            <div>
              <h1 className="heading-display text-[40px] leading-[0.95] sm:text-5xl lg:text-7xl">
                {L.hero.linea1} <span className="block text-accent">{L.hero.linea2}</span>
              </h1>
              <p className="mt-5 max-w-xl text-[15px] leading-relaxed text-ink-200 sm:text-base md:text-lg">{L.hero.sub}</p>
              <ul className="mt-5 space-y-2 text-sm font-semibold text-white">
                {L.hero.datos.map((d) => (
                  <li key={d} className="flex items-center gap-2.5">
                    <Icon name="check" className="h-4 w-4 shrink-0 text-accent" />
                    {d}
                  </li>
                ))}
              </ul>
              <a href="#pricing" className={`${CTA} mt-7 sm:w-auto`}>
                {L.hero.cta}
                <Icon name="arrow-right" className="h-5 w-5" />
              </a>
            </div>
          </div>
          <XmasSnow className="z-10" />
          <XmasSnowDrift className="absolute inset-x-0 bottom-0 h-7 sm:h-10 md:h-12" />
        </section>

        {/* 2. Los libros: tapa y contratapa */}
        <section id="libros" className={`overflow-hidden bg-[#24262A] ${SECTION_Y}`}>
          <div className="mx-auto max-w-5xl px-4 md:px-6">
            <SectionHeading heading={{ eyebrow: 'Dalos vuelta', title: 'Leé la contratapa', accent: 'contratapa' }} />
            <div className="mt-10 space-y-14 sm:mt-14 md:space-y-20">
              {L.libros.map((l) => (
                <article key={l.id} className="grid items-center gap-8 md:grid-cols-[16rem_1fr] md:gap-14 md:even:grid-cols-[1fr_16rem]">
                  <div className="md:[article:nth-child(even)_&]:order-2">
                    <Libro3D src={l.tapa} alt={`Tapa de "${l.titulo}"`} />
                  </div>
                  <div className="rounded-lg border-l-4 border-accent bg-ink-950 p-5 shadow-[0_22px_44px_-18px_rgba(0,0,0,0.9)] sm:p-8">
                    <p className="text-[11px] font-bold uppercase tracking-widest text-accent">{l.momento}</p>
                    <h3 className="mt-1 font-display text-xl font-black uppercase italic leading-tight text-white sm:text-2xl">{l.titulo}</h3>
                    <p className="mt-4 font-display text-lg font-bold italic leading-snug text-white sm:text-xl">{l.gancho}</p>
                    {l.contratapa.map((t) => (
                      <p key={t} className="mt-3 text-[15px] leading-relaxed text-ink-200">{t}</p>
                    ))}
                    <h4 className="mt-6 text-[11px] font-bold uppercase tracking-widest text-ink-400">Adentro vas a encontrar</h4>
                    <ul className="mt-3 space-y-2 text-[15px] leading-snug text-white">
                      {l.adentro.map((t) => (
                        <li key={t} className="flex gap-2.5">
                          <Icon name="check" className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                          {t}
                        </li>
                      ))}
                    </ul>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* 3. Planillas */}
        <section id="planillas" className={`bg-ink-950 ${SECTION_Y}`}>
          <div className="mx-auto max-w-6xl px-4 md:px-6">
            <SectionHeading heading={{ eyebrow: 'Incluidas', title: `${L.planillas.titulo} ${L.planillas.acento}`, accent: L.planillas.acento }} />
            <p className="mx-auto mt-4 max-w-2xl text-center text-[15px] leading-relaxed text-ink-300 md:text-base">{L.planillas.sub}</p>
            <div className="mt-10 grid gap-5 md:grid-cols-3">
              {L.libros.map((l) => (
                <div key={l.id} className="flex flex-col rounded-2xl border border-ink-800 bg-ink-900/60 p-5">
                  <h3 className="font-display text-base font-black uppercase italic leading-tight text-white">{l.titulo}</h3>
                  <ul className="mt-3 flex flex-wrap gap-1.5">
                    {l.planillas.map((p) => (
                      <li key={p} className="rounded-full border border-ink-700 px-2.5 py-1 text-xs text-ink-200">{p}</li>
                    ))}
                  </ul>
                  {/* Una planilla de muestra, con números de ejemplo. */}
                  <div className="mt-auto pt-5">
                    <div className="rounded-xl bg-white p-4 text-ink-950">
                      <p className="flex items-baseline justify-between gap-2 text-sm font-bold">
                        {l.ejemplo.titulo}
                        <span className="text-xs font-medium text-ink-500">Ejemplo</span>
                      </p>
                      <dl className="mt-3 space-y-2 text-[13px]">
                        {l.ejemplo.filas.map((f) => (
                          <div key={f.label} className="flex justify-between gap-3 border-b border-black/10 pb-2">
                            <dt className="text-ink-600">{f.label}</dt>
                            <dd className="font-semibold tabular-nums">{f.valor}</dd>
                          </div>
                        ))}
                      </dl>
                      <p className="mt-3 text-sm font-bold leading-snug text-accent">
                        {l.ejemplo.resultado}
                        <span className="block text-ink-950">{l.ejemplo.valor}</span>
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 4. Cómo llega */}
        <section className="bg-ink-900 py-12 sm:py-16">
          <ol className="mx-auto grid max-w-5xl gap-7 px-4 md:grid-cols-3 md:px-6">
            {L.pasos.map((p, i) => (
              <li key={p.titulo} className="flex gap-4">
                <span aria-hidden="true" className="font-display text-4xl font-black italic leading-none text-accent">{i + 1}</span>
                <div>
                  <h3 className="font-display text-base font-black uppercase italic text-white">{p.titulo}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-ink-300">{p.texto}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        {/* 5. Compra */}
        <section id="pricing" className={`bg-ink-950 ${SECTION_Y}`}>
          <div className="mx-auto max-w-4xl px-4 md:px-6">
            <SectionHeading heading={{ title: `${L.compra.titulo} ${L.compra.acento}`, accent: L.compra.acento }} />
            <div className="mt-8 grid overflow-hidden rounded-2xl border border-ink-800 bg-ink-900/60 sm:mt-12 md:grid-cols-2">
              {/* eslint-disable-next-line @next/next/no-img-element -- en Cloudflare `/_next/image` no optimiza */}
              <img src={EBOOK_SOLO.image} alt="" width={640} height={640} loading="lazy" decoding="async" className="aspect-square h-full w-full object-cover" />
              <div className="flex flex-col justify-center p-5 sm:p-8">
                <ul className="space-y-2.5 text-[15px] leading-snug text-white">
                  {L.compra.incluye.map((t) => (
                    <li key={t} className="flex gap-2.5">
                      <Icon name="check" className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                      {t}
                    </li>
                  ))}
                </ul>
                <p className="mt-6 font-display text-4xl font-black italic leading-none text-white">{formatARS(price)}</p>
                <p className="mt-2 text-sm text-ink-300">
                  o {PAYMENTS.installments} cuotas sin interés de {formatARS(Math.round(price / PAYMENTS.installments))}
                </p>
                <ComprarLibros className={`${CTA} mt-5`} />
                <p className="mt-4 text-sm leading-snug text-ink-300">
                  ¿Vas a comprar algo más? Sumá cualquier producto y los libros te quedan en{' '}
                  <strong className="text-white">{formatARS(EBOOK_COMBO.price)}</strong>.
                </p>
                <ul className="mt-5 flex flex-wrap gap-2">
                  {PAYMENT_LOGOS.map((p) => (
                    <li key={p.name} className="inline-flex h-9 items-center rounded-lg border border-ink-800 px-2.5">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={p.src} alt={p.name} width={p.w} height={p.h} loading="lazy" decoding="async" className="h-4 w-auto opacity-75 [filter:brightness(0)_invert(1)]" />
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* 6. FAQ */}
        <FAQ config={{ faq: L.faq, sectionCopy: { faqEyebrow: 'Dudas', faqTitle: 'Preguntas frecuentes' } }} />
      </main>

      <Footer />
      <WhatsAppFloat prefilled={L.whatsapp} />
      <FloatingCartButton />
      <CartDrawer />

      <PixelViewContent productId={EBOOK_SOLO.productId} name={EBOOK_SOLO.title} price={price} />
      <KlaviyoViewedProduct productId={EBOOK_SOLO.productId} name={EBOOK_SOLO.title} price={price} />
    </CartProvider>
  );
}
