/**
 * Decoración de Navidad: cortina de luces, nieve, esquina de pino y regalos.
 *
 * Sólo se dibuja si el tema activo es `navidad` (lib/event-theme.ts) y se ve
 * únicamente en las fechas del evento (`hidden event:block`, ver
 * EventSwitch). Con el evento apagado en config no llega ni al HTML.
 *
 * - `XmasLights`: cortina de luces minimalista (como las de los aleros): un
 *   cable fino y tiras de distinto largo con micro LEDs cálidos. Son SVG que
 *   se repiten en `repeat-x`: `cortina.svg` (cable, tiras y unos LEDs fijos)
 *   y `cortina-1..6.svg`, seis grupos de LEDs que se prenden y se apagan
 *   cada uno a su ritmo, así el titileo sale disparejo. No agranda nada:
 *   cuelga encima.
 * - `XmasSnow`: nieve muy sutil, puntos chicos que caen lento, sólo en el
 *   hero. Animación de `transform` (compositor) y quieta con
 *   prefers-reduced-motion.
 * - `adorno-pino.webp` y `regalos.webp`: fotos de Gemini recortadas.
 *
 * El que los usa los posiciona (`className`, normalmente `absolute`/`fixed`)
 * y les da el ancho; nada de esto captura clics.
 */
import { CYBER } from '@/lib/config';
import { EVENT_THEME_ID } from '@/lib/event-theme';

export const XMAS_DECOR = CYBER.enabled && EVENT_THEME_ID === 'navidad';

/**
 * Grupos de LEDs que titilan: [archivo, animación, duración, desfase]. El
 * tile mide 1080px y cada LED cae en un grupo al azar; seis grupos con
 * duraciones sin múltiplo común y dos patrones de prendido/apagado hacen que
 * no se note la repetición. Rutas enteras: check:assets las lee.
 */
const BLINK = [
  ['/navidad/cortina-1.svg', 'animate-xmas-twinkle', '4.6s', '-0.6s'],
  ['/navidad/cortina-2.svg', 'animate-xmas-twinkle-b', '6.9s', '-2.7s'],
  ['/navidad/cortina-3.svg', 'animate-xmas-twinkle', '5.9s', '-4.1s'],
  ['/navidad/cortina-4.svg', 'animate-xmas-twinkle-b', '8.5s', '-1.4s'],
  ['/navidad/cortina-5.svg', 'animate-xmas-twinkle', '7.7s', '-5.3s'],
  ['/navidad/cortina-6.svg', 'animate-xmas-twinkle-b', '5.3s', '-3.2s'],
] as const;

/** Cortina de luces: 30px de alto (el tile del SVG); `className` la posiciona y le da el ancho. */
export function XmasLights({ className = '' }: { className?: string }) {
  if (!XMAS_DECOR) return null;
  return (
    <div aria-hidden="true" className={`pointer-events-none hidden h-[30px] event:block ${className}`}>
      <div className="absolute inset-0 bg-[url('/navidad/cortina.svg')] bg-repeat-x" />
      {BLINK.map(([src, anim, dur, delay]) => (
        <div
          key={src}
          className={`absolute inset-0 bg-repeat-x motion-reduce:animate-none ${anim}`}
          style={{ backgroundImage: `url('${src}')`, animationDuration: dur, animationDelay: delay }}
        />
      ))}
    </div>
  );
}

/**
 * Nieve sutil sobre el hero: `absolute inset-0` dentro de la sección (que
 * tiene `relative overflow-hidden`), encima del contenido.
 *
 * Antes iba `fixed` sobre toda la pantalla, desde el banner: dos capas del
 * alto del viewport + 300px animándose sobre la página entera mientras se
 * scrolleaba. Medido en producción (2026-12-11), la página se redibujaba a
 * ~22 cuadros por segundo con la nieve y ~40 sin ella.
 */
export function XmasSnow({ className = '' }: { className?: string }) {
  if (!XMAS_DECOR) return null;
  const flakes = (size: number, alpha: number) =>
    [
      [23, 41], [71, 12], [118, 77], [162, 33], [204, 95], [251, 58],
      [37, 139], [96, 181], [143, 122], [189, 166], [236, 210], [12, 233],
      [64, 262], [131, 248], [219, 281], [178, 291],
    ]
      .map(([x, y]) => `radial-gradient(${size}px ${size}px at ${x}px ${y}px, rgb(255 255 255 / ${alpha}), transparent)`)
      .join(',');
  return (
    <div aria-hidden="true" className={`pointer-events-none absolute inset-0 hidden overflow-hidden event:block ${className}`}>
      <div
        className="absolute inset-x-0 -top-[300px] h-[calc(100%+300px)] animate-xmas-snow motion-reduce:animate-none"
        style={{ backgroundImage: flakes(1.6, 0.5), backgroundSize: '260px 300px' }}
      />
      <div
        className="absolute inset-x-0 -top-[300px] h-[calc(100%+300px)] animate-xmas-snow-slow motion-reduce:animate-none"
        style={{ backgroundImage: flakes(2.4, 0.35), backgroundSize: '330px 300px', backgroundPosition: '90px 40px' }}
      />
    </div>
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

/**
 * Nieve acumulada sobre el borde de arriba de una card. El SVG se estira a lo
 * ancho (`preserveAspectRatio="none"`), por eso hay tres, uno por ancho de
 * card: `sm` las de /tienda, `md` los packs y `lg` la card ancha del x6. La
 * línea del borde queda a la mitad del alto: el que lo usa lo sube con un
 * `-top-*` de la mitad. Quieta: no cuesta nada.
 */
const SNOW_CAP = {
  sm: ['/navidad/nieve-capa-chica.svg', 220, 24],
  md: ['/navidad/nieve-capa.svg', 380, 28],
  lg: ['/navidad/nieve-capa-ancha.svg', 1100, 32],
} as const;

export function XmasSnowCap({ size = 'md', className = '' }: { size?: keyof typeof SNOW_CAP; className?: string }) {
  if (!XMAS_DECOR) return null;
  const [src, width, height] = SNOW_CAP[size];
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
      className={`pointer-events-none hidden select-none event:block ${className}`}
    />
  );
}

/** Montículo de nieve contra el borde de abajo de una sección (se repite a lo ancho). */
export function XmasSnowDrift({ className = '' }: { className?: string }) {
  if (!XMAS_DECOR) return null;
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none hidden bg-[url('/navidad/nieve-monticulo.svg')] bg-[length:auto_100%] bg-bottom bg-repeat-x event:block ${className}`}
    />
  );
}

/** Muñeco de nieve con bufanda roja (va parado en el montículo del hero). */
export function XmasSnowman({ className = '' }: { className?: string }) {
  return <Decor src="/navidad/muneco-nieve.webp" width={145} height={200} className={className} />;
}

/** Reno mirando a la izquierda: delante del trineo, parece que lo tira. */
export function XmasReindeer({ className = '' }: { className?: string }) {
  return <Decor src="/navidad/reno.webp" width={152} height={210} className={className} />;
}

/** Trineo rojo con regalos. */
export function XmasSleigh({ className = '' }: { className?: string }) {
  return <Decor src="/navidad/trineo.webp" width={181} height={140} className={className} />;
}

/** Pila de tres regalos envueltos con los colores de la marca. */
export function XmasGifts({ className = '' }: { className?: string }) {
  return <Decor src="/navidad/regalos.webp" width={320} height={371} className={className} />;
}
