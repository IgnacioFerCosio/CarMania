/**
 * De qué landing sale cada compra (`lib/atribucion.ts`).
 *
 * Lo que protege: que la orden de Shopify llegue al panel con la landing, la
 * entrada y la fuente correctas, sin datos personales, y que el carrito no se
 * actualice de más (cada actualización es un viaje a Shopify).
 */
import { describe, it, expect } from 'vitest';
import { atributosDeseados, difieren, fuenteDe, rutaLanding, visitaActual } from '@/lib/atribucion';

function memoria() {
  const m = new Map<string, string>();
  return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v), m };
}
let n = 0;
const id = () => `sid${++n}`;

describe('rutaLanding', () => {
  it('normaliza la ruta', () => {
    expect(rutaLanding('/Parasol/')).toBe('/parasol');
    expect(rutaLanding('/')).toBe('/');
    expect(rutaLanding('')).toBe('/');
    expect(rutaLanding('/llavero-rescate?x=1')).toBe('/llavero-rescate');
  });
});

describe('fuenteDe', () => {
  it('los UTM mandan', () => {
    expect(fuenteDe({ utm_source: 'facebook' }, '')).toBe('meta');
    expect(fuenteDe({ utm_source: 'ig' }, '')).toBe('meta');
    expect(fuenteDe({ utm_source: 'TikTok' }, 'https://www.facebook.com/')).toBe('tiktok');
    expect(fuenteDe({ utm_source: 'klaviyo' }, '')).toBe('email');
    expect(fuenteDe({ utm_source: 'whatsapp' }, '')).toBe('otro');
  });
  it('sin UTM: click ids y después el referrer', () => {
    expect(fuenteDe({ fbclid: 'x' }, '')).toBe('meta');
    expect(fuenteDe({ ttclid: 'x' }, '')).toBe('tiktok');
    expect(fuenteDe({}, 'https://l.instagram.com/')).toBe('meta');
    expect(fuenteDe({}, 'https://www.google.com.ar/')).toBe('google');
    expect(fuenteDe({}, 'https://oferta.carmaniaoficial.com/parasol')).toBe('directo');
    expect(fuenteDe({}, '')).toBe('directo');
    expect(fuenteDe({}, 'https://otro.sitio/')).toBe('otro');
  });
});

describe('visitaActual', () => {
  it('la primera página crea la visita y las siguientes la conservan', () => {
    const s = memoria();
    const a = visitaActual('https://oferta.carmaniaoficial.com/parasol?utm_source=fb&utm_campaign=parasol-abo', '', s, id);
    expect(a).toMatchObject({ entrada: '/parasol', fuente: 'meta', campana: 'parasol-abo' });
    const b = visitaActual('https://oferta.carmaniaoficial.com/', 'https://oferta.carmaniaoficial.com/parasol', s, id);
    expect(b).toEqual(a);
  });
  it('otro anuncio en la misma pestaña cambia la fuente, no la entrada', () => {
    const s = memoria();
    const a = visitaActual('https://oferta.carmaniaoficial.com/', '', s, id);
    expect(a.fuente).toBe('directo');
    const b = visitaActual('https://oferta.carmaniaoficial.com/parasol?ttclid=1', '', s, id);
    expect(b).toMatchObject({ sid: a.sid, entrada: '/', fuente: 'tiktok' });
  });
  it('usa los UTM que ya guardó el carrito si esta página no trae', () => {
    const s = memoria();
    s.setItem('carmania_utm', JSON.stringify({ utm_source: 'tiktok', utm_campaign: 'x' }));
    expect(visitaActual('https://oferta.carmaniaoficial.com/', '', s, id)).toMatchObject({ fuente: 'tiktok', campana: 'x' });
  });
});

describe('atributos del carrito', () => {
  const visita = { sid: 'abc', entrada: '/', fuente: 'meta' as const, campana: '' };
  it('van con _ adelante y sin campaña vacía', () => {
    expect(atributosDeseados(visita, '/Parasol')).toEqual([
      { key: '_landing', value: '/parasol' },
      { key: '_entrada', value: '/' },
      { key: '_fuente', value: 'meta' },
      { key: '_sid', value: 'abc' },
    ]);
  });
  it('sólo se actualiza el carrito si cambió algo', () => {
    const d = atributosDeseados(visita, '/parasol');
    expect(difieren(undefined, d)).toBe(true);
    expect(difieren(d, d)).toBe(false);
    expect(difieren([...d].reverse(), d)).toBe(false);
    expect(difieren(d, atributosDeseados(visita, '/'))).toBe(true);
    expect(difieren([...d, { key: '_campana', value: 'vieja' }], d)).toBe(true);
    // Atributos de otros (sin _) no cuentan.
    expect(difieren([...d, { key: 'nota', value: 'x' }], d)).toBe(false);
  });
});
