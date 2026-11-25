// Los PNG renderizados, juntos en un MP4.
//
//   npx tsx anuncio/scripts/montar.ts                 # salida/anuncio.mp4
//   npx tsx anuncio/scripts/montar.ts --vista-previa  # salida/vista-previa.mp4
//
// **Sin pista de audio** (`-an`), y es una decisión, no un olvido: la música
// se añade fuera, en un editor (`anuncio/guion.md`). Un MP4 con una pista
// vacía obligaría a quien monte la música a borrarla primero.
//
// No necesita ni base de datos, ni servidor, ni navegador: solo los
// fotogramas que ya están en `salida/`.
import { execFileSync } from "node:child_process";
import { existsSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

import { FPS, TOTAL } from "../escenario/tiempos";

import { FOTOGRAMAS, FOTOGRAMAS_PREVIA } from "./renderizar";

const SALIDA = join(__dirname, "..", "salida");

/**
 * H.264 en `yuv420p`, que es lo que reproduce cualquier cosa (navegador,
 * móvil, proyector de sala). `crf 18` y `preset slow` para el vídeo bueno:
 * la pieza son 30 segundos, así que no hay prisa y sí hay texto fino de 36 px
 * que un `crf` alto ensucia. La vista previa va al contrario: rápida y basta.
 */
const CALIDAD = {
  final: ["-preset", "slow", "-crf", "18"],
  previa: ["-preset", "veryfast", "-crf", "28"],
};

function exigirFfmpeg(): void {
  try {
    execFileSync("ffmpeg", ["-version"], { stdio: "ignore" });
  } catch {
    throw new Error("No hay ffmpeg en el PATH. El montaje del anuncio lo necesita.");
  }
}

/**
 * Cuenta los fotogramas y se niega a montar si faltan. Un vídeo con 870 PNG
 * sale igual de bien de ffmpeg, pero dura 29 segundos y corta el cierre: más
 * vale decirlo aquí que descubrirlo mirándolo.
 */
function exigirFotogramas(carpeta: string): number {
  if (!existsSync(carpeta)) {
    throw new Error(
      `No hay fotogramas en ${carpeta}.\nRenderiza primero: npx tsx anuncio/scripts/renderizar.ts`,
    );
  }
  const pngs = readdirSync(carpeta).filter((n) => n.endsWith(".png"));
  if (pngs.length !== TOTAL) {
    throw new Error(
      `En ${carpeta} hay ${pngs.length} fotogramas y el anuncio tiene ${TOTAL}.\n` +
        `Renderízalo entero antes de montar: npx tsx anuncio/scripts/renderizar.ts`,
    );
  }
  return pngs.length;
}

export function montar(previa = false): string {
  exigirFfmpeg();
  const carpeta = previa ? FOTOGRAMAS_PREVIA : FOTOGRAMAS;
  const total = exigirFotogramas(carpeta);
  const destino = join(SALIDA, previa ? "vista-previa.mp4" : "anuncio.mp4");

  execFileSync(
    "ffmpeg",
    [
      "-y",
      "-framerate", String(FPS),
      "-start_number", "0",
      "-i", join(carpeta, "%04d.png"),
      // Sin audio, a propósito: la música se añade fuera.
      "-an",
      "-c:v", "libx264",
      ...(previa ? CALIDAD.previa : CALIDAD.final),
      "-pix_fmt", "yuv420p",
      "-movflags", "+faststart",
      destino,
    ],
    { stdio: ["ignore", "ignore", "inherit"] },
  );

  const mb = statSync(destino).size / 1024 / 1024;
  console.log(
    `${destino}\n  ${total} fotogramas · ${(total / FPS).toFixed(1)} s · ${FPS} fps · ` +
      `${mb.toFixed(1)} MB · sin pista de audio`,
  );
  return destino;
}

if (require.main === module) {
  try {
    montar(process.argv.includes("--vista-previa"));
  } catch (error) {
    console.error(error instanceof Error ? error.message : error);
    process.exit(1);
  }
}
