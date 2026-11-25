// Hoja de contactos: dieciséis fotogramas clave del anuncio en una sola imagen.
//
//   npx tsx anuncio/scripts/hoja-de-contactos.ts
//
// Sirve para mirar el anuncio entero de un vistazo —encuadres, textos, color,
// en qué momento cambia cada cosa— **antes** de gastar varios minutos en
// renderizar los 900 fotogramas. Si un plano no funciona, se ve aquí.
//
// Los dieciséis no son fijos: se calculan a partir de `escenario/tiempos.ts`,
// así que si se ajusta el ritmo a la música siguen cayendo donde tienen que
// caer (a mitad de una frase, justo después de un clic), no en un número
// suelto.
//
// Desde que hay cámara, los planos que se acercan salen **dos veces**: una en
// plano general, antes del acercamiento, y otra ya encuadrada. Es lo único que
// deja comprobar de un vistazo si la aplicación se lee o no.
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";

import { chromium } from "@playwright/test";

import { construirPlan, leerCapturas } from "../escenario/guion";
import * as T from "../escenario/tiempos";

import { abrirEscenario, escribirPlan, fotografiar } from "./renderizar";

const SALIDA = join(__dirname, "..", "salida");
const CLAVES = join(SALIDA, "claves");

type Clave = { fotograma: number; plano: string; que: string };

function fotogramasClave(): Clave[] {
  const apertura = T.tramoDe("apertura");
  const formulario = T.tramoDe("formulario");
  const encaje = T.tramoDe("encaje");
  const sectores = T.tramoDe("sectores");
  const cierre = T.tramoDe("cierre");

  const segunda = apertura.desde + T.APERTURA.frases[0];
  const tercera = segunda + T.APERTURA.frases[1];
  const tituloDesde = formulario.desde + T.FORMULARIO.quieto + T.FORMULARIO.acercamiento;
  const habilidadesDesde =
    tituloDesde + T.FORMULARIO.titulo + T.FORMULARIO.detalles + T.FORMULARIO.modalidad;
  const paso = T.SECTORES.sostenido + T.SECTORES.salto;
  const m = T.marcasDelPlanoDoble();

  return [
    { fotograma: apertura.desde + 22, plano: "1 · Apertura", que: "«Una red.» · verde de marca" },
    { fotograma: segunda + 22, plano: "1 · Apertura", que: "«Un sector.» · verde oscuro" },
    { fotograma: tercera + 28, plano: "1 · Apertura", que: "«El formador exacto.» · color de sector" },

    { fotograma: formulario.desde + T.FORMULARIO.quieto - 1, plano: "2 · Formulario", que: "plano general, antes de acercarse" },
    { fotograma: tituloDesde + Math.round(T.FORMULARIO.titulo / 2), plano: "2 · Formulario", que: "el título, ya encuadrado" },
    { fotograma: habilidadesDesde + T.FORMULARIO.habilidad * 3 - 4, plano: "2 · Formulario", que: "las tres habilidades marcadas" },

    { fotograma: encaje.desde + 8, plano: "3 · Encaje", que: "plano general de la búsqueda" },
    { fotograma: encaje.desde + T.ENCAJE.espera + T.ENCAJE.viaje + 20, plano: "3 · Encaje", que: "Lucía, al 100 %, encuadrada" },

    { fotograma: sectores.desde + 20, plano: "4 · Sectores", que: "Ciberseguridad · sin zoom" },
    { fotograma: sectores.desde + paso * 2 + 20, plano: "4 · Sectores", que: "Desarrollo de software" },
    { fotograma: sectores.desde + paso * 3 + 20, plano: "4 · Sectores", que: "Datos e IA" },

    { fotograma: m.vaIzquierda - 4, plano: "5 · Doble", que: "plano general de las dos mitades" },
    { fotograma: m.clicFormador - 4, plano: "5 · Doble", que: "antes de postularse, encuadrado" },
    { fotograma: m.clicFormador + 16, plano: "5 · Doble", que: "se ha postulado" },
    { fotograma: m.clicEmpresa + 20, plano: "5 · Doble", que: "la empresa lo acepta" },
    { fotograma: m.planoGeneral + 6, plano: "5 · Doble", que: "atrás otra vez, los dos cambios" },

    { fotograma: cierre.desde + 45, plano: "6 · Cierre", que: "logotipo y frase" },
  ];
}

function paginaDeContactos(claves: Clave[]): string {
  const celdas = claves
    .map(
      (clave) => `
      <figure>
        <img src="claves/${String(clave.fotograma).padStart(4, "0")}.png" alt="" />
        <figcaption>
          <b>${clave.plano}</b> · ${clave.que}<br />
          fotograma ${clave.fotograma} · ${(clave.fotograma / T.FPS).toFixed(1)} s
        </figcaption>
      </figure>`,
    )
    .join("");

  return `<!doctype html>
<html lang="es">
  <head>
    <meta charset="utf-8" />
    <link rel="stylesheet" href="../fuentes/fuentes.css" />
    <style>
      * { margin: 0; padding: 0; box-sizing: border-box; }
      body {
        width: 1920px; background: #f8fafc; color: #0f172a;
        font-family: "Inter", sans-serif; padding: 32px 32px 40px;
      }
      h1 { font-family: "Manrope", sans-serif; font-size: 28px; font-weight: 700; }
      p.sub { font-size: 15px; color: #475569; margin-top: 4px; margin-bottom: 24px; }
      .rejilla { display: grid; grid-template-columns: repeat(4, 1fr); gap: 20px 20px; }
      figure { background: #fff; border: 1px solid #e2e8f0; border-radius: 16px; overflow: hidden;
               box-shadow: 0 1px 2px 0 rgb(15 23 42 / 0.04), 0 2px 6px -1px rgb(15 23 42 / 0.09); }
      img { display: block; width: 100%; height: auto; }
      figcaption { padding: 10px 14px 12px; font-size: 14px; line-height: 20px; color: #475569; }
      figcaption b { color: #0f172a; }
    </style>
  </head>
  <body>
    <h1>Anuncio de LinkEdu · fotogramas clave</h1>
    <p class="sub">
      30 s · 1920×1080 · 30 fps · 900 fotogramas. Los tiempos y los niveles de
      cámara se ajustan en anuncio/escenario/tiempos.ts y esta hoja se vuelve a
      generar sola. Los planos que se acercan salen dos veces: en plano general
      y ya encuadrados.
    </p>
    <div class="rejilla">${celdas}</div>
  </body>
</html>`;
}

async function main(): Promise<void> {
  const claves = fotogramasClave();
  const plan = construirPlan(leerCapturas());
  escribirPlan(plan);

  rmSync(CLAVES, { recursive: true, force: true });
  mkdirSync(CLAVES, { recursive: true });

  const navegador = await chromium.launch();
  try {
    const page = await navegador.newPage();
    await abrirEscenario(page);
    await fotografiar(page, claves.map((c) => c.fotograma), CLAVES);
    await page.close();

    const html = join(SALIDA, "hoja-de-contactos.html");
    writeFileSync(html, paginaDeContactos(claves), "utf8");

    const hoja = await navegador.newPage();
    await hoja.setViewportSize({ width: 1920, height: 1200 });
    await hoja.goto(`file://${html}`);
    await hoja.evaluate(() => document.fonts.ready);
    await hoja.screenshot({ path: join(SALIDA, "hoja-de-contactos.png"), fullPage: true });
  } finally {
    await navegador.close();
  }

  console.log("Hoja de contactos: anuncio/salida/hoja-de-contactos.png");
  for (const clave of claves) {
    console.log(`  ${String(clave.fotograma).padStart(3)} · ${clave.plano} · ${clave.que}`);
  }
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
