'use client';

/**
 * Los 3 libros digitales en la grilla de /tienda. A diferencia de
 * `ProductCard` no lleva a una landing: se compra desde acá, por eso muestra
 * el precio (los títulos se leen en la foto). Ver `lib/ebooks.ts`.
 */
import Image from 'next/image';
import { CYBER } from '@/lib/config';
import { EBOOK_COMBO, EBOOK_SOLO } from '@/lib/ebooks';
import { formatARS } from '@/lib/shopify';
import { XmasSnowCap, XMAS_DECOR } from '@/components/ui/XmasLights';
import { useCart } from './CartProvider';

export function LibrosCard({ price }: { price: number }) {
  const { addTier, busy } = useCart();

  const card = (
    <article className="flex flex-col overflow-hidden rounded-2xl border border-ink-800 bg-ink-950 event:border-cyber-500/50">
      <div className="relative m-2 mb-0 aspect-square overflow-hidden rounded-xl bg-ink-900">
        <Image
          src={EBOOK_SOLO.image}
          alt={`Los tres libros digitales: ${EBOOK_COMBO.books.join(', ')}`}
          fill
          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
          className="object-cover"
        />
        <span className="absolute right-2 top-2 rounded-full bg-accent px-2 py-1 text-[9px] font-black uppercase italic tracking-wider text-white sm:px-2.5 sm:text-[10px]">
          {EBOOK_SOLO.badge}
        </span>
      </div>

      <div className="flex flex-1 flex-col border-t border-ink-800 p-3 sm:p-5">
        <h3 className="font-display text-sm font-black uppercase italic tracking-wide text-white sm:text-base">
          {EBOOK_SOLO.title}
        </h3>
        <p className="mt-1.5 text-[10px] font-bold uppercase leading-snug tracking-wider text-ink-400 sm:text-[11px]">
          {EBOOK_SOLO.specTag}
        </p>
        <div className="mt-auto pt-3">
          <p className="font-display text-base font-black leading-none text-white sm:text-lg">{formatARS(price)}</p>
          <button
            type="button"
            onClick={() => addTier(EBOOK_SOLO.variantId)}
            disabled={busy}
            aria-label={`Agregar los 3 libros digitales por ${formatARS(price)}`}
            className="mt-2 h-11 w-full rounded-xl bg-accent font-display text-[13px] font-black uppercase italic tracking-wider text-white transition hover:bg-accent-600 disabled:cursor-wait disabled:opacity-60"
          >
            Agregar
          </button>
        </div>
      </div>
    </article>
  );

  // Navidad: la misma nieve que las otras cards (ver `ProductCard`).
  if (!(CYBER.enabled && XMAS_DECOR)) return card;
  return (
    <div className="relative grid">
      {card}
      <XmasSnowCap size="sm" className="absolute -top-3 left-2.5 h-6 w-[calc(100%-1.25rem)]" />
    </div>
  );
}
