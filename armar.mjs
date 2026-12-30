// Junta producto.json, las imágenes, las letras y la plantilla en un solo index.html. Sin dependencias.
// Uso: node armar.mjs
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { dirname, extname, join } from "node:path";
import { fileURLToPath } from "node:url";

const aqui = dirname(fileURLToPath(import.meta.url));
const lee = (r, tipo) => readFileSync(join(aqui, r), tipo);
const fallas = [];
const falta = (si, texto) => si && fallas.push(texto);

const p = JSON.parse(lee("producto.json", "utf8"));
const TIPOS = { ".webp": "image/webp", ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg" };
function incrusta(nombre) {
  const ruta = join("imagenes", nombre ?? "");
  const tipo = TIPOS[extname(ruta).toLowerCase()];
  if (!nombre || !tipo || !existsSync(join(aqui, ruta))) return fallas.push(`No encuentro la imagen ${ruta} (webp, png o jpg)`), "";
  const datos = lee(ruta);
  if (datos.length > 700_000) console.log(`Aviso: ${ruta} pesa ${Math.round(datos.length / 1024)} KB. Con 200 KB o menos la página abre más rápido.`);
  return `data:${tipo};base64,${datos.toString("base64")}`;
}

for (const c of ["idioma", "nombre", "descripcion", "titular", "frase", "precio", "boton_corto"]) falta(!p[c], `Falta "${c}"`);
for (const c of ["fondo", "tinta"]) falta(!/^#[0-9a-f]{6}$/i.test(p[c] ?? ""), `"${c}" tiene que ser un color como #ffc400`);
falta(!["rombo", "circulo", "chevron"].includes(p.forma), '"forma" es rombo, circulo o chevron');
falta(p.particulas && !["chispas", "lluvia"].includes(p.particulas), '"particulas" es chispas, lluvia o vacío');
falta(!(p.capas?.length >= 2 && p.capas.length <= 6), "Usa de 2 a 6 capas");
p.capas?.forEach((c, i) => falta(![c.x, c.y, c.ancho].every(Number.isFinite), `La capa ${i + 1} necesita x, y y ancho en números`));
falta(!(p.cifra?.paso > 0), '"cifra.paso" tiene que ser mayor que 0');
falta(!p.compra?.opciones?.length, 'Falta "compra.opciones"');
p.capas?.forEach((c) => (c.imagen = incrusta(c.imagen)));
if (p.momento) p.momento.imagen = incrusta(p.momento.imagen);
else fallas.push('Falta "momento"');

if (fallas.length) {
  console.error("No armé la página:\n- " + fallas.join("\n- "));
  process.exit(1);
}

const html = (t) => String(t).replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
const valores = {
  IDIOMA: html(p.idioma), NOMBRE: html(p.nombre), DESCRIPCION: html(p.descripcion), FONDO: p.fondo, TINTA: p.tinta,
  ANTON: lee("letras/Anton-400.woff2", "base64"), INTER: lee("letras/Inter-500.woff2", "base64"),
  PRODUCTO: JSON.stringify(p).replace(/</g, "\\u003c"),
};
const pagina = lee("plantilla.html", "utf8").replace(/%%([A-Z]+)%%/g, (_, n) => valores[n]);
writeFileSync(join(aqui, "index.html"), pagina);
console.log(`Listo: index.html, ${Math.round(pagina.length / 1024)} KB. Ábrelo con doble clic.`);
