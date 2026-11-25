// Geometría y color del anuncio. Los tiempos no están aquí: viven en
// `tiempos.ts`, que es el archivo que se toca para ajustar el ritmo.
//
// Todos los colores salen de `docs/guia-visual.md`, sección 2. No hay ni un
// hex inventado: marca (`brand-700/800`), los cuatro de sector y `slate`.

export const LIENZO = { ancho: 1920, alto: 1080 };

/**
 * La pantalla del portátil, en píxeles del lienzo. Mide **exactamente** lo que
 * mide la captura (1200×750), así que la imagen se coloca 1:1 y el texto de la
 * aplicación no se reescala nunca: es la lección del bloque 5 de
 * `docs/landing.md`, aplicada al revés.
 */
export const PANTALLA = { x: 360, y: 180, ancho: 1200, alto: 750 };

/** El marco: bisel sólido, sin barra de navegador falsa ni botones de sistema. */
export const MARCO = {
  bisel: 24,
  radioExterior: 28,
  /** El mismo radio que `Tarjeta` en la guía (rounded-2xl): el dispositivo
   *  hereda el lenguaje de la propia interfaz. */
  radioPantalla: 16,
  peana: { ancho: 320, alto: 16, separacion: 16 },
};

/** Las dos mitades del plano 5. Cada captura mide 864×500 y también va 1:1. */
export const MITADES = {
  ancho: 864,
  alto: 500,
  y: 300,
  /** Centro horizontal de cada mitad del lienzo. */
  centros: [480, 1440],
  /** Hueco central con el filo de marca dentro. */
  separador: { hueco: 12, grosor: 2 },
  peana: { ancho: 240, alto: 12, separacion: 14 },
};

/** Dónde van los textos. */
export const TEXTOS = {
  /** Franja de arriba, sobre el portátil: el rótulo de los planos 2, 3 y 4. */
  rotuloY: 78,
  /** Franja de abajo: el nombre del sector en el plano 4. */
  etiquetaY: 1014,
  /** En la pantalla doble, encima y debajo de cada mitad. */
  etiquetaMitadY: 222,
  rotuloMitadY: 906,
};

/** Los tres tamaños cerrados (excepción de `anuncio/`, ver `guion.md`). */
export const TIPOGRAFIA = {
  rotulo: { tamano: 120, interlineado: 128, familia: "Manrope", peso: 700, espaciado: "-0.02em" },
  subrotulo: { tamano: 64, interlineado: 72, familia: "Inter", peso: 600, espaciado: "normal" },
  micro: { tamano: 36, interlineado: 40, familia: "JetBrains Mono", peso: 500, espaciado: "0.08em" },
};

/** Tokens de `docs/guia-visual.md`. */
export const COLOR = {
  brand700: "#047857",
  brand800: "#065F46",
  brand600: "#059669",
  slate900: "#0F172A",
  slate800: "#1E293B",
  slate700: "#334155",
  slate50: "#F8FAFC",
  blanco: "#FFFFFF",
};

/** Los cuatro sectores, en el orden de la tabla de la guía. */
export const SECTORES = [
  { codigo: "ciberseguridad", nombre: "Ciberseguridad", color: "#9D174D" },
  { codigo: "cloud-devops", nombre: "Cloud y DevOps", color: "#0369A1" },
  { codigo: "desarrollo-software", nombre: "Desarrollo de software", color: "#C2410C" },
  { codigo: "datos-ia", nombre: "Datos e IA", color: "#7C3AED" },
] as const;

/**
 * Los fondos. Texto blanco encima en todos: el peor contraste de la lista es
 * 5,18:1 (Desarrollo), y todos están ya verificados en la tabla de la sección 2
 * de la guía. El extremo oscuro nunca es negro puro, siempre `slate`.
 *
 * Por qué el escenario es `slate-700 → slate-800` y no `slate-900`: el bisel
 * y la peana del portátil **son** `slate-900`, así que sobre un fondo del mismo
 * tono el aparato desaparecía y solo se veía flotar la captura. El fondo tiene
 * que ser más claro que el dispositivo para que haya silueta. Por lo mismo, el
 * extremo oscuro de los degradados de sector baja a `slate-800`.
 */
export const FONDOS = {
  /** Plano 1: una sola pareja de color, lo que cambia es el ángulo. */
  apertura: [
    `linear-gradient(100deg, ${COLOR.brand700} 0%, ${COLOR.brand800} 100%)`,
    `linear-gradient(135deg, ${COLOR.brand700} 0%, ${COLOR.brand800} 100%)`,
    `linear-gradient(170deg, ${COLOR.brand700} 0%, ${COLOR.brand800} 100%)`,
  ],
  /** Planos 2, 3 y 5: el escenario se aparta para que mande la interfaz. */
  escenario: `linear-gradient(160deg, ${COLOR.slate700} 0%, ${COLOR.slate800} 100%)`,
  /** Plano 4: un degradado por sector. */
  sector: (color: string) => `linear-gradient(135deg, ${color} 0%, ${COLOR.slate800} 100%)`,
  /** Plano 6: vuelve al ángulo del segundo corte, cerrando el arco. */
  cierre: `linear-gradient(135deg, ${COLOR.brand800} 0%, ${COLOR.slate900} 100%)`,
};

/** El separador de la pantalla doble solo acompaña a las dos pantallas: de la
 *  etiqueta de arriba al rótulo de abajo, no de borde a borde del lienzo. */
export const SEPARADOR = {
  desde: 196,
  hasta: 960,
};

/** El cursor: blanco con filo oscuro, lo único que se lee igual sobre la
 *  interfaz clara y sobre los fondos de sector saturados. */
export const CURSOR = { alto: 36, relleno: COLOR.blanco, filo: COLOR.slate900 };
