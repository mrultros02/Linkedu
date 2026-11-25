// De número de fotograma a lo que se ve en ese fotograma.
//
// Es una **función pura**: el mismo número da siempre exactamente la misma
// imagen. No hay animaciones CSS, ni temporizadores, ni aleatoriedad, y por eso
// el vídeo se puede volver a renderizar entero con un comando y salir idéntico.
//
// Junta tres cosas y no decide ninguna por su cuenta:
//   - `tiempos.ts`  — cuándo pasa cada cosa (lo que se ajusta a la música);
//   - `medidas.ts`  — dónde y de qué color;
//   - `textos.ts`   — qué se lee;
//   - `capturas/planos.json` — qué capturas hay y dónde está cada objetivo,
//     medido en el DOM de la aplicación real.
import { readFileSync } from "node:fs";
import { join } from "node:path";

import {
  COLOR,
  CURSOR,
  FONDOS,
  MARCO,
  MITADES,
  PANTALLA,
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
  estilo: "rotulo" | "subrotulo" | "micro";
  opacidad: number;
  escala: number;
  y: number;
};

export type Estado = {
  fotograma: number;
  /** Fondo de este fotograma y, si está en medio de un fundido, el anterior. */
  fondo: string;
  fondoPrevio: string | null;
  mezcla: number;
  /** Opacidad de todo lo que no es el fondo (entradas y salidas de plano). */
  opacidad: number;
  portatil: { imagen: string; desplazamientoY: number; escala: number } | null;
  mitades:
    | { imagen: string; etiqueta: string; rotulo: string; opacidadRotulo: number }[]
    | null;
  rotulos: Rotulo[];
  cierre: { logo: string; frase: string; escalaLogo: number; opacidadFrase: number } | null;
  cursor: { x: number; y: number; escala: number } | null;
  pulso: { x: number; y: number; progreso: number } | null;
  velo: { color: string; opacidad: number } | null;
};

// ───────────────────────────────────────────────────────────────────────────
// Matemáticas del movimiento: una sola curva en toda la pieza
// ───────────────────────────────────────────────────────────────────────────

/** easeInOutCubic. La misma para el cursor, los barridos y los fundidos: así
 *  el ritmo se nota de una sola mano. */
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
// Las capturas
// ───────────────────────────────────────────────────────────────────────────

type Punto = { x: number; y: number };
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
 * encuadre, y el cursor está aquí". El cursor y el encuadre **viajan hacia**
 * la clave durante los fotogramas anteriores, no después: así el puntero llega
 * justo cuando la casilla se marca, que es como se mueve una mano de verdad.
 */
type Clave = {
  fotograma: number;
  imagen: string;
  encuadreY: number;
  objetivo: Punto;
  clic: boolean;
  /** Fotogramas de viaje hasta esta clave. */
  viaje: number;
};

function claveEn(claves: Clave[], fotograma: number): number {
  let i = 0;
  for (let k = 0; k < claves.length; k++) if (fotograma >= claves[k].fotograma) i = k;
  return i;
}

/** Posición interpolada (cursor o encuadre) en un fotograma dado. */
function enCamino(claves: Clave[], fotograma: number): { objetivo: Punto; encuadreY: number } {
  const i = claveEn(claves, fotograma);
  const actual = claves[i];
  const siguiente = claves[i + 1];

  if (siguiente) {
    const empieza = siguiente.fotograma - siguiente.viaje;
    if (fotograma >= empieza) {
      const t = suavizar(avance(fotograma, empieza, siguiente.viaje));
      return {
        objetivo: {
          x: entre(actual.objetivo.x, siguiente.objetivo.x, t),
          y: entre(actual.objetivo.y, siguiente.objetivo.y, t),
        },
        encuadreY: entre(actual.encuadreY, siguiente.encuadreY, t),
      };
    }
  }
  return { objetivo: actual.objetivo, encuadreY: actual.encuadreY };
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

  const claves: Clave[] = [];
  let f = desde + T.FORMULARIO.espera;

  for (const tramo of plano.tramos) {
    const duracion = duraciones[tramo.nombre] ?? 0;
    const n = tramo.estados.length;
    tramo.estados.forEach((imagen, i) => {
      claves.push({
        fotograma: f + Math.round((i * duracion) / n),
        imagen,
        encuadreY: tramo.encuadreY,
        objetivo: tramo.objetivos[i] ?? tramo.objetivos[0],
        // Marcar una casilla y elegir una modalidad son clics; escribir, no.
        clic: tramo.nombre === "habilidades" || tramo.nombre === "modalidad",
        viaje: i === 0 ? T.FORMULARIO.salto : Math.min(T.FORMULARIO.salto, Math.round(duracion / n)),
      });
    });
    f += duracion;
  }

  // La primera clave no viaja desde ningún sitio: ya está donde tiene que estar.
  claves[0].viaje = 0;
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
    clic: i > 0,
    viaje: T.SECTORES.salto,
  }));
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

/** De coordenadas de una captura a coordenadas del lienzo. */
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

export function construirPlan(capturas: Capturas): Estado[] {
  T.comprobarTiempos();

  const clavesFormulario = clavesDelFormulario(capturas);
  const clavesSectores = clavesDeSectores(capturas);
  const formador = capturas.planos.plano5Formador.tramos;
  const empresa = capturas.planos.plano5Empresa.tramos;

  const doble = T.tramoDe("doble");
  const clicFormador = doble.desde + T.DOBLE.espera;
  const clicEmpresa = clicFormador + T.DOBLE.entreClics;

  const plan: Estado[] = [];

  for (let f = 0; f < T.TOTAL; f++) {
    const plano = T.planoDe(f);
    const { desde, hasta } = T.tramoDe(plano);

    const estado: Estado = {
      fotograma: f,
      fondo: fondoDe(f),
      fondoPrevio: null,
      mezcla: 1,
      opacidad: opacidadDelPlano(f),
      portatil: null,
      mitades: null,
      rotulos: [],
      cierre: null,
      cursor: null,
      pulso: null,
      velo: null,
    };

    if (plano === "apertura") {
      let inicio = desde;
      for (let i = 0; i < T.APERTURA.frases.length; i++) {
        const fin = inicio + T.APERTURA.frases[i];
        if (f < fin) {
          const t = suavizar(avance(f, inicio, T.APERTURA.entrada));
          estado.rotulos.push({
            texto: Texto.APERTURA[i],
            estilo: "rotulo",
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
      estado.portatil = { imagen: clave.imagen, desplazamientoY: camino.encuadreY, escala: 1 };
      const punto = enLaPantalla(camino.objetivo, camino.encuadreY);
      estado.cursor = { ...punto, escala: escalaDeClic(clavesFormulario, f) };
      if (clave.clic && f - clave.fotograma < T.DOBLE.pulso) {
        estado.pulso = { ...punto, progreso: avance(f, clave.fotograma, T.DOBLE.pulso) };
      }
      estado.rotulos.push(rotuloDePlano(f, Texto.ROTULOS.formulario));
    }

    if (plano === "encaje") {
      const imagen = capturas.planos.plano3.tramos[0].estados[0];
      // Retroceso de cámara: entra un poco grande y se asienta.
      const t = suavizar(avance(f, desde, hasta - desde));
      estado.portatil = { imagen, desplazamientoY: 0, escala: entre(T.ENCAJE.acercamiento, 1, t) };
      estado.rotulos.push(rotuloDePlano(f, Texto.ROTULOS.encaje));
    }

    if (plano === "sectores") {
      const i = claveEn(clavesSectores, f);
      const clave = clavesSectores[i];
      const camino = enCamino(clavesSectores, f);
      estado.portatil = { imagen: clave.imagen, desplazamientoY: 0, escala: 1 };
      const punto = enLaPantalla(camino.objetivo, 0);
      estado.cursor = { ...punto, escala: escalaDeClic(clavesSectores, f) };
      if (clave.clic && f - clave.fotograma < T.DOBLE.pulso) {
        estado.pulso = { ...punto, progreso: avance(f, clave.fotograma, T.DOBLE.pulso) };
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
      const izquierdaCambiada = f >= clicFormador;
      const derechaCambiada = f >= clicEmpresa;
      const tramoIzq = izquierdaCambiada ? formador[1] : formador[0];
      const tramoDer = derechaCambiada ? empresa[1] : empresa[0];

      estado.mitades = [
        {
          imagen: tramoIzq.estados[0],
          etiqueta: Texto.DOBLE.etiquetaIzquierda,
          rotulo: Texto.DOBLE.rotuloIzquierda,
          opacidadRotulo: suavizar(avance(f, clicFormador, T.ROTULOS.entrada)),
        },
        {
          imagen: tramoDer.estados[0],
          etiqueta: Texto.DOBLE.etiquetaDerecha,
          rotulo: Texto.DOBLE.rotuloDerecha,
          opacidadRotulo: suavizar(avance(f, clicEmpresa, T.ROTULOS.entrada)),
        },
      ];

      // Un cursor por lado y solo mientras actúa: son dos personas distintas,
      // no una sola moviéndose de una pantalla a la otra.
      const lados = [
        { clic: clicFormador, punto: formador[0].objetivos[0], centro: MITADES.centros[0] },
        { clic: clicEmpresa, punto: empresa[0].objetivos[0], centro: MITADES.centros[1] },
      ];
      for (const lado of lados) {
        const aparece = lado.clic - T.DOBLE.anticipacion;
        const desaparece = lado.clic + T.DOBLE.pulso;
        if (f >= aparece && f < desaparece) {
          const x = lado.centro - MITADES.ancho / 2 + lado.punto.x;
          const y = MITADES.y + lado.punto.y;
          const t = avance(f, lado.clic, T.CLIC.duracion);
          const v = f < lado.clic ? 1 : t < 0.5 ? t * 2 : (1 - t) * 2;
          estado.cursor = { x, y, escala: f < lado.clic ? 1 : entre(1, T.CLIC.encogido, v) };
          if (f >= lado.clic) {
            estado.pulso = { x, y, progreso: avance(f, lado.clic, T.DOBLE.pulso) };
          }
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
    TEXTOS,
    CURSOR,
    COLOR,
    lienzo: { ancho: 1920, alto: 1080 },
  };
}
