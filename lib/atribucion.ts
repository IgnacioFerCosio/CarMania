/**
 * De qué landing sale cada compra: atributos ocultos del carrito de Shopify.
 *
 * El carrito lleva estos atributos (el `_` adelante es la convención de
 * Shopify para datos internos; el comprador no los ve). Shopify los copia a la
 * orden (`customAttributes`) y el panel interno los lee para el embudo por
 * landing. No hay datos personales: un id de visita al azar, rutas y UTM.
 *
 *   _landing  la página donde se fue a pagar (la última con el carrito cargado)
 *   _entrada  la primera página de la visita
 *   _fuente   meta / tiktok / google / email / otro / directo
 *   _campana  utm_campaign, si vino
 *   _sid      id de la visita (por pestaña)
 *
 * No toca a los pixels: es aparte de `lib/tracking.ts`. Y no agrega demora al
 * botón de pagar: el provider actualiza los atributos en segundo plano cuando
 * carga el carrito, no en el clic.
 */

export type Atributo = { key: string; value: string };
export type Fuente = 'meta' | 'tiktok' | 'google' | 'email' | 'otro' | 'directo';
export type Visita = { sid: string; entrada: string; fuente: Fuente; campana: string };

const VISITA_KEY = 'carmania_visita';
/** El mismo que guarda los UTM para el checkout (CartProvider). */
const UTM_KEY = 'carmania_utm';
const HOST_PROPIO = /(^|\.)carmaniaoficial\.com$|^localhost$/;

/** '/Parasol/' → '/parasol'. La raíz queda '/'. */
export function rutaLanding(pathname: string): string {
  let r = (pathname || '/').split(/[?#]/)[0].toLowerCase().replace(/\/{2,}/g, '/');
  if (r.length > 1) r = r.replace(/\/+$/, '');
  return (r || '/').slice(0, 100);
}

/** De dónde vino la visita: los UTM y los click ids mandan; si no hay, el referrer. */
export function fuenteDe(params: Record<string, string>, referrer: string): Fuente {
  const p = Object.fromEntries(Object.entries(params).map(([k, v]) => [k.toLowerCase(), String(v).toLowerCase()]));
  const src = p.utm_source || '';
  if (src) {
    if (/facebook|instagram|meta|^fb$|^ig$|^an$|messenger/.test(src)) return 'meta';
    if (/tiktok/.test(src)) return 'tiktok';
    if (/google|youtube/.test(src)) return 'google';
    if (/klaviyo|email|mail|newsletter/.test(src)) return 'email';
    return 'otro';
  }
  if (p.fbclid) return 'meta';
  if (p.ttclid) return 'tiktok';
  if (p.gclid) return 'google';
  let host = '';
  try {
    host = referrer ? new URL(referrer).hostname.toLowerCase() : '';
  } catch {
    host = '';
  }
  if (!host || HOST_PROPIO.test(host)) return 'directo';
  if (/(^|\.)(facebook|instagram|fb|messenger)\.(com|me)$/.test(host)) return 'meta';
  if (/(^|\.)tiktok\.com$/.test(host)) return 'tiktok';
  if (/(^|\.)google\.|(^|\.)youtube\.com$/.test(host)) return 'google';
  return 'otro';
}

const tieneCampana = (p: Record<string, string>) => Object.keys(p).some((k) => /^(utm_[a-z_]+|gclid|fbclid|ttclid)$/i.test(k));

/**
 * La visita de esta pestaña. La primera página la crea (id, entrada, fuente);
 * si después llega otra página con UTM propios (otro anuncio en la misma
 * pestaña), se actualizan fuente y campaña, no la entrada.
 */
export function visitaActual(
  url: string,
  referrer: string,
  store: Pick<Storage, 'getItem' | 'setItem'>,
  nuevoId: () => string,
): Visita {
  const u = new URL(url);
  const params: Record<string, string> = {};
  u.searchParams.forEach((v, k) => (params[k] = v));
  let visita: Visita | null = null;
  try {
    visita = JSON.parse(store.getItem(VISITA_KEY) || 'null');
  } catch {
    visita = null;
  }
  const traeCampana = tieneCampana(params);
  if (!visita || !visita.sid) {
    let guardados: Record<string, string> = {};
    try {
      guardados = JSON.parse(store.getItem(UTM_KEY) || '{}');
    } catch {
      guardados = {};
    }
    const p = traeCampana ? params : guardados;
    visita = { sid: nuevoId(), entrada: rutaLanding(u.pathname), fuente: fuenteDe(p, referrer), campana: (p.utm_campaign || '').slice(0, 100) };
  } else if (traeCampana) {
    visita = { ...visita, fuente: fuenteDe(params, ''), campana: (params.utm_campaign || '').slice(0, 100) };
  } else return visita;
  try {
    store.setItem(VISITA_KEY, JSON.stringify(visita));
  } catch {
    /* navegación privada: la visita vive sólo en memoria */
  }
  return visita;
}

export function atributosDeseados(visita: Visita, pathname: string): Atributo[] {
  const a: Atributo[] = [
    { key: '_landing', value: rutaLanding(pathname) },
    { key: '_entrada', value: visita.entrada },
    { key: '_fuente', value: visita.fuente },
    { key: '_sid', value: visita.sid },
  ];
  if (visita.campana) a.push({ key: '_campana', value: visita.campana });
  return a;
}

/** ¿Hay que actualizar el carrito? Compara sólo nuestros atributos. */
export function difieren(actuales: Atributo[] | undefined, deseados: Atributo[]): boolean {
  const m = new Map((actuales ?? []).filter((a) => a.key.startsWith('_')).map((a) => [a.key, a.value]));
  if (m.size !== deseados.length) return true;
  return deseados.some((d) => m.get(d.key) !== d.value);
}

/** Para el navegador: la visita con sessionStorage, o en memoria si no se puede. */
let enMemoria: Visita | null = null;
export function visitaDelNavegador(): Visita | null {
  if (typeof window === 'undefined') return null;
  const id = () =>
    typeof crypto !== 'undefined' && 'randomUUID' in crypto
      ? crypto.randomUUID().replace(/-/g, '').slice(0, 16)
      : Math.random().toString(36).slice(2, 18);
  try {
    return (enMemoria = visitaActual(window.location.href, document.referrer, window.sessionStorage, id));
  } catch {
    // sessionStorage bloqueado: una visita por carga de página.
    return (enMemoria ??= { sid: id(), entrada: rutaLanding(window.location.pathname), fuente: fuenteDe({}, document.referrer), campana: '' });
  }
}
