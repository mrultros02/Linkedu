import { expect, test, type Page } from "@playwright/test";

import { consultar } from "./ayudas";

// Que una empresa no pueda decidir sobre la postulación de otra se prueba
// donde está la comprobación, con la consulta a la vista:
// src/server/actions/postulaciones.test.ts.

// Aceptar y descartar una postulación, y que el profesional lo vea
// (docs/producto.md). Las pruebas cambian estados del seed y los devuelven.
const NEBULASEC = "admin@nebulasec-academy.test";
const LUCIA = "lucia.fernandez@correo-demo.test";
const BUSQUEDA = "busqueda-nebulasec-pentesting";
const POSTULACION_LUCIA = "post-lucia-pentesting";

async function entrar(page: Page, email: string) {
  await page.goto("/entrar");
  await page.getByLabel("Correo", { exact: true }).fill(email);
  await page.getByLabel("Contraseña").fill("formalink123");
  await page.getByRole("button", { name: "Entrar", exact: true }).click();
  await expect(page).toHaveURL("/");
}

function estadoDe(id: string): string {
  return consultar(`SELECT estado FROM postulaciones WHERE id = '${id}'`);
}

/** La ficha de esa persona dentro de la lista de postulaciones. */
function fichaDe(page: Page, nombre: string) {
  return page.locator("[data-postulacion]", { hasText: nombre });
}

test.describe("Decidir sobre una postulación", () => {
  test.afterEach(() => {
    consultar(`
      UPDATE postulaciones SET estado = 'ENVIADA'
      WHERE id IN ('post-lucia-pentesting', 'post-marina-pentesting', 'post-mateo-respuesta')
    `);
  });

  test("la empresa acepta, lo ve marcado y puede deshacerlo", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await entrar(page, NEBULASEC);
    await page.goto(`/busquedas/${BUSQUEDA}`);

    const ficha = fichaDe(page, "Lucía Fernández Prada");
    await ficha.getByRole("button", { name: "Aceptar" }).click();

    await expect(fichaDe(page, "Lucía Fernández Prada").getByText("Aceptada")).toBeVisible();
    expect(estadoDe(POSTULACION_LUCIA)).toBe("ACEPTADA");

    // Deshacer la devuelve a "sin decidir", con los dos botones otra vez.
    await fichaDe(page, "Lucía Fernández Prada").getByRole("button", { name: "Deshacer" }).click();
    await expect(fichaDe(page, "Lucía Fernández Prada").getByRole("button", { name: "Aceptar" })).toBeVisible();
    expect(estadoDe(POSTULACION_LUCIA)).toBe("VISTA");
  });

  test("descartar deja la ficha marcada como descartada", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await entrar(page, NEBULASEC);
    await page.goto(`/busquedas/${BUSQUEDA}`);

    await fichaDe(page, "Lucía Fernández Prada").getByRole("button", { name: "Descartar" }).click();

    await expect(fichaDe(page, "Lucía Fernández Prada").getByText("Descartada")).toBeVisible();
    expect(estadoDe(POSTULACION_LUCIA)).toBe("RECHAZADA");
  });

  test("el profesional ve el estado de su postulación, en su pantalla y en el feed", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    consultar(`UPDATE postulaciones SET estado = 'ACEPTADA' WHERE id = '${POSTULACION_LUCIA}'`);

    await entrar(page, LUCIA);

    await page.locator("main > aside").getByRole("link", { name: "Mis postulaciones" }).click();
    await expect(page).toHaveURL("/mis-postulaciones");
    await expect(page.getByText("Te han aceptado").first()).toBeVisible();

    // Y en la propia búsqueda del feed, donde se postuló.
    await page.goto("/?sector=ciberseguridad");
    const tarjeta = page.locator("main article", { hasText: "Instructor/a de Pentesting Web" });
    await expect(tarjeta.getByText("Te has postulado.")).toBeVisible();
    await expect(tarjeta.getByText("Te han aceptado")).toBeVisible();
  });

  test("a una empresa se le explica que 'Mis postulaciones' es de profesionales", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await entrar(page, NEBULASEC);

    await page.goto("/mis-postulaciones");
    await expect(page.getByText(/A las búsquedas se postulan los formadores/)).toBeVisible();
  });
});
