import { expect, test, type Locator, type Page } from "@playwright/test";

import { consultar } from "./ayudas";

// Publicar una búsqueda abierta, cerrarla, y qué deja de poder hacerse con una
// cerrada (docs/producto.md).
//
// Se usa **CloudForge**, nunca DataMind: DataMind y Adrián Font son la pareja
// de `tests/flujo-principal.spec.ts` y una búsqueda nueva en su sector le
// cambiaría el feed por debajo.
const CLOUDFORGE = "hola@cloudforge-training.test";
// Diego es de Cloud y DevOps y tiene Kubernetes y Docker, así que encaja al
// 100 % con la búsqueda que publican estas pruebas: hace falta para comprobar
// el fondo verde, que solo sale del 50 % para arriba.
const DIEGO = "diego.salazar@correo-demo.test";

const VERDE_SUAVE = "rgb(236, 253, 245)"; // brand-50
const BLANCO = "rgb(255, 255, 255)";

const TITULO = "Formador/a de Docker y Kubernetes en producción";
const DETALLES =
  "Buscamos quien imparta el curso de contenedores en producción, dos tardes a la semana, grupos de 12 personas.";

/**
 * Deja los datos iniciales como estaban. Se borran las publicaciones antes que
 * las búsquedas: la clave ajena es SetNull, así que una publicación huérfana
 * sobreviviría a su búsqueda y seguiría en el feed de todo el mundo.
 *
 * Las postulaciones y las habilidades de una búsqueda sí se van en cascada.
 * `post-diego-k8s` se devuelve a ENVIADA por si alguna prueba abriera la lista
 * de una búsqueda del seed, porque abrirla es marcarlas como vistas.
 */
function restaurarSeed(): void {
  consultar(`DELETE FROM publicaciones WHERE id NOT LIKE 'pub-%'`);
  consultar(`DELETE FROM busquedas WHERE id NOT LIKE 'busqueda-%'`);
  consultar(`UPDATE busquedas SET estado = 'ABIERTA' WHERE id LIKE 'busqueda-%'`);
  consultar(`UPDATE postulaciones SET estado = 'ENVIADA' WHERE id = 'post-diego-k8s'`);
}

async function entrar(page: Page, email: string) {
  await page.goto("/entrar");
  await page.getByLabel("Correo", { exact: true }).fill(email);
  await page.getByLabel("Contraseña").fill("formalink123");
  await page.getByRole("button", { name: "Entrar", exact: true }).click();
  await expect(page).toHaveURL("/");
}

/** Rellena y envía el formulario; devuelve el id de la búsqueda publicada. */
async function publicar(page: Page, titulo = TITULO): Promise<string> {
  await page.goto("/busquedas/nueva");
  await page.getByLabel("Qué buscas").fill(titulo);
  await page.getByLabel("Detalles").fill(DETALLES);
  // La casilla real es `sr-only`: se pulsa la etiqueta, como en el registro.
  await page.locator("label", { hasText: "Online" }).click();
  await page.locator("label", { hasText: "Kubernetes" }).click();
  await page.locator("label", { hasText: "Docker" }).click();

  await page.getByRole("button", { name: "Publicar búsqueda" }).click();
  await page.waitForURL((url) => /^\/busquedas\/[^/]+$/.test(url.pathname) && !url.pathname.endsWith("/nueva"));

  return page.url().split("/").pop()!;
}

function tarjetaDelFeed(page: Page): Locator {
  return page.locator("main article", { hasText: DETALLES }).first();
}

function fondoDe(tarjeta: Locator) {
  return tarjeta.evaluate((nodo) => getComputedStyle(nodo).backgroundColor);
}

test.describe("Publicar una búsqueda", () => {
  test.beforeEach(restaurarSeed);
  test.afterEach(restaurarSeed);

  test("la empresa la publica y aparece en sus búsquedas y en su perfil", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await entrar(page, CLOUDFORGE);

    const id = await publicar(page);

    // Lleva a su propia pantalla, ya como dueña: ve las postulaciones.
    await expect(page.getByRole("heading", { level: 1 })).toContainText(TITULO);
    await expect(page.getByText(/Todavía no se ha postulado nadie/)).toBeVisible();

    // Se ha guardado lo que se pidió, con su estado y su modalidad.
    expect(consultar(`SELECT estado FROM busquedas WHERE id = '${id}'`)).toBe("ABIERTA");
    expect(consultar(`SELECT modalidad FROM busquedas WHERE id = '${id}'`)).toBe("ONLINE");
    expect(consultar(`SELECT count(*) FROM busquedas_habilidades WHERE "busquedaId" = '${id}'`)).toBe("2");

    // Y su publicación del feed, que es lo que la hace aparecer en la portada.
    expect(
      consultar(`SELECT tipo FROM publicaciones WHERE "busquedaId" = '${id}'`),
    ).toBe("BUSQUEDA_PUBLICADA");

    await page.goto("/busquedas");
    await expect(page.getByRole("heading", { name: TITULO })).toBeVisible();

    const idEmpresa = consultar(
      `SELECT e.id FROM empresas e JOIN "user" u ON u.id = e."userId" WHERE u.email = '${CLOUDFORGE}'`,
    );
    await page.goto(`/empresa/${idEmpresa}`);
    await expect(page.getByText(TITULO).first()).toBeVisible();
  });

  test("al formador que encaja le sale en la portada, en verde, y puede postularse", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await entrar(page, CLOUDFORGE);
    await publicar(page);

    await page.context().clearCookies();
    await entrar(page, DIEGO);

    const tarjeta = tarjetaDelFeed(page);
    await expect(tarjeta).toBeVisible();
    // Encaja al 100 %: fondo verde suave (umbral del 50 %, docs/producto.md).
    expect(await fondoDe(tarjeta)).toBe(VERDE_SUAVE);
    await expect(tarjeta.getByRole("button", { name: "Postularme" })).toBeVisible();

    // Y en las sugerencias de su sector, que solo traen las abiertas.
    await expect(
      page.locator("main > aside").getByText(TITULO),
    ).toBeVisible();
  });

  test("sin habilidades no se publica, y no se escribe nada", async ({ page }) => {
    await entrar(page, CLOUDFORGE);

    await page.goto("/busquedas/nueva");
    await page.getByLabel("Qué buscas").fill("Formador/a de algo sin concretar");
    await page.getByLabel("Detalles").fill(DETALLES);
    await page.locator("label", { hasText: "Online" }).click();
    await page.getByRole("button", { name: "Publicar búsqueda" }).click();

    // Acotado a `main`: Next pinta su anunciador de rutas con role="alert"
    // fuera del contenido, y sin acotar habría dos.
    await expect(page.locator("main").getByRole("alert")).toContainText("Revisa los datos marcados");
    await expect(page).toHaveURL("/busquedas/nueva");
    expect(consultar(`SELECT count(*) FROM busquedas WHERE id NOT LIKE 'busqueda-%'`)).toBe("0");
  });

  test("un formador no ve el formulario: se le explica de quién es", async ({ page }) => {
    await entrar(page, DIEGO);
    await page.goto("/busquedas/nueva");

    await expect(page.getByText(/Las búsquedas las publican las empresas/)).toBeVisible();
    await expect(page.getByRole("button", { name: "Publicar búsqueda" })).toHaveCount(0);
  });

  test("sin sesión no se llega al formulario", async ({ page }) => {
    await page.goto("/busquedas/nueva");
    await expect(page).toHaveURL(/\/entrar/);
  });
});

test.describe("Una búsqueda cerrada", () => {
  test.beforeEach(restaurarSeed);
  test.afterEach(restaurarSeed);

  /** Publica una búsqueda con CloudForge y la cierra. Devuelve su id. */
  async function publicarYCerrar(page: Page): Promise<string> {
    await entrar(page, CLOUDFORGE);
    const id = await publicar(page);

    await page.getByRole("group").filter({ hasText: "Cerrar esta búsqueda" }).click();
    await page.getByRole("button", { name: "Cerrar la búsqueda" }).click();
    await expect(page.getByText("Cerrada", { exact: true })).toBeVisible();
    expect(consultar(`SELECT estado FROM busquedas WHERE id = '${id}'`)).toBe("CERRADA");

    return id;
  }

  test("deja de poder cerrarse otra vez, y se ve que está cerrada", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await publicarYCerrar(page);

    // El desplegable de cerrar ya no está: no hay nada que cerrar.
    await expect(page.getByText("Cerrar esta búsqueda")).toHaveCount(0);
  });

  test("en su pantalla no hay botón de postularse, y lo dice", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    const id = await publicarYCerrar(page);

    await page.context().clearCookies();
    await entrar(page, DIEGO);
    await page.goto(`/busquedas/${id}`);

    await expect(page.getByText("Esta búsqueda ya está cerrada")).toBeVisible();
    await expect(page.getByRole("button", { name: "Postularme" })).toHaveCount(0);
  });

  test("en el feed no hay botón, no se tiñe de verde y se ve Cerrada", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await publicarYCerrar(page);

    await page.context().clearCookies();
    await entrar(page, DIEGO);

    const tarjeta = tarjetaDelFeed(page);
    await expect(tarjeta).toBeVisible();
    await expect(tarjeta.getByText("Cerrada", { exact: true })).toBeVisible();
    await expect(tarjeta.getByText("Esta búsqueda ya está cerrada")).toBeVisible();
    await expect(tarjeta.getByRole("button", { name: "Postularme" })).toHaveCount(0);
    // Diego encaja al 100 %, así que el blanco solo puede venir de que esté
    // cerrada: el verde invita a postularse y aquí ya no se puede.
    expect(await fondoDe(tarjeta)).toBe(BLANCO);
  });

  test("no sale en el perfil de la empresa ni en las sugerencias", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await publicarYCerrar(page);

    const idEmpresa = consultar(
      `SELECT e.id FROM empresas e JOIN "user" u ON u.id = e."userId" WHERE u.email = '${CLOUDFORGE}'`,
    );

    await page.context().clearCookies();
    await entrar(page, DIEGO);

    await expect(page.locator("main > aside").getByText(TITULO)).toHaveCount(0);

    await page.goto(`/empresa/${idEmpresa}`);
    await expect(page.getByText(TITULO)).toHaveCount(0);
  });

  test("el servidor rechaza la postulación aunque se envíe desde una pestaña abierta antes", async ({
    browser,
  }) => {
    // Dos contextos a la vez: la empresa cierra la búsqueda mientras el
    // formador tiene su pantalla abierta con el botón todavía pintado. Esto es
    // lo que comprueba que la regla vive en el servidor y no en la pantalla.
    const contextoEmpresa = await browser.newContext({ locale: "es-ES" });
    const paginaEmpresa = await contextoEmpresa.newPage();
    await entrar(paginaEmpresa, CLOUDFORGE);
    const id = await publicar(paginaEmpresa);

    const contextoFormador = await browser.newContext({ locale: "es-ES" });
    const paginaFormador = await contextoFormador.newPage();
    await entrar(paginaFormador, DIEGO);
    await paginaFormador.goto(`/busquedas/${id}`);
    const postularme = paginaFormador.getByRole("button", { name: "Postularme" });
    await expect(postularme).toBeVisible();

    // Ahora la empresa la cierra, a espaldas de esa pestaña.
    await paginaEmpresa.getByRole("group").filter({ hasText: "Cerrar esta búsqueda" }).click();
    await paginaEmpresa.getByRole("button", { name: "Cerrar la búsqueda" }).click();
    // Esperar a que la pantalla lo refleje antes de mirar la base de datos:
    // si no, se lee el estado antes de que la acción haya escrito.
    await expect(paginaEmpresa.getByText("Cerrada", { exact: true })).toBeVisible();
    expect(consultar(`SELECT estado FROM busquedas WHERE id = '${id}'`)).toBe("CERRADA");

    await postularme.click();
    await paginaFormador.waitForTimeout(1500);

    expect(consultar(`SELECT count(*) FROM postulaciones WHERE "busquedaId" = '${id}'`)).toBe("0");

    await contextoEmpresa.close();
    await contextoFormador.close();
  });

  test("al acabar, los datos iniciales están como estaban", async () => {
    // Las pruebas de arriba crean búsquedas, publicaciones y postulaciones.
    // Si esta falla, alguna no ha limpiado y la siguiente suite hereda basura.
    expect(consultar(`SELECT count(*) FROM busquedas`)).toBe("5");
    expect(consultar(`SELECT count(*) FROM publicaciones`)).toBe("20");
    expect(consultar(`SELECT count(*) FROM busquedas_habilidades`)).toBe("14");
    expect(consultar(`SELECT count(*) FROM busquedas WHERE estado <> 'ABIERTA'`)).toBe("0");
    expect(consultar(`SELECT estado FROM postulaciones WHERE id = 'post-diego-k8s'`)).toBe("ENVIADA");
  });
});
