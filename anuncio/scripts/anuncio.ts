// El anuncio entero, con un comando.
//
//   npx tsx anuncio/scripts/anuncio.ts                 # de la aplicación al MP4
//   npx tsx anuncio/scripts/anuncio.ts --sin-capturar   # solo render y montaje
//   npx tsx anuncio/scripts/anuncio.ts --vista-previa    # el MP4 a 960×540
//
// Hace, en este orden:
//
//   1. **Capturar** la aplicación real con las cuentas de prueba
//      (`capturar.ts`). Es el único paso que necesita base de datos y
//      servidor, y exige que el servidor sea de **producción**: `npm run
//      build && npm start`, nunca `npm run dev`.
//   2. **Restaurar** los datos iniciales (`restaurar.ts`), porque el recorrido
//      escribe: marca postulaciones como vistas, crea una y la acepta.
//   3. **Comprobar** que la base de datos ha quedado idéntica al seed
//      (`comprobar-datos.ts`). Si no, se para aquí.
//   4. **Renderizar** los 900 fotogramas del escenario (`renderizar.ts`). No
//      necesita ni servidor ni base de datos: trabaja con las capturas.
//   5. **Montar** el MP4 con ffmpeg, sin pista de audio (`montar.ts`).
//   6. **Hoja de contactos** con los fotogramas clave, para revisarla de un
//      vistazo (`hoja-de-contactos.ts`).
//
// Con `--sin-capturar` se salta del 1 al 3, que es el caso de la mayoría de
// las veces: cambiar un tiempo o un nivel de cámara y volver a montar.
import { execFileSync } from "node:child_process";
import { join } from "node:path";

import { montar } from "./montar";
import { ESCALA_PREVIA, FOTOGRAMAS, FOTOGRAMAS_PREVIA, renderizar } from "./renderizar";

const GUIONES = __dirname;

function paso(numero: number, de: number, que: string): void {
  console.log(`\n── ${numero}/${de} · ${que} ${"─".repeat(Math.max(0, 56 - que.length))}`);
}

function ejecutar(guion: string, argumentos: string[] = []): void {
  execFileSync("npx", ["tsx", join(GUIONES, guion), ...argumentos], {
    cwd: join(GUIONES, "..", ".."),
    stdio: "inherit",
  });
}

async function main(): Promise<void> {
  const previa = process.argv.includes("--vista-previa");
  const sinCapturar = process.argv.includes("--sin-capturar");
  const total = sinCapturar ? 3 : 6;
  let n = 0;
  const empezado = Date.now();

  if (!sinCapturar) {
    paso(++n, total, "capturar la aplicación real");
    ejecutar("capturar.ts");

    paso(++n, total, "devolver la base de datos al seed");
    ejecutar("restaurar.ts");

    paso(++n, total, "comprobar que los datos son los del seed");
    ejecutar("comprobar-datos.ts");
  }

  paso(++n, total, previa ? "renderizar los fotogramas a 960×540" : "renderizar los 900 fotogramas");
  // Se llama a la función, no al guion: así un error de tiempos o de niveles de
  // cámara (`comprobarTiempos`, `comprobarCamara`) sale antes de abrir el
  // navegador y de gastar un minuto de render.
  await renderizar({
    escala: previa ? ESCALA_PREVIA : 1,
    carpeta: previa ? FOTOGRAMAS_PREVIA : FOTOGRAMAS,
  });

  paso(++n, total, "montar el MP4 (sin audio)");
  montar(previa);

  paso(++n, total, "hoja de contactos");
  ejecutar("hoja-de-contactos.ts");

  const minutos = (Date.now() - empezado) / 60000;
  console.log(`\nListo en ${minutos.toFixed(1)} min.`);
}

main().catch((error) => {
  // Los guiones que fallan ya han escrito su propio mensaje en la consola.
  const mensaje = error instanceof Error ? error.message : String(error);
  console.error(`\nEl anuncio no se ha terminado de montar.\n${mensaje}`);
  process.exit(1);
});
