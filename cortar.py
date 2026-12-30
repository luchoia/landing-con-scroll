"""Corta una imagen "explotada" (capas separadas, fondo transparente) en una imagen por capa.

Uso: python3 cortar.py mi-producto.png      Necesita Pillow: python3 -m pip install pillow
Guarda imagenes/capa-1.webp, capa-2.webp... de arriba a abajo e imprime sus medidas para producto.json.
"""
import json
import sys
from pathlib import Path

from PIL import Image

im = Image.open(sys.argv[1]).convert("RGBA")
alfa = im.getchannel("A").point(lambda v: 255 if v > 40 else 0)
if alfa.getextrema()[0] == 255:
    sys.exit("La imagen no tiene fondo transparente. Pídela otra vez con canal alfa.")

# Una fila vacía separa dos capas
filas = [alfa.crop((0, y, im.width, y + 1)).getbbox() is not None for y in range(im.height)]
tramos, inicio = [], None
for y, llena in enumerate(filas + [False]):
    if llena and inicio is None:
        inicio = y
    elif not llena and inicio is not None:
        if y - inicio > im.height * 0.02:  # menos que eso es una miga suelta
            tramos.append((inicio, y))
        inicio = None

cajas = []
for a, b in tramos:
    x0, _, x1, _ = alfa.crop((0, a, im.width, b)).getbbox()
    cajas.append((x0, a, x1, b))
izq, ancho = min(c[0] for c in cajas), max(c[2] for c in cajas) - min(c[0] for c in cajas)
u = 1000 / ancho  # la capa más ancha mide 1000

salida, y = [], 0
carpeta = Path(__file__).parent / "imagenes"
carpeta.mkdir(exist_ok=True)
for i, c in enumerate(cajas, 1):
    capa = im.crop(c)
    capa.thumbnail((1100, 1100))
    capa.save(carpeta / f"capa-{i}.webp", quality=84, method=6)
    salida.append({"imagen": f"capa-{i}.webp", "titulo": "", "texto": "", "x": round((c[0] - izq) * u), "y": round(y), "ancho": round((c[2] - c[0]) * u)})
    y += (c[3] - c[1]) * u * 0.62  # cerrado, cada capa tapa parte de la de abajo: ajusta "y" mirando la página
sobran = sorted(f.name for f in carpeta.glob("capa-*.webp") if f.name not in {c["imagen"] for c in salida})
if sobran:
    print("De un producto anterior, ya no se usan:", ", ".join(sobran))
print(f"{len(cajas)} capas. Pega esto en producto.json y ajusta la \"y\" de cada una:")
print(json.dumps(salida, ensure_ascii=False, indent=2))
