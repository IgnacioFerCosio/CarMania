/** /libros: lo que promete la landing es lo que traen los libros y las planillas. */
import { expect, it } from 'vitest';
import { EBOOK_COMBO } from '@/lib/ebooks';
import { PLANILLAS_COMPRAR, PLANILLAS_MECANICO, PLANILLAS_VENDER, type Ficha } from '@/lib/guias/planillas';
import { cuentaDeCopia, cuentaTotal } from '@/lib/guias/planillas-calculo';
import { SONIDOS } from '@/lib/guias/sonidos';
import { LIBROS_LANDING } from '@/lib/landings/libros';

const [vender, mecanico, comprar] = LIBROS_LANDING.libros;
const ficha = (g: { planillas: readonly { id: string }[] }, id: string) => g.planillas.find((p) => p.id === id) as Ficha;

it('son los mismos tres libros que se venden', () => {
  expect(LIBROS_LANDING.libros.map((l) => l.titulo)).toEqual([...EBOOK_COMBO.books]);
});

it('las planillas nombradas existen', () => {
  const titulos = (g: { planillas: readonly { titulo: string }[] }) => g.planillas.map((p) => p.titulo);
  expect(titulos(PLANILLAS_MECANICO)).toEqual(expect.arrayContaining([...mecanico.planillas]));
  expect(titulos(PLANILLAS_COMPRAR)).toEqual(expect.arrayContaining([...comprar.planillas]));
  const deVender = vender.planillas.filter((p) => p !== 'Services y vencimientos');
  expect(titulos(PLANILLAS_VENDER)).toEqual(
    expect.arrayContaining([...deVender, 'Planilla de services', 'Vencimientos']),
  );
});

it('los ejemplos dan lo mismo que la planilla real', () => {
  const [a] = cuentaDeCopia(ficha(PLANILLAS_VENDER, 'arreglos'), { 'arreglos.1.cuesta': '60.000', 'arreglos.1.descuentan': '150.000' }, 1);
  expect([a.texto, a.valor]).toEqual([vender.ejemplo.resultado, vender.ejemplo.valor]);

  const [b] = cuentaTotal(ficha(PLANILLAS_MECANICO, 'trabajos'), { 'trabajos.n': '2', 'trabajos.1.costo': '120.000', 'trabajos.2.costo': '90.000' });
  expect([b.texto, b.valor]).toEqual([mecanico.ejemplo.resultado, mecanico.ejemplo.valor]);

  const autos = PLANILLAS_COMPRAR.planillas.find((p) => p.titulo === 'Comparar autos') as Ficha;
  const [c] = cuentaTotal(autos, {
    [`${autos.id}.n`]: '2',
    [`${autos.id}.1.precio`]: '14.500.000',
    [`${autos.id}.1.arreglos`]: '1.500.000',
    [`${autos.id}.2.precio`]: '15.500.000',
  });
  expect([c.texto, c.valor]).toEqual([comprar.ejemplo.resultado, comprar.ejemplo.valor]);
});

it('la cantidad de sonidos es la que hay', () => {
  expect(mecanico.adentro.some((t) => t.startsWith(`${SONIDOS.length} sonidos`))).toBe(true);
});

it('los PDF no tienen devolución y nada en la página promete lo contrario', () => {
  const { faq, ...resto } = LIBROS_LANDING;
  expect(faq.find((f) => /devolución/i.test(f.q))?.a).toMatch(/^No\./);
  expect(JSON.stringify(resto)).not.toMatch(/30 días|devoluci|garantía/i);
});
