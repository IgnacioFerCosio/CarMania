'use client';

/**
 * Estado global del carrito.
 *
 * Persistencia: el ID del carrito y NADA MÁS que el total de unidades. Las
 * líneas, los precios y los totales son siempre lo que devuelve Shopify —
 * nunca guardamos precios del lado del cliente, así no hay forma de que se
 * desincronicen.
 *
 * Por qué además el contador: rehidratar pide el carrito a Shopify, y ese
 * viaje arranca recién cuando montan los efectos. Medido en /parasol: la
 * página queda interactiva a los ~107 ms y la respuesta del carrito llega a
 * los ~1050 ms. En esa ventana el badge del navbar mostraba 0, o sea que en
 * cada cambio de página el carrito parecía vacío — se leía como que no
 * persistía. Guardar el número (no el contenido) deja el badge correcto desde
 * el primer frame y Shopify sigue siendo la única fuente de verdad para todo
 * lo demás.
 *
 * No hay cuenta de cliente logueada: el carrito vive en este navegador.
 */
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  addCartLine,
  createCart,
  getCart,
  removeCartLine,
  swapCartLine,
  updateCartAttributes,
  updateCartLineQuantity,
  type Cart,
} from '@/lib/cart';
import { atributosDeseados, difieren, visitaDelNavegador } from '@/lib/atribucion';
import { iniciarEmbudo, pasoEmbudo } from '@/lib/embudo';
import { getVariantsByIds, type BundleData, type VariantPrice } from '@/lib/shopify';
import { buildTiers, nextTierOf, type ResolvedTier } from '@/lib/tiers';
import { crossSellFor, type ResolvedCrossSell } from '@/lib/crossSell';
import {
  EBOOK_COMBO,
  ebookOfferFor,
  ebookVariantFor,
  isEbook,
  planLibros,
  type EbookOffer,
} from '@/lib/ebooks';
import { SHIPPING, showsDrafts } from '@/lib/config';
import { track } from '@/lib/tracking';
import { UPSELL_CHAIN, BRAND_SOPORTE } from '@/lib/landings/soporte';
import { CROSS_SELLS } from '@/lib/landings/crossSells';
import type { UpsellTier } from '@/lib/landings/types';

const STORAGE_KEY = 'carmania_cart_id';
/** Total de unidades, sólo para pintar el badge mientras responde Shopify. */
const COUNT_KEY = 'carmania_cart_count';
/** Dónde guardamos los parámetros de campaña de la visita. */
const UTM_KEY = 'carmania_utm';
/** Qué parámetros reenviamos al checkout. */
const UTM_RE = /^(utm_[a-z_]+|gclid|fbclid|ttclid)$/i;

type CartContextValue = {
  cart: Cart | null;
  tiers: ResolvedTier[];
  /** La venta cruzada que corresponde al carrito actual, o null. */
  crossSell: ResolvedCrossSell | null;
  /** Los libros digitales a mitad de precio, o null si no se pueden vender. */
  ebookOffer: EbookOffer | null;
  open: boolean;
  busy: boolean;
  error: string | null;
  /** Línea que el drawer debe resaltar (se apaga sola a los ~2 s). */
  highlightedLineId: string | null;
  /** Unidades en el carrito. Cae al valor guardado hasta que llega Shopify. */
  count: number;
  openCart: () => void;
  closeCart: () => void;
  addTier: (variantId: string) => Promise<void>;
  upgradeLine: (lineId: string, nextVariantId: string) => Promise<void>;
  removeLine: (lineId: string) => Promise<void>;
  checkout: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart tiene que usarse dentro de <CartProvider>');
  return ctx;
}

export function CartProvider({
  bundlesData,
  upsellChain = UPSELL_CHAIN,
  productName = BRAND_SOPORTE.tagline,
  children,
}: {
  bundlesData: Record<string, BundleData>;
  upsellChain?: readonly UpsellTier[];
  productName?: string;
  children: React.ReactNode;
}) {
  const [cart, setCart] = useState<Cart | null>(null);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [livePrices, setLivePrices] = useState<Record<string, VariantPrice>>();
  const [highlightedLineId, setHighlightedLineId] = useState<string | null>(null);
  // Arranca en null y lo llena un efecto: leer localStorage durante el render
  // rompe la hidratación, porque el servidor no puede saber ese número.
  const [storedCount, setStoredCount] = useState<number | null>(null);

  const highlightTimer = useRef<ReturnType<typeof setTimeout>>();

  // Precios del build como base; el refetch client-side los pisa cuando llega.
  const tiers = useMemo(
    () => buildTiers(bundlesData, livePrices, upsellChain),
    [bundlesData, livePrices, upsellChain],
  );

  const crossSell = useMemo(
    () =>
      cart
        ? crossSellFor(
            cart.lines.map((l) => l.merchandiseId),
            CROSS_SELLS,
            bundlesData,
            livePrices,
          )
        : null,
    [cart, bundlesData, livePrices],
  );

  const ebookOffer = useMemo(
    () =>
      cart
        ? ebookOfferFor(
            cart.lines.map((l) => l.merchandiseId),
            cart.total,
            SHIPPING.freeFrom,
            livePrices?.[EBOOK_COMBO.variantId],
            showsDrafts(),
          )
        : null,
    [cart, livePrices],
  );

  // ── Guardar los parámetros de campaña de la visita ────────────────────────
  // En la tienda nativa Shopify captura la atribución con sus propios scripts.
  // Acá, headless, el checkoutUrl que devuelve la Storefront API NO hereda los
  // UTM: si no los reenviamos, las órdenes aparecen como tráfico directo y las
  // campañas quedan sin atribuir.
  useEffect(() => {
    const entrantes = new URLSearchParams(window.location.search);
    const campaign: Record<string, string> = {};
    entrantes.forEach((v, k) => {
      if (UTM_RE.test(k)) campaign[k] = v;
    });
    // Sólo pisamos lo guardado si esta visita trae parámetros propios.
    if (Object.keys(campaign).length > 0) {
      try {
        sessionStorage.setItem(UTM_KEY, JSON.stringify(campaign));
      } catch {
        /* noop */
      }
    }
    // La visita (entrada y fuente) se anota en la primera página, aunque el
    // carrito se arme en otra: después el referrer ya es la propia landing.
    visitaDelNavegador();
  }, []);

  // ── Embudo propio: la visita y "vio los packs" de esta página ─────────────
  // Cada página monta su propio provider, así que esto corre una vez por página.
  useEffect(() => iniciarEmbudo(), []);

  // ── Rehidratar el carrito guardado ────────────────────────────────────────
  useEffect(() => {
    let cancelled = false;
    const stored = safeGet(STORAGE_KEY);
    if (!stored) return;

    // Antes del viaje a Shopify: el badge ya puede mostrar el número correcto.
    const n = Number(safeGet(COUNT_KEY));
    if (Number.isFinite(n) && n > 0) setStoredCount(n);

    getCart(stored)
      .then((c) => c && acomodarLibros(c))
      .then((c) => {
        if (cancelled) return;
        // null ⇒ el carrito venció o ya se compró. Se descarta y el próximo
        // "agregar" arranca uno nuevo.
        if (!c) {
          safeRemove(STORAGE_KEY);
          safeRemove(COUNT_KEY);
          setStoredCount(null);
        } else setCart(c);
      })
      .catch(() => {
        if (cancelled) return;
        // El carrito puede seguir existiendo y haber fallado la red. Se
        // conserva el ID; lo que se apaga es el número optimista, para no
        // dejar un badge que no se corresponde con nada que se pueda abrir.
        setStoredCount(null);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  // ── Espejo del contador en localStorage ───────────────────────────────────
  // Va acá y no en cada mutación: así cubre agregar, quitar y cambiar de pack
  // sin tener que acordarse en cada una.
  useEffect(() => {
    if (!cart) return;
    if (cart.totalQuantity > 0) safeSet(COUNT_KEY, String(cart.totalQuantity));
    else safeRemove(COUNT_KEY);
    setStoredCount(null); // ya hay carrito real: el número optimista sobra
  }, [cart]);

  // ── De qué landing sale la compra (lib/atribucion.ts) ────────────────────
  // Cada página monta su provider: cuando el carrito carga acá, se le anota
  // esta landing en segundo plano. Así, al tocar "Finalizar compra" ya la
  // tiene y el clic no espera nada. Si falla, la compra sigue igual (sólo se
  // pierde el dato para el panel). Sólo se pisan los atributos de esta
  // comparación: Shopify los reemplaza todos juntos.
  const attrsEnVuelo = useRef<string | null>(null);
  useEffect(() => {
    // Un carrito vacío no va a pagar: no vale un pedido a Shopify por página.
    if (!cart || cart.totalQuantity === 0) return;
    const visita = visitaDelNavegador();
    if (!visita) return;
    const deseados = atributosDeseados(visita, window.location.pathname);
    if (!difieren(cart.attributes, deseados)) return;
    const firma = cart.id + JSON.stringify(deseados);
    if (attrsEnVuelo.current === firma) return;
    attrsEnVuelo.current = firma;
    updateCartAttributes(cart.id, deseados)
      .then((c) =>
        // Sólo los atributos: si mientras tanto cambió una línea, ese carrito
        // es más nuevo que el que devolvió esta llamada.
        setCart((actual) => (actual && actual.id === c.id ? { ...actual, attributes: c.attributes } : actual)),
      )
      .catch(() => {
        /* sin el dato, la compra sigue igual */
      });
  }, [cart]);

  // ── Precios vivos: se piden al abrir el drawer ────────────────────────────
  // La página se prerenderiza en el build y Cloudflare no revalida, así que
  // los precios que llegan por props pueden estar viejos. El banner de upsell
  // tiene que anunciar el mismo número que después cobra el checkout.
  useEffect(() => {
    if (!open || livePrices) return;
    // Los libros van siempre: su card sólo aparece si Shopify los devuelve.
    const ids = [...tiers.map((t) => t.variantId), EBOOK_COMBO.variantId];

    let cancelled = false;
    getVariantsByIds(ids)
      .then((p) => {
        if (!cancelled) setLivePrices(p);
      })
      .catch(() => {
        /* nos quedamos con los precios del build */
      });

    return () => {
      cancelled = true;
    };
  }, [open, livePrices, tiers]);

  // ── Bloquear el scroll del body mientras el drawer está abierto ───────────
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  useEffect(() => {
    return () => clearTimeout(highlightTimer.current);
  }, []);

  const highlight = useCallback((lineId: string) => {
    setHighlightedLineId(lineId);
    clearTimeout(highlightTimer.current);
    highlightTimer.current = setTimeout(() => setHighlightedLineId(null), 2200);
  }, []);

  const openCart = useCallback(() => setOpen(true), []);
  const closeCart = useCallback(() => setOpen(false), []);

  /**
   * Agrega un bundle al carrito y abre el drawer.
   *
   * Si el producto YA está en el carrito hay dos caminos:
   *
   *  - No es el tier más alto ⇒ no se incrementa la cantidad. Dos "Soporte"
   *    sueltos salen $79.980 cuando el Pack x2 sale $59.985; en vez de
   *    dejarlo pagar de más, se abre el drawer resaltando la línea para que
   *    el banner de upsell ofrezca el combo que le conviene.
   *
   *  - Es el tier más alto (Pack x3) ⇒ sí se incrementa. Acá no hay ningún
   *    bundle mejor al que mandarlo, así que bloquear la segunda unidad sería
   *    un callejón sin salida: no habría forma de comprar 6 unidades.
   */
  const addTier = useCallback(
    async (pedida: string) => {
      if (busy) return;
      setError(null);

      let variantId = pedida;
      if (isEbook(pedida)) {
        // Los libros van una sola vez: si ya están, se muestran.
        const libros = cart?.lines.find((l) => isEbook(l.merchandiseId));
        if (libros) {
          setOpen(true);
          highlight(libros.id);
          return;
        }
        // Con otro producto en el carrito entran directo a mitad de precio.
        variantId = ebookVariantFor(cart?.lines.map((l) => l.merchandiseId) ?? []);
      }

      const existing = cart?.lines.find((l) => l.merchandiseId === variantId);
      if (existing) {
        const hasUpsell = nextTierOf(tiers, variantId) !== null;

        if (hasUpsell) {
          setOpen(true);
          highlight(existing.id);
          return;
        }

        setBusy(true);
        try {
          const next = await updateCartLineQuantity(
            cart!.id,
            existing.id,
            existing.quantity + 1,
          );
          setCart(next);
          setOpen(true);
          highlight(existing.id);

          const params = {
            content_ids: [variantId],
            content_name: existing.productTitle,
            value: existing.unitPrice,
            num_items: 1,
          };
          track.addToCart(params);
          pasoEmbudo('carrito', params.value);
          track.klaviyoAddedToCart(params);
        } catch (err) {
          console.error('[Cart] addTier(increment)', err);
          setError('No pudimos agregar el producto. Reintentá en un momento.');
          // Abrimos igual: el mensaje de error se muestra dentro del drawer.
          setOpen(true);
        } finally {
          setBusy(false);
        }
        return;
      }

      setBusy(true);
      try {
        const next = await acomodarLibros(
          cart
            ? await addCartLine(cart.id, variantId, 1)
            : await createCart(variantId, 1, atributosDe()),
        );

        setCart(next);
        safeSet(STORAGE_KEY, next.id);

        // Recién ahora abrimos: si abriésemos antes, el drawer aparecería
        // vacío y el producto entraría un segundo después.
        setOpen(true);

        const added = next.lines.find((l) => l.merchandiseId === variantId);
        if (added) highlight(added.id);

        const params = {
          content_ids: [variantId],
          content_name: added?.productTitle ?? productName,
          value: added?.lineTotal ?? 0,
          num_items: 1,
        };
        track.addToCart(params);
        pasoEmbudo('carrito', params.value);
        track.klaviyoAddedToCart(params);
      } catch (err) {
        console.error('[Cart] addTier', err);
        setError('No pudimos agregar el producto. Reintentá en un momento.');
        setOpen(true);
      } finally {
        setBusy(false);
      }
    },
    [busy, cart, highlight, tiers, productName],
  );

  /** El upsell: cambia el producto de la línea, no la cantidad. */
  const upgradeLine = useCallback(
    async (lineId: string, nextVariantId: string) => {
      if (!cart || busy) return;
      const source = cart.lines.find((l) => l.id === lineId);
      if (!source) return;

      setBusy(true);
      setError(null);
      try {
        // Si el tier destino YA está en otra línea, `cartLinesUpdate` con
        // merchandiseId no hace nada y encima devuelve un carrito con
        // totalQuantity 0. Hay que consolidar a mano: borrar la línea de
        // origen y sumarle su cantidad a la línea que ya existe.
        const target = cart.lines.find(
          (l) => l.merchandiseId === nextVariantId && l.id !== lineId,
        );

        let next: Cart;
        if (target) {
          await removeCartLine(cart.id, lineId);
          next = await updateCartLineQuantity(
            cart.id,
            target.id,
            target.quantity + source.quantity,
          );
        } else {
          next = await swapCartLine(
            cart.id,
            lineId,
            nextVariantId,
            source.quantity,
          );
        }
        setCart(next);

        const swapped = next.lines.find((l) => l.merchandiseId === nextVariantId);
        if (swapped) highlight(swapped.id);

        const params = {
          content_ids: [nextVariantId],
          content_name: swapped?.productTitle ?? productName,
          value: swapped?.lineTotal ?? 0,
          num_items: 1,
        };
        track.addToCart(params);
        pasoEmbudo('carrito', params.value);
        track.klaviyoAddedToCart(params);
      } catch (err) {
        console.error('[Cart] upgradeLine', err);
        setError('No pudimos actualizar el carrito. Reintentá en un momento.');
      } finally {
        setBusy(false);
      }
    },
    [cart, busy, highlight, productName],
  );

  const removeLine = useCallback(
    async (lineId: string) => {
      if (!cart || busy) return;
      setBusy(true);
      setError(null);
      try {
        const next = await acomodarLibros(await removeCartLine(cart.id, lineId));
        setCart(next);
      } catch (err) {
        console.error('[Cart] removeLine', err);
        setError('No pudimos quitar el producto. Reintentá en un momento.');
      } finally {
        setBusy(false);
      }
    },
    [cart, busy],
  );

  const checkout = useCallback(() => {
    if (!cart) return;
    const params = {
      content_ids: cart.lines.map((l) => l.merchandiseId),
      content_name: productName,
      value: cart.total,
      num_items: cart.totalQuantity,
    };
    track.initiateCheckout(params);
    pasoEmbudo('checkout', params.value);
    track.klaviyoStartedCheckout(params);
    window.location.href = withCampaignParams(cart.checkoutUrl);
  }, [cart, productName]);

  const value: CartContextValue = {
    cart,
    // Mientras Shopify no conteste, vale el número guardado.
    count: cart?.totalQuantity ?? storedCount ?? 0,
    tiers,
    crossSell,
    ebookOffer,
    open,
    busy,
    error,
    highlightedLineId,
    openCart,
    closeCart,
    addTier,
    upgradeLine,
    removeLine,
    checkout,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

/**
 * Deja los libros digitales al precio que corresponde (lib/ebooks.ts). Si algo
 * falla devuelve el carrito como quedó en Shopify: la compra sigue igual.
 */
async function acomodarLibros(cart: Cart): Promise<Cart> {
  const plan = planLibros(cart.lines);
  if (!plan) return cart;
  let actual = cart;
  try {
    for (const id of plan.remove) actual = await removeCartLine(actual.id, id);
    if (plan.swap) {
      actual = await swapCartLine(actual.id, plan.swap.lineId, plan.swap.variantId, 1);
    }
  } catch (err) {
    console.error('[Cart] acomodarLibros', err);
  }
  return actual;
}

/**
 * Le pega al checkoutUrl los parámetros de campaña de la visita. Shopify los
 * lee del querystring del checkout, así que con esto la orden queda atribuida
 * a la campaña que la trajo.
 */
function withCampaignParams(checkoutUrl: string): string {
  try {
    const guardados = sessionStorage.getItem(UTM_KEY);
    if (!guardados) return checkoutUrl;
    const campaign = JSON.parse(guardados) as Record<string, string>;

    const url = new URL(checkoutUrl);
    for (const [k, v] of Object.entries(campaign)) {
      // No pisamos nada que Shopify ya haya puesto en la URL.
      if (!url.searchParams.has(k)) url.searchParams.set(k, v);
    }
    return url.toString();
  } catch {
    // Ante cualquier problema, mejor ir al checkout sin atribución que no ir.
    return checkoutUrl;
  }
}

// localStorage puede tirar en navegación privada — nada de esto debe romper la UI.
function safeGet(k: string): string | null {
  try {
    return localStorage.getItem(k);
  } catch {
    return null;
  }
}
function safeSet(k: string, v: string) {
  try {
    localStorage.setItem(k, v);
  } catch {
    /* noop */
  }
}
function safeRemove(k: string) {
  try {
    localStorage.removeItem(k);
  } catch {
    /* noop */
  }
}

/** Los atributos de esta visita y esta página, para crear el carrito ya anotado. */
function atributosDe() {
  const visita = visitaDelNavegador();
  return visita ? atributosDeseados(visita, window.location.pathname) : [];
}
