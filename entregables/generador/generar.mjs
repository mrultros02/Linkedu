// Genera los tres PDF de entregables/ a partir de sus archivos Markdown.
//
//   npm run entregables:pdf
//
// Qué hace, en orden, para cada documento:
//   1. convierte el Markdown a HTML con el conversor propio (md-a-html.mjs);
//   2. inserta los bloques visuales que no son texto (extras.mjs);
//   3. monta portada, índice y cuerpo con los tokens de docs/guia-visual.md;
//   4. imprime una primera vez para averiguar en qué página cae cada sección;
//   5. vuelve a imprimir, ya con esos números en el índice, en dos archivos:
//      la portada sola, sin encabezado ni pie, y el resto con los suyos;
//   6. une los dos archivos en el PDF que se entrega;
//   7. comprueba el resultado y falla si algo no cuadra.
//
// La portada se imprime aparte porque el encabezado y el pie los pinta el
// navegador en todas las páginas o en ninguna: no hay manera de excluir una.
// Al imprimir solo de la página 2 en adelante, el navegador conserva la
// numeración del documento completo, así que el pie de la segunda página sigue
// diciendo «2 / 27» y los números del índice siguen siendo los reales: la
// portada no lleva número, pero sí cuenta como página.
//
// La doble pasada es necesaria porque los números del índice no se pueden
// conocer antes de paginar, y adivinarlos dividiendo la altura del contenido
// entre la de la página daría un número equivocado en cuanto una tabla o una
// figura se desplaza para no partirse.

import { chromium } from "@playwright/test";
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { convertir } from "./md-a-html.mjs";
import { EXTRAS, EXTRAS_POR_TEXTO } from "./extras.mjs";

const AQUI = dirname(fileURLToPath(import.meta.url));
const ENTREGABLES = resolve(AQUI, "..");
const SALIDA = join(ENTREGABLES, "pdf");
// El HTML intermedio se escribe aquí mismo, no en un subdirectorio: las hojas
// de estilo, las fuentes y las imágenes se referencian con rutas relativas y
// cambiar de carpeta las rompería sin avisar.
const TEMPORAL = AQUI;

const DOCUMENTOS = [
  {
    archivo: "memoria.md",
    nombre: "memoria",
    subtitulo:
      "Red social profesional para empresas de formación y para los formadores y creadores de contenido de su sector",
    tipo: "Memoria del proyecto",
  },
  {
    archivo: "manual-de-marca.md",
    nombre: "manual-de-marca",
    subtitulo: "Concepto, nombre y logotipo, paleta, tipografía, tono de voz y aplicaciones",
    tipo: "Manual de marca",
  },
  {
    archivo: "plan-de-monetizacion.md",
    nombre: "plan-de-monetizacion",
    subtitulo: "Modelo freemium, planes y precios, competencia, captación y riesgos",
    tipo: "Plan de monetización",
  },
];

/** Normaliza un texto para poder compararlo con lo que extrae pdftotext. */
const normalizar = (texto) =>
  texto
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();

/**
 * Separa la cabecera del documento (título, autor, fecha y el índice escrito a
 * mano) del cuerpo. El índice del PDF se genera, así que el del Markdown no se
 * reutiliza: tenerlo dos veces garantizaría que uno de los dos miente.
 */
function partir(markdown) {
  const lineas = markdown.split("\n");
  const titulo = lineas.find((l) => l.startsWith("# "))?.slice(2).trim() ?? "LinkEdu";
  const autor = markdown.match(/\*\*Autor:\*\*\s*(.+)/)?.[1]?.trim() ?? "";
  const fecha = markdown.match(/\*\*Fecha:\*\*\s*(.+)/)?.[1]?.trim() ?? "";
  const alcance = markdown.match(/\*\*Alcance:\*\*\s*(.+)/)?.[1]?.trim() ?? "";

  // El cuerpo empieza en el primer encabezado de segundo nivel que no sea el
  // índice escrito a mano.
  let inicio = lineas.findIndex((l) => /^## /.test(l));
  if (/^##\s+Índice/i.test(lineas[inicio] ?? "")) {
    inicio = lineas.findIndex((l, n) => n > inicio && /^## /.test(l));
  }

  // Lo que va entre la cabecera y el cuerpo (una entradilla, un aviso) se
  // conserva: en el plan de monetización es el aviso de que hoy no se cobra
  // nada, que no puede perderse. Va a la portada, no a una página propia:
  // suelta entre el índice y la primera sección dejaba una hoja casi vacía,
  // porque cada sección abre página.
  const entradilla = lineas
    .slice(0, inicio)
    .filter((l) => !/^#\s/.test(l))
    .filter((l) => !/^\*\*(Autor|Fecha|Alcance|Versión)/.test(l))
    .join("\n")
    .replace(/^##\s+Índice[\s\S]*?(?=\n---|\n##|$)/m, "")
    .replace(/^\s*---\s*$/gm, "")
    .trim();

  return { titulo, autor, fecha, alcance, entradilla, cuerpo: lineas.slice(inicio).join("\n") };
}

/** Inserta los bloques visuales tras su encabezado o tras su párrafo. */
function insertarExtras(html, nombre) {
  let salida = html;
  const noColocados = [];

  for (const [id, bloque] of Object.entries(EXTRAS[nombre] ?? {})) {
    const marca = new RegExp(`(<h[2-4] id="${id}">.*?</h[2-4]>)`);
    if (!marca.test(salida)) {
      noColocados.push(id);
      continue;
    }
    salida = salida.replace(marca, `$1\n${bloque}`);
  }

  for (const { busca, html: bloque } of EXTRAS_POR_TEXTO[nombre] ?? []) {
    // El párrafo completo que contiene el texto buscado.
    const indice = salida.indexOf(busca);
    if (indice === -1) {
      noColocados.push(busca);
      continue;
    }
    const fin = salida.indexOf("</p>", indice);
    if (fin === -1) {
      noColocados.push(busca);
      continue;
    }
    salida = `${salida.slice(0, fin + 4)}\n${bloque}${salida.slice(fin + 4)}`;
  }

  return { html: salida, noColocados };
}

/** Portada, índice y cuerpo en un único HTML. */
function montarHtml({ doc, partes, cuerpoHtml, entradillaHtml, encabezados, paginas }) {
  const entradasIndice = encabezados
    .filter((e) => e.nivel === 2 || e.nivel === 3)
    .map((e) => {
      const pagina = paginas?.[e.id];
      return `<li class="nivel-${e.nivel}">
        <span class="titulo-entrada">${e.texto}</span>
        <span class="puntos"></span>
        <span class="pagina">${pagina ?? "·"}</span>
      </li>`;
    })
    .join("\n");

  return `<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8" />
<title>${partes.titulo}</title>
<link rel="stylesheet" href="./fuentes/fuentes.css" />
<link rel="stylesheet" href="./estilos.css" />
</head>
<body>

<section class="portada">
  <div>
    <div class="portada-marca">LinkEdu</div>
  </div>
  <div class="portada-centro">
    <div class="sectores">
      <span style="background:#9D174D"></span>
      <span style="background:#0369A1"></span>
      <span style="background:#C2410C"></span>
      <span style="background:#7C3AED"></span>
    </div>
    <h1>${partes.titulo.replace(/\s*—\s*LinkEdu\s*$/, "")}</h1>
    <p class="subtitulo">${doc.subtitulo}</p>
    ${entradillaHtml ? `<div class="presentacion">${entradillaHtml}</div>` : ""}
    <div class="franja"></div>
    <dl>
      <dt>Autor</dt><dd>${partes.autor}</dd>
      <dt>Fecha</dt><dd>${partes.fecha}</dd>
      ${partes.alcance ? `<dt>Alcance</dt><dd>${partes.alcance}</dd>` : ""}
    </dl>
  </div>
  <div class="pie-portada">
    ${doc.tipo} · LinkEdu · Documento generado a partir de <code>entregables/${doc.archivo}</code>
  </div>
</section>

<section class="indice">
  <h2>Índice</h2>
  <ol>${entradasIndice}</ol>
</section>

<section class="cuerpo">
${cuerpoHtml}
</section>

</body>
</html>`;
}

const encabezadoPagina = (titulo) => `
<div style="width:100%;font-family:'Helvetica',sans-serif;font-size:7pt;color:#94A3B8;
            padding:0 17mm;display:flex;justify-content:space-between;">
  <span style="color:#047857;font-weight:600;">LinkEdu</span>
  <span>${titulo}</span>
</div>`;

const piePagina = `
<div style="width:100%;font-family:'Helvetica',sans-serif;font-size:7.5pt;color:#475569;
            padding:0 17mm;display:flex;justify-content:flex-end;">
  <span><span class="pageNumber"></span> / <span class="totalPages"></span></span>
</div>`;

/**
 * La herramienta con la que se pegan los dos PDF. Se busca una sola vez.
 *
 * qpdf primero, que es la habitual para esto; si no está, `pdfunite`, que hace
 * lo mismo y es de poppler, de donde ya salen `pdftotext` y `pdfinfo`, así que
 * no añade ninguna dependencia nueva al proyecto.
 */
let unificador;
function herramientaDeUnion() {
  if (unificador !== undefined) return unificador;

  for (const orden of ["qpdf", "pdfunite"]) {
    try {
      execFileSync(orden, ["--version"], { stdio: "ignore" });
      unificador = orden;
      return unificador;
    } catch (error) {
      // Que la orden termine con error da igual: significa que está instalada.
      // Solo ENOENT dice que no existe y hay que probar la siguiente.
      if (error.code !== "ENOENT") {
        unificador = orden;
        return unificador;
      }
    }
  }

  unificador = null;
  return unificador;
}

/** Pega la portada delante del resto y escribe el PDF que se entrega. */
function unir(rutaPortada, rutaResto, destino) {
  const orden = herramientaDeUnion();
  if (orden === null) {
    throw new Error(
      "Para unir la portada con el resto hace falta qpdf o pdfunite (poppler). " +
        "En Arch: pacman -S qpdf, o poppler, que ya se necesita para pdftotext.",
    );
  }

  // pdfunite no sobrescribe de forma fiable un archivo que ya existe.
  rmSync(destino, { force: true });

  const argumentos =
    orden === "qpdf"
      ? ["--empty", "--pages", rutaPortada, rutaResto, "--", destino]
      : [rutaPortada, rutaResto, destino];
  execFileSync(orden, argumentos, { stdio: "ignore" });
}

/**
 * Imprime el HTML y escribe una o varias salidas del mismo trazado: todas
 * salen de la misma maquetación, así que los números de página de una valen
 * para las demás. Devuelve además lo que se vio al paginar.
 *
 * Cada salida es `{ ruta, conEncabezado, paginas }`, donde `paginas` es un
 * rango como los del diálogo de impresión («1», «2-») y omitirlo imprime todo.
 */
async function imprimir(navegador, html, rutaHtml, tituloEncabezado, salidas) {
  writeFileSync(rutaHtml, html, "utf8");
  // El viewport imita la caja de impresión (A4 menos los márgenes laterales:
  // 176 mm de ancho ≈ 665 px a 96 ppp). Sin esto, el navegador maqueta a 1280 px
  // y las medidas no tienen nada que ver con lo que se imprime.
  const pagina = await navegador.newPage({ viewport: { width: 665, height: 987 } });
  await pagina.goto(`file://${rutaHtml}`, { waitUntil: "load" });
  await pagina.emulateMedia({ media: "print" });
  await pagina.evaluate(() => document.fonts.ready);

  // Desbordes: cualquier elemento cuyo contenido no quepa en su caja. Se mide
  // con el medio de impresión ya emulado, que es el que de verdad se imprime.
  const desbordes = await pagina.evaluate(() => {
    const malos = [];
    for (const el of document.querySelectorAll("body *")) {
      // Un elemento desborda cuando su contenido no cabe en su propia caja.
      // Es la medida que importa: si cabe, no hay texto cortado ni tabla que
      // se salga del papel, porque la caja ya está dentro de la página.
      if (el.clientWidth > 0 && el.scrollWidth > el.clientWidth + 1) {
        malos.push({
          etiqueta: el.tagName.toLowerCase(),
          clase: el.className?.toString().slice(0, 40) ?? "",
          scroll: el.scrollWidth,
          caja: el.clientWidth,
          texto: (el.textContent ?? "").trim().slice(0, 60),
        });
      }
    }
    return malos;
  });

  for (const salida of salidas) {
    await pagina.pdf({
      path: salida.ruta,
      format: "A4",
      printBackground: true,
      displayHeaderFooter: salida.conEncabezado,
      headerTemplate: encabezadoPagina(tituloEncabezado),
      footerTemplate: piePagina,
      margin: { top: "18mm", bottom: "18mm", left: "0", right: "0" },
      ...(salida.paginas ? { pageRanges: salida.paginas } : {}),
    });
  }

  await pagina.close();
  return { desbordes };
}

/** Texto del PDF, una entrada por página, con pdftotext. */
function textoPorPagina(rutaPdf) {
  const texto = execFileSync("pdftotext", ["-layout", rutaPdf, "-"], {
    encoding: "utf8",
    maxBuffer: 32 * 1024 * 1024,
  });
  // pdftotext cierra la última página con un salto de hoja, de modo que al
  // partir queda un trozo vacío al final que no es una página.
  const paginas = texto.split("\f");
  if (paginas.at(-1) === "") paginas.pop();
  return paginas;
}

function numeroDePaginas(rutaPdf) {
  const info = execFileSync("pdfinfo", [rutaPdf], { encoding: "utf8" });
  return Number(info.match(/^Pages:\s+(\d+)$/m)?.[1] ?? 0);
}

/** El «3 / 27» del pie de cada página, o null donde no hay pie. */
function piesDePagina(paginasTexto) {
  return paginasTexto.map((pagina) => {
    const ultima =
      pagina
        .split("\n")
        .map((l) => l.trim())
        .filter(Boolean)
        .at(-1) ?? "";
    const pie = ultima.match(/^(\d+)\s*\/\s*(\d+)$/);
    return pie ? { numero: Number(pie[1]), total: Number(pie[2]) } : null;
  });
}

/**
 * Si una página lleva el encabezado del documento. Lo delata su primera línea:
 * el encabezado es la única que contiene el título completo.
 */
const llevaEncabezado = (pagina, titulo) =>
  normalizar(pagina.split("\n")[0] ?? "").includes(normalizar(titulo));

/**
 * Comprueba la paginación del PDF ya unido: la portada limpia, sin encabezado
 * ni pie ni número, y cada página siguiente con su encabezado, con su número
 * real y con el total correcto. Es lo que garantiza que unir los dos archivos
 * no haya descolocado la numeración.
 */
function comprobarPaginacion(paginasTexto, titulo) {
  const total = paginasTexto.length;
  const pies = piesDePagina(paginasTexto);
  const fallos = [];

  if (llevaEncabezado(paginasTexto[0] ?? "", titulo)) {
    fallos.push("la portada lleva encabezado");
  }
  if (pies[0] !== null) {
    fallos.push(`la portada lleva número de página (${pies[0].numero})`);
  }

  for (let n = 1; n < total; n += 1) {
    if (!llevaEncabezado(paginasTexto[n], titulo)) {
      fallos.push(`la página ${n + 1} no lleva encabezado`);
    }
    const pie = pies[n];
    if (pie === null) fallos.push(`la página ${n + 1} no lleva número al pie`);
    else if (pie.numero !== n + 1) fallos.push(`la página ${n + 1} dice al pie ${pie.numero}`);
    else if (pie.total !== total) {
      fallos.push(`la página ${n + 1} dice que el documento tiene ${pie.total} páginas, y tiene ${total}`);
    }
  }

  return { fallos, pies };
}

/**
 * Lo que dice el índice impreso: cada entrada, con su título y su número, en
 * el orden en que aparece. Se lee del PDF definitivo y no del HTML, porque lo
 * que hay que comprobar es lo que se entrega.
 */
function indiceImpreso(paginasTexto, primeraDelCuerpo) {
  const entradas = [];
  // El índice ocupa de la página 2 a la anterior a la primera sección.
  for (let n = 1; n < primeraDelCuerpo - 1; n += 1) {
    for (const linea of (paginasTexto[n] ?? "").split("\n")) {
      // El título, el hueco que dejan los puntos y el número: «1. Modelo
      // freemium        3». Se exige una letra en el título para no confundir
      // una entrada con el «2 / 20» del pie, que también acaba en número.
      const entrada = linea.trim().match(/^(.+?)\s{2,}(\d+)$/);
      if (entrada && /\p{L}/u.test(entrada[1])) {
        entradas.push({ texto: entrada[1].trim(), pagina: Number(entrada[2]) });
      }
    }
  }
  return entradas;
}

/**
 * Compara, entrada por entrada, lo que dice el índice impreso con la página en
 * la que de verdad empieza cada título y con el número que esa página lleva al
 * pie. Si los tres no coinciden, el documento no se entrega.
 */
function comprobarIndiceImpreso({ paginasTexto, encabezados, paginasReales, pies }) {
  const esperadas = encabezados.filter((e) => e.nivel === 2 || e.nivel === 3);
  const reales = Object.values(paginasReales);
  const primeraDelCuerpo = reales.length > 0 ? Math.min(...reales) : paginasTexto.length;
  const impresas = indiceImpreso(paginasTexto, primeraDelCuerpo);
  const fallos = [];

  if (impresas.length !== esperadas.length) {
    fallos.push(
      `el índice impreso tiene ${impresas.length} entradas y el documento ${esperadas.length} títulos`,
    );
    return fallos;
  }

  esperadas.forEach((titulo, n) => {
    const impresa = impresas[n];
    if (normalizar(impresa.texto) !== normalizar(titulo.texto)) {
      fallos.push(`el índice dice «${impresa.texto}» donde el documento tiene «${titulo.texto}»`);
      return;
    }
    const real = paginasReales[titulo.id];
    if (real !== undefined && impresa.pagina !== real) {
      fallos.push(`«${titulo.texto}»: el índice dice ${impresa.pagina} y empieza en la ${real}`);
      return;
    }
    const pie = pies[impresa.pagina - 1];
    if (!pie || pie.numero !== impresa.pagina) {
      fallos.push(
        `«${titulo.texto}»: el índice dice ${impresa.pagina} y esa página lleva al pie ${pie?.numero ?? "nada"}`,
      );
    }
  });

  return fallos;
}

/**
 * En qué página aparece cada encabezado.
 *
 * Se apoya en que **cada sección de primer nivel abre página**: así cada página
 * del cuerpo pertenece a una sola sección, y basta mirar con qué título empieza
 * cada página para saber dónde arranca cada una. Buscar el título por todo el
 * documento no serviría, porque el índice también lo contiene.
 */
function paginasDeEncabezados(rutaPdf, encabezados) {
  const crudas = textoPorPagina(rutaPdf);
  // Cada página empieza con el encabezado («LinkEdu … título»); se descarta esa
  // primera línea para poder comparar con el título que abre la página.
  const inicios = crudas.map((p) =>
    normalizar(p.split("\n").slice(1).join(" ").slice(0, 300)),
  );
  const completas = crudas.map(normalizar);

  const secciones = encabezados.filter((e) => e.nivel === 2);
  const resultado = {};
  const sinLocalizar = [];

  // Primera pasada: el arranque de cada sección, por el inicio de página.
  let desde = 0;
  for (const s of secciones) {
    const buscado = normalizar(s.texto);
    let encontrada = 0;
    for (let n = desde; n < inicios.length; n += 1) {
      if (inicios[n].startsWith(buscado)) {
        encontrada = n + 1;
        break;
      }
    }
    if (encontrada === 0) {
      sinLocalizar.push(s.texto);
      continue;
    }
    resultado[s.id] = encontrada;
    desde = encontrada; // las secciones van en orden; no se busca hacia atrás
  }

  // Segunda pasada: cada subsección, dentro del rango de páginas de la suya.
  for (const e of encabezados.filter((x) => x.nivel === 3)) {
    const posicion = encabezados.indexOf(e);
    const suSeccion = [...secciones]
      .reverse()
      .find((s) => encabezados.indexOf(s) < posicion);
    const siguiente = secciones[secciones.indexOf(suSeccion) + 1];
    const primera = resultado[suSeccion?.id] ?? 1;
    const ultima = siguiente ? (resultado[siguiente.id] ?? crudas.length) : crudas.length;

    const buscado = normalizar(e.texto);
    let encontrada = 0;
    for (let n = primera - 1; n < ultima; n += 1) {
      if (completas[n]?.includes(buscado)) {
        encontrada = n + 1;
        break;
      }
    }
    if (encontrada === 0) sinLocalizar.push(e.texto);
    else resultado[e.id] = encontrada;
  }

  return { paginas: resultado, sinLocalizar };
}

async function generar() {
  mkdirSync(SALIDA, { recursive: true });

  const navegador = await chromium.launch();
  const informe = [];
  let problemas = 0;

  for (const doc of DOCUMENTOS) {
    const markdown = readFileSync(join(ENTREGABLES, doc.archivo), "utf8");
    const partes = partir(markdown);

    const { html: cuerpoBruto, encabezados } = convertir(partes.cuerpo);
    const { html: cuerpoHtml, noColocados } = insertarExtras(cuerpoBruto, doc.nombre);
    const entradillaHtml = partes.entradilla ? convertir(partes.entradilla).html : "";

    if (noColocados.length > 0) {
      console.error(`  ✗ ${doc.nombre}: estos bloques visuales no encontraron su sitio:`);
      for (const n of noColocados) console.error(`      ${n}`);
      problemas += noColocados.length;
    }

    const rutaHtml = join(TEMPORAL, `.render-${doc.nombre}.html`);
    const rutaPdf = join(SALIDA, `${doc.nombre}.pdf`);
    const rutaPasada1 = join(TEMPORAL, `.pasada1-${doc.nombre}.pdf`);
    const rutaPortada = join(TEMPORAL, `.portada-${doc.nombre}.pdf`);
    const rutaResto = join(TEMPORAL, `.resto-${doc.nombre}.pdf`);

    // Pasada 1: sin números en el índice, solo para saber dónde cae cada cosa.
    const primera = montarHtml({
      doc,
      partes,
      cuerpoHtml,
      entradillaHtml,
      encabezados,
      paginas: null,
    });
    const { desbordes } = await imprimir(navegador, primera, rutaHtml, partes.titulo, [
      { ruta: rutaPasada1, conEncabezado: true },
    ]);

    const { paginas, sinLocalizar } = paginasDeEncabezados(rutaPasada1, encabezados);

    // Pasada 2: la definitiva, ya con los números, en dos archivos que se unen.
    const segunda = montarHtml({ doc, partes, cuerpoHtml, entradillaHtml, encabezados, paginas });
    await imprimir(navegador, segunda, rutaHtml, partes.titulo, [
      { ruta: rutaPortada, conEncabezado: false, paginas: "1" },
      { ruta: rutaResto, conEncabezado: true, paginas: "2-" },
    ]);
    unir(rutaPortada, rutaResto, rutaPdf);

    // Los números se calcularon sobre la primera pasada: si el índice cambió de
    // tamaño al escribirlos, las páginas ya no valen. Se vuelve a comprobar
    // contra el PDF definitivo, que es el que se entrega.
    const comprobacion = paginasDeEncabezados(rutaPdf, encabezados);
    const desajustes = Object.entries(paginas).filter(
      ([id, p]) => comprobacion.paginas[id] !== p,
    );

    const total = numeroDePaginas(rutaPdf);
    const paginasTexto = textoPorPagina(rutaPdf);

    // La portada limpia y la numeración del pie, sobre el PDF ya unido.
    const { fallos: fallosPaginacion, pies } = comprobarPaginacion(paginasTexto, partes.titulo);

    // Y, con eso, que el número del índice sea el que lleva al pie la página en
    // la que empieza cada sección.
    const fallosIndice = comprobarIndiceImpreso({
      paginasTexto,
      encabezados,
      paginasReales: comprobacion.paginas,
      pies,
    });

    informe.push({
      nombre: doc.nombre,
      paginas: total,
      secciones: encabezados.filter((e) => e.nivel === 2).length,
      entradasIndice: encabezados.filter((e) => e.nivel === 2 || e.nivel === 3).length,
      desbordes,
      sinLocalizar: [...new Set([...sinLocalizar, ...comprobacion.sinLocalizar])],
      desajustes,
      fallosPaginacion,
      fallosIndice,
    });

    problemas +=
      desbordes.length +
      sinLocalizar.length +
      desajustes.length +
      fallosPaginacion.length +
      fallosIndice.length;
  }

  await navegador.close();
  for (const doc of DOCUMENTOS) {
    for (const temporal of [
      `.render-${doc.nombre}.html`,
      `.pasada1-${doc.nombre}.pdf`,
      `.portada-${doc.nombre}.pdf`,
      `.resto-${doc.nombre}.pdf`,
    ]) {
      rmSync(join(TEMPORAL, temporal), { force: true });
    }
  }

  console.log("");
  for (const r of informe) {
    console.log(`${r.nombre}.pdf`);
    console.log(`  páginas: ${r.paginas}`);
    console.log(`  secciones: ${r.secciones} · entradas de índice: ${r.entradasIndice}`);
    console.log(
      `  índice que no cuadra: ${r.desajustes.length} · títulos no localizados: ${r.sinLocalizar.length} · desbordes: ${r.desbordes.length}`,
    );
    console.log(
      `  portada y numeración: ${r.fallosPaginacion.length} · índice impreso: ${r.fallosIndice.length}`,
    );
    for (const d of r.desbordes.slice(0, 8)) {
      console.log(`      desborda <${d.etiqueta} class="${d.clase}"> ${d.caja}→${d.scroll}: ${d.texto}`);
    }
    for (const t of r.sinLocalizar.slice(0, 8)) console.log(`      sin localizar: ${t}`);
    for (const [id, p] of r.desajustes.slice(0, 8)) {
      console.log(`      ${id}: el índice dice ${p}`);
    }
    for (const f of [...r.fallosPaginacion, ...r.fallosIndice].slice(0, 8)) {
      console.log(`      ${f}`);
    }
    console.log("");
  }

  if (problemas > 0) {
    console.error(`Hay ${problemas} cosas que revisar. Los PDF están generados, pero no limpios.`);
    process.exitCode = 1;
  } else {
    console.log(
      `Los tres PDF están generados y comprobados (portada unida con ${herramientaDeUnion()}): ` +
        "portada limpia y sin número, sin desbordes y con el índice exacto, número a número.",
    );
  }
}

await generar();
