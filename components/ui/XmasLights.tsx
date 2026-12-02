/**
 * XMAS LIGHTS — una guirnalda de focos navideños que titilan.
 *
 * Es sólo decoración del evento de Navidad: se dibuja si el tema activo es
 * `navidad` (lib/event-theme.ts) y se ve únicamente en las fechas del evento
 * (`hidden event:flex`, ver EventSwitch). Con el evento apagado en config no
 * llega ni al HTML.
 *
 * Cada foco (tipo C7: casquillo verde + ampolla de vidrio) cuelga del punto
 * más bajo de su tramo de cable, así la guirnalda se arma sola a cualquier
 * ancho. El vidrio y el halo son gradientes CSS (no SVG con <defs>: un
 * gradiente definido dentro de un SVG oculto deja de pintarse en Chrome). En
 * pantallas chicas se ve la mitad de los focos. El titileo es CSS puro, con
 * duración y desfase distintos por foco, y se apaga con prefers-reduced-motion.
 *
 * El que la usa la posiciona (`className`, normalmente `absolute`) y define
 * su ancho; la guirnalda nunca captura clics.
 */
import { CYBER } from '@/lib/config';
import { EVENT_THEME_ID } from '@/lib/event-theme';

/** [vidrio encendido, borde del vidrio, halo]: rojo, dorado, verde, azul y blanco cálido. */
const BULBS = [
  ['#FF4A3D', '#8E0B0B', '255 70 50'],
  ['#FFC23A', '#9A5A00', '255 190 60'],
  ['#3FD467', '#0C5A24', '70 220 110'],
  ['#4D8DFF', '#11307A', '80 140 255'],
  ['#FFF0C8', '#B58A3E', '255 236 190'],
] as const;

/** Inclinación de cada foco: cuelgan torcidos, como en una guirnalda real. */
const TILT = [-7, 3, -2, 6, -4, 1, -6, 4];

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
      className={`pointer-events-none hidden h-8 event:flex ${flip ? 'rotate-180' : ''} ${className}`}
    >
      {Array.from({ length: count }, (_, i) => {
        const [lit, rim, glow] = BULBS[i % BULBS.length];
        const tilt = TILT[i % TILT.length];
        return (
          <span key={i} className={`relative h-full flex-1 ${i % 2 === 1 ? 'hidden sm:block' : ''}`}>
            {/* Tramo de cable: dos hilos trenzados que comban entre los extremos. */}
            <svg viewBox="0 0 40 20" preserveAspectRatio="none" className="absolute inset-x-0 top-0 h-3 w-full overflow-visible">
              <path d="M0 1 Q20 14 40 1" fill="none" stroke="#0A2213" strokeWidth="2.4" vectorEffect="non-scaling-stroke" />
              <path d="M0 2 Q20 12 40 2" fill="none" stroke="#24502F" strokeWidth="0.9" strokeDasharray="3 2.5" vectorEffect="non-scaling-stroke" />
            </svg>
            {/* Foco: cuelga del punto más bajo del tramo. */}
            <span
              className="absolute left-1/2 top-[7px] flex -translate-x-1/2 origin-top flex-col items-center"
              style={{ transform: `translateX(-50%) rotate(${tilt}deg)` }}
            >
              {/* Casquillo de plástico verde. */}
              <span
                className="relative z-10 h-[6px] w-[7px] rounded-t-[2px]"
                style={{ background: 'linear-gradient(90deg,#08200F,#3A6B45 45%,#0D2E17)' }}
              />
              <span className="relative -mt-px h-[17px] w-[11px]">
                {/* Vidrio apagado: lo que se ve cuando el foco baja. */}
                <span
                  className="absolute inset-0 rounded-[48%_48%_50%_50%/38%_38%_62%_62%]"
                  style={{ background: `radial-gradient(circle at 40% 35%, ${lit}aa, ${rim} 80%)` }}
                />
                {/* Encendido: halo + vidrio brillante; es lo que titila. */}
                <span
                  className="absolute inset-0 animate-xmas-twinkle motion-reduce:animate-none"
                  style={{ animationDelay: `${((i * 0.53) % 2.2).toFixed(2)}s`, animationDuration: `${(1.7 + ((i * 0.41) % 1.3)).toFixed(2)}s` }}
                >
                  <span
                    className="absolute -inset-[11px] rounded-full"
                    style={{ background: `radial-gradient(circle, rgb(${glow} / 0.55), rgb(${glow} / 0.18) 40%, transparent 70%)` }}
                  />
                  <span
                    className="absolute inset-0 rounded-[48%_48%_50%_50%/38%_38%_62%_62%]"
                    style={{
                      background: `radial-gradient(circle at 42% 38%, #FFFDF5 0 12%, ${lit} 45%, ${rim} 100%)`,
                      boxShadow: `0 0 4px 1px rgb(${glow} / 0.8)`,
                    }}
                  />
                </span>
                {/* Reflejo del vidrio. */}
                <span className="absolute left-[2px] top-[3px] h-[5px] w-[2px] rounded-full bg-white/70" />
              </span>
            </span>
          </span>
        );
      })}
    </div>
  );
}

/**
 * Adornos de ambientación (recortes de fotos hechas con Gemini, en
 * /public/navidad/): una esquina de pino con bolas, acebo y bastón de
 * caramelo, y un bastón suelto con moño. Mismo criterio que la guirnalda:
 * sólo con el tema navidad y sólo en las fechas del evento. El que los usa
 * los posiciona (`className`, normalmente `absolute`) y les da el ancho.
 */
export function XmasCorner({ className = '', mirror = false }: { className?: string; mirror?: boolean }) {
  if (!XMAS_DECOR) return null;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src="/navidad/adorno-esquina.webp"
      alt=""
      aria-hidden="true"
      width={360}
      height={373}
      loading="lazy"
      decoding="async"
      className={`pointer-events-none hidden h-auto select-none drop-shadow-[0_8px_14px_rgba(0,0,0,0.55)] event:block ${mirror ? '-scale-x-100' : ''} ${className}`}
    />
  );
}

export function XmasCane({ className = '' }: { className?: string }) {
  if (!XMAS_DECOR) return null;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src="/navidad/baston.webp"
      alt=""
      aria-hidden="true"
      width={126}
      height={300}
      loading="lazy"
      decoding="async"
      className={`pointer-events-none hidden h-auto select-none drop-shadow-[0_8px_12px_rgba(0,0,0,0.5)] event:block ${className}`}
    />
  );
}
