import { expect, test, type Page } from "@playwright/test";

async function entrar(page: Page) {
  await page.goto("/entrar");
  await page.getByLabel("Correo", { exact: true }).fill("mateo.herrera@correo-demo.test");
  await page.getByLabel("Contraseña").fill("formalink123");
  await page.getByRole("button", { name: "Entrar", exact: true }).click();
  await expect(page).toHaveURL("/");
}

test("la columna de sugerencias se ve a 1180px", async ({ page }) => {
  await page.setViewportSize({ width: 1180, height: 720 });
  await entrar(page);
  await expect(page.getByText("Búsquedas en las que encajas")).toBeVisible();
});

test("el compositor ya no pide URL de imagen", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await entrar(page);
  await expect(page.locator('input[name="imagenUrl"]')).toHaveCount(0);
  await expect(page.getByPlaceholder(/Comparte una novedad/i).first()).toBeVisible();
});

test("el invitado ve 'Crear cuenta para postularme' como botón", async ({ page, context }) => {
  await context.addCookies([
    { name: "formalink_invitado", value: "1", url: "http://localhost:3000" },
  ]);
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/");
  const boton = page.getByRole("link", { name: "Crear cuenta para postularme" }).first();
  await expect(boton).toBeVisible();
  const caja = await boton.boundingBox();
  expect(caja!.height).toBeGreaterThanOrEqual(44);
});
