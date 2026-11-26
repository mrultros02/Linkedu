import { expect, test, type Page } from "@playwright/test";

// La bienvenida es la portada para quien llega sin sesión (docs/landing.md).
// Esta pantalla no crea ni cambia ningún dato: solo lee, así que las pruebas
// no necesitan deshacer nada al terminar.
const NEBULASEC = { email: "admin@nebulasec-academy.test", password: "formalink123" };

const TITULAR = "Encuentra al formador exacto de tu sector";

async function entrar(page: Page) {
  await page.goto("/entrar");
  await page.getByLabel("Correo", { exact: true }).fill(NEBULASEC.email);
  await page.getByLabel("Contraseña").fill(NEBULASEC.password);
  await page.getByRole("button", { name: "Entrar", exact: true }).click();
  await expect(page).toHaveURL("/");
}

test("quien tiene sesión sigue yendo al feed, no a la bienvenida", async ({ page }) => {
  await entrar(page);

  // Es el feed: hay botón de cerrar sesión y no el titular de la bienvenida.
  await expect(page.getByRole("button", { name: "Cerrar sesión" })).toBeVisible();
  await expect(page.getByRole("heading", { name: TITULAR })).toHaveCount(0);
});

test("el invitado sigue funcionando igual que hoy", async ({ page, context }) => {
  await context.addCookies([
    { name: "formalink_invitado", value: "1", url: "http://localhost:3000" },
  ]);
  await page.goto("/");

  // Es el feed de invitado (patrón "Crea cuenta para esto"), no la bienvenida.
  await expect(page.getByRole("heading", { name: TITULAR })).toHaveCount(0);
  await expect(page.getByPlaceholder(/Comparte una novedad/i).first()).toBeVisible();
});

test("'Entrar como invitado' en la cabecera de la bienvenida deja ver el feed", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1, name: TITULAR })).toBeVisible();

  await page.getByRole("button", { name: "Entrar como invitado" }).click();
  await expect(page).toHaveURL("/");
  await expect(page.getByPlaceholder(/Comparte una novedad/i).first()).toBeVisible();
});

test("ningún enlace de la bienvenida está roto, incluidos los cuatro del pie", async ({
  page,
  context,
}) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1, name: TITULAR })).toBeVisible();

  const hrefs = await page.$$eval("a[href]", (anclas) =>
    anclas.map((a) => a.getAttribute("href")).filter((href): href is string => href !== null),
  );
  // Solo los enlaces internos: los externos (si hubiera) no son responsabilidad de esta pantalla.
  const internos = [...new Set(hrefs)].filter((href) => href.startsWith("/"));
  expect(internos.length).toBeGreaterThan(0);

  for (const href of internos) {
    const respuesta = await context.request.get(href);
    expect.soft(respuesta.status(), `enlace roto: ${href}`).toBe(200);
  }

  // Tres del pie van a su variante de /legal/pendiente con el nombre correcto.
  const secciones: Array<[string, string]> = [
    ["Contacto", "Contacto"],
    ["Términos de uso", "Términos de uso"],
    ["Cookies", "Cookies"],
  ];

  for (const [etiqueta, nombre] of secciones) {
    await page.goto("/");
    await page.getByRole("link", { name: etiqueta, exact: true }).click();
    await expect(page).toHaveURL(/\/legal\/pendiente\?seccion=/);
    await expect(page.getByRole("heading", { level: 1 })).toContainText(nombre);
  }

  // "Privacidad" lleva a un aviso real, no a la página-aviso genérica.
  await page.goto("/");
  await page.getByRole("link", { name: "Privacidad", exact: true }).click();
  await expect(page).toHaveURL("/legal/privacidad");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Privacidad");
});

test("no hay desplazamiento horizontal a 360px", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1, name: TITULAR })).toBeVisible();

  const desborda = await page.evaluate(
    () => document.documentElement.scrollWidth > window.innerWidth,
  );
  expect(desborda, "la página no debe desplazarse en horizontal").toBe(false);
});

// Las tres capturas son archivos de `public/landing/`: si alguno falta o se
// renombra, la pantalla no se rompe pero el bloque se queda con tres huecos.
// La prueba de enlaces rotos de arriba no lo vería: solo mira los <a href>.
test("las tres capturas cargan y cada una tiene su descripción", async ({ page }) => {
  await page.goto("/");

  const imagenes = page.locator("figure img");
  await expect(imagenes).toHaveCount(3);

  for (let i = 0; i < 3; i += 1) {
    const imagen = imagenes.nth(i);
    await expect(imagen).toHaveJSProperty("complete", true);
    // `naturalWidth` a 0 es una imagen que el navegador no ha podido cargar.
    const ancho = await imagen.evaluate((el: HTMLImageElement) => el.naturalWidth);
    expect(ancho, `la captura ${i + 1} no carga`).toBeGreaterThan(0);
    await expect(imagen).toHaveAttribute("alt", /.{40,}/);
  }
});

// El favicon es `src/app/icon.svg`: Next lo descubre por convención de archivo
// y pinta el <link> solo, sin que `metadata` lo declare. Por eso la prueba
// comprueba las dos mitades — que el enlace está en el head y que la dirección
// a la que apunta devuelve de verdad un SVG —: un renombrado del archivo no
// rompería ninguna pantalla, solo dejaría la pestaña con el icono genérico.
test("la aplicación enlaza su propio favicon y el archivo se sirve", async ({ page, request }) => {
  await page.goto("/");

  const enlace = page.locator('link[rel="icon"]');
  await expect(enlace).toHaveCount(1);

  const href = await enlace.getAttribute("href");
  expect(href, "el <link rel=icon> tiene que apuntar a algún sitio").toBeTruthy();

  const respuesta = await request.get(href!);
  expect(respuesta.status(), `${href} no se sirve`).toBe(200);
  expect(respuesta.headers()["content-type"]).toContain("svg");

  // Que sea el nuestro y no un icono de relleno: lleva el verde de marca.
  expect(await respuesta.text()).toContain("#047857");
});
