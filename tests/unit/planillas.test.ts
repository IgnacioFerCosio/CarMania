import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { GUIAS_PLANILLAS, PLANILLAS_COMPRAR, PLANILLAS_MECANICO, PLANILLAS_VENDER, type Checklist, type Ficha, type GuiaPlanillas } from '@/lib/guias/planillas';
import { armarMensaje, cuentaDeCopia, cuentaTotal, formatoPlata, numero, resultadoChecklist } from '@/lib/guias/planillas-calculo';

const ficha = (g: GuiaPlanillas, id: string) => g.planillas.find((p) => p.id === id) as Ficha;
const lista = (g: GuiaPlanillas) => g.planillas.find((p) => p.tipo === 'checklist') as Checklist;
// Los libros no están en el repo (es público): sin ellos, esos chequeos se saltean.
const hayLibros = existsSync(join(process.cwd(), 'docs/ebook/no-regales-tu-auto.md'));
const md = (g: GuiaPlanillas) => readFileSync(join(process.cwd(), 'docs/ebook', { vender: 'no-regales-tu-auto', mecanico: 'que-no-te-versee-el-mecanico', comprar: 'no-compres-un-problema' }[g.id] + '.md'), 'utf8');

describe('plata', () => {
  it('lee y escribe con puntos de miles', () => {
    expect(numero('$1.500.000')).toBe(1500000);
    expect(numero('1500,50')).toBe(1500);
    expect(numero('')).toBeNull();
    expect(formatoPlata('14900000')).toBe('14.900.000');
    expect(formatoPlata('abc')).toBe('');
  });
});

describe('cuentas', () => {
  it('comparables: promedio sin los extremos, desde tres precios', () => {
    const f = ficha(PLANILLAS_VENDER, 'comparables');
    expect(cuentaTotal(f, { 'comparables.1.precio': '14.000.000' })[0].valor).toBeUndefined();
    const d = { 'comparables.n': '4', 'comparables.1.precio': '16.000.000', 'comparables.2.precio': '14.000.000', 'comparables.3.precio': '15.000.000', 'comparables.4.precio': '40.000.000' };
    expect(cuentaTotal(f, d)[0].valor).toBe('$15.500.000');
  });
  it('arreglos: los dos ejemplos del capítulo 5', () => {
    const f = ficha(PLANILLAS_VENDER, 'arreglos');
    const d = { 'arreglos.1.cuesta': '40.000', 'arreglos.1.descuentan': '150.000', 'arreglos.2.cuesta': '2.500.000', 'arreglos.2.descuentan': '900.000' };
    expect(cuentaDeCopia(f, d, 1)[0].texto).toBe('Conviene arreglarlo');
    expect(cuentaDeCopia(f, d, 2)[0].texto).toBe('Avisalo y descontalo');
    expect(cuentaTotal(f, d)[0].valor).toBe('$40.000');
  });
  it('precios: avisa si el mínimo queda por debajo de la agencia', () => {
    const f = ficha(PLANILLAS_VENDER, 'precios');
    const d = { 'precios.1.publicacion': '14.900.000', 'precios.1.objetivo': '14.300.000', 'precios.1.minimo': '13.200.000', 'precios.1.agencia': '12.000.000' };
    expect(cuentaTotal(f, d)).toEqual([{ texto: 'Margen para negociar', valor: '$1.700.000', fuerte: true }]);
    expect(cuentaTotal(f, { ...d, 'precios.1.agencia': '13.500.000' })[1].texto).toContain('más bajo que la mejor agencia');
  });
  it('presupuesto: resta todos los gastos', () => {
    const f = ficha(PLANILLAS_COMPRAR, 'presupuesto');
    expect(cuentaTotal(f, { 'presupuesto.1.total': '10.000.000', 'presupuesto.1.seguro': '100.000', 'presupuesto.1.reserva': '900.000' })[0].valor).toBe('$9.000.000');
    expect(cuentaTotal(f, { 'presupuesto.1.total': '100', 'presupuesto.1.seguro': '1.300' })[0].valor).toBe('-$1.200');
  });
  it('autos: gana el de menor costo real, no el de menor precio', () => {
    const f = ficha(PLANILLAS_COMPRAR, 'autos');
    const d = { 'autos.1.modelo': 'Gol', 'autos.1.precio': '10.000.000', 'autos.1.arreglos': '2.000.000', 'autos.2.precio': '11.000.000', 'autos.2.transferencia': '500.000', 'autos.2.seguro': '900.000' };
    expect(cuentaDeCopia(f, d, 1)[0].valor).toBe('$12.000.000');
    expect(cuentaTotal(f, d)[0]).toMatchObject({ texto: 'El de menor costo real: Auto 2', valor: '$11.500.000' });
  });
});

describe('checklists', () => {
  it.skipIf(!hayLibros).each(GUIAS_PLANILLAS.map((g) => [g.id, g] as const))('%s: los 30 puntos dicen lo mismo que el libro', (_, g) => {
    const texto = md(g).split('# Checklist de 30 puntos')[1].split('**Cómo leer el resultado**')[0];
    expect(lista(g).grupos.flatMap((x) => x.puntos)).toEqual([...texto.matchAll(/^\d+\. (.+?)\r?$/gm)].map((m) => m[1]));
    expect(lista(g).grupos.flatMap((x) => x.puntos)).toHaveLength(30);
  });
  it('separa lo grave del resto', () => {
    const r = resultadoChecklist(lista(PLANILLAS_COMPRAR), { 'checklist.1.26': 'Falla', 'checklist.1.4': 'Falla', 'checklist.1.1': 'OK' });
    expect(r).toMatchObject({ hechos: 3, mal: 2 });
    expect(r.avisos.map((a) => a.puntos)).toEqual([[26], [4]]);
  });
  it('en el libro 1, "Avisar" no dispara las reglas de "Arreglar"', () => {
    expect(resultadoChecklist(lista(PLANILLAS_VENDER), { 'checklist.1.5': 'Avisar' }).avisos).toEqual([]);
  });
});

describe('mensaje', () => {
  it('manda sólo la planilla pedida, con lo completado y su cuenta', () => {
    const d = { 'autos.1.modelo': 'Gol', 'autos.1.precio': '10.000.000', 'autos.1.arreglos': '2.000.000', 'checklist.1.26': 'Falla' };
    expect(armarMensaje(ficha(PLANILLAS_COMPRAR, 'autos'), d)).toBe('*Comparar autos*\n- Auto 1\nModelo, versión y año: Gol\nPrecio pedido: 10.000.000\nCosto de arreglos: 2.000.000\n(Costo total real: $12.000.000)');
    expect(armarMensaje(lista(PLANILLAS_COMPRAR), d)).toBe('*Checklist de 30 puntos*\n26. Firma el titular, con DNI, o alguien con un poder verificado: Falla');
    expect(armarMensaje(ficha(PLANILLAS_COMPRAR, 'presupuesto'), d)).toBe('');
    expect(armarMensaje(ficha(PLANILLAS_COMPRAR, 'presupuesto'), { 'presupuesto.1.total': '500' })).toBe('*Cuánto puedo gastar*\nPlata total disponible: 500\nMe queda para el auto: $500');
  });
});

describe('ids', () => {
  it.skipIf(!hayLibros)('no se repiten y cada botón de los libros tiene su planilla', () => {
    for (const g of GUIAS_PLANILLAS) {
      const ids: string[] = g.planillas.map((p) => p.id);
      expect(new Set(ids).size).toBe(ids.length);
      const botones = [...md(g).matchAll(/^\[\[planilla: (.+?)\]\]/gm)].map((m) => m[1]);
      expect(botones.length).toBeGreaterThan(0);
      expect(botones.filter((b) => !ids.includes(b))).toEqual([]);
    }
  });
});
