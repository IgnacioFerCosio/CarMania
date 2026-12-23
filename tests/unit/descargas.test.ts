/** La página de descarga de los libros (`lib/guias/descargas.ts`). */
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { LIBROS, claveDe, linkDescarga, linkPdf } from '@/lib/guias/descargas';

describe('descargas de los libros', () => {
  it('lee la clave del link y descarta lo que no lo es', () => {
    expect(claveDe('#abcd1234abcd1234')).toBe('abcd1234abcd1234');
    for (const mala of ['', '#', '#corta', '#../../otra/ruta/cualquiera', '#ABCD1234ABCD1234']) {
      expect(claveDe(mala)).toBeNull();
    }
  });

  it('cada libro arma su propio PDF', () => {
    const links = LIBROS.map((l) => linkPdf(l, 'abcd1234abcd1234'));
    expect(new Set(links).size).toBe(3);
    links.forEach((l) => expect(l).toMatch(/-abcd1234abcd1234\.pdf$/));
  });

  it('el botón pide la descarga propia, no el archivo de Shopify', () => {
    expect(linkDescarga(LIBROS[0], 'abcd1234abcd1234')).toBe('/api/libros/no-regales-tu-auto/abcd1234abcd1234');
  });

  it('el repo es público: ningún link completo a un PDF en el código', () => {
    const texto = ['lib/guias/descargas.ts', 'components/guias/Descargas.tsx', 'app/guias/libros/page.tsx']
      .map((f) => readFileSync(f, 'utf8'))
      .join('\n');
    expect(texto).not.toMatch(/-[a-z0-9]{16,40}\.pdf/);
  });
});
