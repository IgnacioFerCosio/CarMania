/**
 * Decoración de Navidad: guirnalda de luces, esquina de pino y regalos.
 *
 * Sólo se dibuja si el tema activo es `navidad` (lib/event-theme.ts) y se ve
 * únicamente en las fechas del evento (`hidden event:block`, ver
 * EventSwitch). Con el evento apagado en config no llega ni al HTML.
 *
 * Todo sale de fotos hechas con Gemini y recortadas (en /public/navidad/):
 * - `guirnalda.webp`: un tramo de guirnalda real de mini focos cálidos (tres
 *   focos, cable negro) que empalma consigo mismo, así se repite en `repeat-x`
 *   a cualquier ancho sin cortes. El brillo es alfa, no blend: se ve igual
 *   sobre el header oscuro que sobre una foto.
 * - `adorno-pino.webp`: rama de pino con esferas y acebo para una esquina.
 * - `regalos.webp` (pila de tres) y `regalo.webp` (uno solo).
 *
 * El que los usa los posiciona (`className`, normalmente `absolute`) y les da
 * el ancho (o el alto, a la guirnalda); nada de esto captura clics.
 */
import { CYBER } from '@/lib/config';
import { EVENT_THEME_ID } from '@/lib/event-theme';

export const XMAS_DECOR = CYBER.enabled && EVENT_THEME_ID === 'navidad';

/** Guirnalda: por defecto 28px de alto; se cambia con `h-*` en `className`. */
export function XmasLights({ className = '' }: { className?: string }) {
  if (!XMAS_DECOR) return null;
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none hidden h-7 bg-[url('/navidad/guirnalda.webp')] bg-[length:auto_100%] bg-repeat-x event:block ${className}`}
    />
  );
}

function Decor({ src, width, height, className }: { src: string; width: number; height: number; className: string }) {
  if (!XMAS_DECOR) return null;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt=""
      aria-hidden="true"
      width={width}
      height={height}
      loading="lazy"
      decoding="async"
      className={`pointer-events-none hidden h-auto select-none drop-shadow-[0_8px_14px_rgba(0,0,0,0.55)] event:block ${className}`}
    />
  );
}

/** Rama de pino con esferas y acebo, para la esquina de arriba a la izquierda (`mirror` para la derecha). */
export function XmasCorner({ className = '', mirror = false }: { className?: string; mirror?: boolean }) {
  return <Decor src="/navidad/adorno-pino.webp" width={360} height={349} className={`${mirror ? '-scale-x-100' : ''} ${className}`} />;
}

/** Regalos envueltos con los colores de la marca: `pila` (tres) o `uno`. */
export function XmasGifts({ className = '', variant = 'pila' }: { className?: string; variant?: 'pila' | 'uno' }) {
  return variant === 'pila' ? (
    <Decor src="/navidad/regalos.webp" width={320} height={371} className={className} />
  ) : (
    <Decor src="/navidad/regalo.webp" width={320} height={257} className={className} />
  );
}
