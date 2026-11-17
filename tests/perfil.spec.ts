import { expect, test, type Page } from "@playwright/test";

import { consultar } from "./ayudas";

// Vista del perfil (sin edición): es lo que desbloquea el flujo principal
// ("la empresa abre el perfil del formador y le escribe" — escribir llega en
// el siguiente paso, docs/decisiones-tecnicas.md).
const MATEO = { email: "mateo.herrera@correo-demo.test", password: "formalink123" };

async function entrarComo(page: Page, cuenta: { email: string; password: string }) {
  await page.goto("/entrar");
  await page.getByLabel("Correo", { exact: true }).fill(cuenta.email);
  await page.getByLabel("Contraseña").fill(cuenta.password);
  await page.getByRole("button", { name: "Entrar", exact: true }).click();
  await expect(page).toHaveURL("/");
}

function idPerfilDe(email: string): string {
  return consultar(
    `SELECT pp.id FROM perfiles_profesionales pp JOIN "user" u ON u.id = pp."userId" WHERE u.email = '${email}'`,
  );
}

function idUsuarioDe(email: string): string {
  return consultar(`SELECT id FROM "user" WHERE email = '${email}'`);
}

test.describe("Recorrido principal: del feed al perfil", () => {
  test("pulsar el nombre de un formador en 'Formadores de tu sector' lleva a su perfil", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await entrarComo(page, MATEO);

    // La columna de sugerencias solo lista formadores de mi sector con los
    // que todavía no tengo relación: pulsar su nombre es el recorrido que
    // desbloquea el flujo principal (abrir el perfil de un formador).
    const seccionFormadores = page.getByRole("heading", { name: "Formadores de tu sector" }).locator("..");
    const enlace = seccionFormadores.locator('a[href^="/perfil/"]').first();
    await expect(enlace).toBeVisible();
    // El enlace envuelve avatar + nombre + titular: el nombre es el primer
    // párrafo, el avatar de iniciales es decorativo (aria-hidden).
    const nombre = (await enlace.locator("p").first().textContent())?.trim();

    await enlace.click();
    await expect(page).toHaveURL(/\/perfil\//);
    await expect(page.getByRole("heading", { level: 1 })).toContainText(nombre || "");
    await expect(page.getByRole("heading", { name: "Habilidades" })).toBeVisible();

    // Visitar ese perfil deja una fila en visitas_perfil (es justo lo que
    // comprueba el siguiente describe): la borramos para que esta prueba se
    // pueda repetir sin ir dejando filas de más en la base de datos.
    const idVisitado = page.url().split("/perfil/")[1];
    const idUsuarioMateo = idUsuarioDe(MATEO.email);
    consultar(
      `DELETE FROM visitas_perfil WHERE "visitanteId" = '${idUsuarioMateo}' AND "perfilProfesionalId" = '${idVisitado}'`,
    );
  });
});

test.describe("Acceso y privacidad del perfil", () => {
  // Se comprueba el código HTTP además del contenido: una pantalla que dice
  // "no encontrado" respondiendo 200 engaña a cualquier cosa que lea el código
  // en vez del texto. Llegó a pasar, porque un loading.tsx en la raíz del grupo
  // abría una frontera de Suspense que enviaba la cabecera antes de tiempo; el
  // esqueleto vive ahora en el grupo (portada) para que no vuelva a ocurrir.
  test("un id de perfil que no existe responde 404 y lo dice", async ({ page }) => {
    await entrarComo(page, MATEO);
    const respuesta = await page.goto("/perfil/no-existe-de-verdad-123");
    expect(respuesta?.status()).toBe(404);
    await expect(page.getByText(/could not be found/i)).toBeVisible();
  });

  test("un id de empresa que no existe responde 404 y lo dice", async ({ page }) => {
    await entrarComo(page, MATEO);
    const respuesta = await page.goto("/empresa/no-existe-de-verdad-123");
    expect(respuesta?.status()).toBe(404);
    await expect(page.getByText(/could not be found/i)).toBeVisible();
  });

  test("el invitado ve el perfil público pero no el correo, y las acciones invitan a crear cuenta", async ({
    page,
    context,
  }) => {
    await context.addCookies([{ name: "formalink_invitado", value: "1", url: "http://localhost:3000" }]);
    const idLucia = idPerfilDe("lucia.fernandez@correo-demo.test");

    await page.goto(`/perfil/${idLucia}`);
    await expect(page.getByRole("heading", { name: "Habilidades" })).toBeVisible();
    await expect(page.getByRole("link", { name: "Crear cuenta para conectar" })).toBeVisible();
    await expect(page.getByText("lucia.fernandez@correo-demo.test")).toHaveCount(0);
  });
});

test.describe("Visitas al perfil (dato personal, skill rgpd-privacidad)", () => {
  // Importante: no se borra nada antes de la prueba (los datos iniciales ya
  // traen visitas de ejemplo, docs/producto.md); solo se limpia al final la
  // fila que esta prueba haya creado, identificada por el par visitante/perfil
  // que usa. Se elige a Diego porque Mateo no lo visita en los datos iniciales.
  test("visitar el perfil de otra persona lo registra, visitar el propio no, y no se duplica", async ({ page }) => {
    const idDiego = idPerfilDe("diego.salazar@correo-demo.test");
    const idPerfilMateo = idPerfilDe("mateo.herrera@correo-demo.test");
    const idUsuarioMateo = idUsuarioDe("mateo.herrera@correo-demo.test");

    function contarVisitas(perfilId: string): string {
      return consultar(
        `SELECT count(*) FROM visitas_perfil WHERE "visitanteId" = '${idUsuarioMateo}' AND "perfilProfesionalId" = '${perfilId}'`,
      );
    }

    // Precondición de los datos iniciales: Mateo no ha visitado a Diego.
    expect(contarVisitas(idDiego)).toBe("0");

    await entrarComo(page, MATEO);

    // Visitar el propio perfil no genera fila.
    await page.goto(`/perfil/${idPerfilMateo}`);
    expect(contarVisitas(idPerfilMateo)).toBe("0");

    // Visitar el de otra persona sí.
    await page.goto(`/perfil/${idDiego}`);
    expect(contarVisitas(idDiego)).toBe("1");

    // Volver a visitarlo el mismo día no duplica la fila.
    await page.goto(`/perfil/${idDiego}`);
    expect(contarVisitas(idDiego)).toBe("1");

    // Dejamos la base como estaba: esta fila es de la prueba, no de los datos iniciales.
    consultar(
      `DELETE FROM visitas_perfil WHERE "visitanteId" = '${idUsuarioMateo}' AND "perfilProfesionalId" = '${idDiego}'`,
    );
  });
});
