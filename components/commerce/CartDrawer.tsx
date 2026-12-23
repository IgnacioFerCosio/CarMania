'use client';

/**
 * Drawer del carrito — slide-over desde la derecha.
 *
 * El checkout sigue siendo 100 % de Shopify: el CTA final manda a
 * `cart.checkoutUrl`. Acá no se cobra ni se calcula nada por nuestra cuenta;
 * todos los números salen del objeto cart que devuelve la Storefront API.
 */
import { useEffect, useRef } from 'react';
import { formatARS } from '@/lib/shopify';
import { nextTierOf, tierOf } from '@/lib/tiers';
import { CYBER, PAYMENT_LOGOS, PAYMENTS, SHIPPING } from '@/lib/config';
import { COMBO_VARIANT_IDS, CROSS_SELL_LABEL } from '@/lib/landings/crossSells';
import { EBOOK_COMBO, EBOOK_SOLO, onlyEbooks } from '@/lib/ebooks';
import type { CartLine } from '@/lib/cart';
import { Icon } from '@/components/ui/Icon';
import { CyberLogo } from '@/components/ui/CyberLogo';
import { useCyberPhase } from '@/components/layout/useCyberPhase';
import { useCart } from './CartProvider';
import { CartLineItem } from './CartLineItem';
import { UpsellBanner } from './UpsellBanner';
import { CrossSellCard } from './CrossSellCard';
import { EbookCard } from './EbookCard';

/**
 * Cómo se dibuja cada logo en el carrito (chips de igual tamaño, 5 por fila).
 * Los de config (Hero, /tienda, packs) son versiones en blanco; acá van en sus
 * colores sobre chips blancos, así que Mastercard y Mercado Pago usan sus
 * archivos a color. Mercado Pago va más grande (`wide`: sin padding y un poco
 * ampliado) porque su trazo es fino y claro.
 */
const CART_LOGO_LOOK: Record<
  string,
  { bg?: string; src?: string; w?: number; h?: number; img?: string; wide?: boolean }
> = {
  Mastercard: { src: '/payments/Mastercard-color.svg', w: 152, h: 94, img: 'h-5' },
  'Mercado Pago': { src: '/payments/Mercado_Pago.svg', w: 1049, h: 425, img: 'h-6', wide: true },
  Visa: { img: 'h-3' },
  'American Express': { img: 'h-5' },
  'Naranja X': { img: 'h-3' },
};

export function CartDrawer({
  ctaHref = '#pricing',
}: {
  /**
   * A dónde manda "Ver las ofertas" del estado de carrito vacío — mismo
   * patrón que el `ctaHref` de `Navbar`, para que el drawer no tenga que
   * adivinar en qué página está mirando el DOM (antes: `getElementById`
   * probando `#pricing` y después `#productos` a ciegas).
   */
  ctaHref?: string;
} = {}) {
  const {
    cart,
    tiers,
    crossSell,
    ebookOffer,
    open,
    busy,
    error,
    highlightedLineId,
    closeCart,
    addTier,
    upgradeLine,
    removeLine,
    checkout,
  } = useCart();

  // Cyber: el carrito se viste de morado y el combo se llama "Combo Cyber".
  // Pasada la extensión vuelve solo a como era.
  const { on: cyber } = useCyberPhase();
  const comboLabel = cyber ? `Combo ${CYBER.shortName}: Soporte + Parasol` : CROSS_SELL_LABEL;

  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  // Escape para cerrar + focus trap básico mientras está abierto.
  useEffect(() => {
    if (!open) return;
    closeRef.current?.focus();

    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        closeCart();
        return;
      }
      if (e.key !== 'Tab' || !panelRef.current) return;

      const focusables = panelRef.current.querySelectorAll<HTMLElement>(
        'button:not([disabled]), a[href], input, [tabindex]:not([tabindex="-1"])',
      );
      if (focusables.length === 0) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];

      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }

    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [open, closeCart]);

  const isEmpty = !cart || cart.lines.length === 0;

  /**
   * Cierra el drawer y baja hasta `ctaHref`. Va por JS en vez de dejar el
   * salto de ancla al navegador porque mientras el drawer está abierto el
   * body tiene el scroll bloqueado: hay que esperar a que React lo libere.
   */
  function goToPricing(e: React.MouseEvent<HTMLAnchorElement>) {
    e.preventDefault();
    closeCart();
    setTimeout(() => {
      // Sin `behavior`: hereda el `scroll-behavior: smooth` que globals.css ya
      // define en <html>, en vez de forzarlo desde acá.
      const targetId = ctaHref.replace(/^#/, '');
      document.getElementById(targetId)?.scrollIntoView({ block: 'start' });
    }, 60);
  }

  // Suma de los precios de lista (compareAtPrice) de todo lo que hay en el
  // carrito. Es el "precio normal" contra el que se mide el ahorro, el mismo
  // criterio que usan las tarjetas de #pricing.
  const compareTotal =
    cart?.lines.reduce(
      (acc, l) => acc + (l.compareAtPrice ?? l.unitPrice) * l.quantity,
      0,
    ) ?? 0;

  // Un solo número para el cliente. Como sale de restar contra `cart.total`,
  // ya incluye cualquier descuento que Shopify aplique por su cuenta (códigos
  // automáticos), no sólo la diferencia contra el precio de lista.
  const savings = cart ? Math.max(0, compareTotal - cart.total) : 0;

  // El combo es del par, no de un producto: va en la franja de arriba y en
  // su propia fila del pie, nunca pegado a una línea. Shopify elige a cuál
  // se lo aplica (en x1 + x1, siempre a la misma), así que en una línea
  // parecería que el descuento es sólo de ese producto. Las líneas muestran
  // su precio sin el combo.
  const comboTotal =
    cart?.lines.reduce((acc, l) => acc + l.comboDiscount, 0) ?? 0;
  const otherSavings = Math.max(0, savings - comboTotal);
  const lines = cart?.lines ?? [];
  const comboLines =
    comboTotal > 0 ? lines.filter((l) => COMBO_VARIANT_IDS.has(l.merchandiseId)) : [];
  const otherLines = lines.filter((l) => !comboLines.includes(l));

  function renderLine(line: CartLine) {
    const current = tierOf(tiers, line.merchandiseId);
    const next = current ? nextTierOf(tiers, line.merchandiseId) : null;
    return (
      <CartLineItem
        key={line.id}
        line={line}
        highlighted={highlightedLineId === line.id}
        busy={busy}
        onRemove={() => removeLine(line.id)}
      >
        {current && next && (
          <UpsellBanner
            current={current}
            next={next}
            quantity={line.quantity}
            busy={busy}
            onUpgrade={() => upgradeLine(line.id, next.variantId)}
          />
        )}
        {line.merchandiseId === EBOOK_SOLO.variantId && (
          <p className="mt-2 text-[12px] leading-snug text-ink-300">
            Si sumás cualquier otro producto, los libros te quedan en{' '}
            <span className="font-bold text-white">{formatARS(EBOOK_COMBO.price)}</span>.
          </p>
        )}
      </CartLineItem>
    );
  }

  // Los libros llegan por mail: solos, no hay envío del que hablar.
  const noShipping = onlyEbooks(lines.map((l) => l.merchandiseId));
  const cartTotal = cart?.total ?? 0;
  const freeShipping = cartTotal >= SHIPPING.freeFrom;
  const shippingPct = Math.min(100, (cartTotal / SHIPPING.freeFrom) * 100);

  return (
    <>
      {/* Overlay */}
      <div
        aria-hidden="true"
        onClick={closeCart}
        className={`fixed inset-0 z-[60] bg-black/70 transition-opacity duration-300 ${
          open ? 'opacity-100' : 'pointer-events-none opacity-0'
        }`}
      />

      {/* Panel */}
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label="Tu carrito"
        aria-hidden={!open}
        className={`fixed inset-y-0 right-0 z-[61] flex w-full max-w-md flex-col border-l ${cyber ? 'border-cyber-500/50' : 'border-ink-800'} bg-ink-950 shadow-2xl transition-transform duration-300 ease-out ${
          open ? 'translate-x-0' : 'pointer-events-none translate-x-full'
        }`}
      >
        {/* Header */}
        <div
          className={`flex items-center justify-between border-b px-4 py-4 sm:px-5 ${
            cyber
              ? 'border-cyber-500/40 bg-gradient-to-r from-cyber-950 via-cyber-800/60 to-cyber-950'
              : 'border-ink-800'
          }`}
        >
          <h2 className="flex items-center gap-2 font-display text-lg font-black italic uppercase tracking-wider text-white">
            {CYBER.enabled && <CyberLogo className="-my-2 h-11" />}
            <span>Tu carrito</span>
            {cart && cart.totalQuantity > 0 && (
              <span className="ml-2 text-sm font-bold not-italic text-ink-400">
                {cart.totalQuantity}
              </span>
            )}
          </h2>
          <button
            ref={closeRef}
            type="button"
            onClick={closeCart}
            aria-label="Cerrar carrito"
            className="rounded-lg p-2 text-ink-400 transition hover:bg-ink-800 hover:text-white"
          >
            <Icon name="x" className="h-5 w-5" />
          </button>
        </div>

        {/* Cuerpo */}
        <div className="flex-1 overflow-y-auto px-4 py-4 sm:px-5">
          {error && (
            <p
              role="alert"
              className="mb-3 flex items-start gap-2 rounded-xl border border-accent/50 bg-accent/10 p-3 text-[13px] text-accent-400"
            >
              <Icon name="alert" className="mt-0.5 h-4 w-4 shrink-0" />
              {error}
            </p>
          )}

          {isEmpty ? (
            <div className="flex h-full flex-col items-center justify-center gap-3 py-12 text-center">
              <Icon name="cart" className="h-10 w-10 text-ink-700" />
              <p className="text-sm text-ink-400">Todavía no agregaste nada.</p>
              <a
                href={ctaHref}
                onClick={goToPricing}
                className="mt-1 text-sm font-bold uppercase tracking-wider text-accent transition hover:text-accent-400"
              >
                Ver las ofertas
              </a>
            </div>
          ) : (
            <>
              {/* Con el combo aplicado, sus dos productos van juntos en una caja
                  con la etiqueta del descuento arriba a la derecha. El descuento
                  es del par, no de una línea (Shopify elige a cuál se lo pone),
                  por eso va en la caja y las líneas muestran su precio sin él. */}
              {comboLines.length > 0 && (
                <div
                  className={`relative mb-3 mt-2 rounded-2xl border p-2 pt-4 ${
                    cyber ? 'border-cyber-500/60' : 'border-emerald-500/50'
                  }`}
                >
                  <span
                    className={`absolute -top-2.5 right-3 rounded-full px-2 py-0.5 font-display text-[10px] font-black uppercase italic tracking-wider ${
                      cyber ? 'bg-cyber-500 text-cyber-on' : 'bg-emerald-500 text-ink-950'
                    }`}
                  >
                    {comboLabel} · −{formatARS(comboTotal)}
                  </span>
                  <ul className="space-y-2">{comboLines.map(renderLine)}</ul>
                </div>
              )}

              {otherLines.length > 0 && (
                <ul className="space-y-3">{otherLines.map(renderLine)}</ul>
              )}

              {crossSell && (
                <CrossSellCard
                  offer={crossSell}
                  busy={busy}
                  cyber={cyber}
                  onAdd={() => addTier(crossSell.variantId)}
                />
              )}

              {ebookOffer && (
                <EbookCard
                  offer={ebookOffer}
                  busy={busy}
                  cyber={cyber}
                  onAdd={() => addTier(ebookOffer.variantId)}
                />
              )}
            </>
          )}
        </div>

        {/* Footer con totales: compacto a propósito, en mobile le come lugar
            a los productos. Precio normal, descuentos y envío no tienen fila
            propia: van tachado al lado del total, "Ahorrás" y la barra. */}
        {!isEmpty && (
          <div className="border-t border-ink-800 bg-ink-950 px-4 pb-3 pt-3 sm:px-5">
            {/* Envío gratis: barra finita con el camioncito, hasta
                SHIPPING.freeFrom (sobre el total con descuentos, como Shopify). */}
            <div className={noShipping ? 'hidden' : 'flex items-center gap-4'}>
              <div
                className="relative ml-2 h-1 flex-1 rounded-full bg-ink-800"
                role="progressbar"
                aria-label="Avance hacia el envío gratis"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={Math.round(shippingPct)}
              >
                <div
                  className={`h-full rounded-full transition-[width] duration-500 ease-out motion-reduce:transition-none ${
                    freeShipping ? 'bg-emerald-400' : 'bg-accent'
                  }`}
                  style={{ width: `${shippingPct}%` }}
                />
                <span
                  aria-hidden="true"
                  className={`absolute top-1/2 flex h-5 w-5 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border bg-ink-950 transition-[left] duration-500 ease-out motion-reduce:transition-none ${
                    freeShipping ? 'border-emerald-400 text-emerald-400' : 'border-accent text-accent'
                  }`}
                  style={{ left: `${shippingPct}%` }}
                >
                  <Icon name="truck" className="h-3 w-3" />
                </span>
              </div>
              <p className="shrink-0 text-[11px] text-ink-300">
                {freeShipping ? (
                  <span className="font-bold uppercase tracking-wider text-emerald-400">
                    Envío gratis
                  </span>
                ) : (
                  <>
                    Faltan{' '}
                    <span className="font-bold tabular-nums text-white">
                      {formatARS(SHIPPING.freeFrom - cartTotal)}
                    </span>{' '}
                    para envío gratis
                  </>
                )}
              </p>
            </div>

            <div className="mt-3 flex items-end justify-between gap-3">
              <div>
                <div className="font-display text-base font-black italic uppercase tracking-wider text-white">
                  Total
                </div>
                {savings > 0 && (
                  <div
                    className={`text-[11px] font-bold ${cyber ? 'text-cyber-300' : 'text-accent'}`}
                  >
                    Ahorrás {formatARS(savings)}
                  </div>
                )}
              </div>
              <div className="text-right">
                <div className="flex items-baseline justify-end gap-2">
                  {savings > 0 && (
                    <span className="text-xs tabular-nums text-ink-500 line-through">
                      {formatARS(compareTotal)}
                    </span>
                  )}
                  <span className="font-display text-2xl font-black tabular-nums text-white">
                    {formatARS(cart.total)}
                  </span>
                </div>
                {/* Cuotas sin interés, como en el checkout: sobre el total del carrito. */}
                {PAYMENTS.installments > 1 && cart.total > 0 && (
                  <div className="text-[11px] text-ink-400">
                    o {PAYMENTS.installments} {PAYMENTS.installmentsLabel} de{' '}
                    <span className="font-bold tabular-nums text-white">
                      {formatARS(Math.round(cart.total / PAYMENTS.installments))}
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Medios de pago: los mismos logos de /tienda, en chips claros para
                que se vean en sus colores sobre el fondo oscuro. */}
            <ul className="mt-2.5 grid grid-cols-5 gap-1.5">
              {PAYMENT_LOGOS.map((p) => {
                const look = CART_LOGO_LOOK[p.name];
                return (
                  <li
                    key={p.name}
                    className={`flex h-7 items-center justify-center overflow-hidden rounded-md ${look?.wide ? 'px-0' : 'px-1.5'} ${look?.bg ?? 'bg-white'}`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={look?.src ?? p.src}
                      alt={p.name}
                      width={look?.w ?? p.w}
                      height={look?.h ?? p.h}
                      loading="lazy"
                      decoding="async"
                      className={`w-auto max-w-full object-contain ${look?.img ?? 'h-4'} ${look?.wide ? 'scale-110' : ''}`}
                    />
                  </li>
                );
              })}
            </ul>

            <button
              type="button"
              onClick={checkout}
              disabled={busy}
              className={`mt-2.5 flex h-12 w-full items-center justify-center gap-2 rounded-xl font-display text-base font-black uppercase italic tracking-wider transition disabled:cursor-wait disabled:opacity-70 ${
                cyber
                  ? 'text-cyber-on bg-gradient-to-r from-cyber-700 to-cyber-500 shadow-[0_8px_24px_rgb(var(--cyber-glow)/0.5)] hover:from-cyber-600 hover:to-cyber-400'
                  : 'text-white bg-accent shadow-[0_8px_24px_rgba(215,7,7,0.35)] hover:bg-accent-600'
              }`}
            >
              <Icon name="lock" className="h-4 w-4" />
              Finalizar compra
              <Icon name="arrow-right" className="h-5 w-5" />
            </button>

            {/* Un solo renglón: en mobile la línea doble (devolución · pago
                seguro) se partía en 3-4 renglones y le comía lugar a los
                productos. La devolución ya la dicen los packs y la franja de
                garantías. */}
            <p className="mt-1.5 whitespace-nowrap text-center text-[10px] uppercase tracking-wider text-ink-500">
              Pago seguro con {PAYMENTS.provider}
            </p>
          </div>
        )}
      </div>
    </>
  );
}
