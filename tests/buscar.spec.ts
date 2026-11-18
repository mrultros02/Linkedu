import { expect, test, type Page } from "@playwright/test";

import { consultar } from "./ayudas";

// Búsqueda con encaje (/buscar): paso 2 del flujo principal — la empresa
// busca un formador por sector y habilidades, y los ve ordenados por encaje.
const NEBULASEC = { email: "admin@nebulasec-academy.test", password: "formalink123" };
const MATEO = { email: "mateo.herrera@correo-demo.test", password: "formalink123" };

// Las tres habilidades de la búsqueda "pentesting" del seed: con ellas, los
// formadores de ciberseguridad salen con encajes distintos, que es lo que
// tiene que ordenar la pantalla.
const CIBER = "sector=ciberseguridad&habilidad=pentesting-web&habilidad=hacking-etico&habilidad=linux";

async function entrarComo(page: Page, cuenta: { email: string; password: string }) {
  await page.goto("/entrar");
  await page.getByLabel("Correo", { exact: true }).fill(cuenta.email);
  await page.getByLabel("Contraseña").fill(cuenta.password);
  await page.getByRole("button", { name: "Entrar", exact: true }).click();
  await expect(page).toHaveURL("/");
}

/** Los porcentajes de encaje que muestra la página, en el orden en que salen. */
async function porcentajes(page: Page): Promise<number[]> {
  const textos = await page.getByText(/^Encaja al \d+ %$/).allTextContents();
  return textos.map((texto) => Number(texto.replace(/\D/g, "")));
}

test.describe("Búsqueda con encaje", () => {
  test("la empresa busca por habilidades y los resultados salen ordenados por encaje", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await entrarComo(page, NEBULASEC);

    await page.goto(`/buscar?${CIBER}`);

    await expect(page.getByRole("heading", { level: 1, name: "Buscar formadores" })).toBeVisible();
    await expect(page.getByRole("heading", { level: 2, name: /^\d+ formadores?$/ })).toBeVisible();

    const lista = await porcentajes(page);
    expect(lista.length).toBeGreaterThan(1);
    // Ordenados de mayor a menor: "primero quien más encaja" (docs/producto.md).
    expect([...lista].sort((a, b) => b - a)).toEqual(lista);

    // El encaje se explica, no es solo un número (docs/guia-visual.md).
    await expect(page.getByText(/^Coincide: /).first()).toBeVisible();

    // Y desde el resultado se abre el perfil: paso 3 del flujo principal.
    await page.getByRole("link", { name: "Ver perfil" }).first().click();
    await expect(page).toHaveURL(/\/perfil\//);
  });

  test("el encaje mínimo recorta la lista y el estado vacío ofrece la salida", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await entrarComo(page, NEBULASEC);

    await page.goto(`/buscar?${CIBER}`);
    const sinMinimo = (await porcentajes(page)).length;

    await page.goto(`/buscar?${CIBER}&encajeMin=100`);
    const conMinimo = await porcentajes(page);
    expect(conMinimo.length).toBeLessThan(sinMinimo);
    for (const porcentaje of conMinimo) expect(porcentaje).toBe(100);

    // Un mínimo que nadie alcanza no deja una pantalla muda: dice cuántos
    // cumplían el resto de filtros y ofrece quitar justo ese filtro.
    await page.goto("/buscar?sector=ciberseguridad&habilidad=python&encajeMin=100");
    const salida = page.getByRole("link", { name: "Quitar el encaje mínimo" });
    await expect(salida).toBeVisible();
    await salida.click();
    await expect(page).toHaveURL("/buscar?sector=ciberseguridad&habilidad=python");
  });

  test("marcar una casilla de habilidad filtra, y la ✕ del chip la quita", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await entrarComo(page, NEBULASEC);

    await page.goto("/buscar?sector=cloud-devops");
    // Sin habilidades exigidas no hay encaje que mostrar, solo orden alfabético.
    expect(await porcentajes(page)).toHaveLength(0);

    await page.getByRole("checkbox", { name: "Kubernetes" }).check();
    await page.getByRole("button", { name: "Aplicar filtros" }).click();

    await expect(page).toHaveURL("/buscar?sector=cloud-devops&habilidad=kubernetes&encajeMin=0");
    expect((await porcentajes(page)).length).toBeGreaterThan(0);

    const chip = page.getByRole("link", { name: /Kubernetes[\s\S]*quitar de la búsqueda/ });
    await expect(chip).toBeVisible();
    await chip.click();
    await expect(page).toHaveURL("/buscar?sector=cloud-devops");
    expect(await porcentajes(page)).toHaveLength(0);
  });

  test("un profesional no se encuentra a sí mismo", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await entrarComo(page, MATEO);

    const nombre = consultar(`SELECT name FROM "user" WHERE email = '${MATEO.email}'`);
    await page.goto(`/buscar?q=${encodeURIComponent(nombre)}`);

    await expect(page.getByText("Ningún formador cumple estos filtros")).toBeVisible();
  });

  test("un perfil 'solo empresas verificadas' lo ve la empresa verificada y no el invitado", async ({ page, context }) => {
    const idPerfil = consultar(
      `SELECT pp.id FROM perfiles_profesionales pp JOIN "user" u ON u.id = pp."userId" WHERE u.email = '${MATEO.email}'`,
    );
    const nombre = consultar(`SELECT name FROM "user" WHERE email = '${MATEO.email}'`);
    consultar(
      `UPDATE perfiles_profesionales SET visibilidad = 'SOLO_EMPRESAS_VERIFICADAS' WHERE id = '${idPerfil}'`,
    );

    try {
      await page.setViewportSize({ width: 1280, height: 800 });

      // NébulaSec está verificada: puede verlo.
      await entrarComo(page, NEBULASEC);
      await page.goto(`/buscar?q=${encodeURIComponent(nombre)}`);
      await expect(page.getByRole("heading", { name: nombre })).toBeVisible();

      // El invitado, no.
      await context.clearCookies();
      await context.addCookies([
        { name: "formalink_invitado", value: "1", url: "http://localhost:3000" },
      ]);
      await page.goto(`/buscar?q=${encodeURIComponent(nombre)}`);
      await expect(page.getByText("Ningún formador cumple estos filtros")).toBeVisible();
    } finally {
      // Dejar el seed como estaba, pase lo que pase con las comprobaciones.
      consultar(`UPDATE perfiles_profesionales SET visibilidad = 'PUBLICO' WHERE id = '${idPerfil}'`);
    }
  });

  test("una URL con parámetros inventados no rompe la búsqueda", async ({ page, context }) => {
    await context.addCookies([
      { name: "formalink_invitado", value: "1", url: "http://localhost:3000" },
    ]);
    await page.setViewportSize({ width: 1280, height: 800 });

    await page.goto("/buscar?sector=inventado&habilidad=noexiste&encajeMin=37&pagina=-5");

    // Sector, habilidad y encaje inventados se ignoran: salen todos, por nombre.
    await expect(page.getByText("Ordenados por nombre.", { exact: false })).toBeVisible();
    expect(await porcentajes(page)).toHaveLength(0);
  });
});
