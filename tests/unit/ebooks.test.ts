/** El 3x2 de los libros en el carrito (`lib/ebooks.ts`). */
import { describe, it, expect } from 'vitest';
import { EBOOK_COMBO, ebookOfferFor, onlyEbooks } from '@/lib/ebooks';
import { SHIPPING } from '@/lib/config';

const SOPORTE = 'gid://shopify/ProductVariant/1';
const live = (over = {}) => ({
  variantId: EBOOK_COMBO.variantId,
  price: 19990,
  compareAtPrice: 29970 as number | null,
  availableForSale: true,
  ...over,
});
const oferta = (ids: string[], total: number, l?: ReturnType<typeof live>, drafts = false) =>
  ebookOfferFor(ids, total, SHIPPING.freeFrom, l, drafts);

describe('ebookOfferFor', () => {
  it('en borrador no se ve en producción, sí en las previews', () => {
    expect(oferta([SOPORTE], 39990)).toBeNull();
    expect(oferta([SOPORTE], 39990, undefined, true)?.price).toBe(EBOOK_COMBO.price);
  });

  it('no se ofrece con el carrito vacío, si ya está, o si no se puede comprar', () => {
    expect(oferta([], 0, live())).toBeNull();
    expect(oferta([SOPORTE, EBOOK_COMBO.variantId], 59980, live())).toBeNull();
    expect(oferta([SOPORTE], 39990, live({ availableForSale: false }), true)).toBeNull();
  });

  it('promete envío gratis sólo si los libros son los que lo destraban', () => {
    expect(oferta([SOPORTE], 39990, live())?.unlocksFreeShipping).toBe(true);
    expect(oferta([SOPORTE], 59985, live())?.unlocksFreeShipping).toBe(false);
    expect(oferta([SOPORTE], 24990, live())?.unlocksFreeShipping).toBe(false);
  });

  it('manda el precio de Shopify, y sin tachado allá no hay 3x2 acá', () => {
    expect(oferta([SOPORTE], 39990, live({ price: 14990 }))?.price).toBe(14990);
    expect(oferta([SOPORTE], 39990, live({ compareAtPrice: null }))?.compareAtPrice).toBeNull();
  });
});

it('el 3x2 cierra: se pagan dos de tres (con $10 de redondeo)', () => {
  expect(Math.abs((EBOOK_COMBO.compareAtPrice * 2) / 3 - EBOOK_COMBO.price)).toBeLessThanOrEqual(10);
});

it('onlyEbooks: sólo cuando no hay nada para despachar', () => {
  expect(onlyEbooks([EBOOK_COMBO.variantId])).toBe(true);
  expect(onlyEbooks([SOPORTE, EBOOK_COMBO.variantId])).toBe(false);
  expect(onlyEbooks([])).toBe(false);
});
