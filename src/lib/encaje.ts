// Indicador de encaje (docs/producto.md): porcentaje de las habilidades que
// exige una empresa y que el profesional tiene. Se calcula al consultar, nunca
// se guarda, y es el MISMO cálculo para el feed y para la búsqueda: así el
// "encajas al 80 %" no puede contradecirse de una pantalla a otra.

export type HabilidadBasica = { id: string; nombre: string };

export type Encaje = {
  /** 0-100, o null si la búsqueda no exige ninguna habilidad. */
  porcentaje: number | null;
  coinciden: HabilidadBasica[];
  faltan: HabilidadBasica[];
};

export function calcularEncaje(
  exigidas: HabilidadBasica[],
  propias: HabilidadBasica[],
): Encaje {
  if (exigidas.length === 0) {
    return { porcentaje: null, coinciden: [], faltan: [] };
  }

  const idsPropias = new Set(propias.map((habilidad) => habilidad.id));
  const coinciden = exigidas.filter((habilidad) => idsPropias.has(habilidad.id));
  const faltan = exigidas.filter((habilidad) => !idsPropias.has(habilidad.id));

  return {
    porcentaje: Math.round((coinciden.length / exigidas.length) * 100),
    coinciden,
    faltan,
  };
}

/**
 * A partir de aquí, una búsqueda se considera "encaja contigo" y la interfaz
 * puede destacarla (docs/producto.md). Vive aquí, con el cálculo, y no en los
 * componentes: si el umbral se repitiera en cada pantalla, una acabaría
 * destacando lo que otra no.
 */
export const ENCAJE_DESTACADO = 50;

/**
 * ¿Este encaje llega al umbral para destacarse?
 *
 * Sin encaje (no hay sesión de profesional) o sin porcentaje (la búsqueda no
 * exige ninguna habilidad) la respuesta es **no**: en la duda no se destaca,
 * porque el verde solo puede significar "esto encaja contigo", nunca "esto no
 * se ha podido calcular".
 */
export function encajeDestacado(encaje: Encaje | null | undefined): boolean {
  return porcentajeDestacado(encaje?.porcentaje);
}

/** Lo mismo cuando solo se tiene el porcentaje suelto, sin el desglose. */
export function porcentajeDestacado(porcentaje: number | null | undefined): boolean {
  return porcentaje != null && porcentaje >= ENCAJE_DESTACADO;
}

/** Frase corta para la interfaz: "4 de 5 habilidades, te falta Terraform". */
export function resumenEncaje(encaje: Encaje): string | null {
  if (encaje.porcentaje === null) return null;

  const total = encaje.coinciden.length + encaje.faltan.length;
  const base = `${encaje.coinciden.length} de ${total} habilidades`;
  if (encaje.faltan.length === 0) return `${base}: cumples todas`;

  const nombres = encaje.faltan.map((habilidad) => habilidad.nombre);
  const falta = nombres.length === 1 ? `te falta ${nombres[0]}` : `te faltan ${nombres.join(", ")}`;
  return `${base}, ${falta}`;
}

/**
 * Orden de la búsqueda: "primero quien más encaja" (docs/producto.md). Vive
 * aquí, junto al cálculo, para que no haya dos criterios de orden distintos.
 * Sin habilidades exigidas no hay encaje y manda el alfabético, así la lista
 * no cambia de un refresco a otro.
 */
export function compararPorEncaje(
  a: { encaje: Encaje; nombre: string },
  b: { encaje: Encaje; nombre: string },
): number {
  const diferencia = (b.encaje.porcentaje ?? 0) - (a.encaje.porcentaje ?? 0);
  if (diferencia !== 0) return diferencia;
  return a.nombre.localeCompare(b.nombre, "es");
}
