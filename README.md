# Landing con scroll

Una página que se mueve con el scroll: el producto crece, se abre en capas y te lleva a comprar.
Un solo archivo HTML, sin librerías. Cambias el producto y la animación queda igual.

| Tenis | Hamburguesa |
|---|---|
| ![Tenis Scarp Six abierto en cuatro capas](capturas/tenis-capas.jpg) | ![Hamburguesa La Doble abierta en cinco capas](capturas/hamburguesa-capas.jpg) |

## Haz la tuya

Pega esta línea en [Claude Code](https://claude.com/claude-code):

```text
Descarga https://github.com/luchoia/landing-con-scroll en una carpeta llamada mi-landing, lee ADAPTAR.md completo y guíame paso a paso hasta tener la página de mi producto.
```

Claude te pide fotos, precio y textos. Tú apruebas cada parte.

## Qué trae

| Archivo | Para qué |
|---|---|
| `index.html` | La hamburguesa de ejemplo. Ábrela con doble clic |
| `producto.json` | Todo lo que cambia: textos, colores, precio, capas y enlace de compra |
| `imagenes/` | Las capas del producto y la foto del momento |
| `plantilla.html` | La página y su animación |
| `ejemplos/scarp-six/index.html` | El tenis, con una suela 3D hecha en WebGL2 |
| `ADAPTAR.md` | La guía para Claude |

## Las seis escenas

1. **Portada.** El nombre en grande. Al bajar, cada letra sale por su lado.
2. **Cifra.** Un número sube y el producto crece con él.
3. **Capas.** El producto se abre y cada parte dice qué hace.
4. **Portal.** La cámara entra al producto y se abre otra escena.
5. **Momento.** Una foto a pantalla completa, con chispas o lluvia.
6. **Cortina.** La pantalla se cierra y aparece la compra.

## Comandos

| Comando | Para qué |
|---|---|
| `node armar.mjs` | Junta todo en `index.html` |
| `python3 cortar.py foto.png` | Corta una imagen «explotada» en una imagen por capa |
| `node capturar.mjs` | Toma fotos de cada escena, en computadora y en teléfono |
| `node ejemplos/scarp-six/armar.mjs` | Arma el tenis después de cambiar su `fuente/` |

Necesitas Node.js 22 o más nuevo. `cortar.py` necesita Python con Pillow. `capturar.mjs` necesita Google Chrome.

## Antes de usarla con un cliente

- Scarp Six y La Doble no existen. Cambia nombres, precios y textos por datos reales.
- Las fotos de los dos ejemplos están hechas con IA.
- La página no cobra. El botón abre tu WhatsApp o tu tienda.
- Está probada en Chrome, en computadora y con tamaño de teléfono. Falta probarla en un iPhone real.
- Si la persona pidió menos movimiento en su equipo, la página cambia de escena sin animación.

## Licencia

Código e imágenes: [MIT](LICENSE). Las letras Anton e Inter usan la [SIL Open Font License](https://openfontlicense.org).

Hecho por Lucho Code, [mundoia.dev](https://mundoia.dev).
