/** Los libros digitales, solos y sumados en el carrito (`lib/ebooks.ts`). */
import { describe, it, expect } from 'vitest';
import { EBOOK_COMBO, EBOOK_SOLO, ebookOfferFor, ebookVariantFor, onlyEbooks, planLibros } from '@/lib/ebooks';
import { SHIPPING } from '@/lib/config';

const SOPORTE = 'gid://shopify/ProductVariant/1';
const live = (over = {}) => ({
  variantId: EBOOK_COMBO.variantId,
  price: 19990,
  compareAtPrice: 39990 as number | null,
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
    expect(oferta([EBOOK_SOLO.variantId], 39990, live())).toBeNull();
    expect(oferta([SOPORTE], 39990, live({ availableForSale: false }), true)).toBeNull();
  });

  it('promete envío gratis sólo si los libros son los que lo destraban', () => {
    expect(oferta([SOPORTE], 39990, live())?.unlocksFreeShipping).toBe(true);
    expect(oferta([SOPORTE], 59985, live())?.unlocksFreeShipping).toBe(false);
    expect(oferta([SOPORTE], 24990, live())?.unlocksFreeShipping).toBe(false);
  });

  it('manda el precio de Shopify, y sin tachado allá no hay descuento acá', () => {
    expect(oferta([SOPORTE], 39990, live({ price: 14990 }))?.price).toBe(14990);
    expect(oferta([SOPORTE], 39990, live({ compareAtPrice: null }))?.compareAtPrice).toBeNull();
  });
});

it('sumados valen la mitad que solos (con $10 de redondeo), y el tachado es ese precio', () => {
  expect(Math.abs(EBOOK_SOLO.price / 2 - EBOOK_COMBO.price)).toBeLessThanOrEqual(10);
  expect(EBOOK_COMBO.compareAtPrice).toBe(EBOOK_SOLO.price);
});

describe('planLibros: un solo juego de libros, al precio que corresponde', () => {
  const l = (id: string, merchandiseId: string, quantity = 1) => ({ id, merchandiseId, quantity });
  const SOLO = EBOOK_SOLO.variantId;
  const SUMADO = EBOOK_COMBO.variantId;

  it('no toca lo que ya está bien', () => {
    expect(planLibros([])).toBeNull();
    expect(planLibros([l('a', SOPORTE)])).toBeNull();
    expect(planLibros([l('a', SOLO)])).toBeNull();
    expect(planLibros([l('a', SOPORTE), l('b', SUMADO)])).toBeNull();
  });

  it('al sumar un producto pasan a mitad de precio, y al quedar solos vuelven', () => {
    expect(planLibros([l('b', SOLO), l('a', SOPORTE)])).toEqual({ remove: [], swap: { lineId: 'b', variantId: SUMADO } });
    expect(planLibros([l('b', SUMADO)])).toEqual({ remove: [], swap: { lineId: 'b', variantId: SOLO } });
  });

  it('nunca deja los dos ni más de una unidad', () => {
    expect(planLibros([l('a', SOPORTE), l('b', SOLO), l('c', SUMADO)])).toEqual({ remove: ['b'], swap: null });
    expect(planLibros([l('b', SOLO, 2)])).toEqual({ remove: [], swap: { lineId: 'b', variantId: SOLO } });
  });

  it('qué producto entra al agregar', () => {
    expect(ebookVariantFor([])).toBe(SOLO);
    expect(ebookVariantFor([SOPORTE])).toBe(SUMADO);
  });
});

it('onlyEbooks: sólo cuando no hay nada para despachar', () => {
  expect(onlyEbooks([EBOOK_COMBO.variantId])).toBe(true);
  expect(onlyEbooks([EBOOK_SOLO.variantId])).toBe(true);
  expect(onlyEbooks([SOPORTE, EBOOK_COMBO.variantId])).toBe(false);
  expect(onlyEbooks([])).toBe(false);
});
