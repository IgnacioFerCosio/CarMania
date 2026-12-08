/**
 * Beacon del embudo (ver `lib/embudo.ts`): guarda cada paso en Workers
 * Analytics Engine, que el panel lee y resume cada hora.
 *
 * El dataset va bindeado al proyecto de Pages como `EMBUDO` (Settings →
 * Bindings → Analytics Engine, sólo Production). Sin el binding, fuera del
 * dominio de producción o con un bot, no guarda nada.
 *
 * Responde siempre 204, sin cuerpo: la página nunca espera ni lee la
 * respuesta. El header `x-embudo` dice si guardó (`on`) o no (`off`), para
 * verificar después de un deploy sin mirar el panel.
 */
import { dispositivoDe, esBot, eventoValido } from '@/lib/embudo';

export const runtime = 'edge';

const HOST_PROD = 'oferta.carmaniaoficial.com';

type AnalyticsEngine = {
  writeDataPoint(p: { indexes?: string[]; blobs?: string[]; doubles?: number[] }): void;
};

type Contexto = { env?: Record<string, unknown>; cf?: { country?: string } };

/** next-on-pages deja los bindings y `cf` en el contexto del request (los bindings también en process.env). */
const contexto = () =>
  (globalThis as Record<symbol, Contexto | undefined>)[Symbol.for('__cloudflare-request-context__')];

function dataset(): AnalyticsEngine | null {
  const b = contexto()?.env?.EMBUDO ?? (process.env as Record<string, unknown>).EMBUDO;
  return b && typeof (b as AnalyticsEngine).writeDataPoint === 'function' ? (b as AnalyticsEngine) : null;
}

const respuesta = (guardo: boolean) =>
  new Response(null, { status: 204, headers: { 'x-embudo': guardo ? 'on' : 'off', 'cache-control': 'no-store' } });

export async function POST(req: Request) {
  try {
    const ds = dataset();
    if (!ds || new URL(req.url).hostname !== HOST_PROD) return respuesta(false);
    const ua = req.headers.get('user-agent') || '';
    if (esBot(ua) || /prefetch|prerender/i.test(req.headers.get('sec-purpose') || req.headers.get('purpose') || '')) {
      return respuesta(false);
    }
    const texto = await req.text();
    if (texto.length > 1000) return respuesta(false);
    const ev = eventoValido(JSON.parse(texto));
    if (!ev) return respuesta(false);
    const pais = contexto()?.cf?.country || (req as Request & { cf?: { country?: string } }).cf?.country || '';
    ds.writeDataPoint({
      indexes: [ev.sid],
      // El orden importa: el panel lee blob1..blob6 por posición.
      blobs: [ev.paso, ev.landing, ev.fuente, ev.campana, dispositivoDe(ua), pais],
      doubles: [ev.valor],
    });
    return respuesta(true);
  } catch {
    return respuesta(false);
  }
}
