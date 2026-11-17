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
