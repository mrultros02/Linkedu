import { expect, test, type Page } from "@playwright/test";

import { consultar } from "./ayudas";

// Mensajería (docs/producto.md): paso 3 del flujo principal — la empresa abre
// el perfil del formador y le escribe.
const NEBULASEC = "admin@nebulasec-academy.test";
const CODECRAFTERS = "admin.codecrafters@correo-personal.test";
const MATEO = "mateo.herrera@correo-demo.test";
// El límite mensual se prueba con CloudForge, no con NébulaSec: NébulaSec es
// la cuenta de empresa PREMIUM del seed y su tope son 100 conversaciones, no
// 15. CloudForge es gratuita y está verificada, que es lo que hace falta.
const CLOUDFORGE = "hola@cloudforge-training.test";
const LUCIA = "lucia.fernandez@correo-demo.test";

async function entrar(page: Page, email: string) {
  await page.goto("/entrar");
  await page.getByLabel("Correo", { exact: true }).fill(email);
  await page.getByLabel("Contraseña").fill("formalink123");
  await page.getByRole("button", { name: "Entrar", exact: true }).click();
  await expect(page).toHaveURL("/");
}

async function salir(page: Page) {
  await page.context().clearCookies();
}

function idUsuario(email: string): string {
  return consultar(`SELECT id FROM "user" WHERE email = '${email}'`);
}

function idPerfil(email: string): string {
  return consultar(
    `SELECT pp.id FROM perfiles_profesionales pp JOIN "user" u ON u.id = pp."userId" WHERE u.email = '${email}'`,
  );
}

/**
 * Borra las conversaciones que crean estas pruebas, nunca las del seed (sus
 * ids empiezan por "conv-"). Los mensajes y participantes caen en cascada.
 */
function limpiarConversacionesEntre(emailA: string, emailB: string): void {
  consultar(`
    DELETE FROM conversaciones c
    WHERE c.id NOT LIKE 'conv-%'
      AND EXISTS (SELECT 1 FROM participantes_conversacion p
                  WHERE p."conversacionId" = c.id AND p."usuarioId" = '${idUsuario(emailA)}')
      AND EXISTS (SELECT 1 FROM participantes_conversacion p
                  WHERE p."conversacionId" = c.id AND p."usuarioId" = '${idUsuario(emailB)}')
  `);
}

test.describe("Mensajería", () => {
  test.afterEach(() => {
    limpiarConversacionesEntre(NEBULASEC, MATEO);
  });

  test("la empresa escribe a un formador desde su perfil, y él responde", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    const perfilMateo = idPerfil(MATEO);

    // 1. La empresa verificada abre su perfil y le escribe.
    await entrar(page, NEBULASEC);
    await page.goto(`/perfil/${perfilMateo}`);
    await page.getByRole("button", { name: "Escribir" }).click();
    await expect(page).toHaveURL(/\/mensajes\/.+/);

    const urlConversacion = page.url();
    await page.getByLabel("Escribe tu mensaje").fill("Hola Mateo, ¿te interesaría un curso con nosotros?");
    await page.getByRole("button", { name: "Enviar" }).click();
    await expect(page.getByText("Hola Mateo, ¿te interesaría un curso con nosotros?")).toBeVisible();

    // 2. Volver a su perfil ya no abre otra conversación: lleva a la misma.
    await page.goto(`/perfil/${perfilMateo}`);
    await page.getByRole("button", { name: "Ver conversación" }).click();
    await expect(page).toHaveURL(urlConversacion);

    // 3. El formador la recibe sin leer, la abre y responde.
    await salir(page);
    await entrar(page, MATEO);
    await expect(page.getByRole("link", { name: /Mensajes/ })).toContainText(/\d/);

    await page.goto("/mensajes");
    await page.getByText("Hola Mateo, ¿te interesaría un curso").click();
    await expect(page).toHaveURL(urlConversacion);
    await page.getByLabel("Escribe tu mensaje").fill("Hola, sí, cuéntame más.");
    await page.getByRole("button", { name: "Enviar" }).click();
    await expect(page.getByText("Hola, sí, cuéntame más.")).toBeVisible();

    // 4. Y la empresa ve la respuesta.
    await salir(page);
    await entrar(page, NEBULASEC);
    await page.goto(urlConversacion);
    await expect(page.getByText("Hola, sí, cuéntame más.")).toBeVisible();
  });

  test("un profesional no puede escribir a otro sin conexión, y se le dice qué falta", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });

    const miPerfil = idPerfil(MATEO);
    const sinConexion = consultar(`
      SELECT pp.id FROM perfiles_profesionales pp
      WHERE pp.id <> '${miPerfil}'
        AND pp.id NOT IN (SELECT "receptorId" FROM conexiones WHERE "solicitanteId" = '${miPerfil}')
        AND pp.id NOT IN (SELECT "solicitanteId" FROM conexiones WHERE "receptorId" = '${miPerfil}')
      LIMIT 1
    `);
    expect(sinConexion).not.toBe("");

    await entrar(page, MATEO);
    await page.goto(`/perfil/${sinConexion}`);

    await expect(page.getByText("Conecta con esta persona para poder escribirle.")).toBeVisible();
    await expect(page.getByRole("button", { name: "Escribir" })).toHaveCount(0);
  });

  test("una empresa sin verificar no puede escribir a un formador cualquiera", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });

    await entrar(page, CODECRAFTERS);
    await page.goto(`/perfil/${idPerfil(MATEO)}`);

    await expect(page.getByText(/Verifica tu empresa para escribir a formadores/)).toBeVisible();
    await expect(page.getByRole("button", { name: "Escribir" })).toHaveCount(0);
  });

  test("el invitado no escribe: se le invita a crear cuenta", async ({ page, context }) => {
    await context.addCookies([
      { name: "formalink_invitado", value: "1", url: "http://localhost:3000" },
    ]);
    await page.setViewportSize({ width: 1280, height: 900 });

    await page.goto(`/perfil/${idPerfil(MATEO)}`);
    await expect(page.getByRole("link", { name: "Crear cuenta para escribir" })).toBeVisible();

    await page.goto("/mensajes");
    await expect(page.getByRole("link", { name: "Crear cuenta para escribir" })).toBeVisible();
  });

  test("una conversación de otras personas responde 404", async ({ page }) => {
    const ajena = consultar(`
      SELECT c.id FROM conversaciones c
      WHERE c.id LIKE 'conv-%'
        AND NOT EXISTS (SELECT 1 FROM participantes_conversacion p
                        WHERE p."conversacionId" = c.id AND p."usuarioId" = '${idUsuario(NEBULASEC)}')
      LIMIT 1
    `);
    expect(ajena).not.toBe("");

    await entrar(page, NEBULASEC);
    const respuesta = await page.goto(`/mensajes/${ajena}`);
    expect(respuesta?.status()).toBe(404);
  });

  test("la empresa verificada también puede escribir desde los resultados de la búsqueda", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await entrar(page, NEBULASEC);

    const nombre = consultar(`SELECT name FROM "user" WHERE email = '${MATEO}'`);
    await page.goto(`/buscar?q=${encodeURIComponent(nombre)}`);

    await page.getByRole("button", { name: "Escribir" }).first().click();
    await expect(page).toHaveURL(/\/mensajes\/.+/);
  });
});

// El límite mensual (15 gratuito / 100 premium, docs/producto.md) es caro de
// provocar a base de clics: se rellena el cupo por SQL —solo hace falta la
// fila de conversación, que es lo que cuenta la consulta— y se comprueba que
// la pantalla lo respeta, lo explica, y que NO se aplica a quien ya tiene
// relación con la empresa.
test.describe("Límite mensual de conversaciones nuevas", () => {
  const PREFIJO = "limite-e2e-";

  /**
   * Deja el contador del mes en `objetivo` conversaciones gastadas. Se cuenta
   * lo que ya hay en vez de suponer cero: los datos iniciales ya gastan una
   * (la conversación de NébulaSec con Lucía nació marcada como "cuenta para
   * el límite"), y dar por hecho que el contador empieza a cero hacía fallar
   * estas pruebas por una conversación de diferencia.
   */
  function dejarCupoEn(emailEmpresa: string, objetivo: number): void {
    const empresaId = consultar(
      `SELECT e.id FROM empresas e JOIN "user" u ON u.id = e."userId" WHERE u.email = '${emailEmpresa}'`,
    );
    const yaUsadas = Number(
      consultar(`SELECT count(*) FROM conversaciones
                 WHERE "cuentaParaLimite" = true AND "iniciadaPorEmpresaId" = '${empresaId}'
                   AND "creadoEn" >= date_trunc('month', NOW())`),
    );
    const faltan = objetivo - yaUsadas;
    expect(faltan, "los datos iniciales ya gastan más cupo del que pide la prueba").toBeGreaterThanOrEqual(0);
    if (faltan === 0) return;

    const userId = idUsuario(emailEmpresa);
    const filas = Array.from(
      { length: faltan },
      (_, i) => `('${PREFIJO}${i}', '${userId}', '${empresaId}', true, NOW(), NOW())`,
    ).join(", ");
    consultar(
      `INSERT INTO conversaciones (id, "iniciadaPorId", "iniciadaPorEmpresaId", "cuentaParaLimite", "creadoEn", "ultimoMensajeEn")
       VALUES ${filas}`,
    );
  }

  /** Un formador que no sigue a esta empresa ni se ha postulado a sus búsquedas. */
  function perfilSinRelacionCon(emailEmpresa: string): string {
    return consultar(`
      SELECT pp.id FROM perfiles_profesionales pp
      WHERE NOT EXISTS (
              SELECT 1 FROM seguimientos_empresas s
              JOIN empresas e ON e.id = s."empresaId"
              JOIN "user" ue ON ue.id = e."userId"
              WHERE s."profesionalId" = pp.id AND ue.email = '${emailEmpresa}')
        AND NOT EXISTS (
              SELECT 1 FROM postulaciones po
              JOIN busquedas b ON b.id = po."busquedaId"
              JOIN empresas e ON e.id = b."empresaId"
              JOIN "user" ue ON ue.id = e."userId"
              WHERE po."perfilProfesionalId" = pp.id AND ue.email = '${emailEmpresa}')
      ORDER BY pp.id
      LIMIT 1
    `);
  }

  test.afterEach(() => {
    consultar(`DELETE FROM conversaciones WHERE id LIKE '${PREFIJO}%'`);
    // Todas las conversaciones que hayan podido crear estas pruebas, nunca las del seed.
    consultar(`
      DELETE FROM conversaciones c
      WHERE c.id NOT LIKE 'conv-%'
        AND EXISTS (SELECT 1 FROM participantes_conversacion p
                    WHERE p."conversacionId" = c.id AND p."usuarioId" = '${idUsuario(CLOUDFORGE)}')
    `);
  });

  test("con el cupo lleno, el perfil de un desconocido explica el límite en vez de ofrecer el botón", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    const desconocido = perfilSinRelacionCon(CLOUDFORGE);
    expect(desconocido).not.toBe("");
    dejarCupoEn(CLOUDFORGE, 15);

    await entrar(page, CLOUDFORGE);
    await page.goto(`/perfil/${desconocido}`);

    // El límite se comprueba antes de pintar: no se ofrece un botón que iba a
    // fallar, se dice qué pasa y que las conversaciones abiertas siguen.
    await expect(page.getByText(/límite de 15 conversaciones nuevas este mes/)).toBeVisible();
    await expect(page.getByRole("button", { name: "Escribir" })).toHaveCount(0);
  });

  test("con 14 gastadas todavía queda una, y esa sí se abre", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    const desconocido = perfilSinRelacionCon(CLOUDFORGE);
    dejarCupoEn(CLOUDFORGE, 14);

    await entrar(page, CLOUDFORGE);
    await page.goto(`/perfil/${desconocido}`);
    await page.getByRole("button", { name: "Escribir" }).click();

    await expect(page).toHaveURL(/\/mensajes\/.+/);
  });

  test("el cupo lleno no impide escribir a quien ya sigue a la empresa o se ha postulado", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    dejarCupoEn(CLOUDFORGE, 15);

    // Lucía sigue a CloudForge: esa conversación no consume cupo
    // (docs/producto.md).
    await entrar(page, CLOUDFORGE);
    await page.goto(`/perfil/${idPerfil(LUCIA)}`);
    await page.getByRole("button", { name: "Escribir" }).click();

    await expect(page).toHaveURL(/\/mensajes\/.+/);
    const cuenta = consultar(`
      SELECT c."cuentaParaLimite" FROM conversaciones c
      WHERE c.id NOT LIKE 'conv-%' AND c.id NOT LIKE '${PREFIJO}%'
        AND EXISTS (SELECT 1 FROM participantes_conversacion p
                    WHERE p."conversacionId" = c.id AND p."usuarioId" = '${idUsuario(LUCIA)}')
    `);
    expect(cuenta).toBe("f");
  });
});
