import { expect, test, type Page } from "@playwright/test";

import { consultar } from "./ayudas";

// La barra superior pinta el logotipo de la empresa (`Empresa.logo`), no
// `User.image`, que el registro no rellena: era el único sitio donde una
// empresa con logotipo seguía viéndose con sus iniciales.
const NEBULASEC = "admin@nebulasec-academy.test";
// CodeCrafters tiene logotipo pero NO está verificada: el logotipo no depende
// del distintivo, y esta prueba lo fija.
const CODECRAFTERS = "admin.codecrafters@correo-personal.test";
const MATEO = "mateo.herrera@correo-demo.test";
// Elena es de los 6 profesionales del seed que todavía no tienen retrato.
const ELENA_SIN_RETRATO = "elena.marin@correo-demo.test";

async function entrar(page: Page, email: string) {
  await page.goto("/entrar");
  await page.getByLabel("Correo", { exact: true }).fill(email);
  await page.getByLabel("Contraseña").fill("formalink123");
  await page.getByRole("button", { name: "Entrar", exact: true }).click();
  await expect(page).toHaveURL("/");
}

/**
 * La barra superior, por su landmark. No vale `locator("header")`: cada
 * publicación del feed lleva su propio `<header>`, y solo el de arriba, que
 * no está dentro de un `<article>`, cuenta como "banner".
 */
function barra(page: Page) {
  return page.getByRole("banner");
}

function logoDe(email: string): string {
  return consultar(
    `SELECT e.logo FROM empresas e JOIN "user" u ON u.id = e."userId" WHERE u.email = '${email}'`,
  );
}

test.describe("Avatar de la barra superior", () => {
  test("una empresa verificada se ve con su logotipo, cuadrado", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await entrar(page, NEBULASEC);

    const logo = barra(page).locator("img");
    await expect(logo).toHaveAttribute("src", logoDe(NEBULASEC));

    // Cuadrado de esquinas redondeadas, como el resto de la aplicación: a
    // 32px le toca `rounded-md` (6px), no el círculo de una persona.
    const radio = await logo.evaluate((n) => getComputedStyle(n).borderRadius);
    expect(radio).toBe("6px");
  });

  test("una empresa sin verificar también: el logotipo no depende del distintivo", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    expect(consultar(`SELECT verificada FROM empresas e JOIN "user" u ON u.id = e."userId" WHERE u.email = '${CODECRAFTERS}'`)).toBe("f");

    await entrar(page, CODECRAFTERS);

    const logo = barra(page).locator("img");
    await expect(logo).toHaveAttribute("src", logoDe(CODECRAFTERS));
    expect(await logo.evaluate((n) => getComputedStyle(n).borderRadius)).toBe("6px");
  });

  test("un profesional con retrato se ve con él, redondo y descrito", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await entrar(page, MATEO);

    const retrato = barra(page).locator("img");
    await expect(retrato).toHaveAttribute(
      "src",
      consultar(
        `SELECT pp.foto FROM perfiles_profesionales pp JOIN "user" u ON u.id = pp."userId" WHERE u.email = '${MATEO}'`,
      ),
    );

    // Redondo, que es la forma de una persona, no el cuadrado de una empresa.
    // `rounded-full` de Tailwind no es "50%": es un radio enorme en px, así
    // que lo que se comprueba es que pase de la mitad del lado.
    const caja = (await retrato.boundingBox())!;
    const radio = await retrato.evaluate((n) => Number.parseFloat(getComputedStyle(n).borderRadius));
    expect(radio).toBeGreaterThanOrEqual(caja.width / 2);

    // Y con su descripción escrita a mano, la misma que en el resto de la
    // aplicación: sale de src/lib/retratos.ts, no de cada pantalla.
    await expect(retrato).toHaveAttribute("alt", /^Hombre joven de pelo oscuro rizado y barba corta/);
  });

  test("un profesional sin retrato sigue con sus iniciales", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    expect(
      consultar(
        `SELECT coalesce(pp.foto, 'sin foto') FROM perfiles_profesionales pp JOIN "user" u ON u.id = pp."userId" WHERE u.email = '${ELENA_SIN_RETRATO}'`,
      ),
    ).toBe("sin foto");

    await entrar(page, ELENA_SIN_RETRATO);

    await expect(barra(page).locator("img")).toHaveCount(0);
    await expect(barra(page).getByText("EM")).toBeVisible();
  });
});
