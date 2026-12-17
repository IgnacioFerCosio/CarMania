/**
 * La unión de las escaleras de upsell de todas las landings.
 *
 * El carrito persiste entre páginas (un solo `carmania_cart_id` en
 * localStorage), así que el drawer tiene que poder resolver el tier de
 * cualquier producto, no sólo el de la landing que se está mirando. Con la
 * chain de una sola landing, una línea del otro producto cae en
 * `tierOf() → null` y pierde su banner de upsell.
 */
import { SOPORTE } from './soporte';
import { PARASOL } from './parasol';
import { SOPLADOR } from './soplador';
import { TORNADO } from './tornado';
import { TRABAVOLANTE } from './trabavolante';
import { INFLADOR } from './inflador';
import { BASURERO } from './basurero';
import { ROMPEVIDRIOS_UPSELL_CHAIN } from './rompevidrios.bundles';
import type { UpsellTier } from './types';

export const ALL_UPSELL_CHAINS: readonly UpsellTier[] = [
  ...SOPORTE.upsellChain,
  ...PARASOL.upsellChain,
  ...SOPLADOR.upsellChain,
  ...TORNADO.upsellChain,
  ...TRABAVOLANTE.upsellChain,
  ...INFLADOR.upsellChain,
  ...BASURERO.upsellChain,
  // Arranca en 2 unidades (no hay pack de 1). Va última: si quedara detrás
  // de una escalera que termina en 1 unidad, `nextTierOf` la ofrecería como
  // upsell de esa. El test de config lo vigila.
  ...ROMPEVIDRIOS_UPSELL_CHAIN,
];

// Las ventas cruzadas viven en ./crossSells (el carrito las importa de ahí,
// sin arrastrar las configs de todas las landings al JS del cliente).
export { CROSS_SELL_DISCOUNT, CROSS_SELLS, COMBO_VARIANT_IDS, CROSS_SELL_LABEL } from './crossSells';
