/**
 * XMAS LIGHTS — una guirnalda de lucecitas navideñas que titilan.
 *
 * Es sólo decoración del evento de Navidad: se dibuja si el tema activo es
 * `navidad` (lib/event-theme.ts) y se ve únicamente en las fechas del evento
 * (`hidden event:block`, ver EventSwitch). Con el evento apagado en config no
 * llega ni al HTML.
 *
 * Cada foco cuelga del punto más bajo de su tramo de cable, así la guirnalda
 * se arma sola a cualquier ancho. En pantallas chicas se ven la mitad de los
 * focos (`dense`) para que no se amontonen. El titileo es CSS puro
 * (`animate-xmas-twinkle`) y se apaga con prefers-reduced-motion.
 *
 * El que la usa la posiciona (`className`, normalmente `absolute`) y define
 * su ancho; la guirnalda nunca captura clics.
 */
import { CYBER } from '@/lib/config';
import { EVENT_THEME_ID } from '@/lib/event-theme';

/** Rojo, verde, dorado y blanco cálido, en ese orden. */
const BULBS = ['#FF3B3B', '#3DDC84', '#FFD166', '#FFF1D0'] as const;

export const XMAS_DECOR = CYBER.enabled && EVENT_THEME_ID === 'navidad';

export function XmasLights({
  count = 14,
  className = '',
  flip = false,
}: {
  /** Focos en desktop (en mobile se ve la mitad). */
  count?: number;
  className?: string;
  /** Cable para arriba: para el borde de abajo de un elemento. */
  flip?: boolean;
}) {
  if (!XMAS_DECOR) return null;
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none hidden h-5 event:flex ${flip ? 'rotate-180' : ''} ${className}`}
    >
      {Array.from({ length: count }, (_, i) => {
        const color = BULBS[i % BULBS.length];
        return (
          <span key={i} className={`relative h-full flex-1 ${i % 2 === 1 ? 'hidden sm:block' : ''}`}>
            {/* Tramo de cable: comba entre los dos extremos. */}
            <svg viewBox="0 0 40 20" preserveAspectRatio="none" className="absolute inset-x-0 top-0 h-2.5 w-full overflow-visible">
              <path d="M0 1 Q20 13 40 1" fill="none" stroke="#1B3B26" strokeWidth="1.6" vectorEffect="non-scaling-stroke" />
            </svg>
            {/* Foco: casquillo + ampolla, con su propio brillo. */}
            <span
              className="absolute left-1/2 top-[5px] flex -translate-x-1/2 flex-col items-center animate-xmas-twinkle motion-reduce:animate-none"
              style={{ animationDelay: `${(i * 0.37) % 1.6}s` }}
            >
              <span className="h-[3px] w-[4px] rounded-[1px] bg-[#2A3A2E]" />
              <span
                className="h-[9px] w-[6px] rounded-b-full rounded-t-[45%]"
                style={{ background: color, boxShadow: `0 0 6px 1px ${color}, 0 0 14px 2px ${color}99` }}
              />
            </span>
          </span>
        );
      })}
    </div>
  );
}
