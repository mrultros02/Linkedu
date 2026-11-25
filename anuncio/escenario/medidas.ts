// Geometría y color del anuncio. Los tiempos y los niveles de cámara no están
// aquí: viven en `tiempos.ts`, que es el archivo que se toca para ajustar el
// ritmo y el acercamiento.
//
// Todos los colores salen de `docs/guia-visual.md`, sección 2. No hay ni un
// hex inventado: marca (`brand-600/700/800`), los cuatro de sector y `slate`.

export const LIENZO = { ancho: 1920, alto: 1080 };

/**
 * La pantalla del portátil, en píxeles del lienzo. Mide **exactamente** lo que
 * mide la captura (1200×750), así que la imagen se coloca 1:1 y el texto de la
 * aplicación no se reescala nunca: es la lección del bloque 5 de
 * `docs/landing.md`, aplicada al revés. Cuando la cámara se acerca
 * (`ZOOM` en `tiempos.ts`), lo que crece es todo el plató a la vez, no la
 * imagen dentro de la pantalla.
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

/**
 * Las dos mitades del plano 5. Cada captura mide 864×486 y va 1:1.
 *
 * 864×486 es **16:9 exacto**, y no es un detalle: cuando la cámara encuadra
 * una mitad (`ZOOM.mitad`), esa mitad llena el lienzo sin que sobre ni falte
 * nada por ningún lado. Con el 864×500 de antes quedaba una franja de fondo
 * arriba y abajo o había que recortar la imagen.
 */
export const MITADES = {
  ancho: 864,
  alto: 486,
  y: 306,
  /** Centro horizontal de cada mitad del lienzo. */
  centros: [480, 1440],
  /** Hueco central con el filo de marca dentro. */
  separador: { hueco: 12, grosor: 2 },
  peana: { ancho: 240, alto: 12, separacion: 14 },
};

/**
 * Dónde van los textos.
 *
 * El rótulo del plano doble tiene **dos sitios**: debajo de su pantalla en
 * plano general, y arriba —en la banda, donde van todos los demás rótulos—
 * cuando la cámara se ha metido en esa mitad. Pasa de uno a otro mientras está
 * invisible, así que nunca se le ve cruzar el lienzo.
 *
 * Arriba y no abajo, y el motivo es la tarjeta: con la cámara dentro de una
 * mitad, la banda de abajo caería justo encima de la fila de botones de la
 * tarjeta de Adrián, que es lo que este plano tiene que enseñar. Arriba lo que
 * tapa es la línea de cabecera de la tarjeta, que ya se ha visto en el plano
 * general de un segundo antes.
 */
export const TEXTOS = {
  /** Franja de arriba, sobre el portátil: el rótulo de los planos 2, 3 y 4. */
  rotuloY: 78,
  /** Franja de abajo: el nombre del sector en el plano 4. */
  etiquetaY: 1014,
  /** En la pantalla doble, en plano general: encima y debajo de cada mitad. */
  etiquetaMitadY: 222,
  rotuloMitadY: 906,
  /** Y el rótulo de una mitad, ya en la banda de arriba, con la cámara dentro. */
  rotuloMitadAcercadoY: 78,
};

/**
 * Los tamaños. Tres eran los cerrados de `anuncio/guion.md`; el cuarto,
 * `apertura`, es **solo del plano 1**: tres frases a pantalla completa, sin
 * ninguna interfaz con la que competir, que piden casi todo el ancho del
 * lienzo.
 *
 * 196 px no es un número redondo elegido a ojo: es el tamaño al que la frase
 * más larga («El formador exacto.») mide **1 717 px medidos en Manrope 700**,
 * que deja 101 px de margen a cada lado de los 1 920. Un punto más y empieza a
 * tocar el borde; uno menos y el plano deja de llenarse. Las otras dos salen
 * más cortas, como corresponde a tres cortes centrados: la que manda el tamaño
 * es la larga.
 *
 * No se usa en ningún otro plano: el logotipo del cierre sigue en `rotulo`.
 */
export const TIPOGRAFIA = {
  apertura: { tamano: 196, interlineado: 204, familia: "Manrope", peso: 700, espaciado: "-0.03em" },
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
  /**
   * Plano 1: **un fondo distinto por frase**, no tres ángulos del mismo. Antes
   * los tres cortes eran `brand-700 → brand-800` girando el ángulo, y a 168 px
   * de texto el corte no se notaba. Ahora cada frase trae su color:
   *
   *   1. «Una red.»            verde de marca, el más vivo (`brand-600/700`)
   *   2. «Un sector.»          verde oscuro (`brand-800/700`)
   *   3. «El formador exacto.» un color de sector: el granate de
   *      Ciberseguridad, que es **el sector de los dos planos siguientes**
   *      (NébulaSec), así que el corte entrega el color en el que sigue el
   *      anuncio en vez de estrenar uno por decorar.
   */
  apertura: [
    `linear-gradient(100deg, ${COLOR.brand600} 0%, ${COLOR.brand700} 100%)`,
    `linear-gradient(135deg, ${COLOR.brand800} 0%, ${COLOR.brand700} 100%)`,
    `linear-gradient(170deg, ${SECTORES[0].color} 0%, ${COLOR.slate800} 100%)`,
  ],
  /** Planos 2, 3 y 5: el escenario se aparta para que mande la interfaz. */
  escenario: `linear-gradient(160deg, ${COLOR.slate700} 0%, ${COLOR.slate800} 100%)`,
  /** Plano 4: un degradado por sector. */
  sector: (color: string) => `linear-gradient(135deg, ${color} 0%, ${COLOR.slate800} 100%)`,
  /** Plano 6: vuelve al ángulo del segundo corte, cerrando el arco. */
  cierre: `linear-gradient(135deg, ${COLOR.brand800} 0%, ${COLOR.slate900} 100%)`,
};

/**
 * Las dos bandas que tapan el borde de arriba y el de abajo.
 *
 * Existen por la cámara: en cuanto el plano se acerca, la pantalla de la
 * aplicación —casi blanca— llena el lienzo y el rótulo blanco se queda
 * ilegible encima, además de chocar con el texto de la propia aplicación.
 *
 * Son **opacas y de canto recto**, y las dos cosas costaron un intento. Un
 * velo traslúcido no sirve por mucho que se suba: el velo es `slate-900` y el
 * texto de la aplicación también, así que al ponerlo el texto **no se
 * oscurece**, solo se oscurece el blanco que lo rodea — a 0,98 «Mis búsquedas»
 * seguía leyéndose debajo del rótulo. Y un degradado tampoco: el canto difuso
 * caía a media altura de «Publicar una búsqueda» y dejaba el titular medio
 * tapado, que se ve como un fallo. Opaca y recta, lo que está debajo
 * desaparece y lo que está fuera se ve entero.
 *
 * Para que el canto no parta ninguna línea, **la cámara encuadra el motivo
 * centrado en lo que queda libre**, no en el lienzo entero (`centroDelEncuadre`
 * en guion.ts): la banda se come el borde de arriba de la pantalla —la barra
 * superior y la miga de pan, que no son el plano— y el titular baja a la zona
 * limpia.
 *
 * Aparecen y desaparecen **con el nivel de cámara**, no con el plano, así que
 * el plano 4, que no se acerca, no las ve nunca. Y cada una aparece solo si
 * hay un texto suyo: en el plano 3 el rótulo va arriba y abajo no se tapa nada.
 */
export const SCRIM = {
  /** Alto de la banda. Es también lo que la cámara deja de usar para encuadrar. */
  alto: 180,
  /** Nivel de cámara al que la banda está ya del todo puesta. */
  zoomPleno: 1.35,
  color: COLOR.slate900,
};

/** El separador de la pantalla doble solo acompaña a las dos pantallas: de la
 *  etiqueta de arriba al rótulo de abajo, no de borde a borde del lienzo. */
export const SEPARADOR = {
  desde: 196,
  hasta: 960,
};

/**
 * El cursor: blanco con filo oscuro, lo único que se lee igual sobre la
 * interfaz clara y sobre los fondos de sector saturados.
 *
 * **No crece con la cámara.** El puntero no es parte de la captura: lo dibuja
 * el vídeo. Si se acercara con el plató, a 2,3 mediría 83 px y taparía la
 * casilla a la que apunta. Se mantiene a 36 px en todos los planos; la punta
 * sigue cayendo en el píxel exacto porque el origen de la transformación es la
 * punta, no el centro.
 */
export const CURSOR = { alto: 36, relleno: COLOR.blanco, filo: COLOR.slate900 };

/** El pulso verde del clic. Tampoco crece con la cámara, por lo mismo. */
export const PULSO = { radio: 24, crecimiento: 96, opacidad: 0.3, color: COLOR.brand600 };
