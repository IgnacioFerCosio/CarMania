# Revisión final de rendimiento

El último paso, con todo terminado: medir cómo carga y se ve la landing en
mobile y en desktop, y corregir lo que esté fuera de rango. La mayoría del
tráfico viene de anuncios en el celular: una landing lenta pierde la venta
antes de que se vea el hero.

## Dos mediciones

1. **Local, con el build de producción** (siempre). El dev server no sirve
   para medir: compila en el momento y no comprime. Las `comingSoon` dan 404
   en un build normal; con `CF_PAGES_BRANCH` de una rama que no sea `main`
   el build se comporta como la preview de Cloudflare y las muestra:

   ```bash
   # Pará antes tu preview de dev: usa la misma carpeta .next-preview
   NEXT_BUILD_DIR=.next-preview CF_PAGES_BRANCH=feat/<slug> npm run build
   ```

   y `preview_start` con **`carmania-prod`** (`npm run start` sobre
   `.next-preview`). Al terminar, pará ese server y restaurá `tsconfig.json`.
   La salida del build ya da un dato: el "First Load JS" de `/<slug>`
   (referencia: `/basurero` 155 kB, compartido 87 kB).

2. **PageSpeed Insights sobre la preview de Cloudflare** (si la rama ya está
   pusheada, con el OK de Ignacio para el push): `pagespeed.web.dev` con la
   URL de la preview, mobile y desktop. Son números con red y CPU de celular
   simuladas, los que más se parecen a la realidad. La local no tiene red
   lenta: sus tiempos salen optimistas, sirve para pesos, cantidad de
   requests, CLS y elementos.

## Qué medir (local), en mobile 375 px y en desktop

Cargá `/<slug>` limpia (pestaña nueva), esperá unos segundos y corré:

```js
const lcp = await new Promise(r => { let x; new PerformanceObserver(l => { x = l.getEntries().at(-1) }).observe({ type: 'largest-contentful-paint', buffered: true }); setTimeout(() => r(x), 300) });
const cls = await new Promise(r => { let v = 0; new PerformanceObserver(l => { for (const e of l.getEntries()) if (!e.hadRecentInput) v += e.value }).observe({ type: 'layout-shift', buffered: true }); setTimeout(() => r(v), 300) });
const nav = performance.getEntriesByType('navigation')[0], res = performance.getEntriesByType('resource');
const kb = a => Math.round(a.reduce((s, e) => s + (e.transferSize || e.encodedBodySize || 0), 0) / 1024);
({
  lcp: Math.round(lcp?.startTime), lcpEl: lcp?.element?.tagName + ' ' + (lcp?.url || '').replace(location.origin, ''),
  cls: +cls.toFixed(3), requests: res.length, totalKB: kb(res) + Math.round(nav.transferSize / 1024),
  jsKB: kb(res.filter(e => e.initiatorType === 'script')), imgKB: kb(res.filter(e => e.initiatorType === 'img')),
  videoKB: kb(res.filter(e => /\.mp4/.test(e.name))),
  // Fotos (no SVG) que bajan al menos 1,6 veces más píxeles de los que se ven
  oversized: [...document.images].filter(i => i.complete && i.naturalWidth && !/\.svg/.test(i.currentSrc) && i.getBoundingClientRect().width)
    .map(i => ({ src: i.currentSrc.replace(location.origin, ''), nat: i.naturalWidth, shown: Math.round(i.getBoundingClientRect().width * devicePixelRatio) }))
    .filter(x => x.nat > x.shown * 1.6),
})
```

Después bajá por toda la página y volvé a medir `requests`, `totalKB` e
`imgKB` (con todo lo lazy cargado).

## Rangos objetivo

| Métrica | Objetivo | Referencia `/basurero` (local, mobile) |
|---|---|---|
| LCP | < 2,5 s en PageSpeed mobile; el elemento LCP es el poster o la imagen del hero, nunca una foto de más abajo | 0,56 s, el video del hero |
| CLS | < 0,1 (idealmente 0) | 0 |
| Carga inicial (sin bajar) | ≲ 1,2 MB, con el video del hero como lo más pesado | ~1 MB (video 403 KB) |
| Video del hero | ≤ ~600 KB, 540², sin audio | 412 KB |
| Poster del hero | ≤ ~25 KB | 11 KB |
| Fotos de secciones | webp q80 al tamaño del slot (ver `imagenes-y-video.md`) | cuadros 7–20 KB |
| Errores | ninguna request ≥ 400, ninguna imagen rota, consola sin errores propios | — |

## Qué revisar además de los números

- **Visual en los dos tamaños** (y a ~800 y 1024 px para el badge del hero):
  sin scroll horizontal, nada cortado, la animación propia fluida y en loop,
  los rótulos de use cases parejos.
- **El LCP correcto**: si el LCP no es el hero, algo pesado arriba del
  pliegue está compitiendo (una foto sin `loading="lazy"`, una fuente).
- **Animaciones**: que la propia se pause fuera de pantalla y no re-renderice
  (Performance de Chrome o, más simple, que el componente no tenga un
  `setState` en un intervalo).
- **Videos de los pasos**: que carguen recién al acercarse (`LazyVideo`).

## Cómo reportarlo

Una tabla corta en el resumen final con mobile y desktop (LCP, CLS, peso,
requests, puntaje de PageSpeed si se midió), lo que corregiste y lo que
queda fuera de rango con el motivo.
