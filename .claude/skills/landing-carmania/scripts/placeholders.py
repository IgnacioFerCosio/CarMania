"""Genera las imágenes "FOTO PENDIENTE" de una landing nueva.

Uso (desde la raíz del repo):
    python .claude/skills/landing-carmania/scripts/placeholders.py <slug> <spec.json>

spec.json es una lista de slots:
    [["BAS-01", "hero/basurero-hero.webp", 1080, 1080, "Hero: ..."], ...]

Cada placeholder es una caja oscura con borde rojo que dice el ID, qué va y
la medida, guardada en public/<slug>/<archivo> con el tamaño exacto del slot.
Así check:assets pasa desde el primer commit y cada foto se reemplaza
subiendo el archivo con el mismo nombre. Necesita Pillow y Arial (Windows).
"""
import json
import os
import sys
import textwrap

from PIL import Image, ImageDraw, ImageFont

FONT = r"C:\Windows\Fonts\arial.ttf"
FONT_BOLD = r"C:\Windows\Fonts\arialbd.ttf"
BG = (36, 38, 42)
RED = (230, 57, 70)


def placeholder(slot_id: str, rel: str, w: int, h: int, brief: str, slug: str) -> Image.Image:
    s = min(w, h) / 1080
    im = Image.new("RGB", (w, h), BG)
    d = ImageDraw.Draw(im)
    m = max(8, int(36 * s))
    d.rectangle([m, m, w - m - 1, h - m - 1], outline=RED, width=max(2, int(4 * s)))
    f1 = ImageFont.truetype(FONT_BOLD, int(44 * s))
    f2 = ImageFont.truetype(FONT_BOLD, int(84 * s))
    f3 = ImageFont.truetype(FONT, int(38 * s))
    f4 = ImageFont.truetype(FONT, int(28 * s))
    cx = w / 2
    y = h * (0.30 if h > w else 0.28)
    d.text((cx, y), "FOTO PENDIENTE", font=f1, fill=RED, anchor="mm")
    y += 110 * s
    d.text((cx, y), slot_id, font=f2, fill=(255, 255, 255), anchor="mm")
    y += 110 * s
    chars = max(18, int((w - 2 * m - 60 * s) / (38 * s * 0.5)))
    for line in textwrap.wrap(brief, chars):
        d.text((cx, y), line, font=f3, fill=(200, 200, 205), anchor="mm")
        y += 64 * s
    d.text((cx, h - m - 60 * s), f"{w}×{h} · /{slug}/{rel}", font=f4, fill=(140, 140, 145), anchor="mm")
    return im


def main() -> None:
    if len(sys.argv) != 3:
        sys.exit(__doc__)
    slug, spec_path = sys.argv[1], sys.argv[2]
    with open(spec_path, encoding="utf-8") as f:
        slots = json.load(f)
    for slot_id, rel, w, h, brief in slots:
        path = os.path.join("public", slug, rel)
        os.makedirs(os.path.dirname(path), exist_ok=True)
        placeholder(slot_id, rel, w, h, brief, slug).save(path, "WEBP", quality=80)
        print(f"{slot_id}  {path}  {w}x{h}")


if __name__ == "__main__":
    main()
