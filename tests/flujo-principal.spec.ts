import { expect, test, type Page } from "@playwright/test";

import { consultar } from "./ayudas";

// EL FLUJO PRINCIPAL, de principio a fin (docs/producto.md):
//   1. Una empresa inicia sesión y ve el feed de su sector.
//   2. Busca un formador por sector y habilidades.
//   3. Abre su perfil y le escribe.
//   4. El formador inicia sesión, ve la búsqueda publicada y se postula.
//   5. La empresa ve la postulación.
//
// Es la prueba que no se puede romper: si falla, el producto no cuenta su
// propia historia. Va con las cuentas de prueba de los datos iniciales.
//
// La pareja es DataMind Academy (empresa verificada, sector Datos e IA) y
// Adrián Font, el único formador del seed que no se ha postulado a nada
// todavía y que encaja al 67 % con su búsqueda de Machine Learning. Si algún
// día se cambian los datos iniciales, esto es lo primero que hay que revisar.
const EMPRESA = "contacto@datamind-academy.test";
const FORMADOR = "adrian.font@correo-demo.test";
const FORMADOR_NOMBRE = "Adrián Font Rosselló";
const BUSQUEDA = "busqueda-datamind-ml";
const SECTOR = "datos-ia";
const SECTOR_NOMBRE = "Datos e IA";

async function entrar(page: Page, email: string) {
  await page.goto("/entrar");
  await page.getByLabel("Correo", { exact: true }).fill(email);
  await page.getByLabel("Contraseña").fill("formalink123");
  await page.getByRole("button", { name: "Entrar", exact: true }).click();
  await expect(page).toHaveURL("/");
}

function idUsuario(email: string): string {
  return consultar(`SELECT id FROM "user" WHERE email = '${email}'`);
}

/**
 * Deja los datos iniciales como estaban: la prueba crea una postulación y una
 * conversación, y al abrir la lista de postulaciones marca como VISTA las que
 * estaban en ENVIADA.
 */
function restaurarSeed(): void {
  consultar(`
    DELETE FROM postulaciones
    WHERE "busquedaId" = '${BUSQUEDA}' AND id NOT LIKE 'post-%'
  `);
  consultar(`UPDATE postulaciones SET estado = 'ENVIADA' WHERE id = 'post-noa-ml'`);
  consultar(`UPDATE postulaciones SET estado = 'ACEPTADA' WHERE id = 'post-ivan-ml'`);
  consultar(`
    DELETE FROM conversaciones c
    WHERE c.id NOT LIKE 'conv-%'
      AND EXISTS (SELECT 1 FROM participantes_conversacion p
                  WHERE p."conversacionId" = c.id AND p."usuarioId" = '${idUsuario(EMPRESA)}')
  `);
}

test.describe("Flujo principal completo", () => {
  test.beforeEach(restaurarSeed);
  test.afterEach(restaurarSeed);

  test("la empresa encuentra a un formador, le escribe, él se postula y ella lo ve", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });

    // ── 1. La empresa entra y ve el feed de su sector ────────────────────
    await entrar(page, EMPRESA);
    await page.goto(`/?sector=${SECTOR}`);

    const publicaciones = page.locator("main article");
    await expect(publicaciones.first()).toBeVisible();
    const sectores = await publicaciones.locator("header span", { hasText: SECTOR_NOMBRE }).count();
    expect(sectores, "todas las publicaciones del feed filtrado son de su sector").toBe(
      await publicaciones.count(),
    );

    // ── 2. Busca un formador por sector y habilidades ────────────────────
    await page.goto(`/buscar?sector=${SECTOR}`);
    await page.getByRole("checkbox", { name: "Machine learning" }).check();
    await page.getByRole("checkbox", { name: "Python" }).check();
    await page.getByRole("button", { name: "Aplicar filtros" }).click();

    await expect(page.getByRole("heading", { level: 2, name: /formadores?$/ })).toBeVisible();

    // Ordenados por encaje: el primero encaja al menos tanto como el último.
    const porcentajes = (await page.getByText(/^Encaja al \d+ %$/).allTextContents()).map((t) =>
      Number(t.replace(/\D/g, "")),
    );
    expect(porcentajes.length).toBeGreaterThan(0);
    expect([...porcentajes].sort((a, b) => b - a)).toEqual(porcentajes);

    // ── 3. Abre su perfil y le escribe ───────────────────────────────────
    await page.getByRole("link", { name: FORMADOR_NOMBRE }).first().click();
    await expect(page).toHaveURL(/\/perfil\//);
    await expect(page.getByRole("heading", { level: 1 })).toContainText(FORMADOR_NOMBRE);

    await page.getByRole("button", { name: "Escribir" }).click();
    await expect(page).toHaveURL(/\/mensajes\/.+/);
    await page
      .getByLabel("Escribe tu mensaje")
      .fill("Hola Adrián, buscamos instructor de Machine Learning. ¿Te interesa?");
    await page.getByRole("button", { name: "Enviar" }).click();
    await expect(page.getByText("buscamos instructor de Machine Learning")).toBeVisible();

    // ── 4. El formador entra, ve la búsqueda publicada y se postula ──────
    await page.context().clearCookies();
    await entrar(page, FORMADOR);

    // El mensaje de la empresa le está esperando.
    await expect(page.getByRole("link", { name: /Mensajes/ })).toContainText(/\d/);

    await page.goto(`/?sector=${SECTOR}`);
    const tarjetaBusqueda = page.locator("main article", {
      hasText: "Instructor/a de Machine Learning",
    });
    await expect(tarjetaBusqueda).toBeVisible();
    // Ve su encaje con ella, que es el diferenciador del producto.
    await expect(tarjetaBusqueda.getByText(/^Encajas al \d+ %$/)).toBeVisible();

    await tarjetaBusqueda.getByRole("button", { name: "Postularme" }).click();
    await expect(tarjetaBusqueda.getByText("Te has postulado.")).toBeVisible();
    // Y desde el primer momento ve en qué estado está.
    await expect(tarjetaBusqueda.getByText("Enviada, todavía sin abrir")).toBeVisible();

    // ── 5. La empresa ve la postulación, ordenada por encaje ─────────────
    await page.context().clearCookies();
    await entrar(page, EMPRESA);

    await page.locator("main > aside").getByRole("link", { name: "Mis búsquedas" }).click();
    await expect(page).toHaveURL("/busquedas");

    const enlaceBusqueda = page.getByRole("link", { name: /Instructor\/a de Machine Learning/ });
    await expect(enlaceBusqueda).toContainText("3 postulaciones");
    await enlaceBusqueda.click();

    const ficha = page.locator(`[data-postulacion]`, { hasText: FORMADOR_NOMBRE });
    await expect(ficha).toBeVisible();
    await expect(ficha.getByText(/^Encaja al \d+ %$/)).toBeVisible();
    // Y puede seguir la conversación que ya había abierto con él.
    await expect(ficha.getByRole("button", { name: "Ver conversación" })).toBeVisible();

    // ── Y decide: la acepta, y él lo ve en sus postulaciones ─────────────
    await ficha.getByRole("button", { name: "Aceptar" }).click();
    await expect(
      page.locator(`[data-postulacion]`, { hasText: FORMADOR_NOMBRE }).getByText("Aceptada"),
    ).toBeVisible();

    await page.context().clearCookies();
    await entrar(page, FORMADOR);
    await page.goto("/mis-postulaciones");
    await expect(page.getByText("Instructor/a de Machine Learning")).toBeVisible();
    await expect(page.getByText("Te han aceptado")).toBeVisible();
  });
});
