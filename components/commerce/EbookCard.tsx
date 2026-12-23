'use client';

/** Los 3 libros digitales en el carrito, a mitad de precio. Ver `lib/ebooks.ts`. */
import { EBOOK_COMBO, type EbookOffer } from '@/lib/ebooks';
import { formatARS } from '@/lib/shopify';
import { Icon } from '@/components/ui/Icon';

type Props = {
  offer: EbookOffer;
  busy: boolean;
  /** Durante un evento la card usa sus colores. */
  cyber?: boolean;
  onAdd: () => void;
};

export function EbookCard({ offer, busy, cyber = false, onAdd }: Props) {
  const accent = cyber ? 'text-cyber-300' : 'text-accent';
  // Sale de los dos precios de Shopify: el número nunca promete de más.
  const off = offer.compareAtPrice
    ? Math.floor((1 - offer.price / offer.compareAtPrice) * 100 + 0.1)
    : 0;
  const solid = cyber ? 'bg-cyber-600 text-cyber-on' : 'bg-accent text-white';

  return (
    <section
      aria-label="Oferta en libros digitales"
      className={`mt-3 rounded-2xl border border-dashed p-3 sm:p-4 ${
        cyber ? 'border-cyber-500/70 bg-cyber-600/10' : 'border-ink-700 bg-ink-900/60'
      }`}
    >
      <div className="flex gap-3">
        <div className="relative h-20 w-[100px] shrink-0 overflow-hidden rounded-xl bg-ink-950 ring-1 ring-inset ring-ink-800">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={EBOOK_COMBO.image}
            alt="Los tres libros digitales de CARMANIA"
            width={300}
            height={240}
            loading="lazy"
            decoding="async"
            className="absolute inset-0 h-full w-full object-cover"
          />
        </div>

        <div className="min-w-0 flex-1">
          <h3 className="flex items-start gap-2 text-[13px] font-semibold leading-tight text-white sm:text-sm">
            {off > 0 && (
              <span
                className={`shrink-0 rounded-md px-1.5 py-1 font-display text-sm font-black italic leading-none ${solid}`}
              >
                −{off}%
              </span>
            )}
            <span>{EBOOK_COMBO.title}</span>
          </h3>
          <ul className="mt-1.5 text-[12px] leading-snug text-ink-300">
            {EBOOK_COMBO.books.map((b) => (
              <li key={b}>{b}</li>
            ))}
          </ul>
        </div>
      </div>

      <div className="mt-2.5 flex items-end justify-between gap-2">
        <div className="leading-tight">
          <div className="flex items-baseline gap-2">
            <span className={`font-display text-lg font-black sm:text-xl ${accent}`}>
              {formatARS(offer.price)}
            </span>
            {offer.compareAtPrice && (
              <span className="text-xs text-ink-500 line-through">
                {formatARS(offer.compareAtPrice)}
              </span>
            )}
          </div>
          {offer.unlocksFreeShipping && (
            <span className="block text-[12px] font-bold text-emerald-400">
              Y tu envío sale gratis
            </span>
          )}
          <span className="block text-[11px] text-ink-400">{EBOOK_COMBO.delivery}</span>
        </div>

        <button
          type="button"
          onClick={onAdd}
          disabled={busy}
          aria-label={`Agregar los 3 libros digitales por ${formatARS(offer.price)}`}
          className={`flex h-9 shrink-0 items-center gap-1 rounded-full px-3 font-display text-[12px] font-black uppercase italic tracking-wider transition disabled:cursor-wait disabled:opacity-60 ${solid} ${
            cyber ? 'hover:bg-cyber-500' : 'hover:bg-accent-600'
          }`}
        >
          <Icon name="plus" className="h-4 w-4" />
          Sumar
        </button>
      </div>
    </section>
  );
}
