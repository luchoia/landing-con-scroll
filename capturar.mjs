// Toma fotos de cada escena, en computadora y en teléfono, para revisar la página sin adivinar.
// Uso: node capturar.mjs [archivo.html]     Las fotos quedan en revision/. Necesita Google Chrome.
import { spawn } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

const CHROME = [
  process.env.CHROME,
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe",
  "/usr/bin/google-chrome",
  "/usr/bin/chromium",
].find((r) => r && existsSync(r));
if (!CHROME) throw new Error("No encuentro Google Chrome. Ponlo en la variable CHROME.");
const url = pathToFileURL(resolve(process.argv[2] ?? "index.html")).href;
const espera = (ms) => new Promise((r) => setTimeout(r, ms));
const perfil = mkdtempSync(join(tmpdir(), "revision-"));
const puerto = 9300 + Math.floor(Math.random() * 600);
const chrome = spawn(CHROME, ["--headless=new", "--enable-gpu", "--hide-scrollbars", `--remote-debugging-port=${puerto}`, `--user-data-dir=${perfil}`, "about:blank"], { stdio: "ignore" });
const cuando = async (haz) => { for (let i = 0; i < 100; i++) { try { return await haz(); } catch { await espera(100); } } throw new Error("Chrome no respondió a tiempo."); };
await cuando(() => fetch(`http://127.0.0.1:${puerto}/json/version`));
rmSync("revision", { recursive: true, force: true });
mkdirSync("revision");
let errores = 0;

async function conecta(direccion, alEscuchar) {
  const ws = new WebSocket(direccion);
  await new Promise((r) => (ws.onopen = r));
  const pendientes = new Map();
  let id = 0;
  ws.onmessage = ({ data }) => { const m = JSON.parse(data); if (m.id) pendientes.get(m.id)?.(m.result); else alEscuchar?.(m); };
  const pide = (method, params = {}) => new Promise((r) => { pendientes.set(++id, r); ws.send(JSON.stringify({ id, method, params })); });
  return { ws, pide };
}
// Una ventana por tamaño: Chrome no dibuja las pestañas escondidas
const navegador = await conecta((await fetch(`http://127.0.0.1:${puerto}/json/version`).then((r) => r.json())).webSocketDebuggerUrl);
const ventana = async () => (await navegador.pide("Target.createTarget", { url: "about:blank", newWindow: true })).targetId;

async function revisa(nombre, width, height, mobile) {
  const { ws, pide } = await conecta(`ws://127.0.0.1:${puerto}/devtools/page/${await ventana()}`, (m) => {
    if (m.method === "Runtime.exceptionThrown") errores++, console.log("ERROR en la página:", m.params.exceptionDetails.exception?.description);
  });
  const corre = async (expression) => (await pide("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true })).result?.value;
  await pide("Runtime.enable");
  await pide("Page.enable");
  await pide("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: 1, mobile });
  await pide("Page.navigate", { url });
  await cuando(async () => { if (!(await corre("document.readyState==='complete'&&typeof tm==='number'&&tm>=0"))) throw 0; });
  await espera(500);
  // cada escena de la línea de tiempo, más el portal y la cortina a medio camino
  const momentos = await corre("[...CUADROS.map(c=>c[1]),...(typeof T==='object'&&T.portal&&T.cortina?[T.portal,T.cortina].map(([a,b])=>a+(b-a)*.6):[])].sort((a,b)=>a-b)");
  for (const [i, t] of [...momentos, "compra"].entries()) {
    // tm es el punto de la línea de tiempo: se pone directo, sin esperar la inercia
    await corre(t === "compra" ? "scrollTo({top:document.body.scrollHeight,behavior:'instant'})" : `scrollTo({top:${t}*H,behavior:'instant'});tm=${t};dibuja()`);
    await espera(250);
    const { data } = await pide("Page.captureScreenshot", { format: "jpeg", quality: 82 });
    writeFileSync(`revision/${nombre}-${String(i + 1).padStart(2, "0")}.jpg`, Buffer.from(data, "base64"));
  }
  const sobra = await corre("document.documentElement.scrollWidth-innerWidth");
  if (sobra > 0) console.log(`Aviso: en ${nombre} la página se sale ${sobra} px por la derecha.`);
  ws.close();
}
try {
  await Promise.all([revisa("computadora", 1440, 900, false), revisa("telefono", 390, 844, true)]);
} finally {
  navegador.ws.close();
  chrome.kill();
}
await espera(300);
rmSync(perfil, { recursive: true, force: true, maxRetries: 5 });
console.log(`Fotos en revision/. Errores de la página: ${errores}.`);
