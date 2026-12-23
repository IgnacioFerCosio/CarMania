'use client';

/**
 * "Mis libros": vuelve a /guias/libros. Sólo aparece si el cliente llegó desde
 * ahí. Desde un PDF no hay a dónde volver: esa página necesita la clave del
 * link del mail. Por eso va hacia atrás en el historial, que la conserva.
 */
import { useEffect, useState } from 'react';

export function VolverALibros() {
  const [ver, setVer] = useState(false);
  useEffect(() => {
    try {
      const de = new URL(document.referrer);
      setVer(de.origin === window.location.origin && de.pathname === '/guias/libros');
    } catch {
      /* sin referrer */
    }
  }, []);

  if (!ver) return null;
  return (
    <button
      type="button"
      onClick={() => window.history.back()}
      className="flex h-11 items-center gap-1.5 rounded-xl border border-ink-700 px-3.5 text-sm font-semibold text-white transition hover:border-ink-500"
    >
      <span aria-hidden="true">←</span> Mis libros
    </button>
  );
}
