import { expect, test, type Page } from "@playwright/test";

// Reglas no negociables de docs/guia-visual.md, sección de accesibilidad:
// objetivos táctiles de 44px, campos de 16px y sin desbordamiento horizontal.
// Se comprueban con el navegador porque son medidas reales, no clases.
const CUENTA = { email: "mateo.herrera@correo-demo.test", password: "formalink123" };
const MINIMO_TACTIL = 44;

async function entrar(page: Page) {
  await page.goto("/entrar");
  await page.getByLabel("Correo", { exact: true }).fill(CUENTA.email);
  await page.getByLabel("Contraseña").fill(CUENTA.password);
  await page.getByRole("button", { name: "Entrar", exact: true }).click();
  await expect(page).toHaveURL("/");
}

test.describe("Accesibilidad de la portada en móvil", () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test("los botones del feed llegan a 44px de alto", async ({ page }) => {
    await entrar(page);

    for (const nombre of ["Publicar", "Comentar", "Postularme"]) {
      const caja = await page.getByRole("button", { name: nombre }).first().boundingBox();
      expect(caja, `no se encontró el botón ${nombre}`).not.toBeNull();
      expect.soft(caja!.height, `alto de ${nombre}`).toBeGreaterThanOrEqual(MINIMO_TACTIL);
    }

    const select = await page.locator("select").first().boundingBox();
    expect.soft(select!.height, "alto del desplegable de sector").toBeGreaterThanOrEqual(MINIMO_TACTIL);
  });

  test("la barra inferior cumple el objetivo táctil", async ({ page }) => {
    await entrar(page);
    const enlaces = page.locator('nav[aria-label="Navegación principal"] a');
    // Esperar a que exista antes de contar: count() no espera por sí solo.
    await expect(enlaces.first()).toBeVisible();
    const total = await enlaces.count();
    expect(total).toBeGreaterThan(0);

    for (let i = 0; i < total; i += 1) {
      const caja = await enlaces.nth(i).boundingBox();
      expect.soft(caja!.height).toBeGreaterThanOrEqual(MINIMO_TACTIL);
      expect.soft(caja!.width).toBeGreaterThanOrEqual(MINIMO_TACTIL);
    }
  });

  test("la página no desborda a lo ancho y el buscador sigue siendo usable", async ({ page }) => {
    await entrar(page);

    const desborda = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth,
    );
    expect(desborda, "la página no debe desplazarse en horizontal").toBe(false);

    // A 390px el buscador llegó a quedarse en 26px de ancho: inservible.
    const buscador = await page.locator('input[type="search"]').boundingBox();
    expect(buscador!.width, "ancho del buscador").toBeGreaterThan(150);
  });

  test("los campos de texto miden 16px, para que el móvil no haga zoom al enfocarlos", async ({
    page,
  }) => {
    await entrar(page);

    const tamanos = await page.evaluate(() =>
      [...document.querySelectorAll<HTMLElement>("input:not([type=hidden]), textarea, select")].map(
        (campo) => ({
          etiqueta: campo.getAttribute("name") ?? campo.tagName.toLowerCase(),
          px: Number.parseFloat(getComputedStyle(campo).fontSize),
        }),
      ),
    );

    expect(tamanos.length).toBeGreaterThan(0);
    for (const campo of tamanos) {
      expect.soft(campo.px, `tamaño de letra de ${campo.etiqueta}`).toBeGreaterThanOrEqual(16);
    }
  });
});

// La búsqueda es la segunda pantalla con formulario propio: repite aquí las
// mismas medidas, porque romper el móvil sin darse cuenta ya ha pasado
// (docs/estado.md). Se mira con habilidades exigidas puestas, que es el
// estado con más controles en pantalla.
test.describe("Accesibilidad de la búsqueda en móvil", () => {
  test.use({ viewport: { width: 390, height: 844 } });

  const RUTA = "/buscar?sector=cloud-devops&habilidad=kubernetes&habilidad=docker";

  async function irABuscar(page: Page) {
    await entrar(page);
    await page.goto(RUTA);
    await expect(page.getByRole("heading", { level: 1, name: "Buscar formadores" })).toBeVisible();
  }

  test("no desborda a lo ancho con los 300px de filtros y las fichas", async ({ page }) => {
    await irABuscar(page);

    const desborda = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth,
    );
    expect(desborda, "la página no debe desplazarse en horizontal").toBe(false);
  });

  test("las casillas de habilidad, los chips y el desplegable llegan a 44px", async ({ page }) => {
    await irABuscar(page);

    const casilla = await page.getByRole("checkbox", { name: "Terraform" }).boundingBox();
    // Lo táctil es la etiqueta entera (pastilla), no el cuadradito del navegador.
    const pastilla = await page
      .getByRole("checkbox", { name: "Terraform" })
      .locator("..")
      .boundingBox();
    expect(casilla, "no se encontró la casilla de Terraform").not.toBeNull();
    expect.soft(pastilla!.height, "alto de la pastilla de habilidad").toBeGreaterThanOrEqual(
      MINIMO_TACTIL,
    );

    const chip = await page
      .getByRole("link", { name: /Kubernetes[\s\S]*quitar de la búsqueda/ })
      .boundingBox();
    expect.soft(chip!.height, "alto del chip de habilidad exigida").toBeGreaterThanOrEqual(
      MINIMO_TACTIL,
    );

    const minimo = await page.getByLabel("Encaje mínimo").boundingBox();
    expect.soft(minimo!.height, "alto del desplegable de encaje mínimo").toBeGreaterThanOrEqual(
      MINIMO_TACTIL,
    );

    const aplicar = await page.getByRole("button", { name: "Aplicar filtros" }).boundingBox();
    expect.soft(aplicar!.height, "alto de 'Aplicar filtros'").toBeGreaterThanOrEqual(MINIMO_TACTIL);
  });

  test("el desplegable de encaje mínimo mide 16px: por debajo, el móvil hace zoom", async ({
    page,
  }) => {
    await irABuscar(page);

    const px = await page
      .getByLabel("Encaje mínimo")
      .evaluate((campo) => Number.parseFloat(getComputedStyle(campo).fontSize));
    expect(px).toBeGreaterThanOrEqual(16);
  });
});
