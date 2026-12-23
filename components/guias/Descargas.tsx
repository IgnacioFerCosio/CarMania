'use client';

/** Los tres libros, cada uno con su botón. Ver `lib/guias/descargas.ts`. */
import { useEffect, useState } from 'react';
import { LIBROS, claveDe, linkDescarga } from '@/lib/guias/descargas';

export function Descargas() {
  // undefined = todavía no se leyó el link (el servidor no ve lo que va tras el #).
  const [clave, setClave] = useState<string | null | undefined>(undefined);
  useEffect(() => setClave(claveDe(window.location.hash)), []);

  if (clave === null) {
    return (
      <p role="alert" className="mt-7 rounded-2xl border border-accent/50 bg-accent/10 p-4 text-[15px] text-white">
        A este link le falta una parte. Abrilo de nuevo desde el mail que te mandamos con tu compra.
      </p>
    );
  }

  return (
    <ul className="mt-7 space-y-3">
      {LIBROS.map((l) => (
        <li key={l.archivo} className="flex gap-4 rounded-2xl border border-ink-800 bg-ink-900/60 p-4">
          {/* eslint-disable-next-line @next/next/no-img-element -- en Cloudflare `/_next/image` no optimiza */}
          <img
            src={l.tapa}
            alt=""
            width={220}
            height={391}
            className="h-auto w-[92px] shrink-0 self-start rounded-lg ring-1 ring-ink-700"
          />
          <div className="flex min-w-0 flex-1 flex-col">
            <h2 className="font-display text-lg font-black uppercase italic leading-tight text-white">{l.titulo}</h2>
            <p className="mt-1 text-sm leading-snug text-ink-300">{l.para}</p>
            <div className="mt-auto pt-3">
              {/* Botón y no link: los pixels leen el destino de los links. */}
              <button
                type="button"
                disabled={!clave}
                onClick={() => clave && window.location.assign(linkDescarga(l, clave))}
                aria-label={`Descargar ${l.titulo} en PDF`}
                className="h-11 w-full rounded-xl bg-accent font-display text-sm font-black uppercase italic tracking-wider text-white transition hover:bg-accent-600 disabled:opacity-60"
              >
                Descargar
              </button>
              <a
                href={l.planillas}
                className="mt-1 flex h-11 items-center justify-center text-sm font-semibold text-ink-200 underline underline-offset-4"
              >
                Completar sus planillas
              </a>
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}
