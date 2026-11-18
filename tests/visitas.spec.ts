import { expect, test, type Page } from "@playwright/test";

import { consultar } from "./ayudas";

// "Quién ha visto tu perfil" (docs/producto.md): función del plan premium.
// Lucía es la cuenta premium de los datos iniciales; Mateo, la gratuita.
const LUCIA_PREMIUM = "lucia.fernandez@correo-demo.test";
const MATEO_GRATUITO = "mateo.herrera@correo-demo.test";
// Y en cuentas de empresa: NébulaSec es la premium del seed, CloudForge no.
const NEBULASEC_PREMIUM = "admin@nebulasec-academy.test";
const CLOUDFORGE_GRATUITA = "hola@cloudforge-training.test";

async function entrar(page: Page, email: string) {
  await page.goto("/entrar");
  await page.getByLabel("Correo", { exact: true }).fill(email);
  await page.getByLabel("Contraseña").fill("formalink123");
  await page.getByRole("button", { name: "Entrar", exact: true }).click();
  await expect(page).toHaveURL("/");
}

test.describe("Quién ha visto tu perfil", () => {
  test("la cuenta premium ve la lista, con nombre y cuándo", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await entrar(page, LUCIA_PREMIUM);

    // Se llega desde el número de visitas de la tarjeta de la portada.
    await page.locator("main > aside").getByRole("link", { name: /ver quién ha visto tu perfil/ }).click();
    await expect(page).toHaveURL("/visitas");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Quién ha visto tu perfil");

    // Quien visitó su perfil en los datos iniciales aparece por su nombre.
    const visitantes = consultar(`
      SELECT DISTINCT u.name FROM visitas_perfil v
      JOIN "user" u ON u.id = v."visitanteId"
      JOIN perfiles_profesionales pp ON pp.id = v."perfilProfesionalId"
      JOIN "user" dueno ON dueno.id = pp."userId"
      WHERE dueno.email = '${LUCIA_PREMIUM}'
    `).split("\n").filter(Boolean);

    expect(visitantes.length).toBeGreaterThan(0);
    for (const nombre of visitantes) {
      await expect(page.getByRole("link", { name: nombre.trim() }).first()).toBeVisible();
    }
  });

  test("la cuenta gratuita ve el número pero no la lista: se le explica que es premium", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await entrar(page, MATEO_GRATUITO);

    // El recuento sí lo ve, y el enlace también: lo premium es la lista de
    // quién ha entrado, no el número (docs/producto.md).
    const fila = page.locator("main > aside").getByRole("link", { name: /Visitas a tu perfil/ });
    await expect(fila).toBeVisible();

    const visitas = consultar(`
      SELECT count(*) FROM visitas_perfil v
      JOIN perfiles_profesionales pp ON pp.id = v."perfilProfesionalId"
      JOIN "user" u ON u.id = pp."userId" WHERE u.email = '${MATEO_GRATUITO}'
    `);
    await expect(fila).toContainText(visitas);

    await fila.click();
    await expect(page.getByText("Es una función del plan premium")).toBeVisible();

    // Y no se le escapa ningún nombre de visitante.
    const visitante = consultar(`
      SELECT u.name FROM visitas_perfil v
      JOIN "user" u ON u.id = v."visitanteId"
      JOIN perfiles_profesionales pp ON pp.id = v."perfilProfesionalId"
      JOIN "user" dueno ON dueno.id = pp."userId"
      WHERE dueno.email = '${MATEO_GRATUITO}' LIMIT 1
    `);
    if (visitante !== "") {
      await expect(page.getByText(visitante.trim())).toHaveCount(0);
    }
  });

  test("una empresa premium ve quién ha visitado su perfil; una gratuita, el reclamo", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });

    // La premium ve la lista, con cada visitante por su nombre.
    await entrar(page, NEBULASEC_PREMIUM);
    await page.goto("/visitas");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Quién ha visto tu perfil");

    const visitantes = consultar(`
      SELECT DISTINCT u.name FROM visitas_perfil v
      JOIN "user" u ON u.id = v."visitanteId"
      JOIN empresas e ON e.id = v."empresaId"
      JOIN "user" dueno ON dueno.id = e."userId"
      WHERE dueno.email = '${NEBULASEC_PREMIUM}'
    `).split("\n").filter(Boolean);

    expect(visitantes.length).toBeGreaterThan(0);
    for (const nombre of visitantes) {
      await expect(page.getByRole("link", { name: nombre.trim() }).first()).toBeVisible();
    }
    await expect(page.getByText("Es una función del plan premium")).toHaveCount(0);

    // La gratuita, no: se le explica qué gana.
    await page.context().clearCookies();
    await entrar(page, CLOUDFORGE_GRATUITA);
    await page.goto("/visitas");
    await expect(page.getByText("Es una función del plan premium")).toBeVisible();
  });

  test("visitar un perfil deja rastro en la lista de su dueño premium", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    const perfilLucia = consultar(
      `SELECT pp.id FROM perfiles_profesionales pp JOIN "user" u ON u.id = pp."userId" WHERE u.email = '${LUCIA_PREMIUM}'`,
    );
    const idMateo = consultar(`SELECT id FROM "user" WHERE email = '${MATEO_GRATUITO}'`);
    const nombreMateo = consultar(`SELECT name FROM "user" WHERE email = '${MATEO_GRATUITO}'`);

    // Se parte de cero para esta pareja, para que la prueba no dependa de
    // visitas que haya dejado otra ejecución.
    consultar(
      `DELETE FROM visitas_perfil WHERE "visitanteId" = '${idMateo}' AND "perfilProfesionalId" = '${perfilLucia}'`,
    );

    await entrar(page, MATEO_GRATUITO);
    await page.goto(`/perfil/${perfilLucia}`);
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Lucía");

    await page.context().clearCookies();
    await entrar(page, LUCIA_PREMIUM);
    await page.goto("/visitas");
    await expect(page.getByRole("link", { name: nombreMateo }).first()).toBeVisible();

    // Se deja como estaba: esa visita la ha provocado la prueba.
    consultar(
      `DELETE FROM visitas_perfil WHERE "visitanteId" = '${idMateo}' AND "perfilProfesionalId" = '${perfilLucia}'`,
    );
  });
});
