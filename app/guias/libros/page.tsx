/**
 * Descarga de los 3 libros digitales: a donde lleva el mail de la compra.
 * Post-compra, como /guias/sonidos: estática, noindex y fuera del sitemap y
 * del embudo.
 */
import type { Metadata } from 'next';
import { Descargas } from '@/components/guias/Descargas';

export const metadata: Metadata = {
  title: 'Tus libros | CARMANIA',
  description: 'Descargá los libros digitales de tu compra.',
  robots: { index: false, follow: true },
};

export default function LibrosPage() {
  return (
    <main className="mx-auto max-w-2xl px-4 pb-14 pt-6 md:px-6 md:pt-10">
      {/* eslint-disable-next-line @next/next/no-img-element -- en Cloudflare `/_next/image` no optimiza */}
      <img src="/logo.webp" alt="CARMANIA" className="h-9 w-auto" />
      <h1 className="heading-display mt-8 text-[34px] leading-none sm:text-5xl">
        Tus libros <span className="accent-italic">ya están listos</span>
      </h1>
      <p className="mt-4 text-[15px] leading-snug text-ink-300">
        Tocá Descargar y te queda guardado en el celular o en la compu.
      </p>
      <Descargas />
      <a
        href="/guias/sonidos"
        className="mt-3 block rounded-2xl border border-ink-800 bg-ink-900/60 p-4 transition hover:border-ink-600"
      >
        <span className="block font-display text-lg font-black uppercase italic leading-tight text-white">
          Escuchá cómo suena cada falla
        </span>
        <span className="mt-1 block text-sm leading-snug text-ink-300">
          Los ruidos más comunes y qué se revisa primero.
        </span>
      </a>
      <p className="mt-6 text-sm leading-snug text-ink-300">
        Guardá el mail de tu compra: con ese link podés volver a bajarlos cuando quieras.
      </p>
    </main>
  );
}
