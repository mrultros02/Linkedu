// Los 900 fotogramas del anuncio, uno a uno.
//
//   npx tsx anuncio/scripts/renderizar.ts                 # el vídeo entero
//   npx tsx anuncio/scripts/renderizar.ts 300 360         # solo ese tramo, para mirar
//   npx tsx anuncio/scripts/renderizar.ts --vista-previa  # los 900 a 960×540
//
// No necesita ni base de datos ni servidor: trabaja con las capturas ya
// comiteadas en `anuncio/capturas/`. Lo que hace es abrir `escenario.html`,
// pedirle un fotograma concreto y fotografiarlo, 900 veces. Como el escenario
// es una función pura del número de fotograma, el resultado es el mismo en
// cada ejecución y en cualquier máquina.
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";

import { chromium, type Page } from "@playwright/test";

import { ajustes, construirPlan, leerCapturas, type Estado } from "../escenario/guion";

const RAIZ = join(__dirname, "..");
const SALIDA = join(RAIZ, "salida");
export const FOTOGRAMAS = join(SALIDA, "fotogramas");
export const FOTOGRAMAS_PREVIA = join(SALIDA, "vista-previa");

/**
 * La vista previa es el **mismo render a la mitad de resolución**: 960×540 en
 * vez de 1920×1080. No es un recorte ni una composición aparte — el lienzo
 * sigue midiendo 1920×1080 y lo que cambia es la densidad con la que Chromium
 * lo rasteriza (`deviceScaleFactor`), así que los encuadres, los textos y los
 * tiempos son exactamente los del vídeo final. Sirve para revisar el montaje
 * en un par de minutos en vez de en veinte, no para publicarla.
 */
export const ESCALA_PREVIA = 0.5;

/**
 * El plan se escribe como un `.js` que declara dos variables globales, no como
 * JSON: así `escenario.html` se puede abrir a mano con `?fotograma=430` desde
 * el navegador, sin servidor, que es como se mira un plano concreto.
 */
export function escribirPlan(plan: Estado[]): void {
  mkdirSync(SALIDA, { recursive: true });
  writeFileSync(
    join(SALIDA, "plan.js"),
    `// Generado por anuncio/scripts/renderizar.ts. No se edita a mano.\n` +
      `window.PLAN = ${JSON.stringify(plan)};\n` +
      `window.AJUSTES = ${JSON.stringify(ajustes())};\n`,
    "utf8",
  );
}

/** Abre el escenario, con las capturas y las fuentes ya cargadas. */
export async function abrirEscenario(page: Page): Promise<void> {
  await page.setViewportSize({ width: 1920, height: 1080 });
  await page.goto(`file://${join(RAIZ, "escenario", "escenario.html")}`);
  await page.evaluate(() => window.escenario.montar());
  await page.evaluate(() => window.escenario.precargar());
}

/** Fotografía una lista de fotogramas. Devuelve las rutas, en orden. */
export async function fotografiar(
  page: Page,
  fotogramas: number[],
  carpeta: string,
  avisar?: (hechos: number, total: number) => void,
): Promise<string[]> {
  mkdirSync(carpeta, { recursive: true });
  const rutas: string[] = [];

  for (let i = 0; i < fotogramas.length; i++) {
    const n = fotogramas[i];
    await page.evaluate((numero) => window.escenario.pintar(numero), n);
    const ruta = join(carpeta, `${String(n).padStart(4, "0")}.png`);
    await page.screenshot({ path: ruta, animations: "disabled" });
    rutas.push(ruta);
    if (avisar && (i + 1) % 50 === 0) avisar(i + 1, fotogramas.length);
  }

  return rutas;
}

/**
 * Renderiza un tramo de fotogramas en una carpeta. Es lo que usan tanto el
 * render final como la vista previa y la hoja de contactos: una sola función
 * para que las tres salgan del mismo escenario y del mismo plan.
 */
export async function renderizar(opciones: {
  desde?: number;
  hasta?: number;
  escala?: number;
  carpeta?: string;
}): Promise<{ carpeta: string; fotogramas: number }> {
  const plan = construirPlan(leerCapturas());
  const desde = opciones.desde ?? 0;
  const hasta = Math.min(opciones.hasta ?? plan.length, plan.length);
  const escala = opciones.escala ?? 1;
  const carpeta = opciones.carpeta ?? FOTOGRAMAS;

  escribirPlan(plan);

  // Solo se vacía la carpeta cuando se rehace el vídeo entero: pedir un tramo
  // suelto para mirarlo no tiene que borrar lo demás.
  if (desde === 0 && hasta === plan.length) rmSync(carpeta, { recursive: true, force: true });

  const fotogramas = [];
  for (let n = desde; n < hasta; n++) fotogramas.push(n);

  const navegador = await chromium.launch();
  const page = await navegador.newPage({ deviceScaleFactor: escala });
  try {
    await abrirEscenario(page);
    const empezado = Date.now();
    await fotografiar(page, fotogramas, carpeta, (hechos, total) => {
      const seg = (Date.now() - empezado) / 1000;
      console.log(`  ${hechos}/${total} fotogramas (${(hechos / seg).toFixed(1)}/s)`);
    });
  } finally {
    await navegador.close();
  }

  return { carpeta, fotogramas: fotogramas.length };
}

async function main(): Promise<void> {
  const previa = process.argv.includes("--vista-previa");
  const numeros = process.argv.slice(2).filter((a) => !a.startsWith("--"));

  const hecho = await renderizar({
    desde: numeros[0] === undefined ? 0 : Number(numeros[0]),
    hasta: numeros[1] === undefined ? undefined : Number(numeros[1]),
    escala: previa ? ESCALA_PREVIA : 1,
    carpeta: previa ? FOTOGRAMAS_PREVIA : FOTOGRAMAS,
  });

  const medida = previa ? "960×540" : "1920×1080";
  console.log(`\n${hecho.fotogramas} fotogramas de ${medida} en ${hecho.carpeta}.`);
}

if (require.main === module) {
  main().catch((error) => {
    console.error(error instanceof Error ? error.message : error);
    process.exit(1);
  });
}
