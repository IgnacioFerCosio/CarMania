/**
 * Página de descarga de los 3 libros (`/guias/libros`), a donde lleva el mail
 * que recibe quien compra el combo.
 *
 * El repo es público, así que acá NO va el link a los PDF: viven en los
 * archivos de Shopify con una clave al azar en el nombre, y esa clave viaja en
 * el link del mail, después del `#` (`/guias/libros#<clave>`). Sin la clave la
 * página no puede armar los links.
 */
const ARCHIVOS = 'https://cdn.shopify.com/s/files/1/0706/6320/9075/files';

export type Libro = { archivo: string; titulo: string; tapa: string; para: string; planillas: string };

export const LIBROS: readonly Libro[] = [
  {
    archivo: 'no-regales-tu-auto',
    tapa: '/ebooks/tapa-no-regales-tu-auto.webp',
    titulo: 'No regales tu auto',
    para: 'Qué cuidar, qué arreglar y qué no, para venderlo bien.',
    planillas: '/guias/planillas/vender',
  },
  {
    archivo: 'que-no-te-versee-el-mecanico',
    tapa: '/ebooks/tapa-que-no-te-versee-el-mecanico.webp',
    titulo: 'Que no te versee el mecánico',
    para: 'Qué le pasa a tu auto y cómo pedir un presupuesto.',
    planillas: '/guias/planillas/mecanico',
  },
  {
    archivo: 'no-compres-un-problema',
    tapa: '/ebooks/tapa-no-compres-un-problema.webp',
    titulo: 'No compres un problema',
    para: 'Cómo revisar un usado antes de pagarlo.',
    planillas: '/guias/planillas/comprar',
  },
];

/** La clave del link del mail, o null si falta o no tiene forma de clave. */
export function claveDe(hash: string): string | null {
  const clave = hash.replace(/^#/, '');
  return /^[a-z0-9]{16,40}$/.test(clave) ? clave : null;
}

/** Dónde está el PDF. Sólo lo usa la descarga (`/api/libros`), del lado del servidor. */
export function linkPdf(libro: Libro, clave: string): string {
  return `${ARCHIVOS}/${libro.archivo}-${clave}.pdf`;
}

/** El link que baja el libro en vez de abrirlo. */
export function linkDescarga(libro: Libro, clave: string): string {
  return `/api/libros/${libro.archivo}/${clave}`;
}
