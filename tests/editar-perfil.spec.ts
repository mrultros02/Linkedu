import { expect, test, type Page } from "@playwright/test";

import { consultar } from "./ayudas";

// Edición de perfil con los campos principales (docs/producto.md).
// Las pruebas cambian datos del seed, así que cada una los deja como estaban.
const MATEO = "mateo.herrera@correo-demo.test";
const CODECRAFTERS = "admin.codecrafters@correo-personal.test";
const CLOUDFORGE = "hola@cloudforge-training.test";

/**
 * El formulario, no la página entera: el buscador de la barra superior dice
 * "Buscar formadores por nombre o titular", así que `getByLabel("Titular")`
 * a secas encuentra dos campos.
 */
function formulario(page: Page) {
  return page.locator("main");
}

async function entrar(page: Page, email: string) {
  await page.goto("/entrar");
  await page.getByLabel("Correo", { exact: true }).fill(email);
  await page.getByLabel("Contraseña").fill("formalink123");
  await page.getByRole("button", { name: "Entrar", exact: true }).click();
  await expect(page).toHaveURL("/");
}

function perfilDe(email: string): string {
  return consultar(
    `SELECT pp.id FROM perfiles_profesionales pp JOIN "user" u ON u.id = pp."userId" WHERE u.email = '${email}'`,
  );
}

test.describe("Edición de perfil", () => {
  test.describe("profesional", () => {
    // Se fotografían los campos Y las habilidades antes de cada prueba, y se
    // devuelven tal cual después: si no, una prueba que falle a mitad deja a
    // Mateo con una habilidad de más y la siguiente cuenta mal.
    const original = { titular: "", resumen: "", ubicacion: "", visibilidad: "", habilidades: "" };

    test.beforeEach(() => {
      const perfil = perfilDe(MATEO);
      const fila = consultar(`
        SELECT pp.titular || '|' || coalesce(pp.resumen, '') || '|' || coalesce(pp.ubicacion, '') || '|' || pp.visibilidad
        FROM perfiles_profesionales pp WHERE pp.id = '${perfil}'
      `);
      const [titular, resumen, ubicacion, visibilidad] = fila.split("|");
      const habilidades = consultar(`
        SELECT coalesce(string_agg(id || ':' || "habilidadId" || ':' || nivel, ','), '')
        FROM habilidades_profesionales WHERE "perfilProfesionalId" = '${perfil}'
      `);
      Object.assign(original, { titular, resumen, ubicacion, visibilidad, habilidades });
    });

    test.afterEach(() => {
      const perfil = perfilDe(MATEO);
      consultar(`
        UPDATE perfiles_profesionales SET
          titular = '${original.titular.replace(/'/g, "''")}',
          resumen = ${original.resumen ? `'${original.resumen.replace(/'/g, "''")}'` : "NULL"},
          ubicacion = ${original.ubicacion ? `'${original.ubicacion.replace(/'/g, "''")}'` : "NULL"},
          visibilidad = '${original.visibilidad}'
        WHERE id = '${perfil}'
      `);
      consultar(`DELETE FROM habilidades_profesionales WHERE "perfilProfesionalId" = '${perfil}'`);
      if (original.habilidades !== "") {
        const filas = original.habilidades
          .split(",")
          .map((trozo) => {
            const [id, habilidadId, nivel] = trozo.split(":");
            return `('${id}', '${perfil}', '${habilidadId}', '${nivel}', NOW())`;
          })
          .join(", ");
        consultar(
          `INSERT INTO habilidades_profesionales (id, "perfilProfesionalId", "habilidadId", nivel, "creadoEn") VALUES ${filas}`,
        );
      }
    });

    test("cambia titular, ubicación y visibilidad, y se ve en su perfil público", async ({ page }) => {
      await page.setViewportSize({ width: 1280, height: 900 });
      await entrar(page, MATEO);

      await page.locator("main > aside").getByRole("link", { name: "Editar perfil" }).click();
      await expect(page).toHaveURL("/editar-perfil");

      await formulario(page).getByLabel("Titular").fill("Formador de respuesta a incidentes");
      await formulario(page).getByLabel("Ubicación").fill("Bilbao, España");
      await formulario(page).getByLabel("Quién puede ver tu perfil").selectOption("SOLO_EMPRESAS_VERIFICADAS");
      await formulario(page).getByRole("button", { name: "Guardar cambios" }).click();

      await expect(formulario(page).getByText("Cambios guardados.")).toBeVisible();

      await page.goto(`/perfil/${perfilDe(MATEO)}`);
      await expect(page.getByText("Formador de respuesta a incidentes")).toBeVisible();
      await expect(page.getByText("Bilbao, España")).toBeVisible();
    });

    test("un perfil puesto en privado deja de salir en la búsqueda", async ({ page }) => {
      await page.setViewportSize({ width: 1280, height: 900 });
      const nombre = consultar(`SELECT name FROM "user" WHERE email = '${MATEO}'`);

      await entrar(page, MATEO);
      await page.goto("/editar-perfil");
      await formulario(page).getByLabel("Quién puede ver tu perfil").selectOption("PRIVADO");
      await formulario(page).getByRole("button", { name: "Guardar cambios" }).click();
      await expect(formulario(page).getByText("Cambios guardados.")).toBeVisible();

      // Lo busca otra persona: el perfil privado no aparece.
      await page.context().clearCookies();
      await entrar(page, CLOUDFORGE);
      await page.goto(`/buscar?q=${encodeURIComponent(nombre)}`);
      await expect(page.getByText("Ningún formador cumple estos filtros")).toBeVisible();
    });

    test("un titular vacío no se guarda y lo dice en el campo", async ({ page }) => {
      await page.setViewportSize({ width: 1280, height: 900 });
      await entrar(page, MATEO);
      await page.goto("/editar-perfil");

      await formulario(page).getByLabel("Titular").fill("ab");
      await formulario(page).getByRole("button", { name: "Guardar cambios" }).click();

      await expect(page.getByText("Escribe tu titular: a qué te dedicas en una línea")).toBeVisible();
      expect(consultar(`SELECT titular FROM perfiles_profesionales WHERE id = '${perfilDe(MATEO)}'`)).toBe(
        original.titular,
      );
    });

    test("añadir una habilidad cambia el encaje que ve la empresa", async ({ page }) => {
      await page.setViewportSize({ width: 1280, height: 900 });
      const perfil = perfilDe(MATEO);
      const antes = consultar(
        `SELECT count(*) FROM habilidades_profesionales WHERE "perfilProfesionalId" = '${perfil}'`,
      );

      // Se espera al dato, no al mensaje: "Cambios guardados" ya está en
      // pantalla desde el guardado anterior y no sirve para saber si el
      // siguiente ha terminado.
      const cuantas = () =>
        consultar(`SELECT count(*) FROM habilidades_profesionales WHERE "perfilProfesionalId" = '${perfil}'`);

      await entrar(page, MATEO);
      await page.goto("/editar-perfil");
      await formulario(page).getByLabel("Hacking ético").selectOption("AVANZADO");
      await formulario(page).getByRole("button", { name: "Guardar cambios" }).click();

      await expect.poll(cuantas).toBe(String(Number(antes) + 1));
      // Y el formulario sigue mostrando lo que se acaba de guardar.
      await expect(formulario(page).getByLabel("Hacking ético")).toHaveValue("AVANZADO");

      // Se quita igual de fácil.
      await formulario(page).getByLabel("Hacking ético").selectOption("");
      await formulario(page).getByRole("button", { name: "Guardar cambios" }).click();

      await expect.poll(cuantas).toBe(antes);
    });
  });

  test.describe("empresa", () => {
    test.afterEach(() => {
      consultar(`
        UPDATE empresas SET web = 'https://www.cloudforge-training.test', verificada = true,
          "dominioVerificado" = 'cloudforge-training.test'
        WHERE id = (SELECT e.id FROM empresas e JOIN "user" u ON u.id = e."userId" WHERE u.email = '${CLOUDFORGE}')
      `);
    });

    test("cambiar la web a otro dominio retira el distintivo de verificación", async ({ page }) => {
      await page.setViewportSize({ width: 1280, height: 900 });
      await entrar(page, CLOUDFORGE);
      await page.goto("/editar-perfil");

      await formulario(page).getByLabel("Web").fill("https://www.otra-empresa.test");
      // Lo avisa antes de guardar, no después.
      await expect(page.getByText(/se retirará el distintivo de verificación/)).toBeVisible();

      await formulario(page).getByRole("button", { name: "Guardar cambios" }).click();
      await expect(page.getByText(/Hemos retirado el distintivo/)).toBeVisible();

      expect(
        consultar(
          `SELECT verificada FROM empresas e JOIN "user" u ON u.id = e."userId" WHERE u.email = '${CLOUDFORGE}'`,
        ),
      ).toBe("f");
    });

    test("una empresa sin verificar no gana el distintivo por editarse", async ({ page }) => {
      await page.setViewportSize({ width: 1280, height: 900 });
      await entrar(page, CODECRAFTERS);
      await page.goto("/editar-perfil");

      await formulario(page).getByLabel("Descripción").fill("Escuela de desarrollo web y móvil.");
      await formulario(page).getByRole("button", { name: "Guardar cambios" }).click();
      await expect(formulario(page).getByText("Cambios guardados.")).toBeVisible();

      expect(
        consultar(
          `SELECT verificada FROM empresas e JOIN "user" u ON u.id = e."userId" WHERE u.email = '${CODECRAFTERS}'`,
        ),
      ).toBe("f");
    });
  });
});
