/**
 * CONTRATO CON SHOPIFY — que lo que la config dice que existe, exista de
 * verdad DESDE EL CANAL DE LA LANDING.
 *
 * Pega a la Storefront API con el mismo token público que usa la página. No
 * alcanza con mirar el admin: un producto puede estar activo y con precio y
 * aun así no estar publicado al canal "Carmania Headless", y entonces la
 * Storefront API lo devuelve `null` y el botón de compra falla con "No
 * pudimos agregar el producto". Pasó con los packs del parasol (eran bundles
 * y el admin no mostraba el canal en la ficha). El handle con `™` también
 * se hubiera visto acá.
 *
 * También arma carritos (sin comprar nada; Shopify los descarta solos) para
 * verificar que los descuentos automáticos del combo sigan cargados como dice
 * `CROSS_SELLS`: el monto se puede cambiar en el admin sin tocar el repo, y
 * entonces la card anuncia un precio y el checkout cobra otro.
 *
 * Necesita red y las variables de `.env.local`. Sin ellas se saltea y lo
 * dice — no falla, para que `npm test` siga sirviendo offline.
 *
 *   npm run check:shopify
 */
import { describe, it, expect, beforeAll } from 'vitest';
import { readFileSync } from 'node:fs';
import { SOPORTE } from '@/lib/landings/soporte';
import { PARASOL } from '@/lib/landings/parasol';
import { SOPLADOR } from '@/lib/landings/soplador';
import { TORNADO } from '@/lib/landings/tornado';
import { TRABAVOLANTE } from '@/lib/landings/trabavolante';
import { INFLADOR } from '@/lib/landings/inflador';
import { BASURERO } from '@/lib/landings/basurero';
import { ROMPEVIDRIOS } from '@/lib/landings/rompevidrios';
import { CROSS_SELLS, CROSS_SELL_DISCOUNT } from '@/lib/landings';
import { EBOOK_COMBO, EBOOK_SOLO } from '@/lib/ebooks';
import type { LandingConfig, UpsellTier } from '@/lib/landings/types';

// ── Entorno ──────────────────────────────────────────────────────────────
// Next carga .env.local solo; acá lo leemos a mano para no sumar dotenv.
function cargarEnvLocal() {
  let texto = '';
  try {
    texto = readFileSync(new URL('../../.env.local', import.meta.url), 'utf8');
  } catch {
    return;
  }
  for (const linea of texto.split('\n')) {
    const m = linea.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
    if (m && !(m[1] in process.env)) process.env[m[1]] = m[2].replace(/^["']|["']$/g, '');
  }
}
cargarEnvLocal();

const DOMAIN = process.env.NEXT_PUBLIC_SHOPIFY_DOMAIN;
const TOKEN = process.env.NEXT_PUBLIC_SHOPIFY_STOREFRONT_TOKEN;
const VERSION = process.env.NEXT_PUBLIC_SHOPIFY_API_VERSION ?? '2024-07';
const configurado = Boolean(DOMAIN && TOKEN);

async function storefront<T>(query: string, variables: Record<string, unknown>): Promise<T> {
  const res = await fetch(`https://${DOMAIN}/api/${VERSION}/graphql.json`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Shopify-Storefront-Access-Token': TOKEN!,
    },
    body: JSON.stringify({ query, variables }),
  });
  const json = (await res.json()) as { data?: T; errors?: { message: string }[] };
  if (json.errors?.length) throw new Error(json.errors.map((e) => e.message).join('; '));
  return json.data!;
}

type Nodo = {
  id: string;
  handle: string;
  availableForSale: boolean;
  variants: { edges: { node: { id: string; availableForSale: boolean; price: { amount: string }; compareAtPrice: { amount: string } | null } }[] };
} | null;

const NODES_QUERY = /* GraphQL */ `
  query Contrato($ids: [ID!]!) {
    nodes(ids: $ids) {
      ... on Product {
        id
        handle
        availableForSale
        variants(first: 1) {
          edges { node { id availableForSale price { amount } compareAtPrice { amount } } }
        }
      }
    }
  }
`;

const HANDLE_QUERY = /* GraphQL */ `
  query Handle($handle: String!) { product(handle: $handle) { id } }
`;

// ── Qué se verifica ───────────────────────────────────────────────────────
const LANDINGS: [string, LandingConfig][] = [
  ['/', SOPORTE],
  ['/parasol', PARASOL],
  ['/soplador', SOPLADOR],
  ['/soplador-tornado', TORNADO],
  ['/trabavolante', TRABAVOLANTE],
  ['/inflador', INFLADOR],
  ['/basurero', BASURERO],
  ['/llavero-rescate', ROMPEVIDRIOS],
];

/** Sólo los tiers ya cargados: '' significa "no existe todavía", y eso es legítimo. */
function tiersCargados(cfg: LandingConfig): UpsellTier[] {
  return cfg.upsellChain.filter((t) => t.productId !== '');
}

if (!configurado) {
  console.warn(
    'check:shopify SALTEADO — faltan NEXT_PUBLIC_SHOPIFY_DOMAIN / NEXT_PUBLIC_SHOPIFY_STOREFRONT_TOKEN (.env.local).',
  );
}

describe.runIf(configurado).each(LANDINGS)('Shopify · %s', (_ruta, cfg) => {
  const tiers = tiersCargados(cfg);
  const porId = new Map<string, Nodo>();

  beforeAll(async () => {
    if (!tiers.length) return;
    const { nodes } = await storefront<{ nodes: Nodo[] }>(NODES_QUERY, {
      ids: tiers.map((t) => t.productId),
    });
    tiers.forEach((t, i) => porId.set(t.productId, nodes[i]));
  });

  it.runIf(tiers.length > 0).each(tiers.map((t) => [t.id, t] as const))(
    'tier %s: existe desde el canal de la landing y su variante es la de config',
    (_id, t) => {
      const nodo = porId.get(t.productId);
      expect(
        nodo,
        `${t.productId} no es visible desde la Storefront API. ¿Está publicado al canal "Carmania Headless"? (con bundles, publicar desde el listado de productos)`,
      ).not.toBeNull();
      expect(nodo!.availableForSale, `${t.id} no está disponible para la venta`).toBe(true);

      const v = nodo!.variants.edges[0]?.node;
      expect(v, `${t.id} no tiene variantes`).toBeDefined();
      expect(v.id, `${t.id}: fallbackVariantId desactualizado`).toBe(t.fallbackVariantId);
      expect(v.availableForSale, `${t.id}: la variante no está disponible`).toBe(true);
    },
  );

  it.runIf(tiers.length > 0).each(tiers.map((t) => [t.id, t] as const))(
    'tier %s: el fallbackPrice es espejo del precio en Shopify',
    (_id, t) => {
      const v = porId.get(t.productId)?.variants.edges[0]?.node;
      if (!v) return; // ya falló arriba con un mensaje mejor
      expect(
        Number(v.price.amount),
        `${t.id}: en config ${t.fallbackPrice}, en Shopify ${v.price.amount}. Actualizá el fallback (y redeployá: los precios se congelan en el build)`,
      ).toBe(t.fallbackPrice);
    },
  );

  it.runIf(tiers.length > 0)('el productHandle resuelve al producto x1', async () => {
    const { product } = await storefront<{ product: { id: string } | null }>(HANDLE_QUERY, {
      handle: cfg.brand.productHandle,
    });
    const single = cfg.bundles.find((b) => b.id === 'single')!;
    expect(
      product,
      `getProduct('${cfg.brand.productHandle}') devuelve null — el hero cae al precio fallback en silencio`,
    ).not.toBeNull();
    expect(product!.id).toBe(single.productId);
  });

  it.runIf(tiers.length > 0)('el compareAtPrice del x1 es el tachado de config', () => {
    const single = cfg.bundles.find((b) => b.id === 'single')!;
    const v = porId.get(single.productId)?.variants.edges[0]?.node;
    if (!v) return;
    expect(v.compareAtPrice ? Number(v.compareAtPrice.amount) : null).toBe(single.fallbackCompare);
  });
});

// ── El combo (descuentos automáticos de Shopify) ──────────────────────────
const CART_QUERY = /* GraphQL */ `
  mutation Combo($lines: [CartLineInput!]!) {
    cartCreate(input: { lines: $lines }) {
      cart { cost { totalAmount { amount } } }
      userErrors { message }
    }
  }
`;

async function totalDe(tiers: UpsellTier[]): Promise<number> {
  const data = await storefront<{
    cartCreate: { cart: { cost: { totalAmount: { amount: string } } } | null; userErrors: { message: string }[] };
  }>(CART_QUERY, {
    lines: tiers.map((t) => ({ merchandiseId: t.fallbackVariantId, quantity: 1 })),
  });
  if (data.cartCreate.userErrors.length) {
    throw new Error(data.cartCreate.userErrors.map((e) => e.message).join('; '));
  }
  return Number(data.cartCreate.cart!.cost.totalAmount.amount);
}

// Cada par una sola vez: CROSS_SELLS tiene A→B y B→A, pero es el mismo combo.
const PARES = CROSS_SELLS.filter(
  (cs, i) => !CROSS_SELLS.slice(0, i).some((o) => o.triggers === cs.offers),
);

describe.runIf(configurado).each(PARES.map((cs) => [cs.name, cs] as const))(
  'Shopify · combo con %s',
  (_nombre, cs) => {
    const a = cs.triggers;
    const b = cs.offers;
    // Las esquinas: x1 y el pack más grande de cada lado. Si el descuento
    // quedara sólo sobre el x1 (o faltara un pack en "Comprá"/"Llevá"),
    // alguna de estas lo agarra.
    const casos: [string, UpsellTier[]][] = [
      [`${a[0].id} + ${b[0].id}`, [a[0], b[0]]],
      [`${a[0].id} + ${b.at(-1)!.id}`, [a[0], b.at(-1)!]],
      [`${a.at(-1)!.id} + ${b[0].id}`, [a.at(-1)!, b[0]]],
      [`${a.at(-1)!.id} + ${b.at(-1)!.id}`, [a.at(-1)!, b.at(-1)!]],
    ];

    it.each(casos)('%s: el total baja exactamente CROSS_SELL_DISCOUNT', async (_caso, lineas) => {
      const lista = lineas.reduce((acc, t) => acc + t.fallbackPrice, 0);
      expect(
        await totalDe(lineas),
        `El combo no descuenta $${CROSS_SELL_DISCOUNT}. ¿Cambiaron los descuentos "Combo …" en Shopify? (monto, productos de "Comprá"/"Llevá", o se combinan entre sí)`,
      ).toBe(lista - CROSS_SELL_DISCOUNT);
    });

    it('un solo producto, aunque sean dos líneas, no tiene combo', async () => {
      const lineas = [a[0], a.at(-1)!];
      expect(await totalDe(lineas)).toBe(lineas.reduce((acc, t) => acc + t.fallbackPrice, 0));
    });
  },
);

describe.runIf(configurado)('Shopify · combo de libros digitales', () => {
  it('si está a la venta, el precio y el tachado son los de lib/ebooks.ts', async (ctx) => {
    const { node } = await storefront<{
      node: { price: { amount: string }; compareAtPrice: { amount: string } | null } | null;
    }>(
      'query($id: ID!) { node(id: $id) { ... on ProductVariant { price { amount } compareAtPrice { amount } } } }',
      { id: EBOOK_COMBO.variantId },
    );
    // En borrador Shopify no lo devuelve y el carrito no lo ofrece: nada que comparar.
    if (!node) return ctx.skip();
    expect(Number(node.price.amount)).toBe(EBOOK_COMBO.price);
    expect(Number(node.compareAtPrice?.amount)).toBe(EBOOK_COMBO.compareAtPrice);
  });

  it('los libros solos: precio, variante y handle de lib/ebooks.ts', async (ctx) => {
    const { product } = await storefront<{
      product: { id: string; variants: { nodes: { id: string; price: { amount: string } }[] } } | null;
    }>(
      'query($h: String!) { product(handle: $h) { id variants(first: 1) { nodes { id price { amount } } } } }',
      { h: EBOOK_SOLO.handle },
    );
    if (!product) return ctx.skip();
    expect(product.id).toBe(EBOOK_SOLO.productId);
    expect(product.variants.nodes[0].id).toBe(EBOOK_SOLO.variantId);
    expect(Number(product.variants.nodes[0].price.amount)).toBe(EBOOK_SOLO.price);
  });
});
