import { expect, test, type Locator, type Page } from "@playwright/test";

// Dos señales distintas en la tarjeta del feed (docs/guia-visual.md):
//   - franja verde a la izquierda = lo publica una empresa;
//   - fondo verde suave = esta búsqueda encaja contigo (umbral del 50 %),
//     y solo para un profesional con sesión.
const NEBULASEC = "admin@nebulasec-academy.test";
const MATEO = "mateo.herrera@correo-demo.test";
const LUCIA = "lucia.fernandez@correo-demo.test";

const VERDE_SUAVE = "rgb(236, 253, 245)"; // brand-50
const BLANCO = "rgb(255, 255, 255)";
const VERDE_MARCA = "rgb(5, 150, 105)"; // brand-600

// Las dos búsquedas de NébulaSec, con encajes opuestos según quién mire. Se
// identifican por el texto de la publicación, que es lo que se lee en la
// tarjeta del feed: el título de la búsqueda solo sale en su propia pantalla.
const PENTESTING = "Buscamos instructor/a de Pentesting Web";
const RESPUESTA = "Buscamos analista para reforzar el curso de Respuesta a Incidentes";

async function entrar(page: Page, email: string) {
  await page.goto("/entrar");
  await page.getByLabel("Correo", { exact: true }).fill(email);
  await page.getByLabel("Contraseña").fill("formalink123");
  await page.getByRole("button", { name: "Entrar", exact: true }).click();
  await expect(page).toHaveURL("/");
  await page.goto("/?sector=ciberseguridad");
}

function tarjeta(page: Page, texto: string): Locator {
  return page.locator("main article", { hasText: texto }).first();
}

async function estilo(tarjeta: Locator) {
  return tarjeta.evaluate((nodo) => {
    const css = getComputedStyle(nodo);
    return {
      fondo: css.backgroundColor,
      anchoFranja: css.borderLeftWidth,
      colorFranja: css.borderLeftColor,
    };
  });
}

test.describe("Color de las tarjetas del feed", () => {
  test("la franja verde la lleva todo lo que publica una empresa, y nada de lo que publica una persona", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await entrar(page, MATEO);

    // Publicación de empresa que NO es una búsqueda: franja igualmente.
    const deEmpresa = page
      .locator("main article")
      .filter({ hasText: "NébulaSec Academy" })
      .filter({ hasNot: page.locator("text=BÚSQUEDA ABIERTA") })
      .first();
    await expect(deEmpresa).toBeVisible();
    const empresa = await estilo(deEmpresa);
    expect(empresa.anchoFranja).toBe("4px");
    expect(empresa.colorFranja).toBe(VERDE_MARCA);

    // Publicación de una persona: sin franja.
    const dePersona = page
      .locator("main article")
      .filter({ hasText: "Lucía Fernández Prada" })
      .first();
    await expect(dePersona).toBeVisible();
    expect((await estilo(dePersona)).anchoFranja).toBe("1px");
  });

  test("un profesional ve en verde la búsqueda en la que encaja, y en blanco la que no", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });

    // Mateo encaja al 100 % con Respuesta a Incidentes y al 0 % con Pentesting.
    await entrar(page, MATEO);
    expect((await estilo(tarjeta(page, RESPUESTA))).fondo).toBe(VERDE_SUAVE);
    expect((await estilo(tarjeta(page, PENTESTING))).fondo).toBe(BLANCO);

    // Lucía, al revés: encaja con Pentesting, no con Respuesta a Incidentes.
    await page.context().clearCookies();
    await entrar(page, LUCIA);
    expect((await estilo(tarjeta(page, PENTESTING))).fondo).toBe(VERDE_SUAVE);
    expect((await estilo(tarjeta(page, RESPUESTA))).fondo).toBe(BLANCO);
  });

  test("una empresa ve las dos en blanco, con su franja", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await entrar(page, NEBULASEC);

    for (const titulo of [PENTESTING, RESPUESTA]) {
      const css = await estilo(tarjeta(page, titulo));
      expect(css.fondo, `fondo de ${titulo}`).toBe(BLANCO);
      expect(css.anchoFranja, `franja de ${titulo}`).toBe("4px");
    }
  });

  test("el invitado también las ve en blanco, con su franja", async ({ page, context }) => {
    await context.addCookies([
      { name: "formalink_invitado", value: "1", url: "http://localhost:3000" },
    ]);
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto("/?sector=ciberseguridad");

    const css = await estilo(tarjeta(page, PENTESTING));
    expect(css.fondo).toBe(BLANCO);
    expect(css.anchoFranja).toBe("4px");
  });

  test("el porcentaje y la barra se ven siempre, encaje alto o bajo", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await entrar(page, MATEO);

    // Sobre verde (encaja) y sobre blanco (no encaja), el texto está en los dos.
    for (const titulo of [RESPUESTA, PENTESTING]) {
      const ficha = tarjeta(page, titulo);
      await expect(ficha.getByText(/^Encajas al \d+ %$/), `texto de ${titulo}`).toBeVisible();
      await expect(
        ficha.locator('[aria-label^="Encaje:"]'),
        `barra de ${titulo}`,
      ).toBeVisible();
    }

    // Y el recuadro del indicador se despega del fondo en los dos casos:
    // blanco sobre la tarjeta verde, verde suave sobre la tarjeta blanca.
    // El recuadro es el padre directo de la barra de encaje.
    const recuadro = (titulo: string) =>
      tarjeta(page, titulo).locator('[aria-label^="Encaje:"]').locator("xpath=..");

    expect(await recuadro(RESPUESTA).evaluate((n) => getComputedStyle(n).backgroundColor)).toBe(BLANCO);
    expect(await recuadro(PENTESTING).evaluate((n) => getComputedStyle(n).backgroundColor)).toBe(VERDE_SUAVE);
  });
});

test.describe("Título de la búsqueda en la tarjeta del feed", () => {
  const TITULO_PENTESTING = "Instructor/a de Pentesting Web";

  test("la tarjeta enseña qué se busca, encima del texto, y lleva a la búsqueda", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await entrar(page, MATEO);

    const ficha = tarjeta(page, PENTESTING);
    const titulo = ficha.getByRole("heading", { name: TITULO_PENTESTING });
    await expect(titulo).toBeVisible();

    // Encima del texto de la publicación, no debajo.
    const cajaTitulo = (await titulo.boundingBox())!;
    const cajaTexto = (await ficha.getByText(PENTESTING).first().boundingBox())!;
    expect(cajaTitulo.y).toBeLessThan(cajaTexto.y);

    // Y desde ahí se llega a la búsqueda completa.
    await titulo.getByRole("link").click();
    await expect(page).toHaveURL(/\/busquedas\/.+/);
    await expect(page.getByRole("heading", { level: 1 })).toContainText(TITULO_PENTESTING);
  });

  test("una publicación que no es una búsqueda no gana ningún título", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await entrar(page, MATEO);

    const dePersona = page
      .locator("main article")
      .filter({ hasText: "Lucía Fernández Prada" })
      .first();
    await expect(dePersona).toBeVisible();
    await expect(dePersona.getByRole("heading")).toHaveCount(0);
  });
});
