"""Recomprime los webp de una landing a q80 (method 6), sin cambiar el tamaño.

Uso (desde la raíz del repo):
    python .claude/skills/landing-carmania/scripts/optimizar_imagenes.py public/<slug> [--dry-run]

Baja ~40 % el peso de las fotos generadas sin diferencia visible a 100 %
(medido en /basurero: 625 → 385 KB). Conserva el canal alfa de los recortes.
Saltea los posters de video (ya salen chicos de ffmpeg) y los archivos que
no bajarían al menos un 10 % (ya optimizados: correrlo dos veces no los
degrada). Con --dry-run sólo informa.
"""
import glob
import io
import os
import sys

from PIL import Image

QUALITY = 80


def main() -> None:
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    dry = "--dry-run" in sys.argv
    if len(args) != 1:
        sys.exit(__doc__)
    total_before = total_after = 0
    for path in sorted(glob.glob(os.path.join(args[0], "**", "*.webp"), recursive=True)):
        if "poster" in os.path.basename(path):
            continue
        im = Image.open(path)
        im.load()
        before = os.path.getsize(path)
        buf = io.BytesIO()
        im.save(buf, "WEBP", quality=QUALITY, method=6)
        after = len(buf.getvalue())
        # Menos de 10 % de ahorro = ya estaba optimizada: recomprimirla de
        # nuevo sólo le suma pérdida.
        if after > before * 0.9:
            after = before
        elif not dry:
            with open(path, "wb") as f:
                f.write(buf.getvalue())
        total_before += before
        total_after += after
        print(f"{before // 1024:5} KB -> {after // 1024:5} KB  {path}")
    print(f"total {total_before // 1024} KB -> {total_after // 1024} KB" + (" (dry-run)" if dry else ""))


if __name__ == "__main__":
    main()
