/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,

  // Carpeta de build. Por defecto `.next`, la misma que usa `next dev`.
  // Un `npm run build` con el dev server levantado le corrompe el cache al
  // dev ("Cannot find module ./XXX.js", páginas sin estilos), así que para
  // verificar sin pisar la sesión de desarrollo se corre apuntando a otra:
  //   NEXT_BUILD_DIR=.next-verify npm run build
  // En Cloudflare la variable no existe y el build sale en `.next` como
  // siempre; no hay que tocar nada del lado del hosting.
  distDir: process.env.NEXT_BUILD_DIR || '.next',

  // No exponemos en los headers que el sitio corre sobre Next.js.
  poweredByHeader: false,

  // Las landings con `comingSoon` se ven en las previews de Cloudflare (toda
  // rama que no sea `main`) y no en producción. Cloudflare define
  // `CF_PAGES_BRANCH` en el build; `env` lo inlinea en el server Y en el
  // cliente, así la card de /tienda (que hidrata) y la página dicen lo mismo.
  // En local no existe: ahí el que manda es `NODE_ENV` (ver `isPublished`).
  env: {
    CARMANIA_PREVIEW:
      process.env.CF_PAGES_BRANCH && process.env.CF_PAGES_BRANCH !== 'main' ? '1' : '',
  },

  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'cdn.shopify.com',
      },
    ],
    // AVIF primero (pesa ~25% menos que WebP); el navegador que no lo
    // soporte cae a WebP automáticamente.
    formats: ['image/avif', 'image/webp'],
  },
  // /soporte no tiene página propia (sólo /soporte/instalacion, la del QR de
  // la caja): la landing del soporte es /. next-on-pages compila esto en la
  // Function igual que headers(); un `_redirects` de Cloudflare no serviría,
  // porque no se aplica a lo que resuelve el `_worker.js`.
  async redirects() {
    return [{ source: '/soporte', destination: '/', statusCode: 301 }];
  },

  async headers() {
    // Fast Refresh de Next compila con `eval` en desarrollo, asi que el dev
    // server necesita 'unsafe-eval' o el bundle del cliente muere entero (se
    // cae la hidratacion y, entre otras cosas, los <video> de LazyVideo nunca
    // se montan). En produccion NO va. Estos son los headers que se sirven en
    // prod: next-on-pages compila este headers() en la Function de Cloudflare.
    // El `_headers` de la raiz NO se aplica (no llega al directorio de salida);
    // queda como espejo y check:csp exige que diga lo mismo que esta CSP.
    const devEval = process.env.NODE_ENV === 'development' ? " 'unsafe-eval'" : '';

    return [
      {
        source: '/(.*)',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
          { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains' },
          {
            key: 'Content-Security-Policy',
            value:
              "default-src 'self'; script-src 'self' 'unsafe-inline'" + devEval + " https://analytics.tiktok.com https://connect.facebook.net https://static.klaviyo.com https://static.cloudflareinsights.com https://*.klaviyo.com; style-src 'self' 'unsafe-inline' https://*.klaviyo.com; img-src 'self' data: blob: https:; font-src 'self' https://*.klaviyo.com; media-src 'self'; connect-src 'self' https://analytics.tiktok.com https://analytics-ipv6.tiktokw.us https://connect.facebook.net https://www.facebook.com https://v5-b75ccb2b73c54aa4a5098ab7f8533696.ecs.us-east-2.on.aws https://bded8a3c6ae-1-1053047382554.us-central1.run.app https://*.myshopify.com https://cloudflareinsights.com https://*.klaviyo.com; frame-src https://www.facebook.com https://*.klaviyo.com; frame-ancestors 'self'; base-uri 'self'; form-action 'self' https://www.facebook.com; object-src 'none'",
          },
        ],
      },
    ];
  },
};

module.exports = nextConfig;
