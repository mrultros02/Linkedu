// TODOS los tiempos del anuncio, en fotogramas, y TODOS los niveles de cámara.
// Es el único archivo que hay que tocar para ajustar el ritmo a la música: ni
// las medidas, ni los textos, ni el código de render repiten un solo número de
// aquí.
//
// 30 fps · 900 fotogramas · 30 segundos exactos.
//
// Para pasar de segundos a fotogramas: segundos × 30. El renderizador
// comprueba al arrancar que todo cuadra (`comprobarTiempos`), así que si un
// plano se queda corto para lo que tiene dentro, lo dice antes de empezar en
// vez de recortar por su cuenta.

export const FPS = 30;
export const TOTAL = 900;

/** Dónde empieza cada plano. El último llega hasta TOTAL. */
export const PLANOS = {
  apertura: 0, //   0-150   · 0-5 s   · «Una red.» «Un sector.» «El formador exacto.»
  formulario: 150, // 150-330 · 5-11 s  · la empresa rellena el formulario real
  encaje: 330, //   330-450 · 11-15 s · la búsqueda en el portátil, Lucía al 100 %
  sectores: 450, // 450-630 · 15-21 s · el cursor cambia de sector, cambia el color
  doble: 630, //    630-810 · 21-27 s · se postula / lo acepta
  cierre: 810, //   810-900 · 27-30 s · logotipo y frase
} as const;

/**
 * Plano 1: tres cortes secos, cortados a la música.
 *
 * 45/45/60 está elegido para **120 BPM**: a 120 BPM un tiempo son 15
 * fotogramas, así que las dos primeras frases duran 3 tiempos (1,5 s) y la
 * tercera 4 (2 s), y los tres cortes caen exactamente sobre un golpe. Si la
 * música cambia de tempo, esto es lo único que hay que recalcular: con BPM b,
 * un tiempo son 1800/b fotogramas.
 */
export const APERTURA = {
  /** Fotogramas de cada frase. Han de sumar la duración del plano (150). */
  frases: [45, 45, 60],
  /** Aparición del texto: de 0,92 a 1 de tamaño y de 0 a 1 de opacidad. */
  entrada: 6,
};

/** Plano 2: el formulario, tramo a tramo. */
export const FORMULARIO = {
  /** Quieto al entrar, con el portátil entero y la cámara todavía atrás. */
  quieto: 12,
  /** Lo que tarda la cámara en acercarse al campo del título. */
  acercamiento: 18,
  /** Fotogramas del tramo "el título, letra a letra" (30 estados). */
  titulo: 66,
  /** Fotogramas del tramo "los detalles" (8 estados). */
  detalles: 24,
  /** Fotogramas del tramo "la modalidad" (1 estado). */
  modalidad: 10,
  /** Fotogramas de cada habilidad marcada (3 estados). */
  habilidad: 14,
  /** Desplazamiento de la imagen y viaje del cursor al cambiar de tramo. */
  salto: 12,
};

/** Plano 3: del portátil entero a la tarjeta del 100 %. */
export const ENCAJE = {
  /** Quieto al entrar, con la pantalla entera a la vista. */
  espera: 12,
  /** Lo que tarda la cámara en llegar a la tarjeta de Lucía. */
  viaje: 64,
};

/** Plano 4: los cuatro sectores. Este plano no se acerca (ver ZOOM.sectores). */
export const SECTORES = {
  /** Cada sector quieto en pantalla. */
  sostenido: 30,
  /** Cambio de un sector al siguiente: clic, fundido de fondo y de pantalla. */
  salto: 15,
  /** El último sector aguanta esto de más, para cerrar el plano sin prisa. */
  cola: 15,
};

/**
 * Plano 5: la pantalla doble, de plano general a cada mitad y vuelta.
 *
 * Los siete tramos **suman exactos** los 180 fotogramas del plano, y en ese
 * orden: espera · viaje · asiento · sostenidoIzquierda · viaje · asiento ·
 * sostenidoDerecha · regreso · cola. Antes el plano se describía con tres
 * números (espera, entreClics, descanso) que sumaban 133 y dejaban 47
 * fotogramas sin nombre al final; ahora no sobra ninguno.
 */
export const DOBLE = {
  /** Plano general de las dos mitades, antes de que la cámara se mueva. */
  espera: 14,
  /** Lo que tarda la cámara en acercarse a la mitad izquierda y en alejarse. */
  viaje: 20,
  /** La cámara ya está quieta y todavía no se pulsa: el encuadre se asienta. */
  asiento: 6,
  /**
   * Quieto sobre cada mitad **después** del clic. Es lo que tiene que durar
   * el rótulo de ese lado («Se postula.», «Lo acepta.»), que solo se ve
   * mientras la cámara está dentro de esa mitad.
   */
  sostenidoIzquierda: 34,
  sostenidoDerecha: 40,
  /**
   * El paso de una mitad a la otra: **un corte seco con un fundido corto**, no
   * un desplazamiento de cámara. Cruzar en línea recta a nivel de mitad eran
   * veinte fotogramas de movimiento lateral, y en seis segundos ya hay dos
   * acercamientos y un alejamiento: demasiado. Ahora la imagen se va, la
   * cámara salta y la imagen vuelve, en la mitad y la mitad de estos
   * fotogramas.
   */
  corte: 12,
  /** Alejamiento al plano general, con los dos estados ya cambiados. */
  regreso: 22,
  /** Plano general final; los últimos 10 son el fundido al cierre. */
  cola: 26,
  /** El cursor aparece tantos fotogramas antes de cada clic. */
  anticipacion: 14,
  /** El pulso verde que confirma el clic. */
  pulso: 10,
};

/** Plano 6: el cierre. */
export const CIERRE = {
  /** Aparición del logotipo. */
  logo: 20,
  /** La frase entra después del logotipo. */
  frase: 16,
  /** Fundido final, nunca a negro: al verde oscuro de marca. */
  fundido: 15,
};

/**
 * Los niveles de cámara. **1 = el portátil entero en el lienzo**, con la
 * captura a escala 1:1 (16 px de la aplicación son 16 px del vídeo). Al
 * acercarse, el texto de la aplicación crece con el nivel: a 2,1 un texto de
 * 16 px se ve a 34 px en un 1080p, que es lo que hace legible la aplicación en
 * pantalla grande. Era el problema de la hoja de contactos anterior.
 *
 * Todos los planos **abren en 1** y se acercan: un plano que empieza ya cerca
 * no deja ver dónde está. Los fotogramas en que ocurre cada acercamiento son
 * los de arriba (`FORMULARIO.espera`, `ENCAJE.viaje`, `DOBLE.viaje`…).
 *
 * El mínimo para que la pantalla cubra el lienzo entero y no se vea fondo por
 * los lados es 1920/ancho de la captura: **1,6** en el portátil (1200 px) y
 * **2,23** en una mitad del plano doble (864 px). `comprobarCamara`
 * (anuncio/escenario/guion.ts) se niega a renderizar si un nivel se queda por
 * debajo de su mínimo.
 */
export const ZOOM = {
  /** Plano 2, el campo del título mientras se escribe. */
  titulo: 2.1,
  /** Plano 2, el área de detalles: más texto a la vista, un poco más atrás. */
  detalles: 1.9,
  /** Plano 2, la fila de modalidad. */
  modalidad: 2.0,
  /** Plano 2, las casillas de habilidades, que es lo más pequeño del plano. */
  habilidades: 2.3,
  /** Plano 3, la tarjeta de Lucía con la barra al 100 %. */
  encaje: 2.0,
  /**
   * Plano 4: **sin zoom, a propósito**. Este plano no va de leer la pantalla
   * sino del color que la rodea, y acercarse dejaría fuera el degradado de
   * sector, que es justo lo que cambia. Lo que hay que leer —el nombre del
   * sector— va en la micro-etiqueta de abajo, a 36 px.
   */
  sectores: 1,
  /** Plano 5, cada mitad a lienzo completo (mínimo 2,23). */
  mitad: 2.25,
};

/** Lo que dura cada transición entre planos (fundido cruzado, sin destellos). */
export const TRANSICIONES = {
  /** Fundido del fondo de un plano al siguiente. */
  fondo: 12,
  /** Entrada y salida del contenido (portátil, pantallas, textos). */
  contenido: 10,
};

/** Los rótulos de los planos 2 a 5. */
export const ROTULOS = {
  /** Desde que empieza el plano hasta que aparece el rótulo. */
  retraso: 8,
  entrada: 10,
  salida: 10,
};

/** El clic que dibuja el cursor: se encoge y vuelve. */
export const CLIC = { duracion: 6, encogido: 0.85 };

// ───────────────────────────────────────────────────────────────────────────

export type NombrePlano = keyof typeof PLANOS;

const ORDEN = Object.keys(PLANOS) as NombrePlano[];

/** Primer y último fotograma (sin incluir) de un plano. */
export function tramoDe(plano: NombrePlano): { desde: number; hasta: number } {
  const i = ORDEN.indexOf(plano);
  return { desde: PLANOS[plano], hasta: i + 1 < ORDEN.length ? PLANOS[ORDEN[i + 1]] : TOTAL };
}

/** Qué plano toca en un fotograma. */
export function planoDe(fotograma: number): NombrePlano {
  let actual: NombrePlano = ORDEN[0];
  for (const nombre of ORDEN) if (fotograma >= PLANOS[nombre]) actual = nombre;
  return actual;
}

/** Los tramos del plano doble, en orden y en fotogramas absolutos. */
export function marcasDelPlanoDoble() {
  const { desde } = tramoDe("doble");
  const vaIzquierda = desde + DOBLE.espera;
  const estaIzquierda = vaIzquierda + DOBLE.viaje;
  const clicFormador = estaIzquierda + DOBLE.asiento;
  /** Empieza el fundido de salida de la mitad izquierda. */
  const empiezaCorte = clicFormador + DOBLE.sostenidoIzquierda;
  /** El salto de cámara, a oscuras, en mitad del fundido. */
  const corte = empiezaCorte + DOBLE.corte / 2;
  /** La mitad derecha ya está del todo. */
  const estaDerecha = empiezaCorte + DOBLE.corte;
  const clicEmpresa = estaDerecha + DOBLE.asiento;
  const retrocede = clicEmpresa + DOBLE.sostenidoDerecha;
  const planoGeneral = retrocede + DOBLE.regreso;
  return {
    vaIzquierda,
    estaIzquierda,
    clicFormador,
    empiezaCorte,
    corte,
    estaDerecha,
    clicEmpresa,
    retrocede,
    planoGeneral,
  };
}

/**
 * Comprueba que los tiempos cuadran. Se llama antes de renderizar: más vale
 * un mensaje claro aquí que un vídeo de 901 fotogramas o un plano que corta
 * a mitad de una frase.
 */
export function comprobarTiempos(): void {
  const fallos: string[] = [];

  for (const nombre of ORDEN) {
    const { desde, hasta } = tramoDe(nombre);
    if (hasta <= desde) fallos.push(`El plano "${nombre}" no dura nada (${desde} → ${hasta}).`);
  }

  const apertura = tramoDe("apertura");
  const sumaFrases = APERTURA.frases.reduce((a, b) => a + b, 0);
  if (sumaFrases !== apertura.hasta - apertura.desde) {
    fallos.push(
      `APERTURA.frases suma ${sumaFrases} fotogramas y el plano de apertura dura ` +
        `${apertura.hasta - apertura.desde}. Han de ser iguales.`,
    );
  }

  const formulario = tramoDe("formulario");
  const sumaFormulario =
    FORMULARIO.quieto +
    FORMULARIO.acercamiento +
    FORMULARIO.titulo +
    FORMULARIO.detalles +
    FORMULARIO.modalidad +
    FORMULARIO.habilidad * 3;
  if (sumaFormulario > formulario.hasta - formulario.desde) {
    fallos.push(
      `El plano del formulario necesita ${sumaFormulario} fotogramas y solo tiene ` +
        `${formulario.hasta - formulario.desde}.`,
    );
  }

  const encaje = tramoDe("encaje");
  const sumaEncaje = ENCAJE.espera + ENCAJE.viaje;
  if (sumaEncaje > encaje.hasta - encaje.desde) {
    fallos.push(
      `El acercamiento del plano del encaje necesita ${sumaEncaje} fotogramas y el ` +
        `plano solo tiene ${encaje.hasta - encaje.desde}.`,
    );
  }

  const sectores = tramoDe("sectores");
  const sumaSectores = SECTORES.sostenido * 4 + SECTORES.salto * 3 + SECTORES.cola;
  if (sumaSectores !== sectores.hasta - sectores.desde) {
    fallos.push(
      `Los cuatro sectores ocupan ${sumaSectores} fotogramas y el plano dura ` +
        `${sectores.hasta - sectores.desde}. Han de ser iguales.`,
    );
  }

  const doble = tramoDe("doble");
  const sumaDoble =
    DOBLE.espera +
    DOBLE.viaje +
    DOBLE.asiento * 2 +
    DOBLE.sostenidoIzquierda +
    DOBLE.corte +
    DOBLE.sostenidoDerecha +
    DOBLE.regreso +
    DOBLE.cola;
  if (sumaDoble !== doble.hasta - doble.desde) {
    fallos.push(
      `Los tramos de la pantalla doble suman ${sumaDoble} fotogramas y el plano dura ` +
        `${doble.hasta - doble.desde}. Han de ser iguales: en este plano no sobra ninguno.`,
    );
  }
  if (DOBLE.anticipacion > DOBLE.viaje + DOBLE.asiento) {
    fallos.push(
      `DOBLE.anticipacion (${DOBLE.anticipacion}) hace aparecer el cursor antes de que la ` +
        `cámara empiece a encuadrar esa mitad (${DOBLE.viaje + DOBLE.asiento}).`,
    );
  }
  if (DOBLE.corte % 2 !== 0) {
    fallos.push(`DOBLE.corte (${DOBLE.corte}) tiene que ser par: el salto cae en su mitad.`);
  }

  if (fallos.length > 0) {
    throw new Error(`Los tiempos de anuncio/escenario/tiempos.ts no cuadran:\n  - ${fallos.join("\n  - ")}`);
  }
}
