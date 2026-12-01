# Imágenes, video y exportación

## Generación con Gemini

Las imágenes se generan con la skill
**`generar-imagenes-gemini:generar-imagenes-gemini`** (ese es el nombre exacto
para el Skill tool; el nombre corto da "Unknown skill"). Usa el chat de Gemini
en el Chrome de Ignacio, con su plan pago, sin API. Cargala y usá su
procedimiento para **cargar los prompts, revisar con zoom, corregir y bajar**
(sus secciones 3 a 5), con estos cambios propios de las landings CARMANIA:

- **El plan de imágenes es el de este archivo** (tabla "Slots y medidas"), no
  la tabla genérica de su sección 2: nuestras secciones y formatos son otros.
- **Referencia = la imagen maestra** (paso 1 de abajo), adjuntada en cada
  chat; las fotos reales sirven para generar la maestra.
- **Logos**: su regla "no logos" vale para todo menos la caja de CARMANIA en
  "qué incluye" y los packs, que lo lleva a propósito (ver abajo).
- **Descargas**: pide una sola confirmación para todo el lote; pedila con la
  lista de slots. Bajan a Descargas: movelas a `<carpeta del producto>/generadas/`
  con el ID del slot (`BAS-04-v2.jpeg`) y exportalas desde ahí.
- **Límite diario**: el plan corta alrededor de 15 imágenes por día, y una
  landing lleva 15 o más (más los retoques). Generá primero lo que más se ve
  (card de /tienda, cuadros, packs, qué incluye) y avisá si quedan pendientes.
- **Video**: esa skill no lo cubre. Veo se usa en el mismo Gemini por Chrome,
  con el mismo cuidado (pestaña propia, confirmación de descarga), y se
  exporta con la receta de "Video" de abajo.

Ejemplos de prompts completos: `docs/superpowers/specs/basurero-prompts.md`
e `inflador-prompts.md`.

1. **Imagen maestra primero.** Adjuntá las mejores fotos reales del producto
   (de la carpeta de Ignacio o de la competencia, como referencia de forma) y
   pedí un render de estudio limpio: **sin logos, sin textos, sin grabados**.
   Si tiene una parte móvil (tapa, manguera), mostrala en las dos posiciones.
   Guardala como `basurero-maestra.png`-style en la carpeta del producto.
2. **Bloque fijo de tamaño** al principio de cada prompt: las medidas reales
   y una comparación ("del alto de una lata alta, entra en una mano"). Sin
   esto la IA agranda el producto (pasó con el inflador: hubo que rehacer
   todo con un v2).
3. **Un prompt por slot**, en inglés, con el archivo de destino y la medida.
   Interiores de auto oscuros y modernos, **sin logos de marcas de auto** en
   volante o palanca (la IA copia el BMW de las referencias), luz cálida o de
   estudio, acentos rojos `#D70707` donde suma.
4. **Volante a la izquierda.** En Argentina se maneja con volante a la
   izquierda: en toda toma donde se vea, va a la izquierda, con el conductor
   a la izquierda y la palanca o la perilla a su derecha. Pedilo explícito
   ("left-hand drive car, steering wheel on the LEFT side") porque Gemini lo
   pone a la derecha seguido, y revisá que la perspectiva sea una sola
   (consola, tablero y volante vistos desde el mismo punto). Si salió a la
   derecha, espejar la imagen la arregla **sólo si no tiene texto** (letras de
   una perilla, números del tablero quedan al revés); si tiene, regenerala.
5. **Producto dentro de la escena, no pegado.** Apoyado de verdad (en el
   portavasos, en el bolsillo de la puerta), a escala real, con sombra de
   contacto y la luz de la escena. Si parece un recorte de otro tamaño,
   regenerala.
6. **Retoque** hasta que quede realista: tamaño real del producto contra
   manos y objetos, sin manos raras, sin texto falso, la tapa/partes donde
   van. Mirá cada resultado antes de exportarlo.
7. Originales y versiones fuera del repo, en
   `<carpeta del producto>/generadas/` (`BAS-04-v1.jpeg`, `-v2`…).

### Imágenes con la caja

En "qué incluye" y los packs, la caja lleva el **logo de CARMANIA grande y
realista**: impreso o en foil sobre el frente, siguiendo la perspectiva, la
textura y la luz, nunca como un logo plano pegado. Adjuntá `public/logo.png`.

### Recortes sin fondo (comparativa)

Gemini no da canal alfa: generá sobre fondo liso y recortá localmente,
verificando que el alfa sea real (min 0, max 255) y sin halo. Misma luz y
ángulo en las tres figuras, para que se vean como una familia.

### Lo que nunca se genera

Fotos de clientes para reseñas (ver regla 4 de SKILL.md), capturas de
"pruebas" (certificados, notas de prensa) ni cualquier imagen que el cliente
lea como evidencia de algo que no pasó.

## Slots y medidas

Todo se exporta **al tamaño en que se ve** (en Cloudflare `/_next/image`
devuelve el original, no achica).

| Slot | Archivo | Medida |
|---|---|---|
| Hero (imagen) | `hero/<slug>-hero.webp` | 1080² |
| Hero (video) | `hero/<slug>-hero.mp4` + `-hero-poster.webp` | 540² |
| Card de /tienda | `hero/<slug>-oscuro.webp` | 1200² |
| 6 cuadros | `use-cases/<beneficio>.webp` | 400×600 |
| Pasos (imagen) | `how-to-use/0N-<paso>.webp` | 1200×1000 |
| Pasos (video) | `how-to-use/0N-<paso>.mp4` | 540² |
| Qué incluye | `whats-in-box/que-incluye.webp` | 1024² |
| Packs | `bundles/<Producto>X1.webp` … X3 | 900² |
| Comparativa | `comparativa/<nombre>.webp` (alfa) | 235×420 (nuestro), 336×378 (otros) |

IDs de slot: tres letras del producto + número (`BAS-01…15`, `INF-01…`),
usados en los placeholders, los prompts y la tabla de `-assets.md`.

## Exportación y optimización

- webp **q80, method 6** (`scripts/optimizar_imagenes.py public/<slug>`):
  baja ~40 % sin diferencia visible a 100 %. Conserva el alfa de los recortes.
- Referencia de pesos de una landing liviana: cuadros 7–20 KB, pasos 40–60 KB,
  packs 11–18 KB, recortes 5–10 KB.

## Video

Prioridad: **material real** (de Ignacio o del proveedor) → si no hay,
**Gemini (Veo)** animando la foto aprobada del slot.

Formato de la landing (como el trabavolante): MP4 H.264 cuadrado 540×540,
**sin audio**, 30 fps, CRF 30, `+faststart`, loop, ≤ ~600 KB el hero y
~150–400 KB los pasos. Tiene que estar en `/public` (la CSP es
`media-src 'self'`). El poster es el primer frame en webp.

Receta ffmpeg (desde la raíz del repo):

```bash
# 1) ¿Píxeles cuadrados? Si SAR no es 1:1, el video "cuadrado" en realidad no lo es.
ffprobe -v error -show_entries stream=width,height,sample_aspect_ratio -of compact "$SRC"
# 2) Dónde corta cada escena (para sacar tramos, p. ej. un unboxing con otra marca)
ffmpeg -hide_banner -i "$SRC" -vf "select='gt(scene,0.25)',showinfo" -an -f null - 2>&1 | grep -o "pts_time:[0-9.]*"
# 3) Exportar: desde el segundo $SS, a proporción real, recorte cuadrado centrado
ffmpeg -y -ss $SS -i "$SRC" -an \
  -vf "scale=iw*sar:ih,setsar=1,crop='min(iw,ih)':'min(iw,ih)',scale=540:540:flags=lanczos,fps=30" \
  -c:v libx264 -preset veryslow -crf 30 -pix_fmt yuv420p -movflags +faststart public/<slug>/hero/<slug>-hero.mp4
# 4) Poster = primer frame
ffmpeg -y -i public/<slug>/hero/<slug>-hero.mp4 -frames:v 1 -c:v libwebp -quality 78 public/<slug>/hero/<slug>-hero-poster.webp
```

Lo del paso 1 no es teórico: el video de CarMount venía en 1440² con píxeles
3:2 y la primera exportación salió estirada. Antes de dar un video por bueno,
mirá una grilla de cuadros (`-vf "fps=0.75,scale=256:256,tile=5x2"`).

Con Veo: adjuntá la foto aprobada del slot como primer cuadro, pedí cámara
fija o un push-in lento, movimiento natural de manos, 3–5 s, que termine
cerca del primer cuadro para que el loop no salte, y que el producto conserve
forma, tamaño y terminación. Después exportá con la receta de arriba.

Al pasar el hero a video: `heroMedia.kind: 'video'` + `poster`, y en la
página precargá el poster en lugar de `src`.
