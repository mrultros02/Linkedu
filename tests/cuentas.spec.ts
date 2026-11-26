import { expect, test } from "@playwright/test";

import { borrarCuenta, consultar, correoDePrueba } from "./ayudas";

// Cuenta de los datos iniciales (prisma/seed.ts).
const CUENTA_SEED = { email: "mateo.herrera@correo-demo.test", password: "formalink123" };

test.describe("Cuentas", () => {
  test("una profesional se registra y se le crea su perfil con el sector elegido", async ({ page }) => {
    const email = correoDePrueba("profesional");

    try {
      await page.goto("/registro");
      await page.getByLabel("Nombre", { exact: true }).fill("Prueba Automática");
      await page.getByLabel("Correo", { exact: true }).fill(email);
      await page.getByLabel("Contraseña").fill("ContrasenaLarga123");
      // El input real está oculto visualmente (sr-only): se pulsa la etiqueta, como una persona.
      await page.locator("label", { hasText: "Ciberseguridad" }).click();
      await expect(page.getByRole("radio", { name: "Ciberseguridad" })).toBeChecked();
      await page.getByRole("button", { name: /Crear cuenta/i }).click();

      await expect(page).toHaveURL(/\/verificar-correo/);

      // Lo que importa: las DOS filas, cuenta y perfil, con el sector correcto.
      const fila = consultar(
        `SELECT u."tipoCuenta", s.codigo FROM "user" u
         JOIN perfiles_profesionales p ON p."userId" = u.id
         JOIN sectores s ON s.id = p."sectorId"
         WHERE u.email = '${email}'`,
      );
      expect(fila).toBe("PROFESIONAL|ciberseguridad");
    } finally {
      borrarCuenta(email);
    }
  });

  test("una empresa con dominio que no coincide con su web se registra sin distintivo", async ({ page }) => {
    const email = correoDePrueba("empresa");

    try {
      await page.goto("/registro");
      await page.getByRole("tab", { name: /empresa/i }).click();
      await page.getByLabel("Nombre de la empresa").fill("Academia de Prueba");
      await page.getByLabel("Correo", { exact: true }).fill(email);
      await page.getByLabel("Contraseña").fill("ContrasenaLarga123");
      await page.getByLabel("Web de la empresa").fill("https://www.otra-cosa.test");
      await page.locator("label", { hasText: "Datos e IA" }).click();
      await expect(page.getByRole("checkbox", { name: "Datos e IA" })).toBeChecked();

      // Avisa de que no tendrá distintivo, pero deja continuar. (Hay otro
      // aviso de "status" en la página: el de que esto es una demostración.)
      await expect(
        page.getByRole("status").filter({ hasText: /distintivo|coincide/i }),
      ).toBeVisible();

      await page.getByRole("button", { name: /Crear cuenta/i }).click();
      await expect(page).toHaveURL(/\/verificar-correo/);

      const fila = consultar(
        `SELECT e.verificada, coalesce(e."dominioVerificado", 'sin-dominio') FROM empresas e
         JOIN "user" u ON u.id = e."userId" WHERE u.email = '${email}'`,
      );
      expect(fila).toBe("f|sin-dominio");
    } finally {
      borrarCuenta(email);
    }
  });

  test("se inicia sesión con una cuenta de los datos iniciales", async ({ page }) => {
    await page.goto("/entrar");
    await page.getByLabel("Correo", { exact: true }).fill(CUENTA_SEED.email);
    await page.getByLabel("Contraseña").fill(CUENTA_SEED.password);
    await page.getByRole("button", { name: "Entrar", exact: true }).click();

    await expect(page).toHaveURL("/");
    await expect(page.getByRole("button", { name: "Cerrar sesión" })).toBeVisible();
  });

  test("una contraseña incorrecta no deja entrar y lo dice sin revelar si el correo existe", async ({ page }) => {
    await page.goto("/entrar");
    await page.getByLabel("Correo", { exact: true }).fill(CUENTA_SEED.email);
    await page.getByLabel("Contraseña").fill("contrasena-que-no-es");
    await page.getByRole("button", { name: "Entrar", exact: true }).click();

    await expect(page.getByText(/Correo o contraseña incorrectos/i)).toBeVisible();
    await expect(page).toHaveURL(/\/entrar/);
  });
});
