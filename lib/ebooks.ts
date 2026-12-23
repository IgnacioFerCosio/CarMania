/**
 * El combo de los 3 libros digitales, que se ofrece sólo en el carrito.
 *
 * Es un producto digital de Shopify (app Digital Products): no pide envío y
 * los PDF llegan por mail después de pagar. Los PDF nunca van a este repo ni a
 * `/public` (el repo es público).
 *
 * Se prende solo: la card aparece cuando la Storefront API devuelve el
 * producto, o sea cuando está activo y publicado en el canal "Carmania
 * Headless". En borrador no se ve en producción; en dev y en las previews sí
 * (`showsDrafts()`), con los precios de acá.
 */
import type { VariantPrice } from './shopify';

export const EBOOK_COMBO = {
  productId: 'gid://shopify/Product/10542783398003',
  variantId: 'gid://shopify/ProductVariant/67761469816947',
  /** Espejo de Shopify. En producción manda el precio en vivo. */
  price: 19990,
  compareAtPrice: 29970,
  badge: '3x2',
  title: 'Llevate 3 libros, pagá 2',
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

/** true si en el carrito no hay nada para despachar (sólo los libros). */
export function onlyEbooks(cartVariantIds: readonly string[]): boolean {
  return cartVariantIds.length > 0 && cartVariantIds.every((id) => id === EBOOK_COMBO.variantId);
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
  if (cartVariantIds.length === 0 || cartVariantIds.includes(EBOOK_COMBO.variantId)) return null;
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
