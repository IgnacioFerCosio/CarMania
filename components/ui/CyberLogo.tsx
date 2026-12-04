'use client';
/**
 * CYBER LOGO — el logo del evento fuera del banner (hero, packs, carrito).
 *
 * Se pinta mientras el Cyber esté activo; pasada la extensión se esconde solo
 * (ver `useCyberPhase`). En la extensión suma una etiqueta "Extensión" debajo.
 *
 * El alto lo define quien lo usa con `className`; los width/height son sólo la
 * relación de aspecto para reservar el lugar.
 */
import { useId } from 'react';
import { CYBER } from '@/lib/config';
import { EVENT_THEME, EVENT_THEME_ID } from '@/lib/event-theme';
import { useCyberPhase } from '@/components/layout/useCyberPhase';

/**
 * El logo del evento: el archivo de `CYBER.logo` si hay uno, o si no el
 * dibujado en SVG (`EventBadge`), que escala con `className` igual que una
 * imagen. Lo usan este componente y el banner.
 */
export function EventMark({
  className,
  priority = false,
}: {
  className: string;
  priority?: boolean;
}) {
  const logo = CYBER.logo;
  if (logo) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={logo.src}
        alt={CYBER.name}
        width={logo.width}
        height={logo.height}
        decoding="async"
        loading={priority ? undefined : 'lazy'}
        className={`w-auto ${className}`}
      />
    );
  }
  return EVENT_THEME_ID === 'navidad' ? <NavidadBadge className={className} /> : <EventBadge className={className} />;
}

/**
 * Logo del evento dibujado en SVG (nítido a cualquier tamaño, sin archivo):
 * placa negra con marco dorado de esquinas cortadas, inclinada; el primer
 * renglón en dorado sobre negro y el segundo en negro sobre una franja dorada
 * que se sale del marco. Los dorados salen del tema del evento
 * (lib/event-theme.ts). `useId`: cada copia tiene sus propios degradados,
 * porque una copia oculta (display:none) no puede prestarle el suyo a otra.
 */
function EventBadge({ className }: { className: string }) {
  const id = useId().replace(/:/g, '');
  const metal = `bf-metal-${id}`;
  const metalText = `bf-text-${id}`;
  const [first, ...rest] = CYBER.name.split(' ');
  const T = EVENT_THEME;
  return (
    <svg
      viewBox="0 0 220 150"
      width={220}
      height={150}
      role="img"
      aria-label={CYBER.name}
      className={`w-auto font-display ${className}`}
    >
      <defs>
        <linearGradient id={metal} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={T[700]} />
          <stop offset="0.35" stopColor={T[300]} />
          <stop offset="0.6" stopColor={T[600]} />
          <stop offset="1" stopColor={T[700]} />
        </linearGradient>
        <linearGradient id={metalText} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={T[300]} />
          <stop offset="1" stopColor={T[600]} />
        </linearGradient>
      </defs>
      <g transform="rotate(-6 110 75)">
        {/* Trazos sueltos del marco, por fuera */}
        <path d="M22 14 L92 11" stroke={`url(#${metal})`} strokeWidth="4" strokeLinecap="square" />
        <path d="M128 141 L198 138" stroke={`url(#${metal})`} strokeWidth="4" strokeLinecap="square" />
        {/* Placa negra con esquinas cortadas y marco dorado */}
        <path
          d="M28 22 H196 L206 32 V112 L194 124 H26 L14 112 V36 Z"
          fill="#000"
          stroke={`url(#${metal})`}
          strokeWidth="5"
          strokeLinejoin="miter"
        />
        <text
          x="110"
          y="68"
          textAnchor="middle"
          textLength="160"
          lengthAdjust="spacingAndGlyphs"
          fill={`url(#${metalText})`}
          fontSize="46"
          fontWeight="900"
        >
          {first}
        </text>
        {/* Franja dorada del segundo renglón, más ancha que la placa */}
        <path d="M6 80 H214 L208 120 H0 Z" fill={`url(#${metal})`} />
        <text
          x="107"
          y="114"
          textAnchor="middle"
          textLength="168"
          lengthAdjust="spacingAndGlyphs"
          fill="#000"
          fontSize="40"
          fontWeight="900"
        >
          {rest.join(' ')}
        </text>
      </g>
    </svg>
  );
}

/**
 * Logo de Navidad en SVG: placa verde con marco dorado, "NAVIDAD" en dorado,
 * franja roja de la marca con "CARMANIA" que se sale del marco, un gorrito de
 * Papá Noel colgado de la esquina y destellos dorados. Colores del manual
 * (página "Eventos": rojo #D70707, verde #0F5132, dorado #C9A227).
 */
function NavidadBadge({ className }: { className: string }) {
  const id = useId().replace(/:/g, '');
  const gold = `nv-gold-${id}`;
  const goldText = `nv-gtext-${id}`;
  const green = `nv-green-${id}`;
  const red = `nv-red-${id}`;
  const T = EVENT_THEME;
  const sparkle = (x: number, y: number, r: number) => (
    <path
      d={`M${x} ${y - r} L${x + r * 0.28} ${y - r * 0.28} L${x + r} ${y} L${x + r * 0.28} ${y + r * 0.28} L${x} ${y + r} L${x - r * 0.28} ${y + r * 0.28} L${x - r} ${y} L${x - r * 0.28} ${y - r * 0.28} Z`}
      fill={T[300]}
    />
  );
  return (
    <svg
      viewBox="-16 -16 252 176"
      width={220}
      height={150}
      role="img"
      aria-label={`${CYBER.name} CARMANIA`}
      className={`w-auto font-display ${className}`}
    >
      <defs>
        <linearGradient id={gold} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#A8851C" />
          <stop offset="0.35" stopColor={T[300]} />
          <stop offset="0.6" stopColor="#C9A227" />
          <stop offset="1" stopColor="#A8851C" />
        </linearGradient>
        <linearGradient id={goldText} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FFF8DE" />
          <stop offset="1" stopColor="#F2C74A" />
        </linearGradient>
        <linearGradient id={green} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#13683F" />
          <stop offset="1" stopColor="#0A3A22" />
        </linearGradient>
        <linearGradient id={red} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#F0201F" />
          <stop offset="1" stopColor="#B00606" />
        </linearGradient>
      </defs>
      <g transform="rotate(-6 110 75)">
        {/* Placa verde con esquinas cortadas y marco dorado */}
        <path
          d="M28 22 H196 L206 32 V112 L194 124 H26 L14 112 V36 Z"
          fill={`url(#${green})`}
          stroke={`url(#${gold})`}
          strokeWidth="5"
          strokeLinejoin="miter"
        />
        {/* Centrado en la placa y sin apretar las letras (textLength cerca
            del ancho natural); el gorro va afuera de la esquina para no tapar
            la N. Relleno claro con contorno oscuro para que se lea chico sobre
            el verde. En la web se ve la imagen de CYBER.logo (este SVG
            rasterizado), porque Safari ignora textLength. */}
        <text
          x="110"
          y="69"
          textAnchor="middle"
          textLength="148"
          lengthAdjust="spacingAndGlyphs"
          fill={`url(#${goldText})`}
          stroke="#062A17"
          strokeWidth="3"
          paintOrder="stroke"
          fontSize="40"
          fontWeight="900"
          fontStyle="italic"
        >
          {CYBER.name}
        </text>
        {/* Franja roja de la marca, más ancha que la placa */}
        <path d="M6 80 H214 L208 120 H0 Z" fill={`url(#${red})`} stroke={`url(#${gold})`} strokeWidth="2" />
        <text
          x="107"
          y="111"
          textAnchor="middle"
          textLength="160"
          lengthAdjust="spacingAndGlyphs"
          fill="#FFFFFF"
          fontSize="30"
          fontWeight="900"
          fontStyle="italic"
        >
          CARMANIA
        </text>
        {/* Destellos dorados */}
        {sparkle(196, 14, 7)}
        {sparkle(208, 52, 4)}
        {sparkle(150, 136, 5)}
        {/* Gorrito de Papá Noel colgado de la esquina de arriba a la izquierda */}
        <g transform="translate(-14 -12) rotate(-24 34 30) scale(0.82)">
          <path d="M14 36 C18 14 38 2 58 8 C66 11 72 20 74 30 C64 22 52 22 46 30 Z" fill="#D70707" />
          <path d="M14 36 C18 14 38 2 58 8 C50 10 42 18 40 30 Z" fill="#F23A2E" opacity="0.55" />
          <rect x="8" y="30" width="46" height="13" rx="6.5" fill="#FFFFFF" />
          <rect x="8" y="30" width="46" height="5" rx="2.5" fill="#FFFFFF" />
          <path d="M10 39 H52" stroke="#E2E2E2" strokeWidth="2" strokeLinecap="round" />
          <circle cx="75" cy="32" r="7" fill="#FFFFFF" />
          <circle cx="73" cy="30" r="2.4" fill="#F3F3F3" />
        </g>
      </g>
    </svg>
  );
}

export function CyberLogo({
  className = 'h-12',
  priority = false,
}: {
  className?: string;
  /** Sobre el pliegue (hero): que cargue ya y no `lazy`. */
  priority?: boolean;
}) {
  const { phase, on } = useCyberPhase();
  if (!on) return null;

  return (
    // `hidden event:inline-flex`: antes de hidratar ya se oculta fuera de fecha.
    <span className="relative hidden flex-col items-center event:inline-flex">
      <EventMark priority={priority} className={`drop-shadow-[0_4px_14px_rgb(var(--cyber-glow)/0.55)] ${className}`} />
      {phase === 'extension' && (
        <span className="-mt-1 rounded-full bg-white px-2 py-0.5 font-display text-[9px] font-black italic uppercase tracking-widest text-black shadow-md">
          Extensión
        </span>
      )}
    </span>
  );
}
