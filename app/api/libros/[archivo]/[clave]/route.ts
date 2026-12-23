/**
 * Descarga de un libro. Existe porque el navegador no puede forzar la descarga
 * de un archivo de otro dominio: lo abriría en pantalla. Esto lo trae de los
 * archivos de Shopify y lo entrega como adjunto. Ver `lib/guias/descargas.ts`.
 */
import { LIBROS, claveDe, linkPdf } from '@/lib/guias/descargas';

export const runtime = 'edge';

const noEsta = () =>
  new Response('No encontramos el libro. Abrí de nuevo el link del mail de tu compra.', {
    status: 404,
    headers: { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'no-store', 'x-robots-tag': 'noindex' },
  });

export async function GET(_req: Request, { params }: { params: { archivo: string; clave: string } }) {
  const libro = LIBROS.find((l) => l.archivo === params.archivo);
  const clave = claveDe(params.clave);
  if (!libro || !clave) return noEsta();

  const pdf = await fetch(linkPdf(libro, clave)).catch(() => null);
  if (!pdf?.ok || !pdf.body) return noEsta();

  const headers = new Headers({
    'content-type': 'application/pdf',
    'content-disposition': `attachment; filename="${libro.archivo}.pdf"`,
    'cache-control': 'private, no-store',
    'x-robots-tag': 'noindex',
  });
  const largo = pdf.headers.get('content-length');
  if (largo) headers.set('content-length', largo);
  return new Response(pdf.body, { headers });
}
