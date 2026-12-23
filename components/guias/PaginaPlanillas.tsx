/**
 * Página de planillas de un ebook. Post-compra, como /guias/sonidos: estática,
 * sin Shopify ni carrito, noindex y fuera del sitemap y del embudo.
 */
import type { Metadata } from 'next';
import type { GuiaPlanillas } from '@/lib/guias/planillas';
import { Planillas } from './Planillas';
import { VolverALibros } from './VolverALibros';

export const metadataPlanillas = (guia: GuiaPlanillas): Metadata => ({
  title: `Planillas: ${guia.libro} | CARMANIA`,
  description: 'Las planillas de la guía, para completar en el celular.',
  robots: { index: false, follow: true },
});

export function PaginaPlanillas({ guia }: { guia: GuiaPlanillas }) {
  return (
    <main className="mx-auto max-w-2xl px-4 pb-14 pt-6 md:px-6 md:pt-10">
      <div className="flex h-11 items-center justify-between gap-3">
        {/* eslint-disable-next-line @next/next/no-img-element -- en Cloudflare `/_next/image` no optimiza */}
        <img src="/logo.webp" alt="CARMANIA" className="h-9 w-auto" />
        <VolverALibros />
      </div>
      <h1 className="heading-display mt-8 text-[34px] leading-none sm:text-5xl">
        Tus <span className="accent-italic">planillas</span>
      </h1>
      <p className="mt-3 text-[15px] font-semibold text-white">De la guía &ldquo;{guia.libro}&rdquo;</p>
      <Planillas guia={guia} />
    </main>
  );
}
