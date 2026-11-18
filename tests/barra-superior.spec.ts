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

  test("un profesional sigue como estaba: con sus iniciales", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await entrar(page, MATEO);

    // Su retrato vive en PerfilProfesional.foto y la barra sigue pintando
    // User.image, que está vacío: es el mismo desajuste, sin arreglar a
    // propósito (docs/estado.md).
    await expect(barra(page).locator("img")).toHaveCount(0);
    await expect(barra(page).getByText("MH")).toBeVisible();
  });
});
