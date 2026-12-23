/**
 * Sonidos de fallas: a donde llevan los botones "Escuchar" de los ebooks.
 *
 * Post-compra, como /soporte/instalacion: estática, sin Shopify ni carrito,
 * noindex y fuera del sitemap. Todo el copy sale de lib/guias/sonidos.ts.
 * El reproductor es el nativo: sin JS y con `preload="none"`, así no baja
 * ningún audio hasta que lo tocan.
 */
import type { Metadata } from 'next';
import { SONIDOS } from '@/lib/guias/sonidos';
import { VolverALibros } from '@/components/guias/VolverALibros';

export const metadata: Metadata = {
  title: 'Cómo suena cada falla | CARMANIA',
  description: 'Escuchá los ruidos más comunes de un auto y qué se revisa primero en cada caso.',
  robots: { index: false, follow: true },
};

export default function SonidosPage() {
  return (
    <main className="mx-auto max-w-2xl px-4 pb-14 pt-6 md:px-6 md:pt-10">
      <div className="flex h-11 items-center justify-between gap-3">
        {/* eslint-disable-next-line @next/next/no-img-element -- en Cloudflare `/_next/image` no optimiza */}
        <img src="/logo.webp" alt="CARMANIA" className="h-9 w-auto" />
        <VolverALibros />
      </div>

      <h1 className="heading-display mt-8 text-[34px] leading-none sm:text-5xl">
        Cómo suena <span className="accent-italic">cada falla</span>
      </h1>
      <p className="mt-4 text-[15px] leading-snug text-ink-300">
        Son ejemplos para orientarte: tu auto puede sonar distinto. Si dudás, grabá el ruido y mandáselo a tu mecánico.
      </p>

      <ul className="mt-7 space-y-3">
        {SONIDOS.map((s) => (
          <li
            key={s.id}
            id={s.id}
            className="scroll-mt-4 rounded-2xl border border-ink-800 bg-ink-900/60 p-4 target:border-accent"
          >
            <h2 className="font-display text-lg font-black uppercase italic leading-tight text-white">{s.titulo}</h2>
            <p className="mt-1 text-sm text-ink-300">{s.cuando}</p>

            <audio controls preload="none" src={s.audio} aria-label={s.titulo} className="mt-3 w-full" />

            <p className="mt-3 text-sm leading-snug text-ink-200">
              <b className="text-white">{s.urgente ? 'Urgente. ' : 'Pedí turno. '}</b>
              {s.revisar}
            </p>
          </li>
        ))}
      </ul>
    </main>
  );
}
