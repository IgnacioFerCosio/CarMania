/**
 * Los 3 libros digitales: se compran solos (landing /libros) o se suman en el
 * carrito a mitad de precio.
 *
 * Son DOS productos digitales de Shopify (app Digital Products), con los mismos
 * PDF: `EBOOK_SOLO` y `EBOOK_COMBO`. No es un descuento automático a propósito:
 * competiría con el del combo soporte + parasol, que no se combina con otros de
 * producto. El carrito tiene siempre uno solo de los dos y lo cambia según haya
 * o no otro producto (`planLibros`).
 *
 * No piden envío y los PDF llegan por mail después de pagar. Los PDF nunca van
 * a este repo ni a `/public` (el repo es público).
 *
 * La card del carrito se prende sola: aparece cuando la Storefront API devuelve su
 * producto, o sea cuando está activo y publicado en el canal "Carmania
 * Headless". En borrador no se ven en producción; en dev y en las previews sí
 * (`showsDrafts()`), con los precios de acá.
 */
import type { VariantPrice } from './shopify';

/** Los libros comprados solos. */
export const EBOOK_SOLO = {
  handle: 'los-3-libros-del-auto',
  productId: 'gid://shopify/Product/10542874296435',
  variantId: 'gid://shopify/ProductVariant/67762241601651',
  /** Espejo de Shopify. */
  price: 39990,
  title: 'Los 3 libros del auto',
  specTag: 'EN PDF, CON PLANILLAS',
  badge: 'NUEVO',
  image: '/ebooks/combo-3-libros-card.webp',
} as const;

/** Los mismos libros, sumados a otro producto. */
export const EBOOK_COMBO = {
  productId: 'gid://shopify/Product/10542783398003',
  variantId: 'gid://shopify/ProductVariant/67761469816947',
  /** Espejo de Shopify. En producción manda el precio en vivo. */
  price: 19990,
  compareAtPrice: EBOOK_SOLO.price,
  title: 'Sumá los 3 libros del auto',
  books: ['No regales tu auto', 'Que no te versee el mecánico', 'No compres un problema'],
  delivery: 'Digitales en PDF. Te llegan por mail.',
  image: '/ebooks/combo-3-libros.webp',
} as const;

export type EbookOffer = {
  variantId: string;
  price: number;
  /** null si Shopify no tiene precio tachado: la card no inventa un descuento. */
  compareAtPrice: number | null;
  /** Sumarlo hace que el pedido llegue al envío gratis. */
  unlocksFreeShipping: boolean;
};

/** true si la variante son los libros, en cualquiera de sus dos precios. */
export function isEbook(variantId: string): boolean {
  return variantId === EBOOK_SOLO.variantId || variantId === EBOOK_COMBO.variantId;
}

/** true si en el carrito no hay nada para despachar (sólo los libros). */
export function onlyEbooks(cartVariantIds: readonly string[]): boolean {
  return cartVariantIds.length > 0 && cartVariantIds.every(isEbook);
}

/** Qué producto de los libros corresponde: con otra cosa en el carrito, el de mitad de precio. */
export function ebookVariantFor(cartVariantIds: readonly string[]): string {
  return cartVariantIds.some((id) => !isEbook(id)) ? EBOOK_COMBO.variantId : EBOOK_SOLO.variantId;
}

type Linea = { id: string; merchandiseId: string; quantity: number };

/**
 * Qué hay que tocar para que los libros queden una sola vez y al precio que
 * corresponde, o null si ya está bien.
 */
export function planLibros(
  lines: readonly Linea[],
): { remove: string[]; swap: { lineId: string; variantId: string } | null } | null {
  const libros = lines.filter((l) => isEbook(l.merchandiseId));
  if (libros.length === 0) return null;
  const variantId = ebookVariantFor(lines.map((l) => l.merchandiseId));
  const queda = libros.find((l) => l.merchandiseId === variantId) ?? libros[0];
  const remove = libros.filter((l) => l !== queda).map((l) => l.id);
  const mal = queda.merchandiseId !== variantId || queda.quantity !== 1;
  if (remove.length === 0 && !mal) return null;
  return { remove, swap: mal ? { lineId: queda.id, variantId } : null };
}

/**
 * La oferta de los libros para este carrito, o null.
 *
 * Es un complemento: necesita algún producto en el carrito y que los libros no
 * estén ya adentro.
 */
export function ebookOfferFor(
  cartVariantIds: readonly string[],
  cartTotal: number,
  freeShippingFrom: number,
  live: VariantPrice | undefined,
  drafts: boolean,
): EbookOffer | null {
  if (cartVariantIds.length === 0 || cartVariantIds.some(isEbook)) return null;
  if (live ? !live.availableForSale : !drafts) return null;

  const price = live?.price ?? EBOOK_COMBO.price;
  const compare = live ? live.compareAtPrice : EBOOK_COMBO.compareAtPrice;
  return {
    variantId: EBOOK_COMBO.variantId,
    price,
    compareAtPrice: compare && compare > price ? compare : null,
    unlocksFreeShipping: cartTotal < freeShippingFrom && cartTotal + price >= freeShippingFrom,
  };
}
