// Junta fuente/pagina.html, las imágenes y las letras en index.html. Uso: node ejemplos/scarp-six/armar.mjs
import { readFileSync, writeFileSync } from "node:fs";
const lee = (r, tipo) => readFileSync(new URL(r, import.meta.url), tipo);
const valores = {
  ANTON: lee("../../letras/Anton-400.woff2", "base64"),
  INTER: lee("../../letras/Inter-500.woff2", "base64"),
  PIEZAS: lee("fuente/suela.js", "utf8"), // contorno y tacos de la suela
  // dónde va cada capa dentro de la foto de 1536 × 1024: [izquierda, arriba, derecha, abajo]
  BCAPA: "[36,153,1477,692]", BESPUMA: "[28,571,1507,813]", BSUELA: "[28,534,1503,863]",
};
for (const n of ["capa", "espuma", "placa", "suela", "tejido", "impacto"]) valores[n.toUpperCase()] = `data:image/webp;base64,${lee(`fuente/imagenes/${n}.webp`, "base64")}`;
const pagina = lee("fuente/pagina.html", "utf8").replace(/%%([A-Z]+)%%/g, (_, n) => valores[n]);
writeFileSync(new URL("index.html", import.meta.url), pagina);
console.log(`Listo: ejemplos/scarp-six/index.html, ${Math.round(pagina.length / 1024)} KB`);
