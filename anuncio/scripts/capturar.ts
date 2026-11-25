// Captura de la aplicación real para el anuncio (`anuncio/guion.md`).
//
// No graba vídeo de pantalla: toma **un PNG por estado** (una tecla escrita,
// una habilidad marcada, un sector elegido, el antes y el después de un botón)
// y anota en `capturas/planos.json` la **geometría real** de cada objetivo,
// medida en el DOM. El escenario monta esos estados fotograma a fotograma, así
// que el vídeo se puede volver a renderizar entero sin la base de datos.
//
//   npx tsx anuncio/scripts/capturar.ts
//
// Exige un servidor de **producción** en marcha (`npm run build` + `npm start`):
// el indicador de desarrollo de Next vive en un shadow root, no aparece en el
// DOM y se colaría en las capturas (pasó con las tres de la bienvenida,
// `docs/landing.md`). Si detecta un servidor de desarrollo, se niega.
//
// Escribe en la base de datos, y es inevitable: abrir la lista de
// postulaciones las marca como vistas y el plano 5 crea una postulación y la
// acepta. Por eso quien orquesta esto (`anuncio/scripts/anuncio.ts`) recarga el
// seed después y lo comprueba con `comprobar-datos.ts`.
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";

import { chromium, type Browser, type Locator, type Page } from "@playwright/test";

const BASE = process.env.ANUNCIO_URL ?? "http://localhost:3000";

/** Ancho de captura = ancho de la pantalla del portátil del vídeo: escala 1:1. */
const ANCHO = 1200;

/**
 * **Se captura al doble de densidad.** Las medidas de arriba son de CSS: el
 * viewport sigue siendo de 1200 px y la geometría que se anota en
 * `planos.json` también, pero el PNG sale con el doble de píxeles (2400×1500).
 *
 * Hace falta por la cámara: se acerca hasta 2,3, así que un píxel de una
 * captura a densidad 1 acabaría estirado a 2,3 píxeles de vídeo y el texto
 * salía interpolado. A densidad 2 hay píxel de verdad para ese acercamiento y
 * el texto llega nítido a 1920×1080. El escenario coloca la imagen a su tamaño
 * CSS (`PANTALLA.ancho`), así que a nivel 1 se ve exactamente igual que antes.
 *
 * Cuesta unos 16 MB de capturas comiteadas en vez de 4.
 */
const DENSIDAD = 2;
/** Alto de la pantalla del portátil. */
const ALTO = 750;
/**
 * Mitad de la pantalla doble del plano 5, también 1:1. 864×486 es **16:9
 * exacto**: cuando la cámara encuadra una mitad (`ZOOM.mitad`), esa mitad
 * llena el lienzo sin que sobre ni falte nada. Ver MITADES en
 * `anuncio/escenario/medidas.ts`.
 */
const MITAD_ANCHO = 864;
const MITAD_ALTO = 486;

/** Aire entre la tarjeta encuadrada y el borde del recorte. */
const MARGEN_MITAD = 20;

/**
 * Lo que la cámara se come por arriba y por abajo al llenar el lienzo con una
 * mitad: 486 − 1080/2,25 = 6 px, 3 por lado. Una tarjeta que quepa justa en el
 * recorte se cortaría en el vídeo, así que los encuadres dejan este aire de
 * más.
 */
const RECORTE_DE_CAMARA = 6;

const CARPETA = join(__dirname, "..", "capturas");
const CLAVE = "formalink123";

const NEBULASEC = "admin@nebulasec-academy.test";
const DATAMIND = "contacto@datamind-academy.test";
const ADRIAN = "adrian.font@correo-demo.test";

/** La búsqueda que NébulaSec ya tiene publicada: Lucía encaja al 100 % con ella. */
const BUSQUEDA_PENTESTING = "busqueda-nebulasec-pentesting";
/** La del plano doble, la pareja probada en `tests/flujo-principal.spec.ts`. */
const BUSQUEDA_ML = "busqueda-datamind-ml";

const TITULO = "Instructor/a de Pentesting Web";
const DETALLES =
  "Buscamos formador/a para impartir nuestro curso de pentesting web a grupos reducidos.";
const HABILIDADES = ["Pentesting web", "Hacking ético", "Linux"] as const;
const SECTORES = ["ciberseguridad", "cloud-devops", "desarrollo-software", "datos-ia"] as const;

// ───────────────────────────────────────────────────────────────────────────
// Lo que se escribe en planos.json
// ───────────────────────────────────────────────────────────────────────────

type Punto = { x: number; y: number };

/**
 * Un tramo del plano: la lista ordenada de estados por los que pasa, dónde hay
 * que encuadrar la imagen y a qué punto apunta el cursor en cada estado.
 * Los tiempos **no** están aquí: viven en `anuncio/escenario/tiempos.ts`.
 */
type Tramo = {
  nombre: string;
  estados: string[];
  /** Y de la imagen que se ve arriba de la pantalla del portátil. */
  encuadreY: number;
  /** Un objetivo por estado, en coordenadas de la imagen. */
  objetivos: Punto[];
};

type Plano = {
  pagina: string;
  ancho: number;
  alto: number;
  tramos: Tramo[];
};

const planos: Record<string, Plano> = {};

// ───────────────────────────────────────────────────────────────────────────
// Utilidades
// ───────────────────────────────────────────────────────────────────────────

/**
 * Una sesión por cuenta, cada una en su propio contexto: compartirlo dejaría la
 * cookie de la cuenta anterior y `/entrar` redirigiría al feed en vez de pedir
 * el correo.
 */
async function entrar(navegador: Browser, email: string): Promise<Page> {
  const contexto = await navegador.newContext({
    viewport: { width: ANCHO, height: ALTO },
    deviceScaleFactor: DENSIDAD,
    locale: "es-ES",
    timezoneId: "Europe/Madrid",
    reducedMotion: "reduce",
  });
  const page = await contexto.newPage();
  await page.goto(`${BASE}/entrar`);
  await page.getByLabel("Correo", { exact: true }).fill(email);
  await page.getByLabel("Contraseña").fill(CLAVE);
  await page.getByRole("button", { name: "Entrar", exact: true }).click();
  await page.waitForURL(`${BASE}/`);
  return page;
}

/**
 * Se niega a capturar contra `npm run dev`. El indicador de desarrollo de Next
 * es un elemento propio (`nextjs-portal`) con su contenido en un shadow root:
 * no se puede ocultar con CSS desde fuera y sale en la imagen.
 */
async function exigirProduccion(page: Page): Promise<void> {
  await page.goto(`${BASE}/entrar`);
  const desarrollo = await page.locator("nextjs-portal").count();
  if (desarrollo > 0) {
    throw new Error(
      "Hay un servidor de DESARROLLO en " +
        BASE +
        ".\nEl anuncio se graba contra producción: npm run build && npm start.",
    );
  }
}

/** Centro de un elemento, en coordenadas de la página (no del viewport). */
async function centroEnPagina(elemento: Locator): Promise<Punto> {
  return elemento.evaluate((nodo) => {
    const caja = nodo.getBoundingClientRect();
    return {
      x: Math.round(caja.left + window.scrollX + caja.width / 2),
      y: Math.round(caja.top + window.scrollY + caja.height / 2),
    };
  });
}

/** Centro de un elemento tal y como se ve, para capturas de viewport. */
async function centroEnVista(elemento: Locator): Promise<Punto> {
  return elemento.evaluate((nodo) => {
    const caja = nodo.getBoundingClientRect();
    return { x: Math.round(caja.left + caja.width / 2), y: Math.round(caja.top + caja.height / 2) };
  });
}

/** Y de un elemento en coordenadas de la página. */
async function arribaEnPagina(elemento: Locator): Promise<number> {
  return elemento.evaluate((nodo) =>
    Math.round(nodo.getBoundingClientRect().top + window.scrollY),
  );
}

/**
 * Captura la página entera recortada a un alto fijo, para que todos los
 * estados de un mismo plano tengan **exactamente** la misma geometría: si la
 * imagen creciera al marcar una habilidad (la etiqueta pasa a negrita y la
 * lista puede recolocarse), el barrido daría un salto.
 */
async function capturarPagina(page: Page, archivo: string, alto: number): Promise<string> {
  await page.screenshot({
    path: join(CARPETA, archivo),
    fullPage: true,
    clip: { x: 0, y: 0, width: ANCHO, height: alto },
    animations: "disabled",
  });
  return archivo;
}

/** Captura lo que se ve, sin desplazamiento: la barra superior queda en su sitio. */
async function capturarVista(page: Page, archivo: string): Promise<string> {
  await page.screenshot({
    path: join(CARPETA, archivo),
    animations: "disabled",
  });
  return archivo;
}

/**
 * Captura una mitad de la pantalla doble: 864×486 recortados del centro de la
 * vista, encuadrados sobre una tarjeta concreta.
 *
 * El encuadre no es un capricho: en la lista de postulaciones de DataMind,
 * **arriba de Adrián está Iván y debajo Noa**, y ninguno de los dos tiene
 * retrato, así que no pueden salir en el anuncio. Con `alineacion: "abajo"` la
 * tarjeta de Adrián queda pegada al borde inferior del recorte y Noa se queda
 * fuera; de Iván solo entra el pie de su tarjeta, sin nombre ni avatar.
 *
 * Y con la cámara acercándose a esta mitad hasta llenar el lienzo, el recorte
 * tiene que llevar además la tarjeta **entera**: `exigirQueQuepa` mide su alto
 * en el DOM y se niega a capturar si no cabe con su aire, porque una línea de
 * texto cortada por la mitad a 36 px se ve como un fallo, no como un encuadre.
 */
async function capturarMitad(
  page: Page,
  archivo: string,
  objetivo: Locator,
  encuadre: Locator,
  alineacion: "centro" | "abajo",
  opciones: { yFijo?: number; exigirQueQuepa?: string } = {},
): Promise<{ archivo: string; punto: Punto; y: number; tarjeta: { alto: number } }> {
  await encuadre.scrollIntoViewIfNeeded();
  await page.waitForTimeout(150);

  const tarjeta = (await encuadre.boundingBox())!;

  if (opciones.exigirQueQuepa !== undefined) {
    const cabe = MITAD_ALTO - MARGEN_MITAD * 2 - RECORTE_DE_CAMARA;
    if (tarjeta.height > cabe) {
      throw new Error(
        `${opciones.exigirQueQuepa}: la tarjeta mide ${Math.round(tarjeta.height)} px de alto y ` +
          `en el recorte de ${MITAD_ALTO} px solo caben ${cabe} con su aire y lo que la cámara ` +
          `se come al llenar el lienzo.\nEl plano 5 la quiere entera, con sus botones y sin ` +
          `cortar ninguna línea (anuncio/guion.md).`,
      );
    }
  }

  const deseado =
    alineacion === "abajo"
      ? tarjeta.y + tarjeta.height + MARGEN_MITAD - MITAD_ALTO
      : tarjeta.y + tarjeta.height / 2 - MITAD_ALTO / 2;
  // El "después" se recorta por donde se recortó el "antes" (`yFijo`): al
  // postularse, el botón deja sitio a una línea de texto más baja y la tarjeta
  // se encoge. Reencuadrar cada estado por su cuenta haría saltar la imagen
  // justo en el corte, y lo único que tiene que cambiar ahí es el botón.
  //
  // Nunca por encima de la barra superior fija (65px), ni fuera de la vista.
  const y = opciones.yFijo ?? Math.min(Math.max(deseado, 70), ALTO - MITAD_ALTO);

  const recorte = { x: (ANCHO - MITAD_ANCHO) / 2, y, width: MITAD_ANCHO, height: MITAD_ALTO };
  const caja = (await objetivo.boundingBox())!;

  await page.screenshot({
    path: join(CARPETA, archivo),
    clip: recorte,
    animations: "disabled",
  });

  console.log(
    `  ${archivo}: tarjeta de ${Math.round(tarjeta.height)} px, recorte desde y=${Math.round(y)}, ` +
      `objetivo en (${Math.round(caja.x + caja.width / 2 - recorte.x)}, ` +
      `${Math.round(caja.y + caja.height / 2 - recorte.y)})`,
  );

  return {
    archivo,
    y,
    tarjeta: { alto: Math.round(tarjeta.height) },
    punto: {
      x: Math.round(caja.x + caja.width / 2 - recorte.x),
      y: Math.round(caja.y + caja.height / 2 - recorte.y),
    },
  };
}

// ───────────────────────────────────────────────────────────────────────────
// Plano 2 (5-11 s) — NébulaSec rellena el formulario real de publicar
// ───────────────────────────────────────────────────────────────────────────

/**
 * Se rellena **sin enviarlo** (decisión aprobada): así este plano no publica
 * ninguna búsqueda y el título es el de la que NébulaSec ya tiene publicada,
 * que es la que se ve en el plano 3 con Lucía al 100 %.
 */
async function plano2(page: Page): Promise<void> {
  await page.goto(`${BASE}/busquedas/nueva`);
  const campoTitulo = page.getByLabel("Qué buscas");
  await campoTitulo.waitFor();

  // El alto del formulario vacío es el más corto de todos los estados, así que
  // sirve de recorte para todos sin salirse nunca de la página.
  const alto = await page.evaluate(() => document.documentElement.scrollHeight);
  const tramos: Tramo[] = [];

  /** El encuadre nunca puede pedir píxeles que la imagen no tiene. */
  const encuadrar = (y: number) => Math.min(Math.max(y, 0), alto - ALTO);

  // ── El título, letra a letra ──────────────────────────────────────────
  await campoTitulo.click();
  const puntoTitulo = await centroEnPagina(campoTitulo);
  const estadosTitulo: string[] = [];
  for (let i = 0; i < TITULO.length; i++) {
    await page.keyboard.type(TITULO[i]);
    estadosTitulo.push(await capturarPagina(page, `plano2-titulo-${String(i).padStart(2, "0")}.png`, alto));
  }
  tramos.push({
    nombre: "titulo",
    estados: estadosTitulo,
    encuadreY: 0,
    objetivos: estadosTitulo.map(() => puntoTitulo),
  });

  // ── Los detalles, a trozos: en 0,8 s no cabe letra a letra ────────────
  const campoDetalles = page.getByLabel("Detalles");
  await campoDetalles.click();
  const puntoDetalles = await centroEnPagina(campoDetalles);
  const trozos = 8;
  const estadosDetalles: string[] = [];
  let escrito = 0;
  for (let i = 0; i < trozos; i++) {
    const hasta = Math.round(((i + 1) * DETALLES.length) / trozos);
    await page.keyboard.type(DETALLES.slice(escrito, hasta));
    escrito = hasta;
    estadosDetalles.push(await capturarPagina(page, `plano2-detalles-${i}.png`, alto));
  }
  tramos.push({
    nombre: "detalles",
    estados: estadosDetalles,
    encuadreY: encuadrar((await arribaEnPagina(campoDetalles)) - 300),
    objetivos: estadosDetalles.map(() => puntoDetalles),
  });

  // ── La modalidad ──────────────────────────────────────────────────────
  const etiquetaOnline = page.locator("label", { hasText: "Online" }).first();
  const puntoOnline = await centroEnPagina(etiquetaOnline);
  await etiquetaOnline.click();
  tramos.push({
    nombre: "modalidad",
    estados: [await capturarPagina(page, "plano2-modalidad.png", alto)],
    encuadreY: encuadrar(puntoOnline.y - 420),
    objetivos: [puntoOnline],
  });

  // ── Las tres habilidades, una a una ───────────────────────────────────
  const fieldset = page.locator("fieldset", { hasText: "Habilidades que exiges" });
  const estadosHabilidades: string[] = [];
  const objetivosHabilidades: Punto[] = [];
  for (let i = 0; i < HABILIDADES.length; i++) {
    const casilla = page.getByRole("checkbox", { name: HABILIDADES[i], exact: true });
    // El punto se mide **antes** de marcarla: es donde el cursor tiene que
    // ir. Al marcarla la etiqueta pasa a negrita y la lista puede recolocarse.
    objetivosHabilidades.push(await centroEnPagina(casilla));
    await casilla.check();
    estadosHabilidades.push(await capturarPagina(page, `plano2-habilidad-${i}.png`, alto));
  }
  tramos.push({
    nombre: "habilidades",
    estados: estadosHabilidades,
    encuadreY: encuadrar((await arribaEnPagina(fieldset)) - 160),
    objetivos: objetivosHabilidades,
  });

  planos.plano2 = { pagina: "/busquedas/nueva", ancho: ANCHO, alto, tramos };
}

// ───────────────────────────────────────────────────────────────────────────
// Plano 3 (11-15 s) — la misma búsqueda, con Lucía al 100 %
// ───────────────────────────────────────────────────────────────────────────

async function plano3(page: Page): Promise<void> {
  await page.goto(`${BASE}/busquedas/${BUSQUEDA_PENTESTING}`);

  const primera = page.locator("[data-postulacion]").first();
  await primera.waitFor();
  const encaje = primera.getByText(/^Encaja al 100 %$/);
  if ((await encaje.count()) === 0) {
    throw new Error(
      "La primera postulación de la búsqueda de pentesting ya no encaja al 100 %.\n" +
        "El plano 3 depende de eso (anuncio/guion.md). Revisa los datos iniciales.",
    );
  }

  // La tarjeta del 100 % se deja **centrada en la pantalla del portátil**, no
  // pegada abajo como antes: a este plano la cámara se le acerca hasta ella
  // (`ZOOM.encaje`), y para eso el punto al que mira tiene que caer en el
  // centro, no en el borde. Encima de ella sigue entrando el título de la
  // búsqueda, que es lo que da el contexto; lo que queda a medias es la miga
  // de pan, tapada por la barra fija, que es lo que se ve en cualquier
  // pantalla desplazada.
  const arriba = await arribaEnPagina(primera);
  const alto = Math.round((await primera.boundingBox())!.height);
  const y = Math.max(0, arriba + alto / 2 - ALTO / 2);
  await page.evaluate((destino) => window.scrollTo(0, destino), y);
  await page.waitForTimeout(200);

  // El punto al que mira la cámara: el centro de la tarjeta, medido en el DOM
  // ya desplazado, en coordenadas de la captura.
  const objetivo = await centroEnVista(primera);
  console.log(
    `  plano3: tarjeta del 100 % de ${alto} px, centro de cámara en ` +
      `(${objetivo.x}, ${objetivo.y}) de la captura`,
  );

  planos.plano3 = {
    pagina: `/busquedas/${BUSQUEDA_PENTESTING}`,
    ancho: ANCHO,
    alto: ALTO,
    tramos: [
      {
        nombre: "encaje",
        estados: [await capturarVista(page, "plano3-encaje-100.png")],
        encuadreY: 0,
        objetivos: [objetivo],
      },
    ],
  };
}

// ───────────────────────────────────────────────────────────────────────────
// Plano 4 (15-21 s) — el desplegable de sector, los cuatro sectores
// ───────────────────────────────────────────────────────────────────────────

async function plano4(page: Page): Promise<void> {
  const estados: string[] = [];
  const objetivos: Punto[] = [];

  for (const sector of SECTORES) {
    await page.goto(`${BASE}/?sector=${sector}`);
    const primera = page.locator("main article").first();
    await primera.waitFor();
    // Hasta el feed: el compositor ("¿Qué quieres compartir?") no cambia con
    // el sector, y este plano va justo de lo que cambia. La barra superior es
    // `sticky`, así que el desplegable sigue a la vista.
    const y = Math.max(0, (await arribaEnPagina(primera)) - 90);
    await page.evaluate((destino) => window.scrollTo(0, destino), y);
    await page.waitForTimeout(250);

    // El desplegable es un <select> nativo: su lista abierta la pinta el
    // sistema y no sale en una captura. Lo que se ve —y basta— es el nombre
    // del sector elegido dentro del campo, con el cursor encima.
    const selector = page.getByLabel("Filtrar por sector");
    objetivos.push(await centroEnVista(selector));
    estados.push(await capturarVista(page, `plano4-${sector}.png`));
  }

  planos.plano4 = { pagina: "/?sector=", ancho: ANCHO, alto: ALTO, tramos: [
    { nombre: "sectores", estados, encuadreY: 0, objetivos },
  ] };
}

// ───────────────────────────────────────────────────────────────────────────
// Plano 5 (21-27 s) — pantalla doble: se postula / lo acepta
// ───────────────────────────────────────────────────────────────────────────

async function plano5Formador(page: Page): Promise<void> {
  await page.goto(`${BASE}/busquedas/${BUSQUEDA_ML}`);

  const boton = page.getByRole("button", { name: "Postularme" });
  await boton.waitFor();
  const tarjeta = page.locator("main article, main > div > div").filter({ hasText: "Habilidades exigidas" }).last();
  // Por abajo, igual que la mitad derecha: lo que este lado tiene que enseñar
  // es el encaje y el botón, que están al pie de la tarjeta. Lo que queda
  // debajo de la banda de arriba con la cámara dentro es la línea de cabecera
  // («DataMind Academy · Datos e IA · ONLINE»), que ya se ha visto en el plano
  // general. Por eso esta no lleva `exigirQueQuepa`: la tarjeta de la búsqueda
  // mide más que el recorte y se corta por arriba a propósito.
  const antes = await capturarMitad(page, "plano5-formador-antes.png", boton, tarjeta, "abajo");

  await boton.click();
  const confirmacion = page.getByText("Te has postulado.");
  await confirmacion.waitFor();
  const despues = await capturarMitad(
    page,
    "plano5-formador-despues.png",
    confirmacion,
    tarjeta,
    "abajo",
    { yFijo: antes.y },
  );

  planos.plano5Formador = {
    pagina: `/busquedas/${BUSQUEDA_ML}`,
    ancho: MITAD_ANCHO,
    alto: MITAD_ALTO,
    tramos: [
      { nombre: "antes", estados: [antes.archivo], encuadreY: 0, objetivos: [antes.punto] },
      { nombre: "despues", estados: [despues.archivo], encuadreY: 0, objetivos: [despues.punto] },
    ],
  };
}

async function plano5Empresa(page: Page): Promise<void> {
  await page.goto(`${BASE}/busquedas/${BUSQUEDA_ML}`);

  const ficha = page.locator("[data-postulacion]", { hasText: "Adrián Font Rosselló" });
  await ficha.waitFor();
  const aceptar = ficha.getByRole("button", { name: "Aceptar" });
  const antes = await capturarMitad(page, "plano5-empresa-antes.png", aceptar, ficha, "abajo", {
    exigirQueQuepa: "Plano 5, mitad derecha (antes de aceptar)",
  });

  await aceptar.click();
  const fichaDecidida = page.locator("[data-postulacion]", { hasText: "Adrián Font Rosselló" });
  const aceptada = fichaDecidida.getByText("Aceptada");
  await aceptada.waitFor();
  const despues = await capturarMitad(
    page,
    "plano5-empresa-despues.png",
    aceptada,
    fichaDecidida,
    "abajo",
    { yFijo: antes.y, exigirQueQuepa: "Plano 5, mitad derecha (ya aceptada)" },
  );

  planos.plano5Empresa = {
    pagina: `/busquedas/${BUSQUEDA_ML}`,
    ancho: MITAD_ANCHO,
    alto: MITAD_ALTO,
    tramos: [
      { nombre: "antes", estados: [antes.archivo], encuadreY: 0, objetivos: [antes.punto] },
      { nombre: "despues", estados: [despues.archivo], encuadreY: 0, objetivos: [despues.punto] },
    ],
  };
}

// ───────────────────────────────────────────────────────────────────────────

async function main(): Promise<void> {
  rmSync(CARPETA, { recursive: true, force: true });
  mkdirSync(CARPETA, { recursive: true });

  const navegador = await chromium.launch();

  try {
    const comprobacion = await navegador.newPage();
    await exigirProduccion(comprobacion);
    await comprobacion.close();

    console.log("Plano 2: el formulario de publicar, con NébulaSec…");
    const empresa = await entrar(navegador, NEBULASEC);
    await plano2(empresa);
    console.log("Plano 3: la búsqueda con el encaje al 100 %…");
    await plano3(empresa);
    console.log("Plano 4: los cuatro sectores…");
    await plano4(empresa);
    await empresa.close();

    console.log("Plano 5, izquierda: Adrián se postula…");
    const formador = await entrar(navegador, ADRIAN);
    await plano5Formador(formador);
    await formador.close();

    console.log("Plano 5, derecha: DataMind lo acepta…");
    const datamind = await entrar(navegador, DATAMIND);
    await plano5Empresa(datamind);
    await datamind.close();
  } finally {
    await navegador.close();
  }

  writeFileSync(
    join(CARPETA, "planos.json"),
    `${JSON.stringify({ tomadoEl: new Date().toISOString(), base: BASE, planos }, null, 2)}\n`,
    "utf8",
  );

  const total = Object.values(planos).reduce(
    (suma, plano) => suma + plano.tramos.reduce((s, t) => s + t.estados.length, 0),
    0,
  );
  console.log(`\n${total} capturas en anuncio/capturas/, con su geometría en planos.json.`);
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
