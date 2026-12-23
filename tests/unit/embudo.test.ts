/**
 * El beacon del embudo (`lib/embudo.ts` y `app/api/e/route.ts`).
 *
 * Lo que protege: que el endpoint guarde sólo pasos válidos de landings
 * conocidas (nada de strings libres ni datos personales), que cada paso salga
 * una sola vez por pestaña y landing (si no, el panel cuenta eventos y no
 * sesiones), que el embudo de una landing nunca tenga más carritos que visitas,
 * y que no se cuenten bots ni los navegadores marcados como internos.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { LANDINGS_EMBUDO, dispositivoDe, esBot, eventoValido, pasoEmbudo } from '@/lib/embudo';
import { POST } from '@/app/api/e/route';

const valido = { p: 'carrito', s: 'abc123def456', l: '/parasol', f: 'meta', c: 'bf-2026', v: 45990 };
const UA_IPHONE =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1';

describe('eventoValido', () => {
  it('acepta un paso bien formado', () => {
    expect(eventoValido(valido)).toEqual({
      paso: 'carrito',
      sid: 'abc123def456',
      landing: '/parasol',
      fuente: 'meta',
      campana: 'bf-2026',
      valor: 45990,
    });
  });

  it('rechaza pasos, rutas, fuentes o ids que no conoce', () => {
    expect(eventoValido({ ...valido, p: 'compra' })).toBeNull();
    expect(eventoValido({ ...valido, l: '/soporte/instalacion' })).toBeNull();
    expect(eventoValido({ ...valido, l: '/<script>' })).toBeNull();
    expect(eventoValido({ ...valido, f: 'twitter' })).toBeNull();
    expect(eventoValido({ ...valido, s: 'mail@x.com' })).toBeNull();
    expect(eventoValido(null)).toBeNull();
    expect(eventoValido('hola')).toBeNull();
  });

  it('acota campaña y valor', () => {
    const e = eventoValido({ ...valido, c: 'x'.repeat(300), v: -5 })!;
    expect(e.campana).toHaveLength(100);
    expect(e.valor).toBe(0);
    expect(eventoValido({ ...valido, v: 'mucho' })!.valor).toBe(0);
  });
});

describe('LANDINGS_EMBUDO', () => {
  it('son todas las páginas de venta de app/ (sin las guías de instalación ni las de los ebooks)', () => {
    const paginas: string[] = [];
    const buscar = (dir: string, ruta: string[]) => {
      const nombres = readdirSync(dir);
      if (nombres.includes('page.tsx')) paginas.push('/' + ruta.join('/'));
      for (const n of nombres) {
        const sub = join(dir, n);
        if (n.startsWith('_') || n.startsWith('.') || n === 'api' || !statSync(sub).isDirectory()) continue;
        buscar(sub, /^\(.*\)$/.test(n) ? ruta : [...ruta, n]);
      }
    };
    buscar(join(process.cwd(), 'app'), []);
    const venta = paginas.filter((p) => !p.includes('instalacion') && !p.startsWith('/guias/')).sort();
    expect([...LANDINGS_EMBUDO].sort()).toEqual(venta);
  });
});

describe('esBot / dispositivoDe', () => {
  it('filtra bots y previsualizadores', () => {
    expect(esBot('')).toBe(true);
    expect(esBot('facebookexternalhit/1.1')).toBe(true);
    expect(esBot('Mozilla/5.0 (compatible; Googlebot/2.1)')).toBe(true);
    expect(esBot('Mozilla/5.0 HeadlessChrome/120')).toBe(true);
    expect(esBot(UA_IPHONE)).toBe(false);
    // El navegador de Instagram es un cliente real.
    expect(esBot(UA_IPHONE + ' Instagram 300.0.0')).toBe(false);
  });

  it('clasifica el dispositivo', () => {
    expect(dispositivoDe(UA_IPHONE)).toBe('mobile');
    expect(dispositivoDe('Mozilla/5.0 (Linux; Android 14; SM-A546E) Mobile')).toBe('mobile');
    expect(dispositivoDe('Mozilla/5.0 (iPad; CPU OS 17_0 like Mac OS X)')).toBe('tablet');
    expect(dispositivoDe('Mozilla/5.0 (Windows NT 10.0; Win64; x64)')).toBe('desktop');
  });
});

// ── Navegador simulado ──────────────────────────────────────────────────────

function almacen() {
  const m = new Map<string, string>();
  return {
    getItem: (k: string) => m.get(k) ?? null,
    setItem: (k: string, v: string) => void m.set(k, v),
    removeItem: (k: string) => void m.delete(k),
    m,
  };
}

let enviados: Array<Record<string, unknown>>;
function navegador(url: string) {
  enviados = [];
  const u = new URL(url);
  vi.stubGlobal('window', { location: { href: url, pathname: u.pathname, search: u.search } });
  vi.stubGlobal('document', { referrer: '', visibilityState: 'visible' });
  vi.stubGlobal('sessionStorage', almacen());
  vi.stubGlobal('localStorage', almacen());
  vi.stubGlobal('navigator', {
    sendBeacon: (_url: string, blob: Blob) => {
      void blob.text().then((t) => enviados.push(JSON.parse(t)));
      return true;
    },
  });
  // visitaDelNavegador() usa window.sessionStorage.
  (window as unknown as Record<string, unknown>).sessionStorage = sessionStorage;
}
const pasos = async () => {
  await new Promise((r) => setTimeout(r, 0));
  return enviados.map((e) => `${e.l} ${e.p}`);
};

describe('pasoEmbudo', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('cada paso sale una vez por pestaña y landing', async () => {
    navegador('https://oferta.carmaniaoficial.com/parasol?utm_source=facebook&utm_campaign=bf');
    pasoEmbudo('visita');
    pasoEmbudo('visita');
    pasoEmbudo('carrito', 45990);
    pasoEmbudo('carrito', 45990);
    expect(await pasos()).toEqual(['/parasol visita', '/parasol carrito']);
    expect(enviados[1]).toMatchObject({ f: 'meta', c: 'bf', v: 45990 });
  });

  it('el checkout asegura la visita y el carrito de esa landing', async () => {
    navegador('https://oferta.carmaniaoficial.com/');
    pasoEmbudo('checkout', 80000);
    expect(await pasos()).toEqual(['/ visita', '/ carrito', '/ checkout']);
    expect(enviados.map((e) => e.v)).toEqual([0, 0, 80000]);
  });

  it('no cuenta la guía de instalación ni a un navegador interno', async () => {
    navegador('https://oferta.carmaniaoficial.com/soporte/instalacion');
    pasoEmbudo('visita');
    expect(await pasos()).toEqual([]);

    navegador('https://oferta.carmaniaoficial.com/?interno=1');
    pasoEmbudo('visita');
    expect(await pasos()).toEqual([]);
    expect(localStorage.getItem('carmania_interno')).toBe('1');
  });
});

// ── Endpoint ────────────────────────────────────────────────────────────────

describe('POST /api/e', () => {
  const CTX = Symbol.for('__cloudflare-request-context__');
  let puntos: unknown[];
  beforeEach(() => {
    puntos = [];
    (globalThis as Record<symbol, unknown>)[CTX] = { env: { EMBUDO: { writeDataPoint: (p: unknown) => puntos.push(p) } } };
  });
  afterEach(() => delete (globalThis as Record<symbol, unknown>)[CTX]);

  const pedir = (cuerpo: unknown, host = 'oferta.carmaniaoficial.com', ua = UA_IPHONE) =>
    POST(
      new Request(`https://${host}/api/e`, {
        method: 'POST',
        body: typeof cuerpo === 'string' ? cuerpo : JSON.stringify(cuerpo),
        headers: { 'user-agent': ua },
      }),
    );

  it('guarda un paso válido en producción', async () => {
    const r = await pedir(valido);
    expect(r.status).toBe(204);
    expect(r.headers.get('x-embudo')).toBe('on');
    expect(puntos).toEqual([
      { indexes: ['abc123def456'], blobs: ['carrito', '/parasol', 'meta', 'bf-2026', 'mobile', ''], doubles: [45990] },
    ]);
  });

  it('no guarda en previews, con bots, basura o sin binding', async () => {
    expect((await pedir(valido, 'feat-x.carmania-landing.pages.dev')).headers.get('x-embudo')).toBe('off');
    expect((await pedir(valido, undefined, 'facebookexternalhit/1.1')).headers.get('x-embudo')).toBe('off');
    expect((await pedir('{no es json')).headers.get('x-embudo')).toBe('off');
    expect((await pedir({ ...valido, l: '/admin' })).headers.get('x-embudo')).toBe('off');
    delete (globalThis as Record<symbol, unknown>)[CTX];
    const r = await pedir(valido);
    expect(r.status).toBe(204);
    expect(r.headers.get('x-embudo')).toBe('off');
    expect(puntos).toEqual([]);
  });
});
