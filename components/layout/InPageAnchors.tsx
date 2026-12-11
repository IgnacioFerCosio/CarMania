'use client';

/**
 * Links internos (`href="#pricing"`, `#how`, `#faq`, `#productos`...) que
 * bajan a la sección sin cambiar la URL.
 *
 * Por qué: los dos pixels miran el history para contar las navegaciones
 * internas, y un salto de ancla cambia la URL. Cada click en "Comprar
 * ahora", el banner o el navbar mandaba un PageView de más a Meta (y su copia
 * por el Conversions API) y un Pageview de más a TikTok, y el handler de
 * `popstate` de Meta sumaba ~12 ms al click (medido en producción,
 * 2026-12-11; el INP de Cloudflare marcaba ese botón como el peor elemento).
 * Los pixels no se tocan: siguen viendo el click igual que antes.
 *
 * Un solo listener en `window`, fase de captura: corre antes que el de React
 * (que vive en el document) y que el salto nativo. Con `preventDefault`,
 * `next/link` tampoco navega (chequea `e.defaultPrevented`), así que cubre
 * también los <Link href="#..."> del navbar; el `onClick` propio de cada link
 * (p. ej. cerrar el menú mobile) se sigue ejecutando.
 *
 * El HTML de los links no cambia: sin JS siguen siendo saltos de ancla.
 * `scrollIntoView()` sin `behavior` hereda el `scroll-behavior: smooth` de
 * globals.css y respeta `scroll-margin-top`, igual que el salto nativo.
 *
 * Quedan afuera: clicks con modificador o botón del medio (abrir en otra
 * pestaña), `target`/`download`, anclas sin destino en la página y lo que
 * está dentro de un diálogo modal (el carrito tiene su propio `goToPricing`,
 * que espera a que se libere el scroll del body).
 */
import { useEffect } from 'react';

export function InPageAnchors() {
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0) return;
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      if (!(e.target instanceof Element)) return;

      const a = e.target.closest('a[href^="#"]');
      if (!(a instanceof HTMLAnchorElement)) return;
      if (a.target || a.hasAttribute('download')) return;
      if (a.closest('[aria-modal="true"]')) return;

      const id = decodeURIComponent(a.getAttribute('href')!.slice(1));
      const dest = id ? document.getElementById(id) : null;
      if (!dest) return;

      e.preventDefault();
      dest.scrollIntoView({ block: 'start' });
    };

    window.addEventListener('click', onClick, { capture: true });
    return () => window.removeEventListener('click', onClick, { capture: true });
  }, []);

  return null;
}
