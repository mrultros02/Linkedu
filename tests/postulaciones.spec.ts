import { expect, test, type Page } from "@playwright/test";

import { consultar } from "./ayudas";

// Pantalla de postulaciones de la empresa (docs/producto.md): paso 5 del
// flujo principal, "la empresa ve la postulación".
const NEBULASEC = "admin@nebulasec-academy.test";
const MATEO = "mateo.herrera@correo-demo.test";

async function entrar(page: Page, email: string) {
  await page.goto("/entrar");
  await page.getByLabel("Correo", { exact: true }).fill(email);
  await page.getByLabel("Contraseña").fill("formalink123");
  await page.getByRole("button", { name: "Entrar", exact: true }).click();
  await expect(page).toHaveURL("/");
}

/** Los porcentajes de encaje de la lista, en el orden en que salen. */
async function porcentajes(page: Page): Promise<number[]> {
  const textos = await page.getByText(/^Encaja al \d+ %$/).allTextContents();
  return textos.map((texto) => Number(texto.replace(/\D/g, "")));
}

const BUSQUEDA_PENTESTING = "busqueda-nebulasec-pentesting";

test.describe("Postulaciones de la empresa", () => {
  // Abrir la lista marca las postulaciones como VISTA: se devuelven a ENVIADA
  // para que el seed quede como estaba y la prueba se pueda repetir.
  test.afterEach(() => {
    consultar(
      `UPDATE postulaciones SET estado = 'ENVIADA'
       WHERE id IN ('post-lucia-pentesting', 'post-marina-pentesting', 'post-mateo-respuesta')`,
    );
  });

  test("la empresa ve sus búsquedas con cuántos se han postulado", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await entrar(page, NEBULASEC);

    await page.goto("/busquedas");
    await expect(page.getByRole("heading", { level: 1, name: "Mis búsquedas" })).toBeVisible();

    const tarjeta = page.getByRole("link", { name: /Instructor\/a de Pentesting Web/ });
    await expect(tarjeta).toContainText("2 postulaciones");
    // Dos sin ver todavía: el aviso dice cuántas.
    await expect(tarjeta).toContainText("2");
  });

  test("las postulaciones salen ordenadas por encaje y explican qué falta", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await entrar(page, NEBULASEC);

    await page.goto(`/busquedas/${BUSQUEDA_PENTESTING}`);
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Pentesting Web");

    // Las habilidades exigidas se ven: son el denominador de los porcentajes.
    await expect(page.getByRole("heading", { name: /Habilidades exigidas/ })).toBeVisible();

    const lista = await porcentajes(page);
    expect(lista.length).toBe(2);
    expect([...lista].sort((a, b) => b - a)).toEqual(lista);
    await expect(page.getByText(/^Coincide: /).first()).toBeVisible();
  });

  test("abrir la lista marca las postulaciones como vistas", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    expect(consultar(`SELECT estado FROM postulaciones WHERE id = 'post-lucia-pentesting'`)).toBe("ENVIADA");

    await entrar(page, NEBULASEC);
    await page.goto(`/busquedas/${BUSQUEDA_PENTESTING}`);
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Pentesting Web");

    expect(consultar(`SELECT estado FROM postulaciones WHERE id = 'post-lucia-pentesting'`)).toBe("VISTA");
  });

  test("desde una postulación se puede escribir a esa persona", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await entrar(page, NEBULASEC);

    await page.goto(`/busquedas/${BUSQUEDA_PENTESTING}`);
    await page.getByRole("button", { name: /Escribir|Ver conversación/ }).first().click();
    await expect(page).toHaveURL(/\/mensajes\/.+/);
  });

  test("la búsqueda de otra empresa responde 404", async ({ page }) => {
    const ajena = consultar(`
      SELECT b.id FROM busquedas b
      JOIN empresas e ON e.id = b."empresaId"
      JOIN "user" u ON u.id = e."userId"
      WHERE u.email <> '${NEBULASEC}' LIMIT 1
    `);
    expect(ajena).not.toBe("");

    await entrar(page, NEBULASEC);
    const respuesta = await page.goto(`/busquedas/${ajena}`);
    expect(respuesta?.status()).toBe(404);
  });

  test("a un profesional se le explica que esta pantalla es de empresas", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await entrar(page, MATEO);

    await page.goto("/busquedas");
    await expect(page.getByText(/Las búsquedas las publican las empresas/)).toBeVisible();
  });

  test("desde la portada, la empresa llega a sus búsquedas y a sus postulaciones", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await entrar(page, NEBULASEC);

    await page.locator("main > aside").getByRole("link", { name: "Mis búsquedas" }).click();
    await expect(page).toHaveURL("/busquedas");

    await page.getByRole("link", { name: /Instructor\/a de Pentesting Web/ }).click();
    await expect(page).toHaveURL(`/busquedas/${BUSQUEDA_PENTESTING}`);
  });
});
