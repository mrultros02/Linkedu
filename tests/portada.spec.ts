import { expect, test, type Page } from "@playwright/test";

// Portada a dos columnas (docs/guia-visual.md): izquierda ancha el compositor
// y el feed, derecha mi perfil arriba y las sugerencias debajo.
const MATEO = "mateo.herrera@correo-demo.test";
const NEBULASEC = "admin@nebulasec-academy.test";

async function entrar(page: Page, email = MATEO) {
  await page.goto("/entrar");
  await page.getByLabel("Correo", { exact: true }).fill(email);
  await page.getByLabel("Contraseña").fill("formalink123");
  await page.getByRole("button", { name: "Entrar", exact: true }).click();
  await expect(page).toHaveURL("/");
}

// La prueba anterior solo miraba que el texto de las sugerencias se viera, y
// por eso no detectó que la columna estaba cayendo DEBAJO de la tarjeta de
// perfil, a 240px, ni en una pantalla de 1900px. Ahora se comprueba dónde
// está y cuánto mide, que es lo que de verdad se rompió.
for (const [cuenta, quien] of [
  [MATEO, "profesional"],
  [NEBULASEC, "empresa"],
] as const) {
  for (const ancho of [1024, 1900]) {
    test(`la columna derecha está a la derecha y mide 300px (${quien}, ${ancho}px)`, async ({ page }) => {
      await page.setViewportSize({ width: ancho, height: 1000 });
      await entrar(page, cuenta);

      const columna = page.locator("main > aside");
      const feed = page.locator("main > div").first();
      await expect(columna).toBeVisible();

      const cajaColumna = (await columna.boundingBox())!;
      const cajaFeed = (await feed.boundingBox())!;

      expect(cajaColumna.width).toBe(300);
      expect(cajaColumna.x).toBeGreaterThan(cajaFeed.x + cajaFeed.width - 1);
      // Y el feed se queda con el resto, no con una columna estrecha.
      expect(cajaFeed.width).toBeGreaterThan(cajaColumna.width);
    });
  }
}

test("mi perfil va arriba de la columna y las sugerencias debajo", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await entrar(page);

  const columna = page.locator("main > aside");
  const tarjetaPerfil = columna.getByRole("link", { name: "Ver mi perfil" });
  const sugerencias = columna.getByRole("heading", { name: "Búsquedas en las que encajas" });

  const arriba = (await tarjetaPerfil.boundingBox())!;
  const abajo = (await sugerencias.boundingBox())!;
  expect(arriba.y).toBeLessThan(abajo.y);
});

test("la tarjeta de perfil lleva a mi perfil público, por la foto y por el botón", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await entrar(page);

  const columna = page.locator("main > aside");

  // Por el nombre (el enlace envuelve foto y nombre).
  await columna.getByRole("link", { name: /Mateo Herrera/ }).click();
  await expect(page).toHaveURL(/\/perfil\//);
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Mateo Herrera");

  // Y por el botón explícito.
  await page.goto("/");
  await columna.getByRole("link", { name: "Ver mi perfil" }).click();
  await expect(page).toHaveURL(/\/perfil\//);
});

test("una cuenta de empresa ve formadores de su sector, sin botones de profesional", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await entrar(page, NEBULASEC);

  const bloque = page.locator("main > aside").getByRole("heading", { name: "Formadores de tu sector" });
  await expect(bloque).toBeVisible();

  // Conectar y seguir son acciones de profesional: una empresa no las ve.
  await expect(page.locator("main > aside").getByRole("button", { name: "Conectar" })).toHaveCount(0);
  await expect(page.locator("main > aside").getByRole("button", { name: "Seguir" })).toHaveCount(0);
});

test("el invitado ve la invitación a registrarse, no sugerencias", async ({ page, context }) => {
  await context.addCookies([
    { name: "formalink_invitado", value: "1", url: "http://localhost:3000" },
  ]);
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/");

  const columna = page.locator("main > aside");
  await expect(columna.getByRole("heading", { name: "Crea tu cuenta en FormaLink" })).toBeVisible();
  await expect(columna.getByRole("link", { name: "Ver mi perfil" })).toHaveCount(0);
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
