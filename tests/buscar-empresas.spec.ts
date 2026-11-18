import { expect, test, type Page } from "@playwright/test";

import { consultar } from "./ayudas";

// Pestaña "Empresas" de /buscar: un formador busca con quién trabajar.
const MATEO = "mateo.herrera@correo-demo.test";

/** El encabezado del bloque de resultados: hay otro h2 en el panel de filtros. */
async function entrar(page: Page, email: string) {
  await page.goto("/entrar");
  await page.getByLabel("Correo", { exact: true }).fill(email);
  await page.getByLabel("Contraseña").fill("formalink123");
  await page.getByRole("button", { name: "Entrar", exact: true }).click();
  await expect(page).toHaveURL("/");
}

test.describe("Buscar empresas", () => {
  test("se cambia de pestaña y salen las empresas con sus búsquedas abiertas", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await entrar(page, MATEO);

    await page.goto("/buscar");
    await page.getByRole("link", { name: "Empresas" }).click();

    await expect(page).toHaveURL("/buscar?tipo=empresas");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Buscar empresas");

    const total = consultar(`SELECT count(*) FROM empresas`);
    await expect(page.locator("#titulo-resultados")).toContainText(`${total} empresas`);

    // Primero las que tienen dónde postularse.
    const conBusquedas = await page.getByText(/búsquedas? abiertas?$/).count();
    expect(conBusquedas).toBeGreaterThan(0);
  });

  test("el filtro de verificadas deja fuera a la empresa sin distintivo", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await entrar(page, MATEO);

    const sinVerificar = consultar(`SELECT nombre FROM empresas WHERE verificada = false LIMIT 1`);
    expect(sinVerificar).not.toBe("");

    await page.goto("/buscar?tipo=empresas");
    await expect(page.getByRole("link", { name: sinVerificar })).toBeVisible();

    await page.locator("main").getByLabel("Solo empresas verificadas").check();
    await page.locator("main").getByRole("button", { name: "Aplicar filtros" }).click();

    await expect(page).toHaveURL("/buscar?tipo=empresas&verificadas=1");
    await expect(page.getByRole("link", { name: sinVerificar })).toHaveCount(0);
    const verificadas = consultar(`SELECT count(*) FROM empresas WHERE verificada = true`);
    await expect(page.locator("#titulo-resultados")).toContainText(`${verificadas} empresas`);
  });

  test("el sector de la barra superior filtra también las empresas", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await entrar(page, MATEO);

    await page.goto("/buscar?tipo=empresas&sector=ciberseguridad");
    const esperadas = consultar(`
      SELECT count(DISTINCT e.id) FROM empresas e
      JOIN empresas_sectores es ON es."empresaId" = e.id
      JOIN sectores s ON s.id = es."sectorId"
      WHERE s.codigo = 'ciberseguridad'
    `);
    await expect(page.locator("#titulo-resultados")).toContainText(`${esperadas} empresa`);
  });

  test("cambiar de pestaña conserva el sector y suelta los filtros de la otra", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await entrar(page, MATEO);

    await page.goto("/buscar?sector=ciberseguridad&habilidad=linux&encajeMin=60");
    await page.getByRole("link", { name: "Empresas" }).click();
    await expect(page).toHaveURL("/buscar?tipo=empresas&sector=ciberseguridad");

    // Y al volver, la pestaña de formadores arranca limpia.
    await page.getByRole("link", { name: "Formadores" }).click();
    await expect(page).toHaveURL("/buscar?sector=ciberseguridad");
  });

  test("desde un resultado se llega al perfil de la empresa", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await entrar(page, MATEO);

    await page.goto("/buscar?tipo=empresas");
    await page.getByRole("link", { name: "Ver empresa" }).first().click();
    await expect(page).toHaveURL(/\/empresa\//);
  });
});
