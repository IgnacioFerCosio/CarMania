'use client';

/**
 * Planillas de los ebooks para completar en el celular. Todo queda en el
 * `localStorage` del navegador: no hay servidor ni cuenta.
 *
 * - Si cambia de celular o pasa varios días sin entrar (Safari lo borra), se
 *   pierde. Es a propósito: se le avisa y listo, sin cuentas ni copias.
 * - Son botones y no links `wa.me`: los pixels leen el destino de los links que
 *   se tocan, y ahí viajaría la patente o el teléfono. Por lo mismo no hay
 *   `<form>` ni `name` en los campos, y nada va a la URL.
 */
import { useEffect, useRef, useState } from 'react';
import type { Checklist, Ficha, GuiaPlanillas, Planilla } from '@/lib/guias/planillas';
import {
  armarMensaje, copiasDe, cuentaDeCopia, cuentaTotal, formatoPlata, puedeSumar, resultadoChecklist,
  type Datos, type Linea,
} from '@/lib/guias/planillas-calculo';

type Editar = (cambios: Datos) => void;
type Props = { datos: Datos; editar: Editar };

const BOTON = 'min-h-11 rounded-xl px-4 py-2.5 text-sm font-bold transition-colors';
const SECUNDARIO = `${BOTON} border border-ink-600 text-white hover:border-ink-400`;

function Cuenta({ lineas }: { lineas: Linea[] }) {
  if (!lineas.length) return null;
  return (
    <div className="mt-4 space-y-2 rounded-xl bg-ink-800 p-4" aria-live="polite">
      {lineas.map((l) => (
        <div key={l.texto} className={l.fuerte ? 'text-[15px] font-semibold text-white' : 'text-sm leading-snug text-ink-200'}>
          {l.texto}
          {l.valor && <span className="mt-0.5 block text-xl font-black tabular-nums text-white">{l.valor}</span>}
        </div>
      ))}
    </div>
  );
}

function FichaVista({ ficha, datos, editar }: Props & { ficha: Ficha }) {
  const copias = copiasDe(ficha, datos);
  const ultima = ficha.campos.some((c) => datos[`${ficha.id}.${copias}.${c.id}`]);
  return (
    <>
      {Array.from({ length: copias }, (_, k) => k + 1).map((i) => (
        <div key={i} className={ficha.copia ? 'mt-4 rounded-xl border border-ink-700 p-4' : 'mt-4'}>
          {ficha.copia && <h3 className="font-display text-base font-black uppercase italic text-white">{ficha.copia} {i}</h3>}
          <div className="mt-2 space-y-3">
            {ficha.campos.map((c) => {
              const clave = `${ficha.id}.${i}.${c.id}`;
              return (
                <label key={c.id} className="block text-[13px] font-semibold text-ink-200">
                  {c.label}
                  <span className="relative mt-1 block">
                    {c.plata && <span aria-hidden className="absolute left-3 top-1/2 -translate-y-1/2 text-base text-ink-300">$</span>}
                    {/* text-base (16px): con menos, el iPhone hace zoom al tocar el campo. */}
                    <input
                      type="text"
                      autoComplete="off"
                      inputMode={c.plata ? 'numeric' : 'text'}
                      value={datos[clave] ?? ''}
                      onChange={(e) => editar({ [clave]: c.plata ? formatoPlata(e.target.value) : e.target.value })}
                      className={`h-11 w-full rounded-lg border border-ink-600 bg-ink-950 pr-3 text-base font-normal text-white focus:border-white focus:outline-none ${c.plata ? 'pl-7 tabular-nums' : 'pl-3'}`}
                    />
                  </span>
                </label>
              );
            })}
          </div>
          <Cuenta lineas={cuentaDeCopia(ficha, datos, i)} />
        </div>
      ))}
      {ficha.copia && (
        <div className="mt-3 flex flex-wrap gap-2">
          {puedeSumar(ficha, datos) && (
            <button type="button" className={SECUNDARIO} onClick={() => editar({ [`${ficha.id}.n`]: String(copias + 1) })}>
              Agregar {ficha.copia.toLowerCase()}
            </button>
          )}
          {/* Sólo se saca una vacía: así un toque de más no borra nada. */}
          {copias > 1 && !ultima && (
            <button type="button" className={`${BOTON} text-ink-200 underline underline-offset-4`} onClick={() => editar({ [`${ficha.id}.n`]: String(copias - 1) })}>
              Sacar {ficha.copia.toLowerCase()} {copias}
            </button>
          )}
        </div>
      )}
      <Cuenta lineas={cuentaTotal(ficha, datos)} />
    </>
  );
}

function ChecklistVista({ lista, datos, editar }: Props & { lista: Checklist }) {
  const r = resultadoChecklist(lista, datos);
  const [confirmar, setConfirmar] = useState(false);
  let n = 0;
  return (
    <>
      {lista.grupos.map((g) => (
        <div key={g.titulo} className="mt-5">
          <h3 className="font-display text-base font-black uppercase italic text-white">{g.titulo}</h3>
          <ul className="mt-1 divide-y divide-ink-700">
            {g.puntos.map((texto) => {
              n += 1;
              const clave = `${lista.id}.1.${n}`;
              return (
                <li key={texto} className="py-3">
                  <p id={`p${n}`} className="text-[15px] leading-snug text-ink-100"><b className="text-white">{n}.</b> {texto}</p>
                  <div role="group" aria-labelledby={`p${n}`} className="mt-2 flex gap-2">
                    {lista.opciones.map((o, k) => {
                      const activa = datos[clave] === o;
                      return (
                        <button
                          key={o}
                          type="button"
                          aria-pressed={activa}
                          onClick={() => editar({ [clave]: activa ? '' : o })}
                          className={`min-h-11 flex-1 rounded-lg border px-2 text-sm font-bold ${
                            !activa ? 'border-ink-600 text-ink-200' : k === 1 ? 'border-accent bg-accent text-white' : 'border-white bg-white text-ink-950'
                          }`}
                        >
                          {o}
                        </button>
                      );
                    })}
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
      <div className="mt-4 rounded-xl bg-ink-800 p-4" aria-live="polite">
        <p className="text-[15px] font-semibold text-white">Revisaste {r.hechos} de {r.total}</p>
        {r.avisos.map((a) => (
          <p key={a.texto} className="mt-2 text-sm leading-snug text-ink-100">
            <b className="text-white">{a.puntos.length > 1 ? 'Puntos' : 'Punto'} {a.puntos.join(', ')}:</b> {a.texto}
          </p>
        ))}
        {r.hechos === r.total && r.mal === 0 && <p className="mt-2 text-sm text-ink-100">Los 30 puntos dieron OK.</p>}
      </div>
      {/* Se usa una vez por auto o por año. Dos toques, porque no se puede deshacer. */}
      {r.hechos > 0 && (
        <button
          type="button"
          className={`${BOTON} mt-2 text-ink-200 underline underline-offset-4`}
          onBlur={() => setConfirmar(false)}
          onClick={() => {
            if (confirmar) editar(Object.fromEntries(Array.from({ length: r.total }, (_, i) => [`${lista.id}.1.${i + 1}`, ''])));
            setConfirmar(!confirmar);
          }}
        >
          {confirmar ? 'Tocá de nuevo para borrar las respuestas' : 'Empezar de nuevo'}
        </button>
      )}
    </>
  );
}

export function Planillas({ guia }: { guia: GuiaPlanillas }) {
  const clave = `carmania-planillas-${guia.id}`;
  const [datos, setDatos] = useState<Datos>({});
  const [abiertas, setAbiertas] = useState<readonly string[]>([guia.planillas[0].id]);
  const [guarda, setGuarda] = useState(true);
  const [aviso, setAviso] = useState('');
  const listo = useRef(false);
  const destino = useRef('');

  useEffect(() => {
    try {
      const v: unknown = JSON.parse(localStorage.getItem(clave) ?? '{}');
      if (v && typeof v === 'object') setDatos(Object.fromEntries(Object.entries(v).filter(([, x]) => typeof x === 'string')) as Datos);
      localStorage.setItem(`${clave}-prueba`, '1');
      localStorage.removeItem(`${clave}-prueba`);
    } catch {
      setGuarda(false);
    }
    listo.current = true;
    const id = window.location.hash.slice(1);
    if (guia.planillas.some((p) => p.id === id)) {
      setAbiertas([id]);
      destino.current = id;
    }
  }, [clave, guia]);

  // Recién cuando la primera planilla ya se cerró: si no, el salto queda corrido.
  useEffect(() => {
    if (!destino.current || !abiertas.includes(destino.current)) return;
    document.getElementById(destino.current)?.scrollIntoView({ block: 'start', behavior: 'instant' });
    destino.current = '';
  }, [abiertas]);

  const guardar = (nuevos: Datos) => {
    setDatos(nuevos);
    if (!listo.current) return;
    try {
      localStorage.setItem(clave, JSON.stringify(nuevos));
      setGuarda(true);
    } catch {
      setGuarda(false);
    }
  };
  const editar: Editar = (cambios) => {
    const nuevos = { ...datos, ...cambios };
    for (const k of Object.keys(cambios)) if (!nuevos[k]) delete nuevos[k];
    guardar(nuevos);
  };

  const copiar = async (texto: string) => {
    try {
      await navigator.clipboard.writeText(texto);
      setAviso('Copiado. Pegalo en un chat o en tus notas.');
    } catch {
      setAviso('Este navegador no deja copiar. Abrí la página en Chrome o Safari.');
    }
  };
  const mandar = async (p: Planilla) => {
    const texto = armarMensaje(p, datos);
    if (!texto) { setAviso('Todavía no completaste esta planilla.'); return; }
    if (!navigator.share) { await copiar(texto); return; }
    try {
      await navigator.share({ text: texto });
      setAviso('');
    } catch (e) {
      if (!(e instanceof Error && e.name === 'AbortError')) await copiar(texto);
    }
  };

  const vista = (p: Planilla) =>
    p.tipo === 'ficha' ? <FichaVista ficha={p} datos={datos} editar={editar} /> : <ChecklistVista lista={p} datos={datos} editar={editar} />;

  return (
    <>
      <p className="mt-4 text-[15px] leading-snug text-ink-200">
        {guarda
          ? 'Lo que escribís se guarda en este celular y nadie más lo ve. Si cambiás de teléfono o pasás varios días sin entrar, se puede borrar.'
          : 'Este navegador no deja guardar. Antes de cerrar, mandate la planilla.'}
      </p>

      <div className="mt-7 space-y-3">
        {guia.planillas.map((p) => {
          const abierta = abiertas.includes(p.id);
          return (
            <section key={p.id} id={p.id} className="scroll-mt-4 rounded-2xl border border-ink-700 bg-ink-900">
              <h2>
                <button
                  type="button"
                  aria-expanded={abierta}
                  aria-controls={`${p.id}-cuerpo`}
                  onClick={() => setAbiertas(abierta ? abiertas.filter((x) => x !== p.id) : [...abiertas, p.id])}
                  className="flex min-h-14 w-full items-center justify-between gap-4 px-4 py-3 text-left font-display text-lg font-black uppercase italic leading-tight text-white"
                >
                  {p.titulo}
                  <span aria-hidden className={`mr-1 h-2.5 w-2.5 shrink-0 border-b-[3px] border-r-[3px] border-accent-400 transition-transform ${abierta ? '-rotate-[135deg]' : 'rotate-45'}`} />
                </button>
              </h2>
              <div id={`${p.id}-cuerpo`} hidden={!abierta} className="px-4 pb-4">
                <p className="text-sm leading-snug text-ink-300">{p.ayuda}</p>
                {vista(p)}
                <button type="button" className={`${SECUNDARIO} mt-4 w-full`} onClick={() => mandar(p)}>Mandar esta planilla</button>
              </div>
            </section>
          );
        })}
      </div>

      <p
        role="status"
        className={aviso ? 'fixed inset-x-4 bottom-4 z-50 mx-auto flex max-w-md items-center justify-between gap-3 rounded-xl bg-white p-4 text-sm font-semibold text-ink-950 shadow-lg' : 'sr-only'}
      >
        {aviso}
        {aviso && <button type="button" className="min-h-8 shrink-0 px-1 font-bold underline" onClick={() => setAviso('')}>Cerrar</button>}
      </p>
    </>
  );
}
