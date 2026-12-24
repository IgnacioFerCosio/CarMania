/**
 * Copy de /libros, la landing de los 3 libros digitales. No es una
 * `LandingConfig`: no tiene packs ni envío. Precios e ids en `lib/ebooks.ts`.
 *
 * Todo lo que promete tiene que estar en los PDF (docs/ebook, fuera del repo) o
 * en `lib/guias/`. Nada de "revisado por un mecánico" mientras no lo esté.
 */
export type EjemploPlanilla = {
  titulo: string;
  filas: readonly { label: string; valor: string }[];
  resultado: string;
  valor: string;
};

export type LibroLanding = {
  id: string;
  titulo: string;
  tapa: string;
  momento: string;
  /** La contratapa: gancho y texto. */
  gancho: string;
  contratapa: readonly string[];
  adentro: readonly string[];
  planillas: readonly string[];
  /** Cuenta de muestra: el resultado es el que da `planillas-calculo.ts`. */
  ejemplo: EjemploPlanilla;
};

export const LIBROS_LANDING = {
  metadata: {
    title: 'Los 3 libros del auto | CARMANIA',
    description:
      'Tres libros digitales para vender, arreglar y comprar un auto sin perder plata. En PDF, con planillas para completar en el celular.',
    canonical: '/libros',
  },
  hero: {
    linea1: 'Que el auto',
    linea2: 'no te funda',
    sub: 'Tres libros digitales para no perder plata cuando vendés, cuando lo llevás al taller y cuando comprás. Sin vueltas y sin saber de mecánica.',
    cta: 'Quiero los 3 libros',
    datos: ['3 libros en PDF', 'Más de 200 páginas', 'Planillas para el celular'],
  },
  libros: [
    {
      id: 'vender',
      titulo: 'No regales tu auto',
      tapa: '/ebooks/libro-no-regales-tu-auto.webp',
      momento: 'Para vender',
      gancho: '"Tiene un detallecito acá."',
      contratapa: [
        'Llega alguien a ver tu auto. Da una vuelta, pasa la mano por el paragolpes, mira el tablero. Todavía no lo arrancó y ya está pensando cuánto te va a pedir de rebaja.',
        'Cada una de esas frases es plata. Y casi todas se pueden contestar, o evitar, si te preparaste antes.',
      ],
      adentro: [
        'Cuánto vale hoy tu auto, en seis pasos',
        'Qué conviene arreglar y qué no',
        'Las 15 fotos y el aviso que tenés que publicar',
        'Cómo negociar y cobrar seguro',
      ],
      planillas: ['Avisos comparables', 'Mis tres números', 'Arreglar o avisar', 'Checklist de 30 puntos', 'Services y vencimientos'],
      ejemplo: {
        titulo: 'Arreglar o avisar',
        filas: [
          { label: 'Cuesta arreglarlo', valor: '$60.000' },
          { label: 'Me descuentan si lo dejo', valor: '$150.000' },
        ],
        resultado: 'Conviene arreglarlo',
        valor: 'Diferencia a favor: $90.000',
      },
    },
    {
      id: 'mecanico',
      titulo: 'Que no te versee el mecánico',
      tapa: '/ebooks/libro-que-no-te-versee-el-mecanico.webp',
      momento: 'Para el taller',
      gancho: '"Lo abrimos y hay que cambiar también esto."',
      contratapa: [
        'No sabés si es cierto. No sabés si es caro. Y necesitás el auto mañana. Entonces decís que sí.',
        'Este libro es para ese llamado. No te va a convertir en mecánico, ni hace falta: te dice qué preguntar, qué pedir por escrito y cuándo frenar.',
      ],
      adentro: [
        'Qué es urgente y qué puede esperar',
        'Las luces del tablero, sin pánico',
        'Los versos más comunes y qué contestar',
        '10 sonidos para escuchar cómo suena cada falla',
      ],
      planillas: ['Mi auto', 'Mi síntoma', 'Lo que autoricé', 'Checklist de 30 puntos', 'Mis trabajos'],
      ejemplo: {
        titulo: 'Mis trabajos',
        filas: [
          { label: 'Service', valor: '$120.000' },
          { label: 'Pastillas de freno', valor: '$90.000' },
        ],
        resultado: 'Total gastado',
        valor: '$210.000',
      },
    },
    {
      id: 'comprar',
      titulo: 'No compres un problema',
      tapa: '/ebooks/libro-no-compres-un-problema.webp',
      momento: 'Para comprar',
      gancho: '"Hay otra persona que lo viene a ver a las seis."',
      contratapa: [
        'El auto brilla. El precio cierra. Y vos ya no lo estás revisando: te estás imaginando manejándolo. Así es como se compran los problemas.',
        'La diferencia entre un buen usado y un dolor de cabeza casi nunca es la suerte. Es el orden. Este libro es ese orden.',
      ],
      adentro: [
        'Las diez preguntas antes de ir a verlo',
        'Cómo descubrir choques, óxido y kilómetros raros',
        'La prueba de manejo, paso a paso',
        'Papeles, seña y pago sin sustos',
      ],
      planillas: ['Cuánto puedo gastar', 'Comparar autos', 'Checklist de 30 puntos'],
      ejemplo: {
        titulo: 'Comparar autos',
        filas: [
          { label: 'Auto 1, con arreglos', valor: '$16.000.000' },
          { label: 'Auto 2, con arreglos', valor: '$15.500.000' },
        ],
        resultado: 'El de menor costo real: Auto 2',
        valor: '$15.500.000',
      },
    },
  ] satisfies readonly LibroLanding[],
  planillas: {
    titulo: 'Las planillas hacen',
    acento: 'la cuenta por vos',
    sub: 'Cada libro trae las suyas. Las abrís desde el PDF, las completás en el celular y te dan el resultado. Lo que escribís queda sólo en tu celular.',
  },
  pasos: [
    { titulo: 'Comprás', texto: 'Pagás como siempre, con tarjeta o Mercado Pago.' },
    { titulo: 'Te llega el mail', texto: 'Con el link para bajar los tres libros. No hay envío que esperar.' },
    { titulo: 'Los tenés para siempre', texto: 'Quedan guardados en tu celular o en tu compu.' },
  ],
  compra: {
    titulo: 'Los 3 libros,',
    acento: 'un solo precio',
    incluye: [
      'No regales tu auto',
      'Que no te versee el mecánico',
      'No compres un problema',
      'Todas las planillas para el celular',
      '10 sonidos de fallas para comparar',
    ],
  },
  /** Franja de arriba fuera de los eventos. Sin la garantía de 30 días de la tienda: los PDF no tienen devolución. */
  promo: ['Te llegan por mail', '3 cuotas sin interés', 'Planillas incluidas'],
  faq: [
    { q: '¿Son libros en papel?', a: 'No, son digitales, en PDF. No se envía nada a tu casa: te llega un mail con el link para descargarlos después de pagar.' },
    { q: '¿Hace falta saber de mecánica?', a: 'No. Están escritos para quien maneja, no para quien arregla. Te dicen qué mirar, qué preguntar y cuándo consultar.' },
    { q: '¿Los puedo leer en el celular?', a: 'Sí, están diseñados para leerse en el celular. También se abren en la compu o en una tablet.' },
    { q: '¿Sirven para mi auto?', a: 'Sí. No son manuales de un modelo: explican cómo cuidar, arreglar, vender y comprar cualquier auto particular en Argentina.' },
    { q: '¿Reemplazan al mecánico?', a: 'No. Te ayudan a entender lo que te dicen y a pedir bien un presupuesto. Si algo toca frenos, dirección o cubiertas, hacelo revisar.' },
    { q: '¿Tienen devolución?', a: 'No. Al ser archivos digitales que se descargan, los libros no tienen devolución. Si tenés algún problema para descargarlos o abrirlos, escribinos por WhatsApp y te ayudamos.' },
    { q: '¿Puedo comprar uno solo?', a: 'Por ahora los tres se venden juntos.' },
  ],
  whatsapp: 'Hola CARMANIA! Quería consultar por los 3 libros del auto.',
} as const;
