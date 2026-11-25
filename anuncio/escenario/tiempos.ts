// TODOS los tiempos del anuncio, en fotogramas. Es el único archivo que hay
// que tocar para ajustar el ritmo a la música: ni las medidas, ni los textos,
// ni el código de render repiten un solo número de aquí.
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

/** Plano 1: tres cortes secos, cada uno un poco más largo que el anterior. */
export const APERTURA = {
  /** Fotogramas de cada frase. Han de sumar la duración del plano (150). */
  frases: [45, 50, 55],
  /** Aparición del texto: de 0,92 a 1 de tamaño y de 0 a 1 de opacidad. */
  entrada: 6,
};

/** Plano 2: el formulario, tramo a tramo. */
export const FORMULARIO = {
  /** Quieto al entrar, antes de que empiece a escribir. */
  espera: 10,
  /** Fotogramas del tramo "el título, letra a letra" (30 estados). */
  titulo: 86,
  /** Fotogramas del tramo "los detalles" (8 estados). */
  detalles: 24,
  /** Fotogramas del tramo "la modalidad" (1 estado). */
  modalidad: 10,
  /** Fotogramas de cada habilidad marcada (3 estados). */
  habilidad: 14,
  /** Desplazamiento de la imagen y viaje del cursor al cambiar de tramo. */
  salto: 12,
};

/** Plano 3: el encaje al 100 %, con un retroceso de cámara muy lento. */
export const ENCAJE = {
  /** Tamaño al entrar; termina en 1. Es un retroceso, no un zoom. */
  acercamiento: 1.04,
};

/** Plano 4: los cuatro sectores. */
export const SECTORES = {
  /** Cada sector quieto en pantalla. */
  sostenido: 30,
  /** Cambio de un sector al siguiente: clic, fundido de fondo y de pantalla. */
  salto: 15,
  /** El último sector aguanta esto de más, para cerrar el plano sin prisa. */
  cola: 15,
};

/** Plano 5: la pantalla doble. */
export const DOBLE = {
  /** Las dos mitades quietas antes de que pase nada. */
  espera: 38,
  /** El cursor aparece tantos fotogramas antes de cada clic. */
  anticipacion: 20,
  /** Entre el clic del formador y el de la empresa. */
  entreClics: 55,
  /** El pulso verde que confirma el clic. */
  pulso: 10,
  /** Las dos mitades quietas al final, con el estado ya cambiado. */
  descanso: 40,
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
    FORMULARIO.espera +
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

  const sectores = tramoDe("sectores");
  const sumaSectores = SECTORES.sostenido * 4 + SECTORES.salto * 3 + SECTORES.cola;
  if (sumaSectores !== sectores.hasta - sectores.desde) {
    fallos.push(
      `Los cuatro sectores ocupan ${sumaSectores} fotogramas y el plano dura ` +
        `${sectores.hasta - sectores.desde}. Han de ser iguales.`,
    );
  }

  const doble = tramoDe("doble");
  const sumaDoble = DOBLE.espera + DOBLE.entreClics + DOBLE.descanso;
  if (sumaDoble > doble.hasta - doble.desde) {
    fallos.push(
      `La pantalla doble necesita ${sumaDoble} fotogramas y solo tiene ` +
        `${doble.hasta - doble.desde}.`,
    );
  }

  if (fallos.length > 0) {
    throw new Error(`Los tiempos de anuncio/escenario/tiempos.ts no cuadran:\n  - ${fallos.join("\n  - ")}`);
  }
}
