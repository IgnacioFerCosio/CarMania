import Image from 'next/image';
import { formatARS, type BundleData } from '@/lib/shopify';
import { CYBER, PAYMENT_LOGOS, PAYMENTS, RETURNS, SHIPPING, STOCK_URGENCY } from '@/lib/config';
import { CyberLogo } from '@/components/ui/CyberLogo';
import { XmasCorner, XmasSnowCap, XMAS_DECOR } from '@/components/ui/XmasLights';
import { EventSwitch } from '@/components/ui/EventSwitch';
import { SOPORTE } from '@/lib/landings/soporte';
import type { Bundle, LandingConfig } from '@/lib/landings/types';
import { Icon } from '@/components/ui/Icon';
import { ProductGlyph } from '@/components/ui/ProductGlyph';
import { Stars } from '@/components/ui/Stars';
import { BuyButton } from '@/components/commerce/BuyButton';

type Props = {
  productId: string;
  bundlesData: Record<string, BundleData>; // keyed by productId
  config?: LandingConfig;
  /**
   * Reemplaza la foto de cada card (por id de bundle). Lo usa
   * `/llavero-rescate` para mostrar sus `MediaSlot`.
   */
  bundleMedia?: Partial<Record<Bundle['id'], React.ReactNode>>;
};

export function Pricing({
  productId,
  bundlesData,
  config = SOPORTE,
  bundleMedia,
}: Props) {
  const { brand, bundles, sectionCopy } = config;

  // Pack x6 (del evento; se ve sólo en sus fechas, `hidden event:block`): no es una de las cards de `bundles`, es el
  // último escalón de la escalera de upsell, con su propia card debajo.
  const x6 = CYBER.enabled && CYBER.pack6Card ? config.upsellChain.find((t) => t.id === 'x6') : undefined;
  const x6Data = x6 ? bundlesData[x6.productId] : undefined;
  const x6Total = x6Data?.price ?? x6?.fallbackPrice ?? 0;
  const x6Compare = x6Data?.compareAtPrice ?? 0;
  const x6Pct = x6Compare > x6Total ? Math.round(((x6Compare - x6Total) / x6Compare) * 100) : 0;
  const x6Each = x6 ? Math.round(x6Total / x6.quantity) : 0;

  return (
    <section
      id="pricing"
      className="relative overflow-hidden bg-ink-950 py-14 sm:py-20 md:py-28"
    >
      {/* Línea acento superior */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-accent/50 to-transparent"
      />

      <div className="mx-auto max-w-7xl px-4 md:px-6">
        {/* ── Header — rating + título + sub pills ───────────────────── */}
        <div className="text-center">
          {/* Sin cifra real de clientes (producto nuevo) no se muestra. */}
          {brand.socialProofCount && (
            <div className="inline-flex items-center gap-2">
              <Stars rating={brand.averageRating} size={18} />
              <span className="text-sm font-semibold text-accent">
                {brand.averageRating}/5 · {brand.socialProofCount} {brand.socialProofLabel}
              </span>
            </div>
          )}

          <h2 className="heading-display mt-3 text-2xl leading-tight sm:mt-4 sm:text-3xl md:text-5xl lg:text-6xl">
            {`${sectionCopy.pricingTitle} `}
            <span className="text-accent">{sectionCopy.pricingTitleAccent}</span>
          </h2>

          <ul className="mt-5 flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 text-[11px] font-semibold uppercase tracking-wider text-ink-300 sm:mt-6 sm:gap-x-6 sm:text-xs md:text-sm">
            <li className="inline-flex items-center gap-1.5">
              <Icon name="check" className="h-3.5 w-3.5 text-accent sm:h-4 sm:w-4" />
              Compra sin riesgo
            </li>
            <li className="inline-flex items-center gap-1.5">
              <Icon name="check" className="h-3.5 w-3.5 text-accent sm:h-4 sm:w-4" />
              Devolución 30 días
            </li>
            <li className="inline-flex items-center gap-1.5">
              <Icon name="check" className="h-3.5 w-3.5 text-accent sm:h-4 sm:w-4" />
              Garantía 1 año
            </li>
          </ul>
        </div>

        {/* ── Stock + Countdown ──────────────────────────────────────── */}
        {/* <div className="mx-auto mt-10 flex max-w-3xl flex-col items-center gap-4 rounded-2xl border border-accent/30 bg-ink-900 p-5 md:flex-row md:justify-between md:p-6">
          <div className="flex items-center gap-2.5">
            <span className="relative inline-flex h-3 w-3">
              <span className="absolute inline-flex h-full w-full animate-pulse-dot rounded-full bg-accent" />
              <span className="relative inline-flex h-3 w-3 rounded-full bg-accent" />
            </span>
            <span className="text-sm font-bold uppercase tracking-wider text-white">
              {URGENCY.stockLabel}
            </span>
            <span className="text-sm text-ink-400">— últimas unidades</span>
          </div>
          <div className="flex flex-col items-center gap-1 md:items-end">
            <span className="text-[11px] uppercase tracking-widest text-ink-400">
              Esta oferta termina en
            </span>
            <Countdown hours={URGENCY.countdownHours} />
          </div>
        </div> */}

        {/* ── Grid de bundles ────────────────────────────────────────── */}
        <ul className="mt-8 grid gap-5 sm:mt-10 sm:gap-6 md:mt-12 md:grid-cols-3">
          {bundles.map((b) => {
            const shopifyData = bundlesData[b.productId];
            const bundleTotal = shopifyData?.price ?? b.fallbackPrice;
            // El envío es gratis desde SHIPPING.freeFrom: el pack que no llega lo aclara.
            const shippingLabel =
              bundleTotal >= SHIPPING.freeFrom ? 'Envío gratis incluido' : 'Envío gratis desde $50.000';
            const bundleCompare = shopifyData?.compareAtPrice ?? b.fallbackCompare;
            // Si el fetch del build falló, el GID hardcodeado mantiene el
            // carrito usable en vez de dejar el botón muerto.
            const variantIdForCart = shopifyData?.variantId ?? b.fallbackVariantId;
            const savings = bundleCompare - bundleTotal;
            // "CYBER −X%": el descuento del precio tachado, calculado con los
            // mismos números que se ven en la card (Shopify en el build).
            // El x3 es el pack con más fuerza del Cyber (no pasa al x2, que sigue
            // siendo el recomendado): badge y borde morados.
            const cyberHero = CYBER.enabled && b.id === 'triple';
            const cyberPct =
              bundleCompare > bundleTotal
                ? Math.round((savings / bundleCompare) * 100)
                : 0;
            const installment = Math.round(bundleTotal / PAYMENTS.installments);

            // Orden en mobile: MÁS ELEGIDO (double) → MEJOR PRECIO (triple) → 1 UNIDAD (single).
            // En desktop volvemos al orden source (single → double → triple).
            const mobileOrder =
              b.id === 'double' ? 'order-1' :
                b.id === 'triple' ? 'order-2' :
                  'order-4'; // x6 va antes (order-3)

            return (
              <li
                key={b.id}
                className={`${mobileOrder} relative flex flex-col rounded-2xl border bg-ink-900 p-5 sm:rounded-3xl sm:p-6 md:order-none md:p-7 ${b.recommended
                    ? `border-accent shadow-[0_30px_80px_-20px_rgba(215,7,7,0.45)] ring-2 ring-accent/30 md:scale-[1.03] ${
                        CYBER.enabled
                          ? 'event:border-cyber-500 event:shadow-[0_30px_80px_-20px_rgb(var(--cyber-glow)/0.55)] event:ring-cyber-500/30'
                          : ''
                      }`
                    : cyberHero
                      ? 'border-ink-800 event:border-cyber-500/60 event:shadow-[0_24px_60px_-24px_rgb(var(--cyber-glow)/0.5)]'
                      : 'border-ink-800'
                  }`}
              >
                {/* Nieve acumulada en el borde de arriba (debajo del badge y del logo). */}
                <XmasSnowCap className="absolute -top-[14px] left-3 h-[28px] w-[calc(100%-1.5rem)]" />

                {/* Badge superior. Con el evento armado van dos: la de siempre y
                    la del evento, y el reloj elige (variante `event:`). */}
                {b.badge && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                    <span
                      className={`inline-flex items-center gap-1 whitespace-nowrap rounded-full px-4 py-1 font-display text-[11px] font-black italic uppercase tracking-wider shadow-lg ${
                        b.recommended ? 'bg-accent text-white' : 'bg-white text-ink-950'
                      } ${CYBER.enabled && (b.recommended || cyberHero) ? 'event:hidden' : ''}`}
                    >
                      <Icon name={b.recommended ? 'fire' : 'star'} className="h-3 w-3" />
                      {b.badge}
                    </span>
                    {CYBER.enabled && (b.recommended || cyberHero) && (
                      <span className="hidden items-center gap-1 whitespace-nowrap rounded-full bg-gradient-to-r from-cyber-700 to-cyber-500 px-4 py-1 font-display text-[11px] font-black italic uppercase tracking-wider text-cyber-on shadow-lg event:inline-flex">
                        <Icon name={b.recommended ? 'fire' : 'star'} className="h-3 w-3" />
                        {cyberHero ? CYBER.bestPackBadge : b.badge}
                      </span>
                    )}
                  </div>
                )}

                {/* Logo del Cyber colgando de la esquina (se esconde solo
                    pasado el evento). */}
                {CYBER.enabled && (
                  <div className="pointer-events-none absolute -right-2 -top-6 z-10 rotate-6 sm:-right-3 sm:-top-7">
                    <CyberLogo className="h-14 sm:h-16" />
                  </div>
                )}

                {/* Título + subtitle */}
                <div className="text-center">
                  <h3 className="font-display text-lg font-black italic uppercase tracking-wider text-white sm:text-xl md:text-2xl">
                    {b.label}
                  </h3>
                  <p className="mt-1 text-[11px] uppercase tracking-wider text-accent sm:text-xs md:text-sm">
                    {b.subtitle}
                  </p>
                </div>

                {/* Foto del producto */}
                <BundleImage src={b.image} eventSrc={b.eventImage} alt={b.label} accent={b.recommended}>
                  {bundleMedia?.[b.id]}
                </BundleImage>

                {/* Precios */}
                <div className="mt-2 text-center">
                  {CYBER.enabled && cyberPct > 0 && (
                    <span className="mb-2 hidden items-center rounded-full bg-gradient-to-r from-cyber-700 to-cyber-500 px-3 py-1 font-display text-[11px] font-black italic uppercase tracking-wider text-cyber-on shadow-[0_0_14px_rgb(var(--cyber-glow)/0.55)] event:inline-flex sm:text-xs">
                      {CYBER.shortName} −{cyberPct}%
                    </span>
                  )}
                  <div className="text-[11px] uppercase tracking-wider text-ink-400 sm:text-xs">
                    Precio normal:{' '}
                    <span className="line-through">{formatARS(bundleCompare)}</span>
                  </div>
                  <div className="mt-2 flex items-baseline justify-center gap-2">
                    <span className="font-display text-3xl font-extrabold text-white sm:text-4xl md:text-5xl">
                      {formatARS(bundleTotal)}
                    </span>
                  </div>
                  <div className="mt-1 text-[11px] font-bold text-accent sm:text-xs">
                    Te ahorrás {formatARS(savings)}
                  </div>
                </div>

                {/* Cuotas */}
                <div className="mt-4 rounded-xl bg-ink-950 px-3 py-2.5 text-center ring-1 ring-inset ring-ink-800 sm:px-4 sm:py-3">
                  <div className="text-[11px] uppercase tracking-wider text-ink-400">
                    o pagá en
                  </div>
                  <div className="mt-0.5 font-display text-[15px] font-bold text-white sm:text-base">
                    {PAYMENTS.installments} cuotas de {formatARS(installment)}
                  </div>
                  <div className="text-[10px] font-semibold uppercase tracking-wider text-emerald-400">
                    sin interés
                  </div>
                </div>

                {/* Bonus + qty visible. Con `b.includes` (/llavero-rescate) una línea por
                    pieza con su ícono; sin eso, el bloque de siempre. */}
                {b.includes ? (
                  <ul className="mt-4 space-y-2 text-[13px] sm:mt-5 sm:text-sm">
                    {b.includes.map((it, n) => (
                      <li key={it.text} className="flex items-center gap-2.5 text-ink-200">
                        <ProductGlyph name={it.icon} className="h-7 w-7 shrink-0" />
                        <span className={n === 0 ? 'font-semibold text-white' : undefined}>{it.text}</span>
                      </li>
                    ))}
                    <li className="flex items-center gap-2.5 text-ink-200">
                      <Icon name="truck" className="h-7 w-7 shrink-0 p-1 text-accent" />
                      <span>{shippingLabel}</span>
                    </li>
                  </ul>
                ) : (
                  <ul className="mt-4 space-y-2 text-[13px] sm:mt-5 sm:text-sm">
                    <li className="flex items-start gap-2 text-ink-200">
                      <Icon name="check" className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                      <span className="font-semibold text-white">{b.unitsLabel}</span>
                    </li>
                    <li className="flex items-start gap-2 text-ink-200">
                      <Icon name="check" className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                      <span>{b.bonus}</span>
                    </li>

                    <li className="flex items-start gap-2 text-ink-200">
                      <Icon name="truck" className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                      <span>{shippingLabel}</span>
                    </li>

                  </ul>
                )}

                {/* CTA */}
                <div className="mt-5 sm:mt-6">
                  <BuyButton
                    variantId={variantIdForCart}
                    price={bundleTotal}
                    totalOverride={bundleTotal}
                    label={b.recommended ? 'Lo quiero — oferta' : 'Comprar'}
                    size="lg"
                    className="w-full"
                    hideHelper
                  />
                </div>

                {/* Urgencia: va en el hueco entre el botón y la garantía (la misma
                    altura que tenía ese margen: mt-4 / sm:mt-5), así la card no
                    se estira. Titila con `animate-pulse`; se apaga con
                    prefers-reduced-motion. */}
                {STOCK_URGENCY.enabled && (
                  <p className="flex h-4 items-center justify-center gap-1.5 text-center text-[10px] font-black uppercase italic leading-none tracking-wider text-accent sm:h-5 sm:text-[11px]">
                    <span
                      aria-hidden="true"
                      className="h-1.5 w-1.5 shrink-0 animate-pulse rounded-full bg-accent motion-reduce:animate-none"
                    />
                    <span className="animate-pulse motion-reduce:animate-none">
                      {STOCK_URGENCY.text}
                    </span>
                  </p>
                )}

                {/* Trust bottom */}
                <div className="flex items-center justify-center gap-x-4 gap-y-1 border-t border-ink-800 pt-3 text-center text-[10px] uppercase tracking-wider text-ink-400 sm:flex-col sm:gap-1 sm:pt-4 sm:text-[11px]">
                  <span>Devolución {RETURNS.days} días</span>
                  <span className="hidden sm:inline">Garantía 1 año</span>
                  <span className="inline sm:hidden">· Garantía 1 año</span>
                </div>
              </li>
            );
          })}

        {/* Pack x6: card propia, ancha. Va DENTRO del <ul> para poder ordenarla: en mobile
            queda antes de la unidad suelta (order-3 vs order-4), en desktop ocupa toda la fila de abajo. */}
        {x6 && (
          <li className="relative order-3 hidden overflow-visible rounded-3xl event:block border border-cyber-500/60 bg-ink-900 shadow-[0_30px_80px_-30px_rgb(var(--cyber-glow)/0.55)] md:order-1 md:col-span-3 md:mt-4">
            {/* En mobile la card es angosta: va la capa de las cards comunes (la ancha se afina en picos). */}
            <XmasSnowCap className="absolute -top-[14px] left-3 h-[28px] w-[calc(100%-1.5rem)] event:md:hidden" />
            <XmasSnowCap size="lg" className="absolute -top-4 left-4 h-8 w-[calc(100%-2rem)] event:max-md:hidden" />
            <XmasCorner className="absolute -left-3 -top-5 z-10 w-24 sm:-left-5 sm:-top-7 sm:w-32" />
            <div className="pointer-events-none absolute -right-2 -top-6 z-10 rotate-6 sm:-right-3 sm:-top-7">
              <CyberLogo className="h-14 sm:h-16" />
            </div>

            <div className="grid items-center gap-5 p-5 sm:p-6 md:grid-cols-2 md:gap-10 md:p-8">
              <div className="relative aspect-square w-full overflow-hidden rounded-2xl bg-ink-950 ring-1 ring-inset ring-cyber-500/30 md:max-w-md md:justify-self-center">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={XMAS_DECOR ? '/bundles/BundleX6-navidad.webp' : '/bundles/BundleX6.webp'}
                  alt="Pack x6 - Soporte Magnético PRO™"
                  width={900}
                  height={900}
                  loading="lazy"
                  decoding="async"
                  className="absolute inset-0 h-full w-full object-cover"
                />
              </div>

              <div className="text-center md:text-left">
                <span className="inline-flex items-center gap-1 whitespace-nowrap rounded-full bg-gradient-to-r from-cyber-700 to-cyber-500 px-4 py-1 font-display text-[11px] font-black italic uppercase tracking-wider text-cyber-on shadow-lg">
                  <Icon name="star" className="h-3 w-3" />
                  El pack más completo
                </span>
                <h3 className="mt-3 font-display text-2xl font-black italic uppercase tracking-wider text-white sm:text-3xl">
                  Llevá 6
                </h3>
                <p className="mt-1 text-[11px] uppercase tracking-wider text-accent sm:text-xs md:text-sm">
                  Uno para cada auto. O para regalar.
                </p>

                <div className="mt-4">
                  {x6Pct > 0 && (
                    <span className="mb-2 inline-flex items-center rounded-full bg-gradient-to-r from-cyber-700 to-cyber-500 px-3 py-1 font-display text-[11px] font-black italic uppercase tracking-wider text-cyber-on shadow-[0_0_14px_rgb(var(--cyber-glow)/0.55)] sm:text-xs">
                      {CYBER.shortName} −{x6Pct}%
                    </span>
                  )}
                  {x6Compare > x6Total && (
                    <div className="text-[11px] uppercase tracking-wider text-ink-400 sm:text-xs">
                      Precio normal: <span className="line-through">{formatARS(x6Compare)}</span>
                    </div>
                  )}
                  <div className="mt-1 font-display text-4xl font-extrabold text-white sm:text-5xl">
                    {formatARS(x6Total)}
                  </div>
                  <div className="mt-1 text-[12px] font-bold text-cyber-300 sm:text-sm">
                    Sólo {formatARS(x6Each)} cada uno
                  </div>
                  {x6Compare > x6Total && (
                    <div className="mt-0.5 text-[11px] font-bold text-accent sm:text-xs">
                      Te ahorrás {formatARS(x6Compare - x6Total)}
                    </div>
                  )}
                </div>

                <div className="mt-4 inline-block rounded-xl bg-ink-950 px-4 py-2.5 text-center ring-1 ring-inset ring-ink-800">
                  <div className="font-display text-[15px] font-bold text-white sm:text-base">
                    {PAYMENTS.installments} cuotas de {formatARS(Math.round(x6Total / PAYMENTS.installments))}
                  </div>
                  <div className="text-[10px] font-semibold uppercase tracking-wider text-emerald-400">
                    sin interés
                  </div>
                </div>

                <ul className="mx-auto mt-4 max-w-xs space-y-2 text-left text-[13px] sm:text-sm md:mx-0">
                  <li className="flex items-start gap-2 text-ink-200">
                    <Icon name="check" className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                    <span className="font-semibold text-white">{x6.unitsLabel}</span>
                  </li>
                  <li className="flex items-start gap-2 text-ink-200">
                    <Icon name="check" className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                    <span>+ {x6.quantity} chapitas MagSafe</span>
                  </li>
                  <li className="flex items-start gap-2 text-ink-200">
                    <Icon name="truck" className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                    <span>Envío gratis incluido</span>
                  </li>
                </ul>

                <div className="mt-5">
                  <BuyButton
                    variantId={x6Data?.variantId ?? x6.fallbackVariantId}
                    price={x6Total}
                    totalOverride={x6Total}
                    label="Quiero el x6"
                    size="lg"
                    className="w-full md:w-auto"
                    hideHelper
                  />
                </div>
              </div>
            </div>
          </li>
        )}
        </ul>

        {/* ── Métodos de pago ────────────────────────────────────────── */}
        <div className="mt-10 flex flex-col items-center gap-3 sm:mt-12">
          <span className="text-[11px] font-semibold uppercase tracking-widest text-ink-400">
            Pagás con tarjeta, débito o MercadoPago
          </span>
          <div className="grid w-full grid-cols-5 gap-2">
            {PAYMENT_LOGOS.map((m) => (
              <span
                key={m.name}
                className="flex h-11 items-center justify-center rounded-lg border border-ink-800 bg-ink-900"
              >
                <img
                  src={m.src}
                  alt={m.name}
                  width={m.w}
                  height={m.h}
                  loading="lazy"
                  decoding="async"
                  className={`${m.lg ? 'h-8' : 'h-6'} w-auto [filter:brightness(0)_invert(54%)]`}
                />
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function BundleImage({
  src,
  eventSrc,
  alt,
  accent,
  children,
}: {
  src: string;
  /** Foto del evento: con el evento armado van las dos y el reloj elige. */
  eventSrc?: string;
  alt: string;
  accent: boolean;
  /** Reemplaza la foto dentro del mismo marco (ver `bundleMedia`). */
  children?: React.ReactNode;
}) {
  return (
    <div className="relative my-5">
      <div
        className={`relative aspect-square w-full overflow-hidden rounded-2xl bg-ink-950 ${accent ? 'ring-1 ring-inset ring-accent/30' : 'ring-1 ring-inset ring-ink-800'
          }`}
      >
        {children ??
          (CYBER.enabled && eventSrc ? (
            <EventSwitch
              on={<Image src={eventSrc} alt={alt} fill className="object-cover" sizes="(min-width: 768px) 33vw, 100vw" />}
              off={<Image src={src} alt={alt} fill className="object-cover" sizes="(min-width: 768px) 33vw, 100vw" />}
            />
          ) : (
            <Image
              src={src}
              alt={alt}
              fill
              className="object-cover"
              sizes="(min-width: 768px) 33vw, 100vw"
            />
          ))}
      </div>
    </div>
  );
}
