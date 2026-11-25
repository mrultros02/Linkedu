// Los 900 fotogramas del anuncio, uno a uno.
//
//   npx tsx anuncio/scripts/renderizar.ts            # el vídeo entero
//   npx tsx anuncio/scripts/renderizar.ts 300 360    # solo ese tramo, para mirar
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

async function main(): Promise<void> {
  const desde = Number(process.argv[2] ?? 0);
  const plan = construirPlan(leerCapturas());
  const hasta = Number(process.argv[3] ?? plan.length);

  escribirPlan(plan);

  if (desde === 0 && hasta === plan.length) rmSync(FOTOGRAMAS, { recursive: true, force: true });

  const fotogramas = [];
  for (let n = desde; n < Math.min(hasta, plan.length); n++) fotogramas.push(n);

  const navegador = await chromium.launch();
  const page = await navegador.newPage();
  try {
    await abrirEscenario(page);
    const empezado = Date.now();
    await fotografiar(page, fotogramas, FOTOGRAMAS, (hechos, total) => {
      const seg = (Date.now() - empezado) / 1000;
      console.log(`  ${hechos}/${total} fotogramas (${(hechos / seg).toFixed(1)}/s)`);
    });
  } finally {
    await navegador.close();
  }

  console.log(`\n${fotogramas.length} fotogramas en anuncio/salida/fotogramas/.`);
}

if (require.main === module) {
  main().catch((error) => {
    console.error(error instanceof Error ? error.message : error);
    process.exit(1);
  });
}
