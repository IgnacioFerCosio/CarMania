'use client';

/** Botón de compra de /libros. El precio según el carrito lo decide `CartProvider`. */
import { useCart } from '@/components/commerce/CartProvider';
import { EBOOK_SOLO } from '@/lib/ebooks';

export function ComprarLibros({ className }: { className: string }) {
  const { addTier, busy } = useCart();
  return (
    <button
      type="button"
      onClick={() => addTier(EBOOK_SOLO.variantId)}
      disabled={busy}
      className={`${className} disabled:cursor-wait disabled:opacity-60`}
    >
      Comprar ahora
    </button>
  );
}
