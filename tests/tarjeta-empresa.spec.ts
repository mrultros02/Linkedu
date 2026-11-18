import { expect, test, type Page } from "@playwright/test";

import { consultar } from "./ayudas";

// Bloque de resumen de la tarjeta de perfil de una empresa, en la columna
// derecha de la portada: visitas recibidas y postulaciones pendientes.
const NEBULASEC = "admin@nebulasec-academy.test";
// NébulaSec es la empresa premium del seed; CloudForge, una de las gratuitas.
const CLOUDFORGE = "hola@cloudforge-training.test";
const MATEO = "mateo.herrera@correo-demo.test";
const MINIMO_TACTIL = 44;

async function entrar(page: Page, email: string) {
  await page.goto("/entrar");
  await page.getByLabel("Correo", { exact: true }).fill(email);
  await page.getByLabel("Contraseña").fill("formalink123");
  await page.getByRole("button", { name: "Entrar", exact: true }).click();
  await expect(page).toHaveURL("/");
}

function columna(page: Page) {
  return page.locator("main > aside");
}

/** Postulaciones sin decidir de las búsquedas abiertas de NébulaSec. */
function pendientesDeNebulasec(): string {
  return consultar(`
    SELECT count(*) FROM postulaciones p
    JOIN busquedas b ON b.id = p."busquedaId"
    JOIN empresas e ON e.id = b."empresaId"
    JOIN "user" u ON u.id = e."userId"
    WHERE u.email = '${NEBULASEC}' AND b.estado = 'ABIERTA'
      AND p.estado IN ('ENVIADA', 'VISTA')
  `);
}

test.describe("Resumen de la tarjeta de empresa", () => {
  test.afterEach(() => {
    consultar(`
      UPDATE postulaciones SET estado = 'ENVIADA'
      WHERE id IN ('post-lucia-pentesting', 'post-marina-pentesting', 'post-mateo-respuesta')
    `);
  });

  test("enseña las dos filas con sus números, y cada una lleva a su pantalla", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 950 });
    await entrar(page, NEBULASEC);

    const visitas = consultar(`
      SELECT count(*) FROM visitas_perfil v
      JOIN empresas e ON e.id = v."empresaId"
      JOIN "user" u ON u.id = e."userId" WHERE u.email = '${NEBULASEC}'
    `);

    const filaVisitas = columna(page).getByRole("link", { name: /Visitas a tu perfil/ });
    const filaPostulaciones = columna(page).getByRole("link", { name: /Postulaciones recibidas/ });

    await expect(filaVisitas).toContainText(visitas);
    await expect(filaPostulaciones).toContainText(pendientesDeNebulasec());

    // Objetivo táctil: son filas de texto, pero se pulsan.
    for (const fila of [filaVisitas, filaPostulaciones]) {
      const caja = await fila.boundingBox();
      expect(caja!.height).toBeGreaterThanOrEqual(MINIMO_TACTIL);
    }

    await filaPostulaciones.click();
    await expect(page).toHaveURL("/busquedas");

    await page.goto("/");
    await columna(page).getByRole("link", { name: /Visitas a tu perfil/ }).click();
    await expect(page).toHaveURL("/visitas");
  });

  test("el número de pendientes destaca, y deja de destacar al decidirlas todas", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 950 });
    await entrar(page, NEBULASEC);

    // Con pendientes, el número va en pastilla de marca.
    const pastilla = columna(page)
      .getByRole("link", { name: /Postulaciones recibidas/ })
      .locator("span.bg-brand-700");
    await expect(pastilla).toHaveText(pendientesDeNebulasec());

    // Se deciden todas: ya no hay nada esperando.
    consultar(`
      UPDATE postulaciones SET estado = 'RECHAZADA'
      WHERE id IN ('post-lucia-pentesting', 'post-marina-pentesting', 'post-mateo-respuesta')
    `);
    await page.goto("/");

    const fila = columna(page).getByRole("link", { name: /Postulaciones recibidas/ });
    await expect(fila).toContainText("0");
    await expect(fila.locator("span.bg-brand-700")).toHaveCount(0);
  });

  test("una empresa gratuita ve el número de visitas, y la lista sigue siendo premium", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 950 });
    expect(consultar(`SELECT plan FROM "user" WHERE email = '${CLOUDFORGE}'`)).toBe("GRATUITO");

    await entrar(page, CLOUDFORGE);
    await columna(page).getByRole("link", { name: /Visitas a tu perfil/ }).click();

    await expect(page).toHaveURL("/visitas");
    await expect(page.getByText("Es una función del plan premium")).toBeVisible();
  });

  test("la tarjeta de un profesional no tiene el bloque de la empresa", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 950 });
    await entrar(page, MATEO);

    await expect(columna(page).getByRole("link", { name: /Visitas a tu perfil/ })).toBeVisible();
    await expect(columna(page).getByRole("link", { name: /Postulaciones recibidas/ })).toHaveCount(0);
  });

  test("/busquedas dice cuántas pendientes tiene cada búsqueda", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 950 });
    await entrar(page, NEBULASEC);
    await page.goto("/busquedas");

    const tarjeta = page.getByRole("link", { name: /Instructor\/a de Pentesting Web/ });
    await expect(tarjeta).toContainText("2 postulaciones");
    await expect(tarjeta).toContainText("2 pendientes de decidir");
  });
});
