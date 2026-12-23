/**
 * Cuentas y mensajes de las planillas (lib/guias/planillas.ts). Sin React ni
 * navegador, para poder probarlas en tests/unit/planillas.test.ts.
 *
 * Los datos son un mapa plano: `<planilla>.<copia>.<campo>` → texto. El punto n
 * de un checklist es `<planilla>.1.<n>` y la cantidad de copias, `<planilla>.n`.
 */
import type { Checklist, Ficha, Planilla } from './planillas';

export type Datos = Record<string, string>;
export type Linea = { texto: string; valor?: string; fuerte?: true };

const MAX_COPIAS = 200;

/** "1.500.000" → 1500000. Vacío o sin números → null. Los centavos se ignoran. */
export function numero(texto: string | undefined): number | null {
  const digitos = (texto ?? '').split(',')[0].replace(/\D/g, '').slice(0, 12);
  return digitos ? Number(digitos) : null;
}
const miles = (n: number) => String(Math.abs(Math.round(n))).replace(/\B(?=(\d{3})+$)/g, '.');
export const plata = (n: number) => `${n < 0 ? '-' : ''}$${miles(n)}`;
/** Lo que se ve mientras escriben: sólo números, con puntos de miles. */
export function formatoPlata(texto: string): string {
  const n = numero(texto);
  return n === null ? '' : miles(n);
}

export function copiasDe(f: Ficha, d: Datos): number {
  if (!f.copia) return 1;
  const n = Number(d[`${f.id}.n`]);
  return Number.isInteger(n) && n > 0 && n <= MAX_COPIAS ? n : (f.copias ?? 1);
}
export const puedeSumar = (f: Ficha, d: Datos) => !!f.copia && copiasDe(f, d) < MAX_COPIAS;

const nombre = (f: Ficha, i: number) => (f.copia ? `${f.copia} ${i}` : f.titulo);
const leer = (f: Ficha, d: Datos, i: number, campo: string) => numero(d[`${f.id}.${i}.${campo}`]);

/** Lo que se muestra al pie de cada copia. */
export function cuentaDeCopia(f: Ficha, d: Datos, i: number): Linea[] {
  if (f.cuenta === 'arreglos') {
    const a = leer(f, d, i, 'cuesta');
    const b = leer(f, d, i, 'descuentan');
    if (a === null || b === null) return [];
    // "Claramente mayor": con menos de 20% de diferencia, no paga la molestia.
    return [{ texto: b > a * 1.2 ? 'Conviene arreglarlo' : 'Avisalo y descontalo', valor: `${b >= a ? 'Diferencia a favor' : 'Diferencia en contra'}: ${plata(Math.abs(b - a))}`, fuerte: true }];
  }
  if (f.cuenta === 'costoReal') {
    const precio = leer(f, d, i, 'precio');
    if (precio === null) return [];
    const total = precio + (leer(f, d, i, 'arreglos') ?? 0) + (leer(f, d, i, 'transferencia') ?? 0);
    return [{ texto: 'Costo total real', valor: plata(total), fuerte: true }];
  }
  return [];
}

/** Lo que se muestra al pie de la planilla entera. */
export function cuentaTotal(f: Ficha, d: Datos): Linea[] {
  const indices = Array.from({ length: copiasDe(f, d) }, (_, i) => i + 1);

  if (f.cuenta === 'comparables') {
    const p = indices.map((i) => leer(f, d, i, 'precio')).filter((x): x is number => !!x).sort((a, b) => a - b);
    if (p.length < 3) return [{ texto: 'Con tres precios o más te saco el promedio sin los extremos.' }];
    const medio = p.slice(1, -1);
    const lineas: Linea[] = [{ texto: `Promedio de ${p.length} avisos, sin el más caro ni el más barato`, valor: plata(medio.reduce((a, b) => a + b, 0) / medio.length), fuerte: true }];
    if (p.length < 10) lineas.push({ texto: `Con pocos avisos es una idea aproximada. Lo ideal son diez: te ${p.length === 9 ? 'falta 1' : `faltan ${10 - p.length}`}.` });
    return lineas;
  }
  if (f.cuenta === 'precios') {
    const [pub, obj, min, ag] = ['publicacion', 'objetivo', 'minimo', 'agencia'].map((c) => leer(f, d, 1, c));
    const lineas: Linea[] = [];
    if (pub !== null && min !== null && pub >= min) lineas.push({ texto: 'Margen para negociar', valor: plata(pub - min), fuerte: true });
    if ((pub !== null && obj !== null && pub < obj) || (obj !== null && min !== null && obj < min) || (pub !== null && min !== null && pub < min))
      lineas.push({ texto: 'Revisá el orden: publicación, objetivo y mínimo van de mayor a menor.' });
    if (min !== null && ag !== null && min < ag) lineas.push({ texto: 'Tu mínimo es más bajo que la mejor agencia. Subilo.' });
    return lineas;
  }
  if (f.cuenta === 'arreglos') {
    const si = indices.filter((i) => cuentaDeCopia(f, d, i)[0]?.texto === 'Conviene arreglarlo');
    const lineas: Linea[] = si.length ? [{ texto: 'Gasto en lo que conviene arreglar', valor: plata(si.reduce((s, i) => s + (leer(f, d, i, 'cuesta') ?? 0), 0)), fuerte: true }] : [];
    return [...lineas, { texto: 'Frenos, dirección, cubiertas en mal estado, luces y cinturones no entran en esta cuenta: son seguridad.' }];
  }
  if (f.cuenta === 'gastado') {
    const c = indices.map((i) => leer(f, d, i, 'costo')).filter((x): x is number => x !== null);
    return c.length ? [{ texto: 'Total gastado', valor: plata(c.reduce((a, b) => a + b, 0)), fuerte: true }] : [];
  }
  if (f.cuenta === 'presupuesto') {
    const total = leer(f, d, 1, 'total');
    if (total === null) return [];
    const queda = f.campos.filter((c) => c.id !== 'total').reduce((s, c) => s - (leer(f, d, 1, c.id) ?? 0), total);
    return [{ texto: 'Me queda para el auto', valor: plata(queda), fuerte: true }, ...(queda <= 0 ? [{ texto: 'Los gastos se comen toda la plata. Revisá los números antes de salir a buscar.' }] : [])];
  }
  if (f.cuenta === 'costoReal') {
    const autos = indices.flatMap((i) => {
      const precio = leer(f, d, i, 'precio');
      return precio === null ? [] : [{ i, total: precio + (leer(f, d, i, 'arreglos') ?? 0) + (leer(f, d, i, 'transferencia') ?? 0) }];
    });
    if (autos.length < 2) return [];
    const min = Math.min(...autos.map((a) => a.total));
    const baratos = autos.filter((a) => a.total === min).map((a) => d[`${f.id}.${a.i}.modelo`]?.trim() || nombre(f, a.i));
    return [
      { texto: `${baratos.length > 1 ? 'Empatan en el costo más bajo' : 'El de menor costo real'}: ${baratos.join(' y ')}`, valor: plata(min), fuerte: true },
      { texto: 'Es precio, arreglos y transferencia. El seguro por mes comparalo aparte.' },
    ];
  }
  return [];
}

export function resultadoChecklist(c: Checklist, d: Datos) {
  const total = c.grupos.reduce((s, g) => s + g.puntos.length, 0);
  const marcas = Array.from({ length: total }, (_, i) => ({ n: i + 1, marca: d[`${c.id}.1.${i + 1}`] ?? '' }));
  const hechos = marcas.filter((m) => m.marca).length;
  const mal = marcas.filter((m) => m.marca && m.marca !== c.opciones[0]);
  const usados = new Set<number>();
  const avisos = c.resultado.flatMap((r) => {
    // Las reglas graves del libro 1 son para "Arreglar", no para "Avisar".
    const p = mal.filter((m) => m.marca === c.opciones[1] && r.puntos.includes(m.n)).map((m) => m.n);
    p.forEach((n) => usados.add(n));
    return p.length ? [{ puntos: p, texto: r.texto }] : [];
  });
  const otros = mal.filter((m) => m.marca === c.opciones[1] && !usados.has(m.n)).map((m) => m.n);
  if (otros.length) avisos.push({ puntos: otros, texto: c.resto });
  return { total, hechos, mal: mal.length, avisos };
}

/** Una planilla en texto común, para mandársela al mecánico o guardarla en un chat. */
export function armarMensaje(p: Planilla, d: Datos): string {
  const bloques: string[] = [];
  if (p.tipo === 'ficha') {
    for (let i = 1; i <= copiasDe(p, d); i++) {
      const lineas = p.campos.flatMap((c) => {
        const v = d[`${p.id}.${i}.${c.id}`]?.trim();
        return v ? [`${c.label}: ${v}`] : [];
      });
      if (!lineas.length) continue;
      const cuenta = cuentaDeCopia(p, d, i).map((l) => `(${l.texto}${l.valor ? `: ${l.valor}` : ''})`);
      bloques.push([...(p.copia ? [`- ${p.copia} ${i}`] : []), ...lineas, ...cuenta].join('\n'));
    }
    if (bloques.length) bloques.push(...cuentaTotal(p, d).flatMap((l) => (l.valor ? [`${l.texto}: ${l.valor}`] : [])));
  } else {
    let n = 0;
    for (const texto of p.grupos.flatMap((g) => g.puntos)) {
      const v = d[`${p.id}.1.${++n}`];
      if (v) bloques.push(`${n}. ${texto}: ${v}`);
    }
  }
  return bloques.length ? [`*${p.titulo}*`, ...bloques].join('\n') : '';
}
