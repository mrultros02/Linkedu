import { expect, test, type Page } from "@playwright/test";

import { consultar } from "./ayudas";

// Retratos de los datos iniciales y su texto alternativo
// (docs/decisiones-tecnicas.md: toda imagen lleva su descripción escrita a
// mano; un retrato dice algo que el texto de al lado no dice).
const MATEO = "mateo.herrera@correo-demo.test";
const LUCIA = "lucia.fernandez@correo-demo.test";

/** El principio de la descripción de Lucía, en src/lib/retratos.ts. */
const DESCRIPCION_LUCIA = /^Mujer joven de pelo negro ondulado/;

async function entrar(page: Page, email: string) {
  await page.goto("/entrar");
  await page.getByLabel("Correo", { exact: true }).fill(email);
  await page.getByLabel("Contraseña").fill("formalink123");
  await page.getByRole("button", { name: "Entrar", exact: true }).click();
  await expect(page).toHaveURL("/");
}

function perfilDe(email: string): string {
  return consultar(
    `SELECT pp.id FROM perfiles_profesionales pp JOIN "user" u ON u.id = pp."userId" WHERE u.email = '${email}'`,
  );
}

test.describe("Retratos de los datos iniciales", () => {
  test("el retrato se ve, con su descripción, en la búsqueda y en el perfil", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await entrar(page, MATEO);

    // En la búsqueda.
    await page.goto("/buscar?sector=ciberseguridad");
    const enBusqueda = page.getByAltText(DESCRIPCION_LUCIA);
    await expect(enBusqueda).toBeVisible();
    await expect(enBusqueda).toHaveAttribute("src", "/seed/lucia-fernandez.png");

    // Y en su perfil, con la misma descripción: sale de un solo sitio.
    await page.goto(`/perfil/${perfilDe(LUCIA)}`);
    await expect(page.getByAltText(DESCRIPCION_LUCIA)).toBeVisible();
  });

  test("en el feed, el retrato se describe y el logotipo de empresa es decorativo", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await entrar(page, MATEO);
    await page.goto("/?sector=ciberseguridad");

    // Mi propio retrato, en la tarjeta de la columna derecha. El mismo sale
    // también en mis publicaciones del feed, de ahí acotar la búsqueda.
    await expect(
      page.locator("main > aside").getByAltText(/^Hombre joven de pelo oscuro rizado y barba corta/),
    ).toBeVisible();

    // El logotipo de la empresa no se anuncia: su nombre ya va escrito al lado.
    const logo = page.locator('img[src="/seed/nebulasec.svg"]').first();
    await expect(logo).toBeVisible();
    await expect(logo).toHaveAttribute("alt", "");
  });

  test("quien no tiene retrato sigue con sus iniciales", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await entrar(page, MATEO);

    // Los tres de Desarrollo de software no tienen retrato en el seed.
    await page.goto("/buscar?sector=desarrollo-software");
    await expect(page.locator("#titulo-resultados")).toContainText("3 formadores");

    const sinFoto = consultar(`
      SELECT count(*) FROM perfiles_profesionales pp
      JOIN sectores s ON s.id = pp."sectorId"
      WHERE s.codigo = 'desarrollo-software' AND pp.foto IS NULL
    `);
    expect(sinFoto).toBe("3");

    // Ninguna ficha trae imagen: son iniciales.
    await expect(page.locator("main section img")).toHaveCount(0);
  });
});
