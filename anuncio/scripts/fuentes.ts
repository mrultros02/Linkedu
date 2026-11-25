// Trae las tres fuentes del anuncio desde el propio servidor de la aplicación.
//
//   npx tsx anuncio/scripts/fuentes.ts
//
// El escenario es una página HTML suelta, fuera de `src/`, así que no puede
// usar `next/font`. Y no puede tirar de Google Fonts: el render son 900
// capturas y cada una dependería de la red, con el riesgo de que una salga con
// la fuente de reserva y el vídeo tenga un fotograma distinto a los demás.
//
// Así que se auto-alojan en `anuncio/fuentes/`. No se descargan de internet:
// se copian de `/_next/static/media/` del servidor en marcha, que son **los
// mismos archivos que usa la aplicación**. Las reglas `@font-face` se copian
// también tal cual, cambiando solo la ruta, para que el texto del vídeo se
// dibuje exactamente igual que el de las capturas.
//
// Se ejecuta una vez; los `.woff2` y el CSS se comitean.
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const BASE = process.env.ANUNCIO_URL ?? "http://localhost:3000";
const CARPETA = join(__dirname, "..", "fuentes");

/** Las tres familias de `docs/guia-visual.md`, sección 4. */
const FAMILIAS: Record<string, string> = {
  Inter: "inter",
  Manrope: "manrope",
  "JetBrains Mono": "jetbrains-mono",
};

/**
 * Subconjuntos que hacen falta para escribir en español: el latino básico
 * (`U+??`, que es U+0000-00FF e incluye ñ, tildes, ¿ y ¡) y el extendido. El
 * resto —cirílico, griego, vietnamita— sobra en esta pieza.
 */
function subconjuntoUtil(rango: string): "latin" | "latin-ext" | null {
  if (rango.includes("U+??")) return "latin";
  if (rango.startsWith("U+100-2BA")) return "latin-ext";
  return null;
}

type Regla = { familia: string; peso: string; url: string; rango: string };

function reglas(css: string): Regla[] {
  const encontradas: Regla[] = [];
  for (const bloque of css.match(/@font-face\{[^}]*\}/g) ?? []) {
    const familia = /font-family:([^;]+);/.exec(bloque)?.[1]?.replace(/['"]/g, "").trim();
    const peso = /font-weight:([^;]+);/.exec(bloque)?.[1]?.trim();
    const url = /src:url\(([^)]+)\)/.exec(bloque)?.[1];
    const rango = /unicode-range:([^;}]+)/.exec(bloque)?.[1]?.trim();
    if (familia && peso && url && rango) encontradas.push({ familia, peso, url, rango });
  }
  return encontradas;
}

async function main(): Promise<void> {
  mkdirSync(CARPETA, { recursive: true });

  const html = await (await fetch(`${BASE}/entrar`)).text();
  const hojas = [...html.matchAll(/href="(\/_next\/static\/chunks\/[^"]+\.css)"/g)].map((m) => m[1]);
  if (hojas.length === 0) throw new Error(`No encuentro la hoja de estilos de la aplicación en ${BASE}.`);

  const css = (await Promise.all(hojas.map(async (ruta) => (await fetch(`${BASE}${ruta}`)).text()))).join("\n");

  const descargadas = new Map<string, string>();
  const salida: string[] = [
    "/* Generado por anuncio/scripts/fuentes.ts: no se edita a mano.",
    "   Son los mismos archivos y las mismas reglas que sirve la aplicación. */",
  ];

  for (const regla of reglas(css)) {
    const familia = FAMILIAS[regla.familia];
    const subconjunto = subconjuntoUtil(regla.rango);
    if (!familia || !subconjunto) continue;

    let archivo = descargadas.get(regla.url);
    if (!archivo) {
      archivo = `${familia}-${subconjunto}.woff2`;
      const ruta = new URL(regla.url.replace("../", "/_next/static/"), BASE).toString();
      const datos = Buffer.from(await (await fetch(ruta)).arrayBuffer());
      writeFileSync(join(CARPETA, archivo), datos);
      descargadas.set(regla.url, archivo);
      console.log(`  ${archivo}  ${(datos.length / 1024).toFixed(0)} kB`);
    }

    salida.push(
      `@font-face{font-family:"${regla.familia}";font-style:normal;font-weight:${regla.peso};` +
        `font-display:block;src:url(./${archivo}) format("woff2");unicode-range:${regla.rango}}`,
    );
  }

  if (descargadas.size === 0) throw new Error("No he reconocido ninguna de las tres familias en el CSS.");

  writeFileSync(join(CARPETA, "fuentes.css"), `${salida.join("\n")}\n`, "utf8");
  console.log(`\n${descargadas.size} archivos y ${salida.length - 2} reglas en anuncio/fuentes/.`);
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
