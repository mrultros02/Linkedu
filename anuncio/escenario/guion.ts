// De número de fotograma a lo que se ve en ese fotograma.
//
// Es una **función pura**: el mismo número da siempre exactamente la misma
// imagen. No hay animaciones CSS, ni temporizadores, ni aleatoriedad, y por eso
// el vídeo se puede volver a renderizar entero con un comando y salir idéntico.
//
// Junta cuatro cosas y no decide ninguna por su cuenta:
//   - `tiempos.ts`  — cuándo pasa cada cosa y a qué nivel se acerca la cámara
//                     (lo que se ajusta a la música);
//   - `medidas.ts`  — dónde y de qué color;
//   - `textos.ts`   — qué se lee;
//   - `capturas/planos.json` — qué capturas hay y dónde está cada objetivo,
//     medido en el DOM de la aplicación real. De ahí salen también los puntos
//     a los que mira la cámara.
import { readFileSync } from "node:fs";
import { join } from "node:path";

import {
  COLOR,
  CURSOR,
  FONDOS,
  LIENZO,
  MARCO,
  MITADES,
  PANTALLA,
  PULSO,
  SCRIM,
  SECTORES,
  SEPARADOR,
  TEXTOS,
} from "./medidas";
import * as T from "./tiempos";
import * as Texto from "./textos";

// ───────────────────────────────────────────────────────────────────────────
// Lo que entiende el escenario
// ───────────────────────────────────────────────────────────────────────────

export type Rotulo = {
  texto: string;
  estilo: "apertura" | "rotulo" | "subrotulo" | "micro";
  opacidad: number;
  escala: number;
  y: number;
};

/**
 * La cámara. `zoom` es el nivel (1 = el plató tal y como lo coloca
 * `medidas.ts`) y `tx`/`ty` el desplazamiento que hay que aplicar **antes** de
 * escalar: un punto p del plató acaba en `t + zoom · p`. A zoom 1 con el foco
 * en el centro del lienzo, `tx` y `ty` son 0 y la transformación es la
 * identidad, así que los planos que no se acercan se ven exactamente igual que
 * antes de que existiera la cámara.
 */
export type Camara = { zoom: number; tx: number; ty: number };

export type Estado = {
  fotograma: number;
  /** Fondo de este fotograma y, si está en medio de un fundido, el anterior. */
  fondo: string;
  fondoPrevio: string | null;
  mezcla: number;
  /** Opacidad de todo lo que no es el fondo (entradas y salidas de plano). */
  opacidad: number;
  camara: Camara;
  /** Bandas de arriba y abajo, cada una solo si hay un texto suyo. */
  scrim: { arriba: number; abajo: number };
  portatil: { imagen: string; desplazamientoY: number } | null;
  mitades:
    | {
        imagen: string;
        etiqueta: string;
        rotulo: string;
        /** La etiqueta de quién es quién solo hace falta mientras se ven las
         *  dos pantallas: se va con el acercamiento. */
        opacidadEtiqueta: number;
        opacidadRotulo: number;
        /** Lo que hay que mover los textos de esta mitad, que no se acercan
         *  con la cámara, para seguir cayendo sobre su pantalla. */
        desplazamientoX: number;
        /** Dónde cae el rótulo: debajo de su pantalla en plano general, en la
         *  banda de arriba con la cámara dentro de esta mitad. */
        rotuloY: number;
      }[]
    | null;
  rotulos: Rotulo[];
  cierre: { logo: string; frase: string; escalaLogo: number; opacidadFrase: number } | null;
  cursor: { x: number; y: number; escala: number } | null;
  pulso: { x: number; y: number; radio: number; opacidad: number } | null;
  velo: { color: string; opacidad: number } | null;
};

// ───────────────────────────────────────────────────────────────────────────
// Matemáticas del movimiento: una sola curva en toda la pieza
// ───────────────────────────────────────────────────────────────────────────

/** easeInOutCubic. La misma para el cursor, la cámara, los barridos y los
 *  fundidos: así el ritmo se nota de una sola mano. */
export function suavizar(t: number): number {
  const x = Math.min(Math.max(t, 0), 1);
  return x < 0.5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2;
}

function entre(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

/** Cuánto ha avanzado algo que empieza en `desde` y dura `duracion`. */
function avance(fotograma: number, desde: number, duracion: number): number {
  if (duracion <= 0) return 1;
  return Math.min(Math.max((fotograma - desde) / duracion, 0), 1);
}

// ───────────────────────────────────────────────────────────────────────────
// La cámara
// ───────────────────────────────────────────────────────────────────────────

type Punto = { x: number; y: number };
type Rectangulo = { x: number; y: number; ancho: number; alto: number };

const CENTRO: Punto = { x: LIENZO.ancho / 2, y: LIENZO.alto / 2 };

/** La pantalla del portátil como rectángulo, que es el límite de los planos 2 y 3. */
const RECTANGULO_PANTALLA: Rectangulo = {
  x: PANTALLA.x,
  y: PANTALLA.y,
  ancho: PANTALLA.ancho,
  alto: PANTALLA.alto,
};

/** Una mitad del plano doble como rectángulo. */
function rectanguloMitad(i: number): Rectangulo {
  return {
    x: MITADES.centros[i] - MITADES.ancho / 2,
    y: MITADES.y,
    ancho: MITADES.ancho,
    alto: MITADES.alto,
  };
}

function acotar(v: number, min: number, max: number): number {
  return Math.min(Math.max(v, min), max);
}

/**
 * Cuánto está puesta la banda a ese nivel de cámara. Es función **solo del
 * nivel**, no del fotograma, para que el encuadre se pueda calcular clave a
 * clave y luego interpolar sin que nada se persiga a sí mismo.
 */
function veloDeZoom(zoom: number): number {
  return suavizar(avance(zoom, 1, SCRIM.zoomPleno - 1));
}

/**
 * Dónde cae el centro del encuadre. Con la banda puesta, la cámara **no
 * centra el motivo en el lienzo sino en lo que la banda deja libre**: así el
 * canto de la banda se come el borde de arriba de la pantalla (la barra
 * superior, la miga de pan) en vez de partir por la mitad el titular que viene
 * justo debajo. Sin banda, el centro es el del lienzo y la cámara no se entera
 * de que esto existe.
 */
function centroDelEncuadre(zoom: number): number {
  return (SCRIM.alto * veloDeZoom(zoom) + LIENZO.alto) / 2;
}

/**
 * La cámara que deja `foco` en el centro del encuadre al nivel `zoom`.
 *
 * Si se le da un `limite`, **acota la traslación** para que a ese nivel no se
 * vea nada fuera de él: ni fondo por los lados ni bisel por abajo. Se acota la
 * traslación y no el foco porque es la traslación la que decide de verdad qué
 * entra en el lienzo, y porque el centro del encuadre ya no es el del lienzo.
 * Si a ese nivel el límite no da para llenar el lienzo en un eje (por ejemplo
 * al principio de un acercamiento), ese eje se deja como esté: encerrar un
 * rectángulo que no llena el lienzo solo conseguiría dar un salto.
 *
 * Esto es lo que hace que la tercera casilla de habilidades, que cae muy a la
 * izquierda de la pantalla, no se lleve la cámara fuera de la captura: se
 * encuadra lo más a la izquierda que se puede y el cursor queda a la izquierda
 * del centro, que es exactamente lo que haría una cámara de verdad.
 */
function encuadrar(foco: Punto, zoom: number, limite?: Rectangulo): Camara {
  let tx = CENTRO.x - zoom * foco.x;
  let ty = centroDelEncuadre(zoom) - zoom * foco.y;

  if (limite) {
    const minX = LIENZO.ancho - zoom * (limite.x + limite.ancho);
    const maxX = -zoom * limite.x;
    if (minX <= maxX) tx = acotar(tx, minX, maxX);
    const minY = LIENZO.alto - zoom * (limite.y + limite.alto);
    const maxY = -zoom * limite.y;
    if (minY <= maxY) ty = acotar(ty, minY, maxY);
  }

  return { zoom, tx, ty };
}

/** Dónde acaba un punto del plató después de aplicar la cámara. */
function conCamara(punto: Punto, camara: Camara): Punto {
  return { x: camara.tx + camara.zoom * punto.x, y: camara.ty + camara.zoom * punto.y };
}

/** La cámara quieta: el plató tal y como lo coloca `medidas.ts`. */
const PLANO_GENERAL: Camara = encuadrar(CENTRO, 1);

/**
 * El objetivo de un destino. A nivel 1 **siempre es el centro del lienzo**:
 * así un acercamiento sale de la composición aprobada en vez de empezar ya
 * movido.
 */
function objetivoDe(objetivo: Punto, zoom: number): Punto {
  return zoom === 1 ? CENTRO : objetivo;
}

// ───────────────────────────────────────────────────────────────────────────
// Las capturas
// ───────────────────────────────────────────────────────────────────────────

type Tramo = { nombre: string; estados: string[]; encuadreY: number; objetivos: Punto[] };
type PlanoCapturado = { pagina: string; ancho: number; alto: number; tramos: Tramo[] };

export type Capturas = { tomadoEl: string; planos: Record<string, PlanoCapturado> };

export function leerCapturas(): Capturas {
  const ruta = join(__dirname, "..", "capturas", "planos.json");
  return JSON.parse(readFileSync(ruta, "utf8")) as Capturas;
}

// ───────────────────────────────────────────────────────────────────────────
// Claves: un estado de la aplicación que entra en pantalla en un fotograma
// ───────────────────────────────────────────────────────────────────────────

/**
 * Cada clave es "a partir de este fotograma se ve esta imagen, con este
 * encuadre, el cursor está aquí y la cámara a este nivel". El cursor, el
 * encuadre y la cámara **viajan hacia** la clave durante los fotogramas
 * anteriores, no después: así el puntero llega justo cuando la casilla se
 * marca, que es como se mueve una mano de verdad.
 */
type Clave = {
  fotograma: number;
  imagen: string;
  encuadreY: number;
  objetivo: Punto;
  /** Nivel de cámara de esta clave (`ZOOM` en `tiempos.ts`). */
  zoom: number;
  clic: boolean;
  /** Fotogramas de viaje hasta esta clave. */
  viaje: number;
};

function claveEn(claves: Clave[], fotograma: number): number {
  let i = 0;
  for (let k = 0; k < claves.length; k++) if (fotograma >= claves[k].fotograma) i = k;
  return i;
}

/** Posición interpolada (cursor, encuadre y cámara) en un fotograma dado. */
function enCamino(
  claves: Clave[],
  fotograma: number,
): { objetivo: Punto; encuadreY: number; camara: Camara } {
  const i = claveEn(claves, fotograma);
  const actual = claves[i];
  const siguiente = claves[i + 1];

  const camaraDe = (clave: Clave) =>
    encuadrar(
      objetivoDe(enLaPantalla(clave.objetivo, clave.encuadreY), clave.zoom),
      clave.zoom,
      RECTANGULO_PANTALLA,
    );

  if (siguiente) {
    const empieza = siguiente.fotograma - siguiente.viaje;
    if (fotograma >= empieza) {
      const t = suavizar(avance(fotograma, empieza, siguiente.viaje));
      const a = camaraDe(actual);
      const b = camaraDe(siguiente);
      return {
        objetivo: {
          x: entre(actual.objetivo.x, siguiente.objetivo.x, t),
          y: entre(actual.objetivo.y, siguiente.objetivo.y, t),
        },
        encuadreY: entre(actual.encuadreY, siguiente.encuadreY, t),
        camara: {
          zoom: entre(a.zoom, b.zoom, t),
          tx: entre(a.tx, b.tx, t),
          ty: entre(a.ty, b.ty, t),
        },
      };
    }
  }
  return { objetivo: actual.objetivo, encuadreY: actual.encuadreY, camara: camaraDe(actual) };
}

/** El encogido del puntero al pulsar. */
function escalaDeClic(claves: Clave[], fotograma: number): number {
  const i = claveEn(claves, fotograma);
  if (!claves[i].clic) return 1;
  const t = avance(fotograma, claves[i].fotograma, T.CLIC.duracion);
  if (t >= 1) return 1;
  // Baja y vuelve.
  const v = t < 0.5 ? t * 2 : (1 - t) * 2;
  return entre(1, T.CLIC.encogido, v);
}

// ───────────────────────────────────────────────────────────────────────────
// Plano 2 — el formulario
// ───────────────────────────────────────────────────────────────────────────

function clavesDelFormulario(capturas: Capturas): Clave[] {
  const { desde } = T.tramoDe("formulario");
  const plano = capturas.planos.plano2;
  const duraciones: Record<string, number> = {
    titulo: T.FORMULARIO.titulo,
    detalles: T.FORMULARIO.detalles,
    modalidad: T.FORMULARIO.modalidad,
    habilidades: T.FORMULARIO.habilidad * 3,
  };
  const zooms: Record<string, number> = {
    titulo: T.ZOOM.titulo,
    detalles: T.ZOOM.detalles,
    modalidad: T.ZOOM.modalidad,
    habilidades: T.ZOOM.habilidades,
  };

  const claves: Clave[] = [];
  let f = desde + T.FORMULARIO.quieto + T.FORMULARIO.acercamiento;

  for (const tramo of plano.tramos) {
    const duracion = duraciones[tramo.nombre] ?? 0;
    const n = tramo.estados.length;
    tramo.estados.forEach((imagen, i) => {
      claves.push({
        fotograma: f + Math.round((i * duracion) / n),
        imagen,
        encuadreY: tramo.encuadreY,
        objetivo: tramo.objetivos[i] ?? tramo.objetivos[0],
        zoom: zooms[tramo.nombre] ?? 1,
        // Marcar una casilla y elegir una modalidad son clics; escribir, no.
        clic: tramo.nombre === "habilidades" || tramo.nombre === "modalidad",
        viaje: i === 0 ? T.FORMULARIO.salto : Math.min(T.FORMULARIO.salto, Math.round(duracion / n)),
      });
    });
    f += duracion;
  }

  // El plano abre con el portátil entero, aguanta `quieto` ahí y después se
  // acerca: la primera clave es la misma imagen con la cámara todavía atrás.
  claves.unshift({ ...claves[0], fotograma: desde, zoom: 1, clic: false, viaje: 0 });
  claves[1].viaje = T.FORMULARIO.acercamiento;
  return claves;
}

// ───────────────────────────────────────────────────────────────────────────
// Plano 4 — los cuatro sectores
// ───────────────────────────────────────────────────────────────────────────

function clavesDeSectores(capturas: Capturas): Clave[] {
  const { desde } = T.tramoDe("sectores");
  const tramo = capturas.planos.plano4.tramos[0];

  return tramo.estados.map((imagen, i) => ({
    fotograma: desde + i * (T.SECTORES.sostenido + T.SECTORES.salto),
    imagen,
    encuadreY: 0,
    objetivo: tramo.objetivos[i] ?? tramo.objetivos[0],
    // Este plano no se acerca: va del color que rodea al portátil.
    zoom: T.ZOOM.sectores,
    clic: i > 0,
    viaje: T.SECTORES.salto,
  }));
}

// ───────────────────────────────────────────────────────────────────────────
// Plano 5 — la cámara de la pantalla doble
// ───────────────────────────────────────────────────────────────────────────

/**
 * De plano general a la mitad izquierda, cruce a la derecha y vuelta al plano
 * general. El cruce **retrocede** hasta `ZOOM.transito` por el camino: a nivel
 * de mitad, ir en línea recta de un centro al otro deja ocho fotogramas en los
 * que el lienzo entero es el hueco entre las dos pantallas.
 */
/**
 * Dónde está la cámara en el plano doble. Decide dónde va el rótulo de cada
 * mitad, cuándo entra y si hace falta la banda.
 */
type Encuadre = 0 | 1 | "general" | "acercamiento" | "alejamiento";

function encuadreDelPlanoDoble(fotograma: number): Encuadre {
  const m = T.marcasDelPlanoDoble();
  if (fotograma < m.vaIzquierda) return "general";
  if (fotograma < m.estaIzquierda) return "acercamiento";
  // El corte: hasta su mitad se sigue viendo la izquierda, después la derecha.
  if (fotograma < m.corte) return 0;
  if (fotograma < m.retrocede) return 1;
  if (fotograma < m.planoGeneral) return "alejamiento";
  return "general";
}

/** Una mitad encuadrada a lienzo completo. */
function camaraDeMitad(i: number): Camara {
  const r = rectanguloMitad(i);
  return encuadrar({ x: r.x + r.ancho / 2, y: r.y + r.alto / 2 }, T.ZOOM.mitad, r);
}

/**
 * De plano general a la mitad izquierda, **corte seco** a la derecha y vuelta
 * al plano general. El paso de una mitad a la otra no es un movimiento de
 * cámara: la imagen se va, la cámara salta y la imagen vuelve
 * (`opacidadDelCorte`). En seis segundos ya hay un acercamiento y un
 * alejamiento; un tercer desplazamiento sobraba.
 */
function camaraDelPlanoDoble(fotograma: number): Camara {
  const m = T.marcasDelPlanoDoble();

  const viaje = (a: Camara, b: Camara, t: number): Camara => ({
    zoom: entre(a.zoom, b.zoom, t),
    tx: entre(a.tx, b.tx, t),
    ty: entre(a.ty, b.ty, t),
  });

  const izquierda = camaraDeMitad(0);
  const derecha = camaraDeMitad(1);

  if (fotograma < m.vaIzquierda) return PLANO_GENERAL;
  if (fotograma < m.estaIzquierda) {
    const t = suavizar(avance(fotograma, m.vaIzquierda, T.DOBLE.viaje));
    return viaje(PLANO_GENERAL, izquierda, t);
  }
  if (fotograma < m.corte) return izquierda;
  if (fotograma < m.retrocede) return derecha;
  if (fotograma < m.planoGeneral) {
    const t = suavizar(avance(fotograma, m.retrocede, T.DOBLE.regreso));
    return viaje(derecha, PLANO_GENERAL, t);
  }
  return PLANO_GENERAL;
}

/**
 * El fundido corto del corte: la imagen baja a cero justo cuando la cámara
 * salta y vuelve a subir. Fuera del corte vale 1 y no hace nada.
 */
function opacidadDelCorte(fotograma: number): number {
  const m = T.marcasDelPlanoDoble();
  if (fotograma < m.empiezaCorte || fotograma >= m.estaDerecha) return 1;
  const t = avance(fotograma, m.empiezaCorte, T.DOBLE.corte);
  return suavizar(Math.abs(2 * t - 1));
}

// ───────────────────────────────────────────────────────────────────────────
// El fondo, con sus fundidos
// ───────────────────────────────────────────────────────────────────────────

function fondoDe(fotograma: number): string {
  const plano = T.planoDe(fotograma);

  if (plano === "apertura") {
    const { desde } = T.tramoDe("apertura");
    let f = desde;
    for (let i = 0; i < T.APERTURA.frases.length; i++) {
      f += T.APERTURA.frases[i];
      if (fotograma < f) return FONDOS.apertura[i];
    }
    return FONDOS.apertura[FONDOS.apertura.length - 1];
  }

  if (plano === "sectores") {
    const { desde } = T.tramoDe("sectores");
    const paso = T.SECTORES.sostenido + T.SECTORES.salto;
    const i = Math.min(Math.floor((fotograma - desde) / paso), SECTORES.length - 1);
    return FONDOS.sector(SECTORES[i].color);
  }

  if (plano === "cierre") return FONDOS.cierre;
  return FONDOS.escenario;
}

/** Los cortes del plano 1 son secos a propósito; todo lo demás funde. */
function fondoFunde(fotograma: number): boolean {
  return T.planoDe(fotograma) !== "apertura" || T.planoDe(fotograma - 1) !== "apertura";
}

// ───────────────────────────────────────────────────────────────────────────
// El plan entero
// ───────────────────────────────────────────────────────────────────────────

/** De coordenadas de una captura a coordenadas del plató. */
function enLaPantalla(punto: Punto, encuadreY: number): Punto {
  return { x: PANTALLA.x + punto.x, y: PANTALLA.y + punto.y - encuadreY };
}

function opacidadDelPlano(fotograma: number): number {
  const plano = T.planoDe(fotograma);
  const { desde, hasta } = T.tramoDe(plano);
  const ventana = T.TRANSICIONES.contenido;
  const entrada = desde === 0 ? 1 : suavizar(avance(fotograma, desde, ventana));
  const salida = hasta >= T.TOTAL ? 1 : suavizar(avance(hasta - 1 - fotograma, 0, ventana));
  return Math.min(entrada, salida);
}

function rotuloDePlano(fotograma: number, texto: string): Rotulo {
  const { desde, hasta } = T.tramoDe(T.planoDe(fotograma));
  const aparece = desde + T.ROTULOS.retraso;
  const entrada = suavizar(avance(fotograma, aparece, T.ROTULOS.entrada));
  const salida = suavizar(avance(hasta - 1 - fotograma, 0, T.ROTULOS.salida));
  return {
    texto,
    estilo: "subrotulo",
    opacidad: Math.min(entrada, salida),
    escala: entre(0.98, 1, entrada),
    y: TEXTOS.rotuloY,
  };
}

/**
 * Cuánto está puesta una banda: al compás del acercamiento, no del plano. A
 * nivel 1 no hay banda ninguna.
 */
function velo(camara: Camara): number {
  return veloDeZoom(camara.zoom);
}

/**
 * Comprueba que los niveles de cámara cuadran con la geometría. Un nivel por
 * debajo del mínimo deja ver fondo por los lados de una pantalla que debería
 * llenar el lienzo, y eso se lee como un fallo de encuadre, no como un plano.
 */
export function comprobarCamara(): void {
  const fallos: string[] = [];

  const minimo = (ancho: number, alto: number) =>
    Math.max(LIENZO.ancho / ancho, LIENZO.alto / alto);

  const minimoPantalla = minimo(PANTALLA.ancho, PANTALLA.alto);
  for (const [nombre, zoom] of [
    ["titulo", T.ZOOM.titulo],
    ["detalles", T.ZOOM.detalles],
    ["modalidad", T.ZOOM.modalidad],
    ["habilidades", T.ZOOM.habilidades],
    ["encaje", T.ZOOM.encaje],
  ] as const) {
    if (zoom < minimoPantalla) {
      fallos.push(
        `ZOOM.${nombre} es ${zoom} y la pantalla del portátil (${PANTALLA.ancho}×${PANTALLA.alto}) ` +
          `necesita al menos ${minimoPantalla.toFixed(2)} para llenar el lienzo.`,
      );
    }
  }

  const minimoMitad = minimo(MITADES.ancho, MITADES.alto);
  if (T.ZOOM.mitad < minimoMitad) {
    fallos.push(
      `ZOOM.mitad es ${T.ZOOM.mitad} y una mitad (${MITADES.ancho}×${MITADES.alto}) necesita al ` +
        `menos ${minimoMitad.toFixed(2)} para llenar el lienzo.`,
    );
  }
  if (T.ZOOM.sectores !== 1) {
    fallos.push(`ZOOM.sectores tiene que ser 1: el plano 4 no se acerca (ver tiempos.ts).`);
  }

  if (fallos.length > 0) {
    throw new Error(`Los niveles de cámara de anuncio/escenario/tiempos.ts no cuadran:\n  - ${fallos.join("\n  - ")}`);
  }
}

export function construirPlan(capturas: Capturas): Estado[] {
  T.comprobarTiempos();
  comprobarCamara();

  const clavesFormulario = clavesDelFormulario(capturas);
  const clavesSectores = clavesDeSectores(capturas);
  const formador = capturas.planos.plano5Formador.tramos;
  const empresa = capturas.planos.plano5Empresa.tramos;

  const marcas = T.marcasDelPlanoDoble();
  const { clicFormador, clicEmpresa } = marcas;

  const plan: Estado[] = [];

  for (let f = 0; f < T.TOTAL; f++) {
    const plano = T.planoDe(f);
    const { desde } = T.tramoDe(plano);

    const estado: Estado = {
      fotograma: f,
      fondo: fondoDe(f),
      fondoPrevio: null,
      mezcla: 1,
      opacidad: opacidadDelPlano(f),
      camara: PLANO_GENERAL,
      scrim: { arriba: 0, abajo: 0 },
      portatil: null,
      mitades: null,
      rotulos: [],
      cierre: null,
      cursor: null,
      pulso: null,
      velo: null,
    };

    /** Marca el clic: pulso verde en un punto del plató, a tamaño constante. */
    const pulsarEn = (punto: Punto, progreso: number) => {
      const enLienzo = conCamara(punto, estado.camara);
      estado.pulso = {
        x: enLienzo.x,
        y: enLienzo.y,
        radio: (PULSO.radio + PULSO.crecimiento * progreso) / estado.camara.zoom,
        opacidad: PULSO.opacidad * (1 - progreso),
      };
    };

    if (plano === "apertura") {
      let inicio = desde;
      for (let i = 0; i < T.APERTURA.frases.length; i++) {
        const fin = inicio + T.APERTURA.frases[i];
        if (f < fin) {
          const t = suavizar(avance(f, inicio, T.APERTURA.entrada));
          estado.rotulos.push({
            texto: Texto.APERTURA[i],
            // Solo el plano 1 usa este tamaño: ver TIPOGRAFIA en medidas.ts.
            estilo: "apertura",
            opacidad: t,
            escala: entre(0.92, 1, t),
            y: 0, // centrado en el lienzo
          });
          break;
        }
        inicio = fin;
      }
    }

    if (plano === "formulario") {
      const i = claveEn(clavesFormulario, f);
      const clave = clavesFormulario[i];
      const camino = enCamino(clavesFormulario, f);
      estado.camara = camino.camara;
      estado.portatil = { imagen: clave.imagen, desplazamientoY: camino.encuadreY };
      const punto = enLaPantalla(camino.objetivo, camino.encuadreY);
      const enLienzo = conCamara(punto, estado.camara);
      estado.cursor = {
        ...enLienzo,
        // El puntero no crece con la cámara (ver CURSOR en medidas.ts).
        escala: escalaDeClic(clavesFormulario, f) / estado.camara.zoom,
      };
      if (clave.clic && f - clave.fotograma < T.DOBLE.pulso) {
        pulsarEn(punto, avance(f, clave.fotograma, T.DOBLE.pulso));
      }
      estado.rotulos.push(rotuloDePlano(f, Texto.ROTULOS.formulario));
    }

    if (plano === "encaje") {
      const tramo = capturas.planos.plano3.tramos[0];
      // La cámara va del portátil entero a la tarjeta del 100 %, cuyo punto lo
      // midió `capturar.ts` en el DOM.
      const t = suavizar(avance(f, desde + T.ENCAJE.espera, T.ENCAJE.viaje));
      const destino = enLaPantalla(tramo.objetivos[0], tramo.encuadreY);
      estado.camara = encuadrar(
        { x: entre(CENTRO.x, destino.x, t), y: entre(CENTRO.y, destino.y, t) },
        entre(1, T.ZOOM.encaje, t),
        RECTANGULO_PANTALLA,
      );
      estado.portatil = { imagen: tramo.estados[0], desplazamientoY: tramo.encuadreY };
      estado.rotulos.push(rotuloDePlano(f, Texto.ROTULOS.encaje));
    }

    if (plano === "sectores") {
      const i = claveEn(clavesSectores, f);
      const clave = clavesSectores[i];
      const camino = enCamino(clavesSectores, f);
      estado.camara = camino.camara;
      estado.portatil = { imagen: clave.imagen, desplazamientoY: 0 };
      const punto = enLaPantalla(camino.objetivo, 0);
      const enLienzo = conCamara(punto, estado.camara);
      estado.cursor = {
        ...enLienzo,
        escala: escalaDeClic(clavesSectores, f) / estado.camara.zoom,
      };
      if (clave.clic && f - clave.fotograma < T.DOBLE.pulso) {
        pulsarEn(punto, avance(f, clave.fotograma, T.DOBLE.pulso));
      }
      estado.rotulos.push(rotuloDePlano(f, Texto.ROTULOS.sectores));
      // El nombre del sector, escrito: el color nunca va solo (guía, sección 8).
      estado.rotulos.push({
        texto: SECTORES[i].nombre,
        estilo: "micro",
        opacidad: suavizar(avance(f - clave.fotograma, 0, T.ROTULOS.entrada)),
        escala: 1,
        y: TEXTOS.etiquetaY,
      });
    }

    if (plano === "doble") {
      estado.camara = camaraDelPlanoDoble(f);
      estado.opacidad = Math.min(estado.opacidad, opacidadDelCorte(f));

      const izquierdaCambiada = f >= clicFormador;
      const derechaCambiada = f >= clicEmpresa;
      const tramoIzq = izquierdaCambiada ? formador[1] : formador[0];
      const tramoDer = derechaCambiada ? empresa[1] : empresa[0];

      // Los textos de cada mitad no se acercan con la cámara, así que se
      // mueven con ella: siguen cayendo sobre su pantalla, y el de la mitad
      // que no se está mirando se va del lienzo por su lado.
      const desplazamiento = (i: number) =>
        conCamara({ x: MITADES.centros[i], y: 0 }, estado.camara).x - CENTRO.x;

      // La etiqueta dice cuál de las dos pantallas es cuál: con una sola a la
      // vista ya no dice nada, así que se va con el acercamiento.
      const opacidadEtiqueta = 1 - velo(estado.camara);

      /**
       * El rótulo de una mitad entra **en cuanto la cámara termina de
       * encuadrarla**, no con el clic: a la izquierda al acabar el
       * acercamiento, a la derecha al caer el corte. Así la pantalla nunca se
       * queda encuadrada y muda esperando a que se pulse algo.
       *
       * Se va con la cámara, no de golpe: en el alejamiento se apaga al mismo
       * compás que la banda, que es la que lo sostiene.
       */
      const encuadre = encuadreDelPlanoDoble(f);
      const entradas = [marcas.estaIzquierda, marcas.corte];
      const textoDeMitad = (i: 0 | 1) => {
        const dentro = encuadre === i;
        const alejandose = encuadre === "alejamiento" && i === 1;
        if (!dentro && !alejandose) {
          return { rotuloY: TEXTOS.rotuloMitadY, opacidadRotulo: 0 };
        }
        return {
          rotuloY: TEXTOS.rotuloMitadAcercadoY,
          opacidadRotulo: Math.min(
            suavizar(avance(f, entradas[i], T.ROTULOS.entrada)),
            alejandose ? velo(estado.camara) : 1,
          ),
        };
      };

      estado.mitades = [
        {
          imagen: tramoIzq.estados[0],
          etiqueta: Texto.DOBLE.etiquetaIzquierda,
          rotulo: Texto.DOBLE.rotuloIzquierda,
          opacidadEtiqueta,
          desplazamientoX: desplazamiento(0),
          ...textoDeMitad(0),
        },
        {
          imagen: tramoDer.estados[0],
          etiqueta: Texto.DOBLE.etiquetaDerecha,
          rotulo: Texto.DOBLE.rotuloDerecha,
          opacidadEtiqueta,
          desplazamientoX: desplazamiento(1),
          ...textoDeMitad(1),
        },
      ];

      // Un cursor por lado y solo mientras actúa: son dos personas distintas,
      // no una sola moviéndose de una pantalla a la otra.
      const lados = [
        { clic: clicFormador, punto: formador[0].objetivos[0], mitad: 0 },
        { clic: clicEmpresa, punto: empresa[0].objetivos[0], mitad: 1 },
      ];
      for (const lado of lados) {
        const aparece = lado.clic - T.DOBLE.anticipacion;
        const desaparece = lado.clic + T.DOBLE.pulso;
        if (f >= aparece && f < desaparece) {
          const r = rectanguloMitad(lado.mitad);
          const punto = { x: r.x + lado.punto.x, y: r.y + lado.punto.y };
          const enLienzo = conCamara(punto, estado.camara);
          const t = avance(f, lado.clic, T.CLIC.duracion);
          const v = f < lado.clic ? 1 : t < 0.5 ? t * 2 : (1 - t) * 2;
          const encogido = f < lado.clic ? 1 : entre(1, T.CLIC.encogido, v);
          estado.cursor = { ...enLienzo, escala: encogido / estado.camara.zoom };
          if (f >= lado.clic) pulsarEn(punto, avance(f, lado.clic, T.DOBLE.pulso));
        }
      }
    }

    if (plano === "cierre") {
      const tLogo = suavizar(avance(f, desde, T.CIERRE.logo));
      estado.cierre = {
        logo: Texto.CIERRE.logo,
        frase: Texto.CIERRE.frase,
        escalaLogo: entre(0.94, 1, tLogo),
        opacidadFrase: suavizar(avance(f, desde + T.CIERRE.logo, T.CIERRE.frase)),
      };
      estado.opacidad = Math.min(estado.opacidad, tLogo);
      // Fundido final al verde oscuro de marca, nunca a negro.
      const cierra = avance(f, T.TOTAL - T.CIERRE.fundido, T.CIERRE.fundido);
      if (cierra > 0) estado.velo = { color: COLOR.brand800, opacidad: suavizar(cierra) };
    }

    // Cada banda, solo si hay un texto suyo que proteger, y siempre gobernada
    // por el nivel de cámara: así entra con el acercamiento y **se va con el
    // alejamiento**, en vez de desaparecer de golpe y dejar a la vista la línea
    // que estaba tapando. En el plano doble la banda es la de arriba; la de
    // abajo caería sobre la fila de botones de la tarjeta.
    const puesto = velo(estado.camara);
    const hayArriba =
      estado.mitades !== null || estado.rotulos.some((r) => r.estilo === "subrotulo");
    const hayAbajo = estado.rotulos.some((r) => r.estilo === "micro");
    estado.scrim = { arriba: hayArriba ? puesto : 0, abajo: hayAbajo ? puesto : 0 };

    plan.push(estado);
  }

  // Fundido del fondo: se aplica al final, cuando ya se sabe cuál es el de cada
  // fotograma. Los tres cortes del plano 1 se quedan secos.
  for (let f = 1; f < plan.length; f++) {
    if (plan[f].fondo === plan[f - 1].fondo || !fondoFunde(f)) continue;
    const anterior = plan[f - 1].fondo;
    for (let k = 0; k < T.TRANSICIONES.fondo && f + k < plan.length; k++) {
      if (plan[f + k].fondo !== plan[f].fondo) break;
      plan[f + k].fondoPrevio = anterior;
      plan[f + k].mezcla = suavizar((k + 1) / T.TRANSICIONES.fondo);
    }
  }

  return plan;
}

/** Datos fijos que el escenario necesita además del plan. */
export function ajustes() {
  return {
    PANTALLA,
    MARCO,
    MITADES,
    SEPARADOR,
    SCRIM,
    TEXTOS,
    CURSOR,
    PULSO,
    COLOR,
    lienzo: LIENZO,
  };
}
