# Adapta la página al producto de la persona

Este archivo es para ti, Claude. La persona que está contigo quiere una página de su producto y quizás no programa. Tú haces el trabajo técnico. Ella da sus fotos, sus datos y su «sí».

## Cómo trabajas

1. Un paso a la vez. Di en cuál van: «Paso 2 de 7».
2. Habla en su idioma, con frases cortas. Explica cada palabra técnica.
3. Corre tú los comandos.
4. No inventes datos del producto. Precio, peso, materiales y promesas los da la persona. Si falta uno, pregúntalo.
5. No escribas reseñas, descuentos ni cuentas regresivas falsas.
6. Cambia `producto.json` e `imagenes/`. No toques `plantilla.html` si no hace falta.
7. Después de cada cambio corre `node armar.mjs` y `node capturar.mjs`. Mira las fotos de `revision/` antes de decir que está listo.

## Paso 1 de 7 · Muéstrale el resultado

1. Corre `node --version`. Hace falta la 22 o más nueva. Si falta, ofrécele la versión LTS de https://nodejs.org.
2. Abre `index.html` en su navegador: `open index.html` en Mac, `start index.html` en Windows. Pídele que baje despacio.
3. Abre también `ejemplos/scarp-six/index.html`.

**Listo cuando:** la persona vio las dos páginas.

## Paso 2 de 7 · Su producto

Pregunta de una en una:

1. ¿Qué vendes y cómo se llama?
2. ¿Cuánto cuesta? Si hay tamaños u opciones, pide el precio de cada una.
3. ¿Cuál es la cifra que mejor lo vende? Gramos, horas, metros, mililitros. Tiene que ser real.
4. ¿De qué partes está hecho? De 3 a 5, de arriba a abajo. En un perfume: tapa, atomizador, frasco, aroma. En un servicio no hay capas físicas: usa los objetos que entregas, o dile que esta página no es la mejor opción.
5. ¿En qué momento se disfruta? Ese momento es la foto grande.
6. ¿Dónde se compra? WhatsApp o un enlace de su tienda.
7. ¿Qué colores usa la marca?

Tú propones lo demás: la forma del portal, las partículas y las frases. Escribe un borrador de todos los textos y espera su «sí».

## Paso 3 de 7 · Las capas

Hace falta una imagen por capa, con fondo transparente, todas con la misma luz y vistas de lado.

**Con un generador de imágenes.** Pídele a la persona una foto de su producto y úsala de referencia. Este prompt sirve como base:

> Exploded view of [PRODUCT], studio product photography, exact straight side view at eye level, transparent background, vertical image. Exactly [N] separate layers floating in one perfectly centered vertical stack, with a wide empty gap between every layer so that no layer touches another one: [LAYERS FROM TOP TO BOTTOM]. Same scale and same soft light from the upper left. Orthographic view, zero perspective, flat straight top and bottom edges, no underside or opening visible. No shadows on the ground, no text.

Después corre `python3 cortar.py la-imagen.png`. Guarda `imagenes/capa-1.webp`, `capa-2.webp`… e imprime el bloque `capas` para `producto.json`. El original de la hamburguesa está en `imagenes/original/`.

`cortar.py` necesita Pillow. Si falta, usa un entorno aparte:

```bash
python3 -m venv .venv && .venv/bin/pip install pillow && .venv/bin/python cortar.py la-imagen.png
```

En Windows, cambia `.venv/bin/` por `.venv\Scripts\`.

**Con fotos propias.** Una foto por parte, de lado, con la misma luz. Quita el fondo y guárdalas en `imagenes/`.

Compara el resultado con el producto real. Si la imagen muestra algo que el producto no tiene, hazla otra vez.

**Listo cuando:** la persona confirma que las capas se parecen a su producto.

## Paso 4 de 7 · El momento

Una foto horizontal, de 1536 × 1024 o más. El título va arriba a la izquierda. En teléfono se ve solo el centro de la foto. Por eso, toda la parte de arriba tiene que ser oscura y tranquila.

Guárdala en `imagenes/` como WebP, con 200 KB o menos:

```bash
python3 -c "from PIL import Image; Image.open('foto.png').convert('RGB').save('imagenes/momento.webp', quality=72)"
```

## Paso 5 de 7 · producto.json

| Campo | Qué es |
|---|---|
| `idioma` | `es`, `en`, `pt`… |
| `nombre`, `descripcion` | El título de la pestaña y el texto que sale al compartir el enlace |
| `titular` | La palabra gigante de la portada. De 4 a 8 letras |
| `frase` | Una línea. Qué es y por qué se quiere |
| `precio` | Como texto, con su moneda: `"$8"` |
| `boton_corto` | El botón que acompaña el scroll. Le sigue el precio |
| `fondo`, `tinta` | Color de fondo y de texto, como `#ffc400`. Tienen que contrastar |
| `forma` | La forma del portal: `rombo`, `circulo` o `chevron` |
| `particulas` | `chispas`, `lluvia` o `""` |
| `cifra` | `desde`, `hasta`, `paso`, `unidad`, y dos frases. `antes` acompaña al número desde el principio. `despues` sale casi al final. Ejemplo: «Tienes hambre» y «Tenías» |
| `capas` | De arriba a abajo. `x`, `y` y `ancho` son su lugar con el producto cerrado. La capa más ancha mide 1000 |
| `momento` | `imagen`, `alt` y `titular`: de 2 a 3 líneas cortas |
| `compra` | `titulo`, `pregunta`, `opciones`, `boton`, `enlace` y `sin_enlace`. La página muestra un solo precio. Si las opciones cuestan distinto, escribe el precio en cada una: `"100 ml, $60"` |

`enlace` acepta `{opcion}`: la página lo cambia por la opción elegida. Para WhatsApp, con el número en formato internacional y sin signos:

`https://wa.me/573001234567?text=Hola,%20quiero%20uno:%20{opcion}`

**Si las capas cerradas no se ven unidas:** cambia la `y` de cada una. Un número menor la sube. Una pieza que va dentro de otra necesita un `ancho` menor que ella.

**Listo cuando:** `node armar.mjs` dice «Listo».

## Paso 6 de 7 · Revisa

Corre `node capturar.mjs` y mira todas las fotos de `revision/`. Comprueba:

- Cada texto se lee y no tapa al producto. El producto tampoco tapa el título ni el precio de la compra.
- El producto cerrado se ve como una sola pieza.
- En teléfono, las capas y sus textos no se enciman.
- «Errores de la página: 0» y ningún aviso de ancho.
- El botón abre el WhatsApp o la tienda correcta, con la opción elegida.

Pídele que la abra en su teléfono y baje con el dedo.

## Paso 7 de 7 · Publica

La página es un solo archivo: `index.html`. Sirve en cualquier hosting de archivos estáticos.

Pregunta dónde quiere publicarla. Antes de crear una cuenta, comprar un dominio o publicar, espera su «sí». Dile cuánto cuesta si cuesta algo.

## Si quiere una pieza 3D como la suela del tenis

La suela de `ejemplos/scarp-six` es un motor WebGL2 propio y está hecha para esa suela. No sirve para otro producto sin reescribirla. Para otro tenis, cambia el contorno y los tacos en `ejemplos/scarp-six/fuente/suela.js`. Para otro producto, usa la plantilla de capas.
