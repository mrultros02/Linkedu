import { expect, test, type Page } from "@playwright/test";

import { consultar } from "./ayudas";

// "Quién ha visto tu perfil" (docs/producto.md).
//
// El premium es solo de las cuentas de EMPRESA: cualquier profesional ve la
// lista, aunque su plan sea gratuito. Lucía y Mateo son los dos profesionales
// documentados del seed, los dos gratuitos; Lucía tiene visitas en los datos
// iniciales y Mateo no tiene ninguna, que es justo lo que hace falta para ver
// el estado vacío.
const LUCIA = "lucia.fernandez@correo-demo.test";
const MATEO = "mateo.herrera@correo-demo.test";
// En cuentas de empresa sí hay dos planes: NébulaSec es la premium del seed.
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
  test("un profesional gratuito ve la lista, con nombre y cuándo", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await entrar(page, LUCIA);

    // Que de verdad es una cuenta gratuita: si algún día el seed la volviera
    // premium, esta prueba dejaría de comprobar lo que dice su nombre.
    expect(consultar(`SELECT plan FROM "user" WHERE email = '${LUCIA}'`)).toBe("GRATUITO");

    // Se llega desde el número de visitas de la tarjeta de la portada.
    await page.locator("main > aside").getByRole("link", { name: /ver quién ha visto tu perfil/ }).click();
    await expect(page).toHaveURL("/visitas");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Quién ha visto tu perfil");

    // Y no se le ofrece premium: la lista ya es suya.
    await expect(page.getByText("Es una función del plan premium")).toHaveCount(0);

    // Quien visitó su perfil en los datos iniciales aparece por su nombre.
    const visitantes = consultar(`
      SELECT DISTINCT u.name FROM visitas_perfil v
      JOIN "user" u ON u.id = v."visitanteId"
      JOIN perfiles_profesionales pp ON pp.id = v."perfilProfesionalId"
      JOIN "user" dueno ON dueno.id = pp."userId"
      WHERE dueno.email = '${LUCIA}'
    `).split("\n").filter(Boolean);

    expect(visitantes.length).toBeGreaterThan(0);
    for (const nombre of visitantes) {
      await expect(page.getByRole("link", { name: nombre.trim() }).first()).toBeVisible();
    }
  });

  test("a un profesional sin visitas se le dice que no ha entrado nadie, no que pague", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    // Mateo no tiene ninguna visita en el seed: es el único sitio desde el que
    // se puede ver el estado vacío de esta pantalla. Pero otras pruebas abren
    // su perfil y le dejan visitas, así que hay que partir de cero. Se puede
    // borrar sin miedo: todo lo que haya aquí lo ha puesto una prueba, no el
    // seed. Las pruebas van en serie (`workers: 1`), así que nadie está
    // visitándole mientras.
    const perfilMateo = consultar(
      `SELECT pp.id FROM perfiles_profesionales pp JOIN "user" u ON u.id = pp."userId" WHERE u.email = '${MATEO}'`,
    );
    consultar(`DELETE FROM visitas_perfil WHERE "perfilProfesionalId" = '${perfilMateo}'`);

    await entrar(page, MATEO);

    const fila = page.locator("main > aside").getByRole("link", { name: /Visitas a tu perfil/ });
    await expect(fila).toContainText("0");
    await fila.click();

    await expect(page.getByText("Todavía no ha entrado nadie en tu perfil")).toBeVisible();
    await expect(page.getByText("Es una función del plan premium")).toHaveCount(0);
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

    // La gratuita, no: se le explica qué gana. El reclamo de premium solo lo
    // ve una empresa; es lo único que queda de pago en esta pantalla.
    await page.context().clearCookies();
    await entrar(page, CLOUDFORGE_GRATUITA);
    await page.goto("/visitas");
    await expect(page.getByText("Es una función del plan premium")).toBeVisible();

    // Y no se le escapa ningún nombre de quien ha entrado en su perfil.
    const visitante = consultar(`
      SELECT u.name FROM visitas_perfil v
      JOIN "user" u ON u.id = v."visitanteId"
      JOIN empresas e ON e.id = v."empresaId"
      JOIN "user" dueno ON dueno.id = e."userId"
      WHERE dueno.email = '${CLOUDFORGE_GRATUITA}' LIMIT 1
    `);
    if (visitante !== "") {
      await expect(page.getByText(visitante.trim())).toHaveCount(0);
    }
  });

  test("visitar un perfil deja rastro en la lista de su dueño", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    const perfilLucia = consultar(
      `SELECT pp.id FROM perfiles_profesionales pp JOIN "user" u ON u.id = pp."userId" WHERE u.email = '${LUCIA}'`,
    );
    const idMateo = consultar(`SELECT id FROM "user" WHERE email = '${MATEO}'`);
    const nombreMateo = consultar(`SELECT name FROM "user" WHERE email = '${MATEO}'`);

    // Se parte de cero para esta pareja, para que la prueba no dependa de
    // visitas que haya dejado otra ejecución.
    consultar(
      `DELETE FROM visitas_perfil WHERE "visitanteId" = '${idMateo}' AND "perfilProfesionalId" = '${perfilLucia}'`,
    );

    await entrar(page, MATEO);
    await page.goto(`/perfil/${perfilLucia}`);
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Lucía");

    await page.context().clearCookies();
    await entrar(page, LUCIA);
    await page.goto("/visitas");
    await expect(page.getByRole("link", { name: nombreMateo }).first()).toBeVisible();

    // Se deja como estaba: esa visita la ha provocado la prueba.
    consultar(
      `DELETE FROM visitas_perfil WHERE "visitanteId" = '${idMateo}' AND "perfilProfesionalId" = '${perfilLucia}'`,
    );
  });
});
