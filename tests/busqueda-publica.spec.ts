import { expect, test, type Page } from "@playwright/test";

import { consultar } from "./ayudas";

// La misma dirección, dos lecturas: la empresa dueña ve sus postulaciones;
// quien no la publicó ve la búsqueda entera con el botón de postularse.
const NEBULASEC = "admin@nebulasec-academy.test";
const RUBEN = "ruben.alcazar@correo-demo.test";
const CLOUDFORGE = "hola@cloudforge-training.test";
const BUSQUEDA_K8S = "busqueda-cloudforge-k8s-terraform";

async function entrar(page: Page, email: string) {
  await page.goto("/entrar");
  await page.getByLabel("Correo", { exact: true }).fill(email);
  await page.getByLabel("Contraseña").fill("formalink123");
  await page.getByRole("button", { name: "Entrar", exact: true }).click();
  await expect(page).toHaveURL("/");
}

function empresaDe(email: string): string {
  return consultar(
    `SELECT e.id FROM empresas e JOIN "user" u ON u.id = e."userId" WHERE u.email = '${email}'`,
  );
}

test.describe("Búsqueda abierta desde el perfil de la empresa", () => {
  test.afterEach(() => {
    // Rubén no se postula a nada en los datos iniciales.
    consultar(`
      DELETE FROM postulaciones
      WHERE id NOT LIKE 'post-%'
        AND "perfilProfesionalId" = (
          SELECT pp.id FROM perfiles_profesionales pp JOIN "user" u ON u.id = pp."userId"
          WHERE u.email = '${RUBEN}')
    `);
    // Abrir la búsqueda como su dueña marca como vistas las que estaban sin
    // abrir: se devuelve al estado del seed para no arrastrarlo a la
    // siguiente ejecución.
    consultar(`UPDATE postulaciones SET estado = 'ENVIADA' WHERE id = 'post-diego-k8s'`);
  });

  test("un formador abre la búsqueda desde el perfil de la empresa y se postula", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await entrar(page, RUBEN);

    await page.goto(`/empresa/${empresaDe(CLOUDFORGE)}`);
    await page.getByRole("link", { name: /Formador\/a de Kubernetes y Terraform/ }).click();

    await expect(page).toHaveURL(`/busquedas/${BUSQUEDA_K8S}`);
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Kubernetes y Terraform");
    // Ve lo que pide y su encaje.
    await expect(page.getByRole("heading", { name: /Habilidades exigidas/ })).toBeVisible();
    await expect(page.getByText(/^Encajas al \d+ %$/)).toBeVisible();

    await page.getByRole("button", { name: "Postularme" }).click();
    await expect(page.getByText("Te has postulado.")).toBeVisible();
  });

  test("la empresa dueña sigue viendo sus postulaciones en esa misma dirección", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await entrar(page, CLOUDFORGE);

    await page.goto(`/busquedas/${BUSQUEDA_K8S}`);
    await expect(page.getByRole("heading", { level: 2, name: /postulaciones/ })).toBeVisible();
    await expect(page.getByRole("button", { name: "Postularme" })).toHaveCount(0);
  });

  test("otra empresa ve la búsqueda, pero no sus postulaciones ni el botón", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await entrar(page, NEBULASEC);

    await page.goto(`/busquedas/${BUSQUEDA_K8S}`);
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Kubernetes y Terraform");
    await expect(page.getByRole("button", { name: "Postularme" })).toHaveCount(0);
    await expect(page.locator("[data-postulacion]")).toHaveCount(0);
  });

  test("el invitado ve la búsqueda y se le invita a crear cuenta", async ({ page, context }) => {
    await context.addCookies([
      { name: "formalink_invitado", value: "1", url: "http://localhost:3000" },
    ]);
    await page.setViewportSize({ width: 1280, height: 900 });

    await page.goto(`/busquedas/${BUSQUEDA_K8S}`);
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Kubernetes y Terraform");
    await expect(page.getByRole("link", { name: "Crear cuenta para postularme" })).toBeVisible();
  });

  test("una búsqueda que no existe responde 404", async ({ page }) => {
    await entrar(page, RUBEN);
    const respuesta = await page.goto("/busquedas/inventada");
    expect(respuesta?.status()).toBe(404);
  });
});
