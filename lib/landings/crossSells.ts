/**
 * Las ventas cruzadas del carrito, en un archivo aparte de `./index`.
 *
 * El carrito (`CartProvider`, `CartDrawer`) carga en TODAS las páginas e
 * importa sólo esto. Si importara `./index`, el JS del cliente arrastraría la
 * config entera de todas las landings (copy, reseñas, FAQ), incluidas las que
 * dan 404 en producción: más peso en cada página y el copy de un producto
 * sin lanzar legible en el bundle. Acá sólo entran soporte y parasol.
 */
import { SOPORTE } from './soporte';
import { PARASOL } from './parasol';
import type { CrossSell } from './types';

/**
 * Ventas cruzadas del carrito (ver `CrossSell` en ./types).
 *
 * Viven acá y no en cada landing porque cada una apunta a la OTRA: soporte
 * importando parasol y parasol importando soporte cerraría un ciclo.
 *
 * LA REGLA: soporte + parasol en el carrito, en el pack que sea, = el total
 * baja `CROSS_SELL_DISCOUNT`. Nada más. No importa el orden, ni los packs, ni
 * cuántas veces se agregue o saque algo.
 *
 * Shopify lo cumple con dos descuentos automáticos "Comprá X, llevá Y"
 * (Shopify → Descuentos, creados el 2026-09-28), 1 unidad por pedido y NO
 * combinables entre sí (si no, con ambos productos se descontarían los dos):
 *   · "Combo Soporte + Parasol" — cualquier soporte → cualquier parasol
 *   · "Combo Parasol + Soporte" — cualquier parasol → cualquier soporte
 * Los dos "cualquier" importan: si el descuento fuera sólo sobre el x1, subir
 * de pack lo rompería y el banner de pack prometería menos de lo que sube el
 * total. Así, cada producto conserva siempre su propio upsell.
 *
 * ⚠️ Los montos TIENEN que ser iguales. Con los dos productos se cumplen las
 * dos condiciones y Shopify aplica una sola, la que elige él (la más grande;
 * en empate, la que quiere). Con montos iguales da lo mismo cuál gane. Por
 * eso también el drawer muestra el combo como del par (franja y pie) y no en
 * la línea que Shopify eligió. El test de config lo hace cumplir.
 *
 * Si agregás un pack nuevo a una escalera, sumalo también a los dos
 * descuentos en Shopify (en "Comprá" de uno y en "Llevá" del otro).
 *
 * El soplador, el trabavolante, el inflador y el basurero no entran: todavía no están incorporados
 * como productos.
 *
 * TODO rompevidrios ↔ soporte: el plan es ofrecer uno con el otro, pero la
 * card del carrito siempre anuncia el combo, así que hace falta crear antes
 * los dos descuentos en Shopify (y que sean de `CROSS_SELL_DISCOUNT`, o
 * separar el monto por par). Ver docs/superpowers/specs/rompevidrios-assets.md.
 */
export const CROSS_SELL_DISCOUNT = 20000;

export const CROSS_SELLS: readonly CrossSell[] = [
  {
    triggers: SOPORTE.upsellChain,
    offers: PARASOL.upsellChain,
    discountAmount: CROSS_SELL_DISCOUNT,
    name: PARASOL.brand.tagline,
    pitch: 'Tu auto fresco aunque quede al sol.',
    image: PARASOL.bundles[0].image,
  },
  {
    triggers: PARASOL.upsellChain,
    offers: SOPORTE.upsellChain,
    discountAmount: CROSS_SELL_DISCOUNT,
    name: SOPORTE.brand.tagline,
    pitch: 'El celu firme y a la vista mientras manejás.',
    image: SOPORTE.bundles[0].image,
  },
];

/**
 * Variantes que entran en el combo (todos los niveles de las dos escaleras).
 * El carrito agrupa esas líneas en una caja cuando el combo está aplicado.
 * `fallbackVariantId` es la variante real: `check:shopify` lo verifica.
 */
export const COMBO_VARIANT_IDS: ReadonlySet<string> = new Set(
  CROSS_SELLS.flatMap((c) => [...c.triggers, ...c.offers].map((t) => t.fallbackVariantId)),
);

/** Cómo se llama el combo en el carrito (etiqueta de la caja del combo). */
export const CROSS_SELL_LABEL = 'Combo Soporte + Parasol';
