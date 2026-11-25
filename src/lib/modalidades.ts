// Nombres de las modalidades para la interfaz. La modalidad la decide quien
// pone el curso o la búsqueda, nunca el formador: por eso solo aparece en
// cursos de empresa y en búsquedas publicadas (docs/producto.md).
/**
 * Las tres modalidades, en el orden en que se ofrecen. Vive aquí y no en el
 * esquema de Zod para que la lista exista una sola vez: el enum de Prisma, el
 * formulario y la validación tienen que decir lo mismo.
 */
export const MODALIDADES = ["PRESENCIAL", "ONLINE", "BOOTCAMP"] as const;

export type Modalidad = (typeof MODALIDADES)[number];

const NOMBRES: Record<string, string> = {
  PRESENCIAL: "Presencial",
  ONLINE: "Online",
  BOOTCAMP: "Bootcamp",
};

/** "ONLINE" → "Online". Devuelve el código tal cual si no lo reconoce. */
export function nombreModalidad(codigo: string): string {
  return NOMBRES[codigo] ?? codigo;
}
