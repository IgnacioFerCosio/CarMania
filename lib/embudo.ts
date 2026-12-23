/**
 * Embudo propio por sesión: el beacon de `/api/e`.
 *
 * Cada pestaña (la misma visita de `lib/atribucion.ts`, con su `sid`) avisa
 * cada paso UNA sola vez por landing, así el panel saca tasas y no cuentas de
 * eventos:
 *
 *   visita    entró a la landing (recién cuando la pestaña está a la vista:
 *             descarta el prefetch del navegador de Instagram y las pestañas
 *             que nunca se abrieron)
 *   packs     la sección de packs (`#pricing`) entró en pantalla
 *   carrito   agregó algo al carrito en esta landing
 *   checkout  tocó "Finalizar compra" en esta landing
 *
 * El endpoint lo guarda en Workers Analytics Engine y el panel lo resume cada
 * hora. No va nada personal: el id al azar de la visita, la ruta, la fuente y
 * la campaña. La compra no pasa por acá: sale de los pedidos de Shopify con el
 * atributo `_landing` del carrito.
 *
 * Es aparte de los pixels (`lib/tracking.ts` sólo lo llama) y no demora nada:
 * `sendBeacon` sale en segundo plano y sobrevive al redirect del checkout.
 */
import { rutaLanding, visitaDelNavegador, type Fuente, type Visita } from './atribucion';

export const PASOS = ['visita', 'packs', 'carrito', 'checkout'] as const;
export type Paso = (typeof PASOS)[number];

/**
 * Las landings que cuentan. La guía de instalación no (no es una página de
 * venta) ni ninguna ruta que no esté acá: el endpoint no guarda cualquier
 * string. `tests/unit/embudo.test.ts` vigila que estén todas las de `app/`.
 */
export const LANDINGS_EMBUDO = [
  '/',
  '/tienda',
  '/parasol',
  '/soplador',
  '/soplador-tornado',
  '/trabavolante',
  '/llavero-rescate',
  '/basurero',
  '/inflador',
  '/libros',
] as const;

const FUENTES: readonly Fuente[] = ['meta', 'tiktok', 'google', 'email', 'otro', 'directo'];
const SID_RE = /^[a-z0-9]{8,32}$/;

export type Evento = {
  paso: Paso;
  sid: string;
  landing: string;
  fuente: Fuente;
  campana: string;
  valor: number;
};

/** Lo que manda el navegador, validado. `null` = no se guarda. */
export function eventoValido(x: unknown): Evento | null {
  if (!x || typeof x !== 'object') return null;
  const o = x as Record<string, unknown>;
  const paso = o.p;
  const sid = o.s;
  const landing = o.l;
  const fuente = o.f;
  if (typeof paso !== 'string' || !(PASOS as readonly string[]).includes(paso)) return null;
  if (typeof sid !== 'string' || !SID_RE.test(sid)) return null;
  if (typeof landing !== 'string' || !(LANDINGS_EMBUDO as readonly string[]).includes(landing)) return null;
  if (typeof fuente !== 'string' || !(FUENTES as readonly string[]).includes(fuente as Fuente)) return null;
  const campana = typeof o.c === 'string' ? o.c.slice(0, 100) : '';
  const v = typeof o.v === 'number' && Number.isFinite(o.v) ? o.v : 0;
  return { paso: paso as Paso, sid, landing, fuente: fuente as Fuente, campana, valor: Math.min(Math.max(v, 0), 1e8) };
}

/** Bots, previsualizadores de links y navegadores sin cabeza. */
export function esBot(ua: string): boolean {
  return !ua || /bot|crawl|spider|slurp|facebookexternalhit|facebookcatalog|whatsapp|telegram|preview|headless|lighthouse|pagespeed|gtmetrix|pingdom|monitor|curl|wget|python|node-fetch|axios/i.test(ua);
}

export function dispositivoDe(ua: string): 'mobile' | 'tablet' | 'desktop' {
  if (/ipad|tablet/i.test(ua)) return 'tablet';
  if (/mobi|android|iphone/i.test(ua)) return 'mobile';
  return 'desktop';
}

// ── Navegador ───────────────────────────────────────────────────────────────

const INTERNO_KEY = 'carmania_interno';
const PASO_KEY = 'carmania_embudo';

/** `?interno=1` marca este navegador (Ignacio, el socio) para no contarlo; `?interno=0` lo desmarca. */
function esInterno(): boolean {
  try {
    const q = new URLSearchParams(window.location.search).get('interno');
    if (q === '1') localStorage.setItem(INTERNO_KEY, '1');
    if (q === '0') localStorage.removeItem(INTERNO_KEY);
    return localStorage.getItem(INTERNO_KEY) === '1';
  } catch {
    return false;
  }
}

/** Pasos ya mandados en esta pestaña (sessionStorage; si está bloqueado, en memoria). */
const mandadosEnMemoria = new Set<string>();
function yaMandado(clave: string): boolean {
  try {
    return mandadosEnMemoria.has(clave) || sessionStorage.getItem(`${PASO_KEY}:${clave}`) === '1';
  } catch {
    return mandadosEnMemoria.has(clave);
  }
}
function marcar(clave: string) {
  mandadosEnMemoria.add(clave);
  try {
    sessionStorage.setItem(`${PASO_KEY}:${clave}`, '1');
  } catch {
    /* navegación privada: queda en memoria */
  }
}

function enviar(paso: Paso, visita: Visita, landing: string, valor: number) {
  const cuerpo = JSON.stringify({ p: paso, s: visita.sid, l: landing, f: visita.fuente, c: visita.campana, v: Math.round(valor) });
  try {
    // text/plain: mismo origen y sin preflight. sendBeacon no se corta con el redirect.
    if (navigator.sendBeacon?.('/api/e', new Blob([cuerpo], { type: 'text/plain' }))) return;
    void fetch('/api/e', { method: 'POST', body: cuerpo, keepalive: true }).catch(() => {});
  } catch {
    /* el embudo nunca rompe la página */
  }
}

function landingActual(): string | null {
  if (typeof window === 'undefined') return null;
  const l = rutaLanding(window.location.pathname);
  return (LANDINGS_EMBUDO as readonly string[]).includes(l) ? l : null;
}

/**
 * Anota un paso de esta landing (una vez por pestaña). Carrito y checkout
 * aseguran antes la visita (y el checkout, el carrito), así el embudo de cada
 * landing nunca tiene más carritos que visitas.
 */
export function pasoEmbudo(paso: Paso, valor = 0): void {
  const landing = landingActual();
  if (!landing || esInterno()) return;
  const visita = visitaDelNavegador();
  if (!visita) return;
  const previos: Paso[] = paso === 'checkout' ? ['visita', 'carrito'] : paso === 'visita' ? [] : ['visita'];
  for (const p of [...previos, paso]) {
    const clave = `${landing}:${p}`;
    if (yaMandado(clave)) continue;
    marcar(clave);
    enviar(p, visita, landing, p === paso ? valor : 0);
  }
}

/**
 * Para el mount de cada página: la visita (cuando la pestaña está a la vista)
 * y "vio los packs" la primera vez que `#pricing` entra en pantalla.
 * Devuelve la limpieza para el efecto.
 */
export function iniciarEmbudo(): () => void {
  const landing = landingActual();
  if (!landing) return () => {};
  const limpiezas: Array<() => void> = [];

  if (document.visibilityState === 'visible') pasoEmbudo('visita');
  else {
    const alVer = () => {
      if (document.visibilityState !== 'visible') return;
      document.removeEventListener('visibilitychange', alVer);
      pasoEmbudo('visita');
    };
    document.addEventListener('visibilitychange', alVer);
    limpiezas.push(() => document.removeEventListener('visibilitychange', alVer));
  }

  const packs = document.getElementById('pricing');
  if (packs && typeof IntersectionObserver !== 'undefined') {
    const io = new IntersectionObserver(
      (entradas) => {
        if (!entradas.some((e) => e.isIntersecting) || document.visibilityState !== 'visible') return;
        io.disconnect();
        pasoEmbudo('packs');
      },
      // Que se vea de verdad: un cuarto de pantalla adentro, no un borde.
      { rootMargin: '0px 0px -25% 0px' },
    );
    io.observe(packs);
    limpiezas.push(() => io.disconnect());
  }

  return () => limpiezas.forEach((f) => f());
}
