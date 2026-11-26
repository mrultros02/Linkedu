// Bloques visuales que se insertan en los PDF y que no viven en el Markdown.
//
// Por qué aquí y no en los .md: los documentos en Markdown tienen que seguir
// leyéndose como texto, y una muestra de color o el espacio de respeto dibujado
// no son texto. El generador los inserta justo después del encabezado indicado,
// de modo que los .md no llevan ninguna marca propia del PDF.

/** Muestras de color: los tokens son los de docs/guia-visual.md. */
const MARCA = [
  { nombre: "brand-50", hex: "#ECFDF5", uso: "Fondos suaves: verificación, premium, tarjeta con encaje" },
  { nombre: "brand-600", hex: "#059669", uso: "Hover de elementos grandes e iconos activos. Solo en texto de 18 px o más" },
  { nombre: "brand-700", hex: "#047857", uso: "Texto, iconos, botón primario y logotipo. 5,48:1 sobre blanco" },
  { nombre: "brand-800", hex: "#065F46", uso: "Hover y estado activo del botón primario. 7,69:1" },
];

const SECTORES = [
  {
    nombre: "Ciberseguridad",
    texto: "#9D174D",
    fondo: "#FFF1F2",
    uso: "Granate, no rojo puro: no se confunde con el estado de error. 7,89:1",
  },
  {
    nombre: "Cloud y DevOps",
    texto: "#0369A1",
    fondo: "#F0F9FF",
    uso: "Tono 700 de texto e icono sobre su tono 50 de fondo. 5,93:1",
  },
  {
    nombre: "Desarrollo",
    texto: "#C2410C",
    fondo: "#FFF7ED",
    uso: "Tono 700 de texto e icono sobre su tono 50 de fondo. 5,18:1",
  },
  {
    nombre: "Datos e IA",
    texto: "#7C3AED",
    fondo: "#F5F3FF",
    uso: "Tono 600, no 700: es el que alcanza el umbral AA en este violeta. 5,70:1",
  },
];

const NEUTROS = [
  { nombre: "slate-900", hex: "#0F172A", uso: "Texto principal. Más de 15:1" },
  { nombre: "slate-600", hex: "#475569", uso: "Texto secundario. 7,58:1" },
  { nombre: "slate-200", hex: "#E2E8F0", uso: "Bordes" },
  { nombre: "slate-50", hex: "#F8FAFC", uso: "Fondo de página" },
];

const ESTADOS = [
  { nombre: "success-700", hex: "#15803D", uso: "Éxito. 5,02:1" },
  { nombre: "warning-700", hex: "#B45309", uso: "Aviso: «te falta esta habilidad». 5,02:1" },
  { nombre: "error-700", hex: "#B91C1C", uso: "Error. 6,47:1" },
  { nombre: "info-600", hex: "#4F46E5", uso: "Información. 6,28:1" },
];

const muestra = (c) => `
  <div class="muestra">
    <div class="tinta" style="background:${c.hex}"></div>
    <div class="datos">
      <span class="nombre">${c.nombre}</span>
      <span class="hex">${c.hex}</span>
      <span class="uso">${c.uso}</span>
    </div>
  </div>`;

const muestraSector = (s) => `
  <div class="muestra">
    <div class="pareja-sector">
      <span class="fondo" style="background:${s.fondo}"></span>
      <span style="background:${s.texto}"></span>
    </div>
    <div class="datos">
      <span class="nombre">${s.nombre}</span>
      <span class="hex">${s.texto} · ${s.fondo}</span>
      <span class="uso">${s.uso}</span>
    </div>
  </div>`;

const bloqueMuestras = (titulo, items, pintar) => `
  <figure>
    <div class="muestras">${items.map(pintar).join("")}</div>
    <figcaption>${titulo}</figcaption>
  </figure>`;

const MUESTRAS_COLOR = `
${bloqueMuestras(
  "Verde de marca. Los cuatro tonos impresos con su valor hexadecimal real y el uso que les corresponde.",
  MARCA,
  muestra,
)}
${bloqueMuestras(
  "Los cuatro colores de sector. En cada muestra, el tono 50 de fondo a la izquierda y el tono de texto e icono a la derecha.",
  SECTORES,
  muestraSector,
)}
${bloqueMuestras("Neutros de la escala slate.", NEUTROS, muestra)}
${bloqueMuestras("Colores de estado, deliberadamente distintos de los de sector.", ESTADOS, muestra)}
`;

const EJEMPLOS_TIPOGRAFIA = `
<div class="tipo-ejemplo">
  <span class="etiqueta">Manrope 700 · titulares, nombre de marca, botones destacados</span>
  <p class="tipo-muestra-display">Encuentra al formador exacto de tu sector</p>
  <p class="tipo-alfabeto">ABCDEFGHIJKLMNÑOPQRSTUVWXYZ abcdefghijklmnñopqrstuvwxyz 0123456789 €%·ÁÉÍÓÚ</p>
</div>
<div class="tipo-ejemplo">
  <span class="etiqueta">Inter 400 / 500 / 600 · cuerpo, interfaz y formularios</span>
  <p class="tipo-muestra-sans">
    LinkEdu une a las empresas de formación con los formadores y creadores de contenido de su propia
    especialidad. <strong>Nada de currículums genéricos:</strong> cada perfil muestra cuánto encaja
    con lo que necesitas.
  </p>
  <p class="tipo-alfabeto">ABCDEFGHIJKLMNÑOPQRSTUVWXYZ abcdefghijklmnñopqrstuvwxyz 0123456789 €%·ÁÉÍÓÚ</p>
</div>
<div class="tipo-ejemplo">
  <span class="etiqueta">JetBrains Mono 500 · habilidades, porcentaje de encaje, certificaciones</span>
  <p class="tipo-muestra-mono">Kubernetes ●●●○ · 67 % · OSCP · Terraform</p>
  <p class="tipo-alfabeto">ABCDEFGHIJKLMNÑOPQRSTUVWXYZ abcdefghijklmnñopqrstuvwxyz 0123456789 €%·ÁÉÍÓÚ</p>
</div>
`;

/** El logotipo en sus dos versiones y el favicon al tamaño en que se usa. */
const PIEZAS_LOGOTIPO = `
<div class="piezas-marca">
  <div class="pieza">
    <span class="etiqueta">Sobre fondo claro · brand-700</span>
    <span class="logo-claro">LinkEdu</span>
  </div>
  <div class="pieza oscura">
    <span class="etiqueta">Sobre fondo oscuro · blanco</span>
    <span class="logo-oscuro">LinkEdu</span>
  </div>
</div>
`;

const PIEZAS_FAVICON = `
<figure>
  <div class="pieza">
    <span class="etiqueta">Favicon · src/app/icon.svg</span>
    <div class="favicon-fila">
      <figure>
        <img src="../../src/app/icon.svg" width="64" height="64" alt="Favicon de LinkEdu a 64 píxeles: la letra L en blanco sobre un cuadrado verde de esquinas redondeadas." />
        <figcaption>64 px</figcaption>
      </figure>
      <figure>
        <img src="../../src/app/icon.svg" width="32" height="32" alt="El mismo favicon a 32 píxeles." />
        <figcaption>32 px</figcaption>
      </figure>
      <figure>
        <img src="../../src/app/icon.svg" width="16" height="16" alt="El mismo favicon a 16 píxeles, el tamaño real de una pestaña." />
        <figcaption>16 px</figcaption>
      </figure>
    </div>
  </div>
  <figcaption>
    El monograma a los tres tamaños a los que se usa. A 16 px, el tamaño real de una pestaña, se
    comprueba por qué el logotipo completo no cabe.
  </figcaption>
</figure>
`;

/** El espacio de respeto, dibujado: la franja discontinua mide una «x». */
const ESPACIO_DE_RESPETO = `
<figure>
  <div class="respeto">
    <div class="respeto-lienzo">
      <span class="logo-respeto">LinkEdu</span>
    </div>
    <p style="margin:3mm 0 0">
      <span class="respeto-cota">La franja discontinua mide una «x»:</span>
      <span class="respeto-x">x</span>
    </p>
  </div>
  <figcaption>
    El espacio de respeto dibujado. La zona verde claro entre el borde del logotipo y la línea
    discontinua tiene exactamente la altura de la «x» minúscula de Manrope al tamaño al que esté
    escrito el logotipo, de modo que la franja escala sola. Nada entra en esa zona.
  </figcaption>
</figure>
`;

/** Las tres capturas reales de la aplicación, para la memoria. */
const CAPTURAS = `
<figure>
  <div class="capturas">
    <figure>
      <img src="../../public/landing/feed.png" alt="Feed de LinkEdu en un móvil, con el sector Cloud y DevOps elegido en la barra de arriba. Una búsqueda abierta de CloudForge Training sale sobre fondo verde porque quien la mira encaja al 67 por ciento." />
      <figcaption>El feed, con la búsqueda que encaja sobre fondo verde.</figcaption>
    </figure>
    <figure>
      <img src="../../public/landing/buscar-formadores.png" alt="Pestaña Formadores del buscador de LinkEdu, con los resultados ordenados por encaje y el primero al cien por cien." />
      <figcaption>La búsqueda de formadores, ordenada por encaje.</figcaption>
    </figure>
    <figure>
      <img src="../../public/landing/busqueda-formador.png" alt="Pantalla de una búsqueda publicada por una empresa, con el porcentaje de encaje del profesional que la mira, las habilidades que le faltan y el botón para postularse." />
      <figcaption>Una búsqueda, con el encaje explicado habilidad por habilidad.</figcaption>
    </figure>
  </div>
  <figcaption>
    Las tres capturas son de la aplicación real con los datos iniciales, tomadas a 390 px de ancho
    —ancho de móvil— y contra la versión compilada, no contra el servidor de desarrollo.
  </figcaption>
</figure>
`;

/**
 * Qué se inserta y dónde. La clave es el identificador del encabezado tras el
 * cual va el bloque; si un encabezado cambia de texto, el generador avisa de
 * que el extra se ha quedado sin sitio en lugar de perderlo en silencio.
 */
export const EXTRAS = {
  "manual-de-marca": {
    "2-2-el-logotipo": PIEZAS_LOGOTIPO,
    "2-3-el-favicon": PIEZAS_FAVICON,
    "3-2-verde-de-marca": MUESTRAS_COLOR,
    "4-tipografia": EJEMPLOS_TIPOGRAFIA,
  },
  memoria: {
    "4-3-profundidad-espaciado-y-decisiones-de-interfaz": CAPTURAS,
  },
  "plan-de-monetizacion": {},
};

/** El espacio de respeto va dentro de 2.2, tras su propio párrafo en negrita;
 *  como no es un encabezado, se ancla por texto. */
export const EXTRAS_POR_TEXTO = {
  "manual-de-marca": [
    {
      // El párrafo que abre la regla del espacio de respeto.
      busca: "Espacio de respeto: la altura de la «x» de Manrope.",
      html: ESPACIO_DE_RESPETO,
    },
  ],
};
